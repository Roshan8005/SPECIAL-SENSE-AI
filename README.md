# SPECIAL-SENSE-AI

Local-first, privacy-respecting AI workspace implementing **Manas**, **Buddhi-Gate**, and **Chitta-Store**—available instantly as an auto-updating Web PWA or downloadable desktop & mobile apps for **Windows, Android, macOS, and Linux**.

[![Open Live Web App](https://img.shields.io/badge/Live%20Web%20App-Open%20Now-4f46e5?style=for-the-badge)](https://roshan8005.github.io/SPECIAL-SENSE-AI/)
[![Download Latest Release](https://img.shields.io/badge/Downloads-v1.1.0%20All%20Platforms-0ea5e9?style=for-the-badge)](https://github.com/Roshan8005/SPECIAL-SENSE-AI/releases/latest)

[![Node CI](https://github.com/Roshan8005/SPECIAL-SENSE-AI/actions/workflows/ci.yml/badge.svg)](https://github.com/Roshan8005/SPECIAL-SENSE-AI/actions/workflows/ci.yml)
[![Deploy Pages](https://github.com/Roshan8005/SPECIAL-SENSE-AI/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/Roshan8005/SPECIAL-SENSE-AI/actions/workflows/deploy-pages.yml)
[![Release](https://img.shields.io/github/v/release/Roshan8005/SPECIAL-SENSE-AI)](https://github.com/Roshan8005/SPECIAL-SENSE-AI/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

## Downloads

| Platform | Package / Format | Link | Install Notes |
| --- | --- | --- | --- |
| **Web / PWA** | Browser / Installable PWA | [Open Web App](https://roshan8005.github.io/SPECIAL-SENSE-AI/) | Works instantly; network-first Service Worker auto-updates on reload. |
| **Windows (x64)** | NSIS Installer (`.exe`) | [Releases Latest](https://github.com/Roshan8005/SPECIAL-SENSE-AI/releases/latest) | Run `Special.Sense.AI.Setup.*.exe` (if SmartScreen warns, click **More info → Run anyway**). |
| **Windows (x64)** | Portable (`.exe`) | [Releases Latest](https://github.com/Roshan8005/SPECIAL-SENSE-AI/releases/latest) | Run `Special.Sense.AI.*.exe` directly with no installation. |
| **Android** | Sideload APK (`.apk`) | [Releases Latest](https://github.com/Roshan8005/SPECIAL-SENSE-AI/releases/latest) | Download `Special-Sense-AI-*-android.apk` and allow **Install unknown apps** when prompted. |
| **macOS** | Disk Image (`.dmg`) | [Releases Latest](https://github.com/Roshan8005/SPECIAL-SENSE-AI/releases/latest) | Unsigned build: open `.dmg`, drag to Applications, then **Right-click → Open** on first launch. |
| **Linux (x64)** | `AppImage` / `.deb` | [Releases Latest](https://github.com/Roshan8005/SPECIAL-SENSE-AI/releases/latest) | `chmod +x *.AppImage && ./*.AppImage` or `sudo apt install ./Special-Sense-AI_*.deb`. |
| **Checksums** | `SHA256SUMS.txt` | [Releases Latest](https://github.com/Roshan8005/SPECIAL-SENSE-AI/releases/latest) | Verify any downloaded binary against its SHA-256 hash. |

## Why This Exists

Most AI chat apps require cloud accounts and store conversations on remote servers. SPECIAL-SENSE-AI runs directly on your device—with local `localStorage` persistence, transparent reasoning modes, and bring-your-own-model flexibility (local Ollama or your own API key).

## 2-Minute Quick Start (No Coding Required)

1. **Launch:** Open the **[Live Web App](https://roshan8005.github.io/SPECIAL-SENSE-AI/)** or download the binary for your OS from **[Releases](https://github.com/Roshan8005/SPECIAL-SENSE-AI/releases/latest)**.
2. **Connect a Model or Preview Offline:**
   - **Cloud Free Tier / BYOK:** Pick **Google Gemini**, **Groq**, or **OpenRouter / OpenAI**, click **Get Free Key**, paste your key (saved only on your device), and click **Save & Connect**.
   - **100% Local & Private (Ollama):** Install [Ollama](https://ollama.com/download), run `ollama pull llama3.2:3b`, start with `OLLAMA_ORIGINS="*" ollama serve`, and click **Save & Connect**.
   - **No setup:** Click **Preview UI Layout (Offline Demo)** to explore the workspace offline.

## What Works Today

**Status:** Active (`v1.1.0`)

- **Auto-Updating PWA & Multi-Platform Apps:** Network-first Service Worker (`sw.js`) on GitHub Pages, Electron builds for Windows / macOS / Linux, and Capacitor Android APK.
- **Modern Chat Workspace:** Collapsible sidebar, searchable chat history, rename/delete, `.md` / `.json` export, dark/light theme, streaming responses, syntax-highlighted code blocks with Copy, Regenerate, Edit & Resend, and Stop Generating.
- **Special Sense AI Modes:** `Standard`, `Manas` (structured perception of text, code, and images), `Buddhi-Gate` (assumptions, risks, safety/accuracy check, grounded answer), and `Chitta-Store` (local persistent memory manager).
- **Productivity:** File & image attachments, starter templates, and optional Web Speech API voice input.

## Local Development

```bash
git clone https://github.com/Roshan8005/SPECIAL-SENSE-AI.git
cd SPECIAL-SENSE-AI
npm ci
npm test
npm run lint
npm run build
npm run dev
```

## Author & License

Built by **Roshan Kumar Sah** (`@Roshan8005`) — Radiologist & Independent Open-Source Builder in Bengaluru, India.  
Portfolio: [https://roshan8005.github.io](https://roshan8005.github.io) · GitHub: [https://github.com/Roshan8005](https://github.com/Roshan8005)

Licensed under the [MIT License](LICENSE).
