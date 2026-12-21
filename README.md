# SPECIAL-SENSE-AI

Human-device sensory bridge and neuro-symbolic interface built with React, TypeScript, and Vite.

[![Node CI](https://github.com/Roshan8005/SPECIAL-SENSE-AI/actions/workflows/ci.yml/badge.svg)](https://github.com/Roshan8005/SPECIAL-SENSE-AI/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

## Why This Exists

Human-facing AI tools should be transparent, inspectable, and respectful of user agency. SPECIAL-SENSE-AI is the web interface companion to the Special Sense / Common-Sense-AI reasoning concept.

## What Works Today

**Status:** Beta / Active

- React + TypeScript + Vite web application (`src/`) with Firestore rules and blueprint configuration.
- Clean production Vite build (`npm run build`) verified locally and via GitHub Actions `Node CI`.

## Quick Start

```bash
git clone https://github.com/Roshan8005/SPECIAL-SENSE-AI.git
cd SPECIAL-SENSE-AI
npm ci
cp .env.example .env
npm run build
npm run dev
```

## Tech Stack & Roadmap

- **Tech Stack:** React, TypeScript, Vite, Firebase / Firestore rules
- **Roadmap:** Connect local-first reasoning backends and add automated component tests.

## Author & License

Built by **Roshan Kumar Sah** (`@Roshan8005`) — Radiologist & Independent Open-Source Builder in Bengaluru, India.  
Portfolio: [https://roshan8005.github.io](https://roshan8005.github.io) · GitHub: [https://github.com/Roshan8005](https://github.com/Roshan8005)

Licensed under the [MIT License](LICENSE).
