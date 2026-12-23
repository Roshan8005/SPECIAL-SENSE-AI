# SPECIAL-SENSE-AI (`v2.0.0`)

**Local-First Unified Neuro-Symbolic Super AI Platform** (MIT License)

`SPECIAL-SENSE-AI` v2.0.0 unifies the frontend workspace with:
- **`roshans-digital-brain`** → `backend/` FastAPI modular monolith
- **`Common-Sense-AI`** → `backend/reasoning/` (*Manas*, *Buddhi-Gate*, *Chitta-Store*)
- **`TernaryCausalKernel`** → `backend/causal_kernel/` (Kleene $K_3$ three-valued paraconsistent logic + Pearl back-door causal gating)
- **20-Division Model Registry & Intelligence Router** → `backend/registry/` & `backend/router/`
- **Action-Risk Governance & Audit** → `backend/governance/`
- **12-Stage / 207-Topic Master Syllabus RAG & Training Pipeline** → `backend/rag/` & `training/`

---

## Architecture (9 Core Systems & 20 Specialist Divisions)

1. **Frontend UI (`src/`)**: React 19 + TypeScript + Vite (Web PWA / Electron / Capacitor) with Markdown tables, syntax-highlighted code blocks with Copy, inline math, offline `mermaid` diagrams, Division Auto-Router pill, Registry & Governance modal, and Master Syllabus quick menu.
2. **API Gateway (`backend/main.py`)**: `/health`, `/api/chat`, `/api/registry`, `/api/router/select`, `/api/governance/audit`, `/api/usage`, `/api/syllabus`, `/api/rag/search`, `/api/causal/verify`, `/api/chitta`.
3. **Manas (`backend/reasoning/manas.py`)**: Sensory & intent framing layer.
4. **Buddhi-Gate (`backend/reasoning/buddhi_gate.py`)**: Discernment, safety priors, and uncertainty flagging.
5. **Chitta-Store (`backend/reasoning/chitta_store.py`)**: Persistent local memory and syllabus mastery tracking.
6. **TernaryCausalKernel (`backend/causal_kernel/`)**: Kleene $K_3$ (`1 True`, `0 False`, `⊥ Indeterminate`) + Pearl back-door identifiability to prevent causal hallucinations.
7. **20-Division Model Registry (`backend/registry/`)**: Covers Divisions `01` (General Intelligence) through `20` (Verification & Governance). Verified local Ollama models (`master-tutor:latest`, `qwen2.5:1.5b`) are active; BYOK cloud adapters (`gemini`, `groq`, `openrouter`, `openai`, `anthropic`) remain `unconfigured` until a key is supplied.
8. **Intelligence Router (`backend/router/`)**: Scores models by division match, modality, privacy/local preference, availability, latency, and cost, with automatic fallback to local Ollama.
9. **Governance Engine (`backend/governance/`)**: Auto-allows read-only research, tutoring, coding drafts, and paper/testnet simulations; **hard-requires explicit human approval** for live trades, transfers, wallet signatures, withdrawals, or destructive actions.

---

## 12-Stage Master Syllabus (207 Topics · 14-Point Format)

- **Stage 1**: Understanding the Global Internet (15 topics)
- **Stage 2**: Understanding the Digital Technology Stack (19 topics)
- **Stage 3**: Artificial Intelligence and Automation (20 topics)
- **Stage 4**: Blockchain and Web3 (18 topics)
- **Stage 5**: Digital Business Models and Monetization (20 topics)
- **Stage 6**: Building Our First Digital Products and Businesses (20 topics)
- **Stage 7**: Media, Content and Audience Networks (16 topics)
- **Stage 8**: Marketplaces and Digital Platforms (15 topics)
- **Stage 9**: Building Our Own Technology Infrastructure (18 topics)
- **Stage 10**: Employment, Education and Entrepreneurship Network (15 topics)
- **Stage 11**: International Business and Global Expansion (16 topics)
- **Stage 12**: Integrating the Complete Digital Ecosystem (15 topics)

---

## Quick Start (Local)

### One-Click Launcher (Windows PowerShell)
```powershell
.\start-all.ps1
```
Opens:
- **Frontend UI**: `http://localhost:3000`
- **Backend API**: `http://127.0.0.1:8080`
- **Ollama LLM**: `http://127.0.0.1:11434`

### Manual Startup
```powershell
# 1. Start Ollama with CORS enabled
$env:OLLAMA_ORIGINS="*"; ollama serve

# 2. Start FastAPI backend
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8080

# 3. Start Vite frontend
npm run dev
```

### Optional: BYOK Cloud APIs & Colab T4 QLoRA Training
- **BYOK Cloud APIs**: Configure your Gemini, Groq, OpenRouter, OpenAI, or Anthropic key in **Settings** inside the app (keys stay local; cloud calls automatically fall back to local Ollama if unconfigured or offline).
- **Cloud Fine-Tuning**: On CPU-only machines, open `training/train_colab_unsloth.ipynb` in Google Colab (free T4 GPU), upload `training/dataset_all.jsonl`, export the `Q4_K_M` `.gguf`, and register it in Ollama with `ollama create master-tutor -f training/Modelfile`.

---

## Verification
```powershell
python -m pytest backend/tests/test_backend.py -v
npm run lint
npm test
npm run build
```

## License
MIT License — see [LICENSE](LICENSE).
