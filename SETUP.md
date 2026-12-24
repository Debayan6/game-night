# Setup

Two parts: Firebase connects the phones to the screen, and GitHub Pages puts the site online. Both are free and need no credit card.

## 1. Firebase

Firebase moves its menus around now and then. If a menu name differs, use the search box in the console.

1. Go to <https://console.firebase.google.com> and choose **Create a project**. Name it `game-night`. You can turn Google Analytics off.
2. **Create the database.** Open **Databases & Storage > Realtime Database** and click **Create database**. Pick the location nearest to you and start in **locked mode**. (Choose *Realtime Database*, not Firestore.)
3. **Paste the rules.** On the database's **Rules** tab, replace everything with the contents of `database.rules.json` and click **Publish**.
4. **Allow anonymous sign-in.** Open **Security > Authentication**, click **Get started** if you see it, then **Sign-in method > Anonymous**, enable it and save. Players never notice this; it only gives each phone an id.
5. **Get your config.** Open **Project settings** (the gear), scroll to **Your apps**, and click the web icon `</>`. Name it `game-night` and leave Firebase Hosting unticked. Firebase shows a `firebaseConfig` block.
6. **Copy the values** into `js/config.js`: `apiKey`, `authDomain`, `databaseURL`, `projectId` and `appId`. If there is no `databaseURL`, copy it from the top of the Realtime Database page. It starts with `https://` and ends in `.firebaseio.com` or `.firebasedatabase.app`.

These values are meant to be public, and the rules are what protect your data. GitHub may still email you that it found a Google API key. For a Firebase web key like this one, that is expected.

## 2. Try it at home

```
python3 serve.py
```

Open the address it prints (such as `http://192.168.1.20:8000/`) on your laptop, not `localhost`, because phones can't reach that. Pick **n > 2**, then **Dark Matter**, and scan the code with a phone on the same Wi-Fi. If macOS asks whether Python may accept incoming connections, allow it.

The game needs two players per team. To test with one phone, click the QR code three times: each click opens a pretend phone in a new tab.

## 3. GitHub Pages

1. On <https://github.com/new>, create a **public** repository named `game-night`. Leave README, .gitignore and license off, so it starts empty.
2. In this folder, run these with your own GitHub username:

   ```
   git init -b main
   git add .
   git commit -m "Debayan's Game Night"
   git remote add origin https://github.com/YOUR-USERNAME/game-night.git
   git push -u origin main
   ```

3. In the repository, open **Settings > Pages**. Under **Build and deployment**, set Source to **Deploy from a branch**, choose `main` and `/ (root)`, and click **Save**.
4. After a minute or two the site is at `https://YOUR-USERNAME.github.io/game-night/`. Your portfolio site is not affected.

To publish later changes: `git add . && git commit -m "What changed" && git push`.

## Free limits

Firebase's free plan allows 100 devices connected at once, 1 GB stored and about 10 GB downloaded a month. A game night uses a tiny part of that.

## If something goes wrong

| What you see | What to do |
| --- | --- |
| "Practice mode" under the QR code | `js/config.js` is still empty |
| "The database refused the room" | Publish the rules (step 1.3) |
| "Anonymous sign-in is off" | Turn it on (step 1.4) |
| "Firebase did not answer" | Check `databaseURL` in `js/config.js` |
| The github.io address still says 404 after 5 minutes | Push any change to `main`; that starts the first build |
| Phone can't open the page at home | Same Wi-Fi? Did you open the address from `serve.py`, not `localhost`? |
