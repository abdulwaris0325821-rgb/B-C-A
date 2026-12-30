# Burhan Computer Academy Pishin — Multilingual Typing Studio

Responsive web application for practicing **Pashto (RTL Unicode)**, **English (QWERTY)**, and **Urdu (Phonetic & Windows)** touch typing with live WPM/accuracy charts, animated virtual keyboards, finger guides, printable certificates, and Firebase Firestore cloud sync.

## Features
- **Languages & Layouts**:
  - **Pashto (پښتو)**: RTL Unicode layout (`ښ ږ ټ ډ ړ ڼ څ ځ ې ۍ`)
  - **English**: Standard LTR QWERTY
  - **Urdu (اردو)**: Switchable **Phonetic** and **Windows** layouts, plus **Naskh** / **Nastaliq** font toggle
- **Input Modes**: Built-in physical-to-Unicode key mapping (works on any English keyboard) and Native OS Keyboard (IME), plus clickable virtual keys for touch screens.
- **Analytics & Records**: Live WPM, Raw WPM, CPM, Accuracy %, weak-key breakdown, Recharts speed/accuracy curves, and printable academy certificates.
- **Cloud Database & Auth**: Firebase Google Sign-In and Firestore persistence (`users/{uid}`, `users/{uid}/sessions/{sessionId}`, and zero-PII `leaderboard/{uid}`).

## Deploy to GitHub & Vercel
1. Push this repository to GitHub (CI checks run via `.github/workflows/deploy.yml`).
2. Import the GitHub repository in **Vercel** (`vercel.json` is preconfigured for Vite SPA builds).
3. Add your authorized Vercel domain to **Firebase Console → Authentication → Settings → Authorized domains** so Google Sign-In works on your live URL.
