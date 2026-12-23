"""
Intelligence Router: scores candidate models per task using division match,
modality, privacy/local preference, availability, latency, and cost.
Includes automatic fallback to local Ollama when cloud keys are missing or fail.
"""

from dataclasses import dataclass, field
from typing import Any, Dict, List, Optional

from backend.registry.registry import ModelRegistry


@dataclass
class RouteDecision:
    selected_model: Dict[str, Any]
    division: str
    score: float
    fallback_used: bool = False
    fallback_reason: Optional[str] = None
    verifier_model: str = "BuddhiGate+TernaryCausalKernel"
    candidates_considered: List[Dict[str, Any]] = field(default_factory=list)


class IntelligenceRouter:
    def __init__(self, registry: ModelRegistry | None = None):
        self.registry = registry or ModelRegistry()

    @staticmethod
    def infer_division(prompt: str, requested_division: Optional[str] = None) -> str:
        if requested_division and requested_division != "auto":
            return requested_division
        p = prompt.lower()
        if any(k in p for k in ("syllabus", "14-point", "topic ", "stage ", "quiz me", "teach me")):
            return "02_master_syllabus_tutor"
        if any(k in p for k in ("code", "python", "typescript", "react", "bug", "fastapi", "sql", "api")):
            return "03_software_engineering"
        if any(k in p for k in ("causal", "kleene", "k3", "confounder", "pearl", "identifiable")):
            return "05_causal_reasoning"
        if any(k in p for k in ("ct ", "mri", "radiology", "dicom", "x-ray", "lesion")):
            return "06_clinical_radiology"
        if any(k in p for k in ("security", "auth", "xss", "csrf", "privacy", "encryption", "tls")):
            return "09_cybersecurity"
        if any(k in p for k in ("trade", "portfolio", "paper trading", "stock", "crypto", "backtest")):
            return "12_finance_paper_trading"
        if any(k in p for k in ("blockchain", "solidity", "smart contract", "web3", "testnet", "wallet")):
            return "13_web3_testnet"
        if any(k in p for k in ("verify", "audit", "governance", "fact check", "hallucination")):
            return "20_verification_governance"
        return "01_general_intelligence"

    def select_model(
        self,
        prompt: str,
        division: Optional[str] = None,
        modality: str = "text",
        prefer_local: bool = True,
        preferred_provider: Optional[str] = None,
        preferred_model: Optional[str] = None,
        has_byok_key: bool = False,
    ) -> RouteDecision:
        target_div = self.infer_division(prompt, division)
        models = self.registry.list_models(include_unconfigured=True)

        fallback_used = False
        fallback_reason: Optional[str] = None

        # Check if user explicitly requested a cloud provider without a key
        if preferred_provider and preferred_provider not in ("ollama", "local") and not has_byok_key:
            fallback_used = True
            fallback_reason = (
                f"Cloud provider '{preferred_provider}' has no BYOK API key configured; "
                "falling back to local Ollama model."
            )

        scored: List[tuple[float, Dict[str, Any]]] = []
        for m in models:
            is_local = m.get("local_or_cloud") == "local"
            is_available = (m.get("status") == "active" and m.get("enabled")) or (
                not is_local and has_byok_key and preferred_provider == m.get("provider")
            )
            if not is_available:
                continue

            score = 0.0
            if m.get("division") == target_div:
                score += 40.0
            elif target_div in m.get("divisions", []):
                score += 25.0

            if modality in m.get("modalities", []):
                score += 15.0
            if prefer_local and is_local:
                score += 20.0
            if preferred_model and m.get("model_id") == preferred_model:
                score += 30.0
            if m.get("role") == "primary":
                score += 10.0

            # Lower latency and free local cost get small tie-break bonus
            score += max(0.0, 5.0 - (m.get("latency_ms_est", 2000) / 1000.0))
            if m.get("cost_tier") == "free_local":
                score += 5.0

            scored.append((score, m))

        if not scored:
            # Hard fallback to first local model in registry
            local_models = [m for m in models if m.get("local_or_cloud") == "local"]
            if not local_models:
                raise RuntimeError("No active local or configured cloud models available in ModelRegistry.")
            chosen = local_models[0]
            fallback_used = True
            fallback_reason = fallback_reason or "No matching configured model; routed to default local model."
            return RouteDecision(
                selected_model=chosen,
                division=target_div,
                score=0.0,
                fallback_used=fallback_used,
                fallback_reason=fallback_reason,
                candidates_considered=[{"id": chosen["id"], "model_id": chosen["model_id"], "score": 0.0}],
            )

        scored.sort(key=lambda x: x[0], reverse=True)
        best_score, best_model = scored[0]
        return RouteDecision(
            selected_model=best_model,
            division=target_div,
            score=round(best_score, 2),
            fallback_used=fallback_used,
            fallback_reason=fallback_reason,
            candidates_considered=[
                {"id": m["id"], "model_id": m["model_id"], "score": round(s, 2)}
                for s, m in scored[:4]
            ],
        )
