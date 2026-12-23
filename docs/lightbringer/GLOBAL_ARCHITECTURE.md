# Global Architecture — Modular Monolith (v2.1)

## 1. End-to-End Request Lifecycle
`Task Submitted (UI) → Manas Perception → Governance Action-Risk Gate → Intelligence Router (20-Division Registry) → Local Ollama / BYOK Cloud → Buddhi-Gate + TernaryCausalKernel (Kleene K3) → Audit & Usage Log → UI Response with Verification Metadata`

## 2. Core Layers (`backend/`)
| Layer | Module | Responsibility |
|---|---|---|
| API Gateway | `backend/main.py` | FastAPI endpoints (`/health`, `/api/chat`, `/api/registry`, `/api/router/select`, `/api/governance/audit`, `/api/usage`, `/api/syllabus`, `/api/rag/search`, `/api/causal/verify`, `/api/chitta`) |
| Perception | `backend/reasoning/manas.py` | Domain classification, intent normalization, causal cue detection |
| Discernment | `backend/reasoning/buddhi_gate.py` | Safety priors, clinical disclaimers, Kleene $K_3$ uncertainty gating |
| Memory | `backend/reasoning/chitta_store.py` | Local JSON persistence for memories and syllabus progress |
| Causal Kernel | `backend/causal_kernel/` | Kleene $K_3$ algebra and Pearl back-door identifiability |
| Registry | `backend/registry/` | 20-Division catalog (`model_registry.json` + `registry.py`) |
| Router | `backend/router/intelligence_router.py` | Multi-factor scoring + automatic local Ollama fallback |
| Governance | `backend/governance/governance.py` | Risk classification, human-approval gate, `audit.jsonl`, `usage.jsonl` |
| RAG | `backend/rag/syllabus_store.py` | Zero-dependency BM25 retrieval over `training/master_syllabus.json` |
| Providers | `backend/providers/llm_router.py` | Ollama (`127.0.0.1:11434`) + BYOK adapters |

## 3. Scale-Out Interfaces
Local JSON/JSONL persistence (`backend/data/`) is encapsulated behind `ChittaStore`, `ModelRegistry`, `SyllabusRAG`, and `GovernanceEngine` so PostgreSQL/pgvector and Redis can be swapped in without changing API contracts.
