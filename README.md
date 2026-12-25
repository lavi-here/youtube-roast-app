# ROTCHECK — YouTube Roast Web App

A full-stack, neo-brutalist **YouTube Roast Web App** with an unhinged Gen Z aesthetic. Users sign in securely via **Google OAuth 2.0**, the Express backend fetches their recent **liked videos, subscriptions, and playlists** using the **YouTube Data API v3**, and **Google Gemini API** delivers a ruthless roast, **Brain Rot Score (0–100)**, top **Red Flags**, and an **Existential Personality Diagnosis** — plus a downloadable PNG share card!

## Live Preview

- **Interactive Demo Preview (GitHub Pages):** [https://lavi-here.github.io/youtube-roast-app/](https://lavi-here.github.io/youtube-roast-app/)
- Runs all 3 demo personas, intensity switcher (`Mild` / `Unhinged` / `Nuclear`), copyable roast summary, and Canvas PNG share-card download directly in the browser.
- **Full-Stack Deployment (Google OAuth + YouTube API + Gemini):** Includes a ready-to-use [`render.yaml`](./render.yaml) blueprint for deploying the Express server + built frontend together on Render.

> **Instant Demo Mode:** If you don't have Google Cloud / Gemini API keys configured yet (or are viewing the GitHub Pages preview), **ROTCHECK** detects that automatically and unlocks 3 hilarious demo personas so the entire dashboard works out of the box.

## Features

- **Bold Neo-Brutalist UI** — High-contrast acid lime, hot pink, cyber yellow, thick black borders, hard offset shadows, scrolling marquee banner, and tilted sticker badges.
- **Secure Google OAuth 2.0 Flow** — Server-side OAuth authorization code exchange with CSRF `state` validation and `httpOnly` `SameSite=Lax` sessions (`youtube.readonly` scope).
- **YouTube Data API v3 Integration** — Fetches liked videos, subscriptions, and playlists and compresses them into a structured JSON summary for the AI.
- **Gemini AI Roast Master** — Custom system prompt with 3 selectable roast intensities (`Mild`, `Unhinged`, `Nuclear`) returning strict JSON:
  - Headline & ruthless roast monologue
  - **Brain Rot Score (0–100)** with tier label & justification
  - Top **Red Flags** with severity badges
  - **Existential Personality Diagnosis** (Archetype, Primary Symptom, Verdict, Prescription)
- **Regenerate & Share** — One-click roast regeneration, copyable summary text, and HTML5 Canvas **PNG Share Card download**.

## Tech Stack

- **Frontend:** React 19, Vite 6, Lucide Icons, custom Neo-Brutalist CSS + Canvas PNG generator
- **Backend:** Node.js, Express 5, `express-session`, `cors`, `dotenv`
- **APIs:** Google OAuth 2.0, YouTube Data API v3, Gemini API (`gemini-2.5-flash`)
- **Deployment:** GitHub Actions → GitHub Pages (frontend preview) · Render (`render.yaml`, full-stack)
- **Testing:** Node.js built-in test runner (`node --test`)

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. (Optional) Configure real Google OAuth + Gemini API keys
cp .env.example .env

# 3. Run backend (port 4000) + frontend (port 5173) together
npm run dev
```

Open `http://localhost:5173` in your browser!

## Setting Up Google OAuth & Gemini API (for Live Mode)

1. Go to [Google Cloud Console](https://console.cloud.google.com/) and create a project.
2. Enable **YouTube Data API v3** under *APIs & Services → Library*.
3. Configure the **OAuth Consent Screen** and add your Google account as a Test User.
4. Create an **OAuth 2.0 Client ID** (*Web application*) with redirect URI:
   ```text
   http://localhost:4000/api/auth/google/callback
   ```
5. Get a Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey).
6. Add `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `GEMINI_API_KEY` to `.env`, then restart `npm run dev`.

## Deploying Full-Stack on Render

1. Create a new **Blueprint** on [Render](https://render.com/) connected to this repository — it automatically reads `render.yaml`.
2. Fill in `CLIENT_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` (`https://<your-service>.onrender.com/api/auth/google/callback`), and `GEMINI_API_KEY`.
3. Add that same production callback URL to your Google Cloud OAuth 2.0 Client ID's authorized redirect URIs.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Run Express backend (`:4000`) and Vite frontend (`:5173`) |
| `npm run build` | Build production frontend into `client/dist/` |
| `npm start` | Serve API + built frontend from Express |
| `npm test` | Run backend unit tests via `node --test` |

## Author

Built by **Lavi Pal** — College Web Development Project
