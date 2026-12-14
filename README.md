# 🖼️ Image Editor — Free Image Editor

Free image editor — **no server, no login, no payment**. Your images are processed on your phone / computer only.

**Live demo:** https://hiat01.github.io/image-tool/

## ✨ Features

- **Upload** — choose an image, drag and drop, or paste from the clipboard
- **Before / After** — hold the button to compare with the original image
- **Crop** — drag on the image to crop, ratios 1:1 / 4:3 / 16:9 / 3:4
- **Rotate & Flip** — rotate 90°, flip horizontal / vertical
- **Resize** — enter Width / Height to change size, keep aspect ratio
- **Filters** — Brightness, Contrast, Saturation, Grayscale, Blur (live preview)
- **Remove background** — AI background removal (needs internet; if the CDN is unavailable an error is shown and the image is left untouched)
- **Compress & Convert** — choose Quality, download as PNG / JPG / WebP, output file size shown

## 🚀 How to use

1. Open `index.html` in a browser (double-click works).
2. Choose an image — then crop, filter, or resize it.
3. Choose a format (PNG / JPG / WebP) and Quality, then click **Download**.

## 🌐 Deploy free on GitHub Pages

1. Create a new repo on GitHub (Public).
2. Upload `index.html`, `style.css`, `app.js`, `README.md` to the repo.
3. Go to repo **Settings → Pages → Build and deployment → Deploy from a branch → Branch: `main`, Folder: `/ (root)`** and click Save.
4. Wait a moment, then share the link `https://<username>.github.io/<repo>/`.

## 🔒 Privacy

Your images are **never uploaded to a server** — all edits run in your browser via canvas.
Only background removal loads an AI library from a CDN when online — if that fails, the other tools still work.

## 🛠️ Tech

HTML + CSS + JavaScript only. No build step, no backend, no API key.
