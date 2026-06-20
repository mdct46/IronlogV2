# IronLog – Deployment Guide

## What's in this folder
```
ironlog/
├── index.html          ← HTML entry point
├── vite.config.js      ← Build config + PWA setup
├── package.json        ← Dependencies
├── netlify.toml        ← Netlify routing config
├── public/
│   ├── favicon.svg
│   ├── apple-touch-icon.png
│   └── icons/
│       ├── icon-192.png
│       └── icon-512.png
└── src/
    ├── main.jsx        ← React entry
    └── App.jsx         ← Your full app
```

---

## Option A — Netlify Drop (Easiest, 2 minutes)

1. Open your terminal in this folder and run:
   ```bash
   npm install
   npm run build
   ```
2. This creates a `dist/` folder.
3. Go to **https://app.netlify.com**
4. Drag and drop the **`dist/`** folder onto the Netlify dashboard.
5. Done — you'll get a live URL like `https://ironlog-abc123.netlify.app`

---

## Option B — Netlify + GitHub (Auto-deploy on every save)

1. Push this folder to a GitHub repo:
   ```bash
   git init
   git add .
   git commit -m "Initial IronLog deploy"
   gh repo create ironlog --public --push
   ```
2. In Netlify dashboard → **Add new site → Import from Git**
3. Connect your GitHub and select the repo
4. Set build settings:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
5. Click **Deploy** — every future `git push` auto-deploys.

---

## Install on iPhone (Add to Home Screen)

Once deployed:

1. Open the Netlify URL in **Safari** on your iPhone
2. Tap the **Share** button (box with arrow)
3. Tap **"Add to Home Screen"**
4. Tap **Add**

IronLog will appear on your home screen as a full-screen app — no browser bar, works offline.

---

## Local development

```bash
npm install
npm run dev
```
Opens at `http://localhost:5173`

---

## Notes
- All data is stored in memory — refreshing resets it.
- To persist data across sessions, the next step is adding `localStorage`.
- To submit to the App Store, wrap with Capacitor after this step.
