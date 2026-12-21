# SPECIAL-SENSE-AI

Local-first, privacy-respecting AI workspace implementing **Manas**, **Buddhi-Gate**, and **Chitta-Store**—available instantly on the web (PWA) or as a downloadable Windows desktop app.

[![Open Live Web App](https://img.shields.io/badge/Live%20Web%20App-Open%20Now-4f46e5?style=for-the-badge)](https://roshan8005.github.io/SPECIAL-SENSE-AI/)
[![Download Windows App](https://img.shields.io/badge/Windows%20App-Download%20v1.0.0-0ea5e9?style=for-the-badge)](https://github.com/Roshan8005/SPECIAL-SENSE-AI/releases/tag/v1.0.0)

[![Node CI](https://github.com/Roshan8005/SPECIAL-SENSE-AI/actions/workflows/ci.yml/badge.svg)](https://github.com/Roshan8005/SPECIAL-SENSE-AI/actions/workflows/ci.yml)
[![Deploy Pages](https://github.com/Roshan8005/SPECIAL-SENSE-AI/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/Roshan8005/SPECIAL-SENSE-AI/actions/workflows/deploy-pages.yml)
[![Release](https://img.shields.io/github/v/release/Roshan8005/SPECIAL-SENSE-AI)](https://github.com/Roshan8005/SPECIAL-SENSE-AI/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

## Why This Exists

Most AI chat apps require cloud accounts and store conversations on remote servers. SPECIAL-SENSE-AI runs directly on your device—with local `localStorage` persistence, transparent reasoning modes, and bring-your-own-model flexibility (local Ollama or your own API key).

## 2-Minute Quick Start (No Coding Required)

1. **Launch:** Open the **[Live Web App](https://roshan8005.github.io/SPECIAL-SENSE-AI/)** (or install it as a PWA / download the **[Windows Desktop Installer](https://github.com/Roshan8005/SPECIAL-SENSE-AI/releases/latest)**).
2. **Try Immediately or Connect a Model:**
   - **No setup:** Click **Try UI Preview Mode** to explore the full workspace offline.
   - **100% Local & Private (Ollama):** Install [Ollama](https://ollama.com/download), run `ollama pull llama3.2:3b`, start with `OLLAMA_ORIGINS="*" ollama serve`, and click **Settings → Ollama (Local) → Refresh Models**.
   - **Cloud Free Tier / BYOK:** Open **Settings**, choose **Google Gemini** or **OpenAI-Compatible** (Groq / OpenRouter / OpenAI presets included), click **Get API Key**, paste your key (stored only on your device), and click **Test Connection**.

## What Works Today

**Status:** Active (`v1.0.0`)

- **Installable PWA & Windows Desktop App:** Hosted on GitHub Pages with offline app-shell caching (`sw.js`, `manifest.webmanifest`) plus NSIS installer and portable `.exe` via Electron.
- **Modern Chat Workspace:** Collapsible sidebar, searchable chat history, rename/delete, `.md` / `.json` export, dark/light theme, streaming responses, syntax-highlighted code blocks with Copy, Regenerate, Edit & Resend, and Stop Generating.
- **Special Sense AI Modes:** `Standard`, `Manas` (structured perception of text, code, and images), `Buddhi-Gate` (assumptions, risks, safety/accuracy check, grounded answer), and `Chitta-Store` (local persistent memory manager).
- **Productivity:** File & image attachments, starter templates, and optional Web Speech API voice input.

## Local Development

```bash
git clone https://github.com/Roshan8005/SPECIAL-SENSE-AI.git
cd SPECIAL-SENSE-AI
npm ci
npm run lint
npm run build
npm run dev
```

## Author & License

Built by **Roshan Kumar Sah** (`@Roshan8005`) — Radiologist & Independent Open-Source Builder in Bengaluru, India.  
Portfolio: [https://roshan8005.github.io](https://roshan8005.github.io) · GitHub: [https://github.com/Roshan8005](https://github.com/Roshan8005)

Licensed under the [MIT License](LICENSE).
