# Model Evaluation Framework

## 1. Selection & Scoring Criteria (`IntelligenceRouter`)
Candidate models in `backend/registry/model_registry.json` are scored per task on:
1. **Division Match** (primary division `+40`, secondary division `+25`)
2. **Modality Support** (`text`, `code`, `mermaid`, `vision` `+15`)
3. **Local / Privacy Preference** (`sovereign_local` `+20` when `prefer_local=True`)
4. **Availability** (only `status: "active"` and `enabled: true`, or explicitly keyed BYOK cloud)
5. **Latency & Cost Tie-Breaker** (lower `latency_ms_est` and `free_local` cost tier)

## 2. Independent Verification
- **Symbolic & Causal Gate**: `BuddhiGate` + `TernaryCausalKernel` evaluates causal assertions independently of the generator model.
- **Automated Regression Suite**:
  - `backend/tests/test_backend.py` (`pytest`): Kleene $K_3$, Pearl identifiability, *Manas*/*Buddhi-Gate*/*Chitta-Store*, 207-topic `SyllabusRAG`, `ModelRegistry`, `IntelligenceRouter` fallback, `GovernanceEngine` approval gate, and FastAPI endpoints.
  - `src/lib/aiEngine.test.ts` (`tsx --test`), `tsc --noEmit`, and `vite build`.
