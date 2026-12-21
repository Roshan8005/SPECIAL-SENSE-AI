# SPECIAL-SENSE-AI

Local-first, privacy-respecting AI chat web app implementing the Special Sense AI architecture (**Manas**, **Buddhi-Gate**, and **Chitta-Store**) with streaming multi-provider support.

[![Node CI](https://github.com/Roshan8005/SPECIAL-SENSE-AI/actions/workflows/ci.yml/badge.svg)](https://github.com/Roshan8005/SPECIAL-SENSE-AI/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

## Why This Exists

Most AI chat interfaces require cloud accounts and store conversations on remote servers. SPECIAL-SENSE-AI runs directly in your browser with local persistence, transparent reasoning modes, and bring-your-own-model flexibility (local Ollama or your own API key).

## What Works Today

**Status:** Active (v1.0 Web App)

- **Modern Responsive Chat Workspace:** Collapsible sidebar, searchable conversation history in `localStorage`, rename/delete chats, Markdown + JSON export, dark/light theme toggle, streaming responses, Markdown + syntax-highlighted code blocks with Copy, Regenerate, Edit & Resend, and Stop Generating.
- **Multi-Provider AI Engine:**
  - **Ollama (Local):** Connects to `http://localhost:11434` with model discovery and streaming.
  - **OpenAI-Compatible REST API:** Works with OpenAI, OpenRouter, Groq, or custom base URLs.
  - **Google Gemini API:** Direct BYOK streaming support.
  - **UI Preview Mode:** Clearly labeled offline demo mode when no live model or key is connected.
- **Special Sense AI Differentiators:**
  - **Reasoning Mode Switcher:** `Standard`, `Manas` (structured perception of pasted/attached text, code, or images), and `Buddhi-Gate` (assumptions, counterarguments/risks, safety/accuracy check, grounded answer).
  - **Chitta-Store:** Local persistent memory manager (add, edit, search, toggle on/off, delete) injected into system prompts when enabled.
- **Productivity Features:** File & image attachments (multimodal images + text/code/Markdown/CSV files), starter prompt templates, and optional Web Speech API voice dictation.

## Quick Start

```bash
git clone https://github.com/Roshan8005/SPECIAL-SENSE-AI.git
cd SPECIAL-SENSE-AI
npm ci
npm run lint
npm run build
npm run dev
```

### Connecting Local Ollama

Start Ollama with browser CORS enabled:

```bash
OLLAMA_ORIGINS="*" ollama serve
```

Then open **Settings -> Ollama (Local) -> Test Connection**.

### Privacy Model & Static Hosting

- Zero backend database required: conversations, **Chitta-Store** memories, and any BYOK API keys are stored strictly in your browser's `localStorage`.
- Can be hosted as a static site on **Vercel**, **Cloudflare Pages**, or **GitHub Pages** (`npm run build` -> `dist/`).

## Author & License

Built by **Roshan Kumar Sah** (`@Roshan8005`) — Radiologist & Independent Open-Source Builder in Bengaluru, India.  
Portfolio: [https://roshan8005.github.io](https://roshan8005.github.io) · GitHub: [https://github.com/Roshan8005](https://github.com/Roshan8005)

Licensed under the [MIT License](LICENSE).
