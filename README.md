# Debayan's Game Night

Party games on one big screen. Players scan a QR code and their phones become the controllers. No app, no accounts, no ads.

**Play:** <https://debayan6.github.io/game-night/>

It is a plain static site: no build step and nothing to install. Live updates go through Firebase Realtime Database.

- **First-time setup** (Firebase and GitHub Pages): [SETUP.md](SETUP.md)
- **Run it on your own computer:** `python3 serve.py`, then open the address it prints

## Games

| Section | Game | Players |
| --- | --- | --- |
| n > 2 | Tabooo: describe the word, avoid five others | 4 or more, two teams |
| n > 2 | Code-Namez: word grid with two clue-masters | 4 or more, two phones |
| n > 2 | Were-Wolvez: hidden roles, night and day | 5 to 18 |
| n > 2 | Spyfalll: everyone knows the place except one | 3 to 12 |
| n = 2 | Battle-Shipz: hide your fleet, sink theirs | 2 |
| n = 2 | Code-Namez Duo: clear the grid together | 2 |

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
- Code-Namez and Duo: `games/star-chart/words.js`. Single words of at most 10 letters, separated by spaces.
- Spyfalll: `games/spyfalll/places.js`. Each line is `Place: seven, jobs, people, have, there, ...`.

## Music

`js/screen/music.js` plays an upbeat disco loop live from written notes. Change `TEMPO`, `CHORDS` or the tunes (`HOOK`, `ANSWER`) at the top; `LEVEL` sets the volume in menus and during games.

## Adding a game

1. Make a folder in `games/` with these files:
   - `screen.js` exports `start(ctx)`. It draws into `ctx.app`, sends updates with `ctx.room.publish(publicState, { uid: secret })`, and returns `{ action, playersChanged, replaced, destroy }`.
   - `phone.js` exports `view({ state, secret, me, players, act, button })` and returns what the phone shows, or null to leave the page alone. `act(type, value)` sends a button press to the screen.
   - `screen.css` and `phone.css`, linked from `index.html` and `join/index.html`.
2. Add an entry in `games/index.js`; the comments there explain each field.

The room, QR code, names, teams, rejoining and lobby settings are shared. Call `ctx.save(state)` after each change, and after a reload the home screen offers to continue the game.

## Credits

QR codes: [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) by Kazuhiko Arase (MIT). Fonts: Dela Gothic One, Gabarito and STIX Two Text (SIL Open Font License).
