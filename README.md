# 🖼️ ပုံပြင်တဲ့ Tool — Free Image Editor

အလကား ပုံပြင်တဲ့ tool — **server မလို၊ login မလို၊ ပိုက်ဆံမကုန်**။ ပုံတွေ သင့်ဖုန်း / ကွန်ပျူတာထဲကပဲ လုပ်ပါတယ်။

Free image editor — **no server, no login, no payment**. Your images never leave your device.

## ✨ ဘာတွေလုပ်လို့ရလဲ / Features

- **Upload** — ပုံရွေးတာ၊ drag-drop ချတာ၊ clipboard က paste လုပ်တာ
- **Before / After** — ခလုတ်ဖိထားပြီး မူရင်းပုံနဲ့ နှိုင်းယှဉ်ကြည့်လို့ရ
- **Crop** — ပုံပေါ်မှာ ဆွဲပြီး ဖြတ်၊ ratio 1:1 / 4:3 / 16:9 / 3:4
- **Rotate & Flip** — 90° လှည့်တာ၊ အလျားလိုက် / အထက်အောက် မှောက်တာ
- **Resize** — Width / Height ရိုက်ပြီး size ပြောင်း၊ အချိုးထိန်းလို့ရ
- **Filters** — Brightness, Contrast, Saturation, Grayscale, Blur (live preview)
- **Background ဖျက်ခြင်း** — AI နဲ့ နောက်ခံဖျက် (အင်တာနက်ရှိရင်၊ CDN မရရင် အမှားပြပြီး ပုံမဖျက်)
- **Compress & Convert** — Quality ရွေး၊ PNG / JPG / WebP နဲ့ download၊ ထွက်မယ့် file size ပြပေး

## 🚀 သုံးနည်း / How to use

1. `index.html` ကို browser မှာ ဖွင့်ပါ (double-click ရပါတယ်)။
2. ပုံရွေးပါ — ပြီးရင် Crop / Filter / Size ပြင်ပါ။
3. Format (PNG / JPG / WebP) နဲ့ Quality ရွေးပြီး **Download** နှိပ်ပါ။

## 🌐 GitHub Pages မှာ အလကားတင်နည်း / Deploy free on GitHub Pages

1. GitHub မှာ repo အသစ်ဖွင့်ပါ (Public)။
2. ဒီ folder ထဲက `index.html`, `style.css`, `app.js`, `README.md` ကို တင်ပါ။
3. Repo **Settings → Pages → Build and deployment → Deploy from a branch → Branch: `main`, Folder: `/ (root)`** ရွေးပြီး Save နှိပ်ပါ။
4. ခဏစောင့်ပြီး `https://<username>.github.io/<repo>/` link ကို Share လို့ရပါပြီ။

## 🔒 Privacy

ပုံတွေ server ကို **လုံးဝမတက်ပါဘူး** — browser ထဲက canvas နဲ့ပဲ လုပ်ပါတယ်။
Background ဖျက်တာပဲ အင်တာနက်က AI library (CDN) ကို သုံးပါတယ် — အဲဒါမရရင်လည်း တခြား tool တွေ ဆက်သုံးလို့ရပါတယ်။

Your images never leave your device — all edits run in your browser via canvas.
Background removal is the only feature that loads an AI library from a CDN when online.

## 🛠️ နည်းပညာ / Tech

HTML + CSS + JavaScript only. No build step, no backend, no API key.
