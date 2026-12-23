"""
SPECIAL-SENSE-AI Unified FastAPI Backend (LIGHTBRINGER Modular Monolith)
Merges:
- roshans-digital-brain (FastAPI core)
- Common-Sense-AI (Manas, Buddhi-Gate, Chitta-Store)
- TernaryCausalKernel (Kleene K3 + Pearl Back-Door Causal Gating)
- 20-Division Model Registry + Intelligence Router + Action-Risk Governance
- Master Syllabus RAG + Ollama / BYOK LLM Router
"""

import os
import sys
import time
from typing import Any, Dict, List, Optional

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

from backend.causal_kernel import CausalGraph, TernaryCausalKernel
from backend.governance import GovernanceEngine
from backend.providers import LLMRouter
from backend.rag import SyllabusRAG
from backend.reasoning import BuddhiGate, ChittaStore, ManasPerception
from backend.registry import ModelRegistry
from backend.router import IntelligenceRouter

app = FastAPI(
    title="SPECIAL-SENSE-AI Unified Backend",
    description=(
        "Local-first neuro-symbolic AI platform with 20-Division Model Registry, "
        "Intelligence Router, Manas/Buddhi-Gate/Chitta-Store, Kleene K3 Causal Kernel, "
        "Governance Audit Gate, and Master Syllabus RAG."
    ),
    version="2.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

chitta_store = ChittaStore()
causal_graph = CausalGraph()
causal_kernel = TernaryCausalKernel(causal_graph)
manas = ManasPerception()
buddhi_gate = BuddhiGate(chitta=chitta_store, causal_kernel=causal_kernel)
syllabus_rag = SyllabusRAG()
llm_router = LLMRouter()
model_registry = ModelRegistry()
intelligence_router = IntelligenceRouter(registry=model_registry)
governance_engine = GovernanceEngine()


class ChatRequest(BaseModel):
    prompt: Optional[str] = None
    message: Optional[str] = None
    history: List[Dict[str, str]] = Field(default_factory=list)
    mode: str = "buddhi"  # standard | manas | buddhi | chitta
    division: Optional[str] = "auto"
    provider: Optional[str] = None
    model: Optional[str] = None
    temperature: float = 0.3
    api_key: Optional[str] = None
    use_rag: bool = True
    prefer_local: bool = True
    human_approved: bool = False
    premises: Optional[List[Dict[str, Any]]] = None
    observed_context: List[str] = Field(default_factory=list)


class RouterSelectRequest(BaseModel):
    prompt: str
    division: Optional[str] = "auto"
    modality: str = "text"
    prefer_local: bool = True
    preferred_provider: Optional[str] = None
    preferred_model: Optional[str] = None
    has_byok_key: bool = False


class CausalVerifyRequest(BaseModel):
    candidate_answer: str
    premises: List[Dict[str, Any]]
    observed_context: List[str] = Field(default_factory=list)


class ProgressRequest(BaseModel):
    topic_id: str
    next_topic_id: Optional[str] = None


class MemoryRequest(BaseModel):
    title: str
    content: str
    enabled: bool = True


@app.get("/health")
async def health() -> Dict[str, Any]:
    ollama = llm_router.ollama_status()
    return {
        "status": "ok",
        "service": "special-sense-ai-backend",
        "version": "2.1.0",
        "syllabus_topics": syllabus_rag.data.get("total_topics", 0),
        "divisions_count": len(model_registry.list_divisions()),
        "active_models": len(model_registry.list_models(include_unconfigured=False)),
        "ollama": ollama,
    }


@app.get("/api/registry")
async def get_registry(include_unconfigured: bool = True) -> Dict[str, Any]:
    return {
        "schema_version": model_registry.data.get("schema_version", "1.0.0"),
        "divisions": model_registry.list_divisions(),
        "models": model_registry.list_models(include_unconfigured=include_unconfigured),
    }


@app.post("/api/router/select")
async def select_route(req: RouterSelectRequest) -> Dict[str, Any]:
    risk = governance_engine.classify_action(req.prompt)
    decision = intelligence_router.select_model(
        prompt=req.prompt,
        division=req.division,
        modality=req.modality,
        prefer_local=req.prefer_local,
        preferred_provider=req.preferred_provider,
        preferred_model=req.preferred_model,
        has_byok_key=req.has_byok_key,
    )
    return {
        "division": decision.division,
        "selected_model": decision.selected_model,
        "score": decision.score,
        "fallback_used": decision.fallback_used,
        "fallback_reason": decision.fallback_reason,
        "verifier": decision.verifier_model,
        "candidates_considered": decision.candidates_considered,
        "governance": risk.__dict__,
    }


@app.get("/api/governance/audit")
async def get_governance_audit(limit: int = 50) -> Dict[str, Any]:
    return {"records": governance_engine.read_audit(limit=limit)}


@app.get("/api/usage")
async def get_usage(limit: int = 50) -> Dict[str, Any]:
    return governance_engine.read_usage(limit=limit)


@app.get("/api/syllabus")
async def get_syllabus() -> Dict[str, Any]:
    return {
        "syllabus": syllabus_rag.data,
        "progress": chitta_store.get_syllabus_progress(),
    }


@app.post("/api/syllabus/progress")
async def update_syllabus_progress(req: ProgressRequest) -> Dict[str, Any]:
    prog = chitta_store.mark_topic_completed(req.topic_id, req.next_topic_id)
    return {"progress": prog}


@app.get("/api/rag/search")
async def search_syllabus(q: str = Query(..., min_length=1), top_k: int = 4) -> Dict[str, Any]:
    return {"query": q, "results": syllabus_rag.search(q, top_k=top_k)}


@app.get("/api/chitta")
async def get_chitta() -> Dict[str, Any]:
    return {
        "memories": chitta_store.list_memories(),
        "progress": chitta_store.get_syllabus_progress(),
    }


@app.post("/api/chitta/memories")
async def add_chitta_memory(req: MemoryRequest) -> Dict[str, Any]:
    return {"memory": chitta_store.add_memory(req.title, req.content, req.enabled)}


@app.post("/api/causal/verify")
async def verify_causal(req: CausalVerifyRequest) -> Dict[str, Any]:
    return causal_kernel.filter_response(
        req.candidate_answer, req.premises, set(req.observed_context)
    )


@app.post("/api/chat")
async def unified_chat(req: ChatRequest) -> Dict[str, Any]:
    t0 = time.perf_counter()
    prompt_text = (req.prompt or req.message or "").strip()
    if not prompt_text:
        raise HTTPException(status_code=422, detail="Either 'prompt' or 'message' is required.")

    # 1. Governance action-risk gate
    risk = governance_engine.classify_action(prompt_text, human_approved=req.human_approved)
    if risk.approval_required:
        governance_engine.log_audit(
            {
                "action": "chat_blocked_approval_required",
                "risk_level": risk.risk_level,
                "flags": risk.flags,
                "prompt_preview": prompt_text[:120],
            }
        )
        return {
            "content": f"[Governance Gate — Human Approval Required]: {risk.reason}",
            "governance": risk.__dict__,
            "manas": None,
            "buddhi": None,
            "routing": None,
            "rag_hits": [],
        }

    # 2. Manas perception + Buddhi-Gate / TernaryCausalKernel verification
    frame = manas.perceive(prompt_text)
    discernment = buddhi_gate.evaluate(
        frame,
        premises=req.premises,
        observed_context=set(req.observed_context) if req.observed_context else None,
    )

    if discernment.verdict == "BLOCK":
        governance_engine.log_audit(
            {
                "action": "chat_blocked_buddhi",
                "k3_state": discernment.k3_state,
                "reason": discernment.reason,
            }
        )
        return {
            "content": f"[Buddhi-Gate Blocked | K3={discernment.k3_state}]: {discernment.reason}",
            "governance": risk.__dict__,
            "manas": frame.__dict__,
            "buddhi": {
                "verdict": discernment.verdict,
                "k3_state": discernment.k3_state,
                "reason": discernment.reason,
                "safety_notes": discernment.safety_notes,
            },
            "routing": None,
            "rag_hits": [],
        }

    # 3. Intelligence Router selects model from 20-Division Registry
    route = intelligence_router.select_model(
        prompt=prompt_text,
        division=req.division,
        prefer_local=req.prefer_local,
        preferred_provider=req.provider,
        preferred_model=req.model,
        has_byok_key=bool(req.api_key),
    )
    chosen_provider = route.selected_model["provider"]
    chosen_model = route.selected_model["model_id"]

    # 4. Master Syllabus RAG + Chitta-Store memory context
    rag_hits = syllabus_rag.search(prompt_text, top_k=3) if req.use_rag else []
    rag_context = ""
    if rag_hits:
        lines = [
            f"- [{h['id']}] {h['title']} (Stage {h['stage']}: {h['stage_title']})"
            for h in rag_hits
        ]
        rag_context = "Relevant Master Syllabus topics:\n" + "\n".join(lines)

    memories = [m for m in chitta_store.list_memories() if m.get("enabled", True)]
    mem_context = ""
    if memories and req.mode in ("buddhi", "chitta"):
        mem_context = "Active Chitta-Store memories:\n" + "\n".join(
            f"- {m['title']}: {m['content']}" for m in memories[:8]
        )

    system_parts = [
        "You are Special Sense AI (master-tutor), a local-first neuro-symbolic AI tutor and assistant.",
        f"Division: {route.division} | Mode: {req.mode.upper()} | Manas domain: {frame.domain} | Buddhi K3 state: {discernment.k3_state}.",
    ]
    if discernment.verdict == "CAUTION_UNCERTAIN":
        system_parts.append(
            "IMPORTANT (Kleene K3 = ⊥): The query involves causal or uncertain claims. "
            "Explicitly state assumptions, unobserved confounders, and what cannot be concluded instead of guessing."
        )
    if discernment.safety_notes:
        system_parts.append("Safety notes: " + " | ".join(discernment.safety_notes))
    if rag_context:
        system_parts.append(rag_context)
    if mem_context:
        system_parts.append(mem_context)

    messages: List[Dict[str, str]] = [{"role": "system", "content": "\n\n".join(system_parts)}]
    for msg in req.history[-10:]:
        if msg.get("role") in ("user", "assistant") and msg.get("content"):
            messages.append({"role": msg["role"], "content": msg["content"]})
    messages.append({"role": "user", "content": prompt_text})

    # 5. Execute LLM call with automatic local Ollama fallback if cloud fails
    fallback_used = route.fallback_used
    fallback_reason = route.fallback_reason
    try:
        res = llm_router.chat(
            messages=messages,
            provider=chosen_provider,
            model=chosen_model,
            temperature=req.temperature,
            api_key=req.api_key,
        )
    except Exception as exc:
        if chosen_provider != "ollama":
            fallback_used = True
            fallback_reason = f"Cloud provider '{chosen_provider}' failed ({exc}); fell back to local Ollama."
            res = llm_router.chat(
                messages=messages,
                provider="ollama",
                model="master-tutor:latest",
                temperature=req.temperature,
            )
            chosen_provider = "ollama"
            chosen_model = "master-tutor:latest"
        else:
            raise HTTPException(status_code=502, detail=f"LLM provider error: {exc}") from exc

    latency_ms = round((time.perf_counter() - t0) * 1000, 1)
    tokens_est = max(1, (len(prompt_text) + len(res["content"])) // 4)

    governance_engine.log_audit(
        {
            "action": "chat_completed",
            "division": route.division,
            "provider": chosen_provider,
            "model": chosen_model,
            "local_or_cloud": "local" if chosen_provider == "ollama" else "cloud",
            "k3_state": discernment.k3_state,
            "risk_level": risk.risk_level,
            "fallback_used": fallback_used,
        }
    )
    governance_engine.log_usage(
        {
            "division": route.division,
            "provider": chosen_provider,
            "model": chosen_model,
            "local_or_cloud": "local" if chosen_provider == "ollama" else "cloud",
            "cost_tier": "free_local" if chosen_provider == "ollama" else "paid_byok",
            "latency_ms": latency_ms,
            "tokens_est": tokens_est,
        }
    )

    return {
        "content": res["content"],
        "provider": res["provider"],
        "model": res["model"],
        "latency_ms": latency_ms,
        "tokens_est": tokens_est,
        "governance": risk.__dict__,
        "manas": frame.__dict__,
        "buddhi": {
            "verdict": discernment.verdict,
            "k3_state": discernment.k3_state,
            "reason": discernment.reason,
            "safety_notes": discernment.safety_notes,
        },
        "routing": {
            "division": route.division,
            "score": route.score,
            "local_or_cloud": "local" if chosen_provider == "ollama" else "cloud",
            "fallback_used": fallback_used,
            "fallback_reason": fallback_reason,
            "verifier": route.verifier_model,
        },
        "rag_hits": rag_hits,
    }


if __name__ == "__main__":
    import uvicorn

    port = int(os.environ.get("PORT", 8080))
    uvicorn.run("backend.main:app", host="0.0.0.0", port=port, reload=False)
