# ⚡ MathBolt — Train Your Brain Daily

[![Netlify Status](https://api.netlify.com/api/v1/badges/96e113b5-cb91-474f-bce1-39f25852841f/deploy-status)](https://app.netlify.com/projects/mathbolt/deploys)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

> Master mental math with 25 workout modes, multiplication tables 1–50, 26 interactive lessons, a 15-tier competitive rank ladder, and 16 achievement badges — **zero ads, 100% offline, free forever.**

🌐 **Website:** [mathbolt.netlify.app](https://mathbolt.netlify.app)  
🤖 **Android:** [Google Play](https://play.google.com/store/apps/details?id=com.aru.mathworkout)  
🍎 **iOS:** [App Store](https://apps.apple.com/app/mathbolt)  
🔒 **Privacy Policy:** [mathbolt.netlify.app/privacy.html](https://mathbolt.netlify.app/privacy.html)

---

## 📱 App Preview

| Daily Workout & Rank | Smooth Answer Feedback | Tables 1–50 | 15 Ranks & 16 Badges |
|:---:|:---:|:---:|:---:|
| ![Home](https://res.cloudinary.com/dmeroa8nx/image/upload/f_auto,q_auto,w_320/mathbolt/01-home-rank) | ![Workout](https://res.cloudinary.com/dmeroa8nx/image/upload/f_auto,q_auto,w_320/mathbolt/02-workout-keypad) | ![Tables](https://res.cloudinary.com/dmeroa8nx/image/upload/f_auto,q_auto,w_320/mathbolt/03-tables-cheatsheets) | ![Ranks](https://res.cloudinary.com/dmeroa8nx/image/upload/f_auto,q_auto,w_320/mathbolt/04-rank-ladder-badges) |

---

## ✨ Features

| Feature | Detail |
|---|---|
| ⚡ **25 Practice Modes** | Arithmetic, squares, cubes, roots, fractions, percentages, memory drills, 5 difficulty levels |
| 🔢 **Tables 1–50** | Color-coded multiplication charts (×10, ×12, ×20, ×50) + 10 cheat sheets |
| 📘 **26 Interactive Lessons** | Step-by-step shortcut tricks with worked examples and quick-practice quizzes |
| 🏆 **15 Competitive Ranks** | Iron → Copper → Bronze → Silver → Gold → Platinum → Emerald → Ruby → Sapphire → Amethyst → Diamond → Master → Grandmaster → Legend → **Mythic** |
| 🎖️ **16 Achievement Badges** | Custom SVG emblems unlocked by accuracy, speed streaks, and milestones |
| 📊 **Deep Analytics** | 12-week heatmap, subject accuracy bars, speed stats, table mastery tracking |
| 🌐 **Multilingual** | English · हिन्दी · বাংলা |
| 🌙 **Light / Dark Theme** | Liquid Glass + Soft Neumorphism UI |
| 🔒 **100% Private & Offline** | Zero ads · Zero tracking · Zero internet required |

---

## 🏆 Rank Ladder

| # | Rank | XP Range |
|---|---|---|
| 01 | ⚙️ Iron | 0 – 499 XP |
| 02 | 🟤 Copper | 500 – 999 XP |
| 03 | 🥉 Bronze | 1,000 – 1,999 XP |
| 04 | 🥈 Silver | 2,000 – 3,499 XP |
| 05 | 🥇 Gold | 3,500 – 5,499 XP |
| 06 | 💠 Platinum | 5,500 – 7,999 XP |
| 07 | 💚 Emerald | 8,000 – 10,999 XP |
| 08 | ♦️ Ruby | 11,000 – 14,499 XP |
| 09 | 💎 Sapphire | 14,500 – 18,499 XP |
| 10 | 🔮 Amethyst | 18,500 – 22,999 XP |
| 11 | 💎 Diamond | 23,000 – 29,999 XP |
| 12 | 👑 Master | 30,000 – 39,999 XP |
| 13 | 🏆 Grandmaster | 40,000 – 54,999 XP |
| 14 | 🌟 Legend | 55,000 – 74,999 XP |
| 15 | 🔥 Mythic | 75,000+ XP |

---

## 🛠️ Development

This is a [ReactLynx](https://lynxjs.org) app built with [Rspeedy / Rsbuild](https://rsbuild.rs).

### Commands

```bash
npm install          # Install dependencies
npm run dev          # Start dev server
npm run build        # Production build
npm run preview      # Preview production build locally
npm run test         # Run tests (Rstest)
```

### Tech Stack

- **Framework:** ReactLynx (Lynx + React)
- **Bundler:** Rspeedy / Rspack
- **UI:** Liquid Glass + Soft Neumorphism
- **Testing:** Rstest (48/48 tests passing)
- **Website:** Static HTML · Cloudinary CDN · Netlify

### Project Structure

```
mathworkout/
├── src/               # Lynx app source (ReactLynx components)
├── docs/              # Website source (served via Netlify)
│   ├── index.html     # Main landing page
│   ├── privacy.html   # Privacy policy
│   ├── cloudinary-config.js  # CDN media delivery
│   └── assets/web/    # Web-optimised assets (Cloudinary fallbacks)
├── assets/            # App store / press kit assets (full-res)
│   ├── mathbolt-logo.png       # 1024×1024 app icon
│   ├── mathbolt-promo.mp4      # 16s promo video (1080×1920)
│   └── store-screenshots/      # 4× 1080×1920 PNGs
├── android/           # Android build output
├── netlify.toml       # Netlify config (base: docs, publish: .)
└── AGENTS.md          # Agent development guide
```

---

## 🌐 Website & Media

The website (`docs/`) is deployed to **[mathbolt.netlify.app](https://mathbolt.netlify.app)** via Netlify Continuous Deployment from the `main` branch (`docs/` as base directory).

All images and video are served via **Cloudinary CDN** (`f_auto,q_auto`) for automatic WebP/AVIF conversion and adaptive bitrate video — reducing initial page load from ~23 MB to ~1.9 MB.

---

## 🔒 Privacy

MathBolt collects **zero personal data**. The app runs entirely offline, stores all progress locally on the device, includes no ads or analytics SDKs, and requires only the `VIBRATE` permission for haptic feedback.

Full policy: [mathbolt.netlify.app/privacy.html](https://mathbolt.netlify.app/privacy.html)

---

## 📧 Support

**Email:** [sumangalkaran44@gmail.com](mailto:sumangalkaran44@gmail.com)  
**Website:** [mathbolt.netlify.app](https://mathbolt.netlify.app)  
**GitHub:** [github.com/Sumangal44/mathbolt](https://github.com/Sumangal44/mathbolt)

---

© 2026 MathBolt. Made with ❤️ for learners everywhere.
