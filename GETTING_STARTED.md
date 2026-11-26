# VOIDVEIL — Noob's Guide to Running It

Hey! This guide assumes you've never run a web project before. Just follow the steps. If something breaks, scroll to **Troubleshooting** at the bottom.

---

## 1. What you need (one-time setup)

You only need **one** thing installed on your computer: **Node.js**.

1. Go to https://nodejs.org
2. Download the big green **LTS** button (currently version 20 or 22 — either works).
3. Run the installer. Click Next → Next → Finish. Defaults are fine.
4. Restart your computer (Windows can be picky about this).

That's it. You now have `node` and `npm` available.

### Verify it worked

Open **PowerShell** (press the Windows key, type "powershell", hit Enter) and type:

```powershell
node -v
npm -v
```

You should see two version numbers (e.g. `v20.11.0` and `10.2.4`). If you see "command not found", reinstall Node.js and restart again.

---

## 2. Open the project in PowerShell

In PowerShell, navigate into the project folder:

```powershell
cd c:\Users\aranjan\Documents\Projects\randomsite
```

> `cd` means "change directory". Tab-completion works — type `cd c:\Users\ara` and hit Tab.

---

## 3. Install the project's dependencies

This downloads all the libraries the site uses (Three.js, React, etc.) into a `node_modules` folder.

```powershell
npm install
```

**This takes 1–3 minutes the first time.** You'll see a wall of text scrolling. Yellow warnings are fine. Red errors are not (see Troubleshooting).

When it's done you'll get your prompt back and a new `node_modules` folder will exist.

> You only need to run `npm install` **once** — or again whenever `package.json` changes.

---

## 4. Run the site

```powershell
npm run dev
```

After a couple of seconds you'll see something like:

```
  VITE v5.4.8  ready in 412 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: http://192.168.1.10:5173/
```

**Open http://localhost:5173 in your browser** (Chrome, Edge, or Firefox).

You should see a black "LIFTING THE VEIL…" screen for a moment, then a colorful 3D world. Scroll down to descend through the 5 acts.

---

## 5. Stop the site

Go back to PowerShell and press **Ctrl + C**. Confirm with **Y** if asked.

To run it again later, just repeat step 4 (`npm run dev`). No need to reinstall.

---

## How to play

| Action | What happens |
|---|---|
| **Scroll down** | Move through the 5 worlds |
| **Press `V`** | Reroll — entire site morphs into a new universe |
| **Press `↑ ↑ ↓ ↓ ← → ← → B A`** | Unlocks "void mode" (inverted vibe) |
| **Type `veil`** | Triggers a 2-second calamity |
| **Click `VOID·VEIL` logo 7 times** | Spawns bonus floating debris |
| **Find the pure-black cube in Act 4** (Debris Field) | Click it → secret message in browser console (F12) |

---

## Making a "real" build (optional)

If you want to deploy the site somewhere (or just see the optimized version):

```powershell
npm run build
npm run preview
```

`npm run build` creates a `dist/` folder with the optimized site. `npm run preview` serves it locally so you can check it.

To put it online, upload the contents of `dist/` to any static host (Netlify, Vercel, GitHub Pages, Cloudflare Pages — all free).

---

## Troubleshooting

### "npm is not recognized as an internal or external command"
Node.js isn't installed, or your PC wasn't restarted after install. Reinstall from https://nodejs.org and restart.

### `npm install` fails with red errors
Try this combo:
```powershell
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json
npm install
```

### Port 5173 is already in use
Either another `npm run dev` is still running somewhere (close that terminal), or change the port in [vite.config.ts](vite.config.ts) (change `port: 5173` to e.g. `5174`).

### The page is just black / nothing happens
- Open the browser console (press **F12**, click **Console** tab). Take a screenshot of any red errors.
- Try a different browser (Chrome works best).
- Your GPU might be too old — the site uses WebGL with post-processing effects.

### It runs but feels laggy
- Close other heavy browser tabs.
- The site auto-adjusts pixel density, but on integrated graphics it may still struggle. Try resizing the window smaller.

### I changed a file, do I need to restart?
No. Vite hot-reloads automatically — save the file and the browser updates instantly. If something gets weird, refresh the browser.

---

## TL;DR (the 4 commands you need)

```powershell
cd c:\Users\aranjan\Documents\Projects\randomsite
npm install      # only first time
npm run dev      # start the site
# (press Ctrl+C to stop)
```

That's it. Have fun rerolling the void.
