# Debayan's Game Night

Party games on one big screen. Players scan a QR code and their phones become the controllers. No app, no accounts, no ads.

**Play:** <https://debayan6.github.io/game-night/>

It is a plain static site: no build step and nothing to install. Live updates go through Firebase Realtime Database.

- **First-time setup** (Firebase and GitHub Pages): [SETUP.md](SETUP.md)
- **Run it on your own computer:** `python3 serve.py`, then open the address it prints

## Games

| Section | Game | Status |
| --- | --- | --- |
| n > 2 | Tabooo: describe the word, avoid five others | Ready |
| n > 2 | Code-Namez: word grid with two clue-masters | Ready |
| n > 2 | Eclipse: hidden roles, night and day | Next |
| n > 2 | Stowaway: everyone knows the place except one | Planned |
| n = 2 | Fathom: sea battle | Planned |
| n = 2 | Binary: co-op word grid | Planned |

Tabooo lives in `games/dark-matter/` and Code-Namez in `games/star-chart/`, after their working titles. This is a free fan-made site with its own words, art and code, not connected to any commercial game.

## Controls on the big screen

Arrows choose, Enter selects, Esc goes back, M turns the music on or off, S the sound effects. Left and right move a slider. The mouse works everywhere. In the lobby, click a name to remove that player, or click the QR code to open a test phone in a new tab.

## How it works

The big screen is the referee. Phones send button presses, the screen decides what happens and writes the result.

```
rooms/CODE/meta       who hosts, which game, menu | lobby | playing
rooms/CODE/players    name, team, online
rooms/CODE/state      what everyone may see
rooms/CODE/private    one secret per phone; nobody else can read it
rooms/CODE/actions    button presses; only the screen reads them
roomIndex/CODE        creation time, used to delete old rooms
```

"Close room" deletes a room. Any left open are deleted after 12 hours, the next time a screen opens a new room.

## Changing words

- Tabooo: `games/dark-matter/words.js`. Each line is one card: `Word: five, forbidden, words, go, here`.
- Code-Namez: `games/star-chart/words.js`. Single words of at most 10 letters, separated by spaces.

## Music

`js/screen/music.js` composes it live from a chord loop. Change `CHORDS`, `MELODY` or the tempo at the top; `LEVEL` sets the volume in menus and during games.

## Adding a game

1. Make a folder in `games/` with these files:
   - `screen.js` exports `start(ctx)`. It draws into `ctx.app`, sends updates with `ctx.room.publish(publicState, { uid: secret })`, and returns `{ action, playersChanged, replaced, destroy }`.
   - `phone.js` exports `view({ state, secret, me, players, act, button })` and returns what the phone shows, or null to leave the page alone. `act(type, value)` sends a button press to the screen.
   - `screen.css` and `phone.css`, linked from `index.html` and `join/index.html`.
2. Fill in its entry in `games/index.js` and remove `soon`.

The room, QR code, names, teams, rejoining and lobby settings are shared. Call `ctx.save(state)` after each change and the game survives a reload of the big screen.

## Credits

QR codes: [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) by Kazuhiko Arase (MIT). Fonts: Dela Gothic One, Gabarito and STIX Two Text (SIL Open Font License).
