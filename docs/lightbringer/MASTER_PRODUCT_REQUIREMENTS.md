# Master Product Requirements — SPECIAL-SENSE-AI (LIGHTBRINGER Pattern)

## 1. Vision
Build a local-first, privacy-preserving neuro-symbolic AI platform (`SPECIAL-SENSE-AI`) organized as a **20-Division Specialist Intelligence Network**, combining:
- **Unified Frontend (`src/`)**: React 19 + TypeScript + Vite (Web PWA / Electron / Capacitor) with Markdown tables, syntax-highlighted code blocks, inline math, Mermaid diagrams, and a 12-stage / 207-topic Master Syllabus quick menu.
- **Modular Monolith Backend (`backend/`)**: FastAPI orchestrating *Manas* (perception), *Buddhi-Gate* (discernment), *Chitta-Store* (memory), `TernaryCausalKernel` (Kleene $K_3$ uncertainty gating), `ModelRegistry`, `IntelligenceRouter`, `GovernanceEngine`, and `SyllabusRAG`.

## 2. Core Functional Requirements (v1.0)
1. **Local-First Sovereign Inference**: Default to local Ollama (`master-tutor:latest`, `qwen2.5:1.5b`) with zero mandatory cloud dependency.
2. **BYOK Cloud Optionality**: Support Gemini, Groq, OpenRouter, OpenAI, and Anthropic as `unconfigured` slots until an API key is explicitly provided, with automatic fallback to local Ollama.
3. **Master Syllabus Tutoring**: Index all 12 stages and 207 verbatim topics via local BM25 (`SyllabusRAG`) and track mastery in `Chitta-Store`.
4. **Epistemic Safety**: Flag unidentifiable or confounded causal assertions as `⊥ (Indeterminate)` via `TernaryCausalKernel` instead of fabricating certainty.
5. **Action-Risk Governance**: Auto-allow read-only research, tutoring, coding drafts, and paper/testnet simulations; hard-require explicit human approval for live trades, transfers, wallet signatures, withdrawals, or destructive actions.
