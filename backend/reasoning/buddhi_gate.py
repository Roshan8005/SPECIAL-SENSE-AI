"""
Buddhi-Gate (Discernment & Safety Layer) merged from Common-Sense-AI
and integrated with TernaryCausalKernel (Kleene K3).
"""

from dataclasses import dataclass, field
from typing import Any, Dict, List, Optional, Set

from backend.causal_kernel.ternary_kernel import TernaryCausalKernel
from backend.causal_kernel.ternary_logic import TernaryState
from backend.reasoning.chitta_store import ChittaStore
from backend.reasoning.manas import SensoryFrame


@dataclass
class DiscernmentResult:
    verdict: str  # "ALLOW" | "CAUTION_UNCERTAIN" | "BLOCK"
    k3_state: str
    reason: str
    safety_notes: List[str] = field(default_factory=list)
    matched_memory: Optional[Dict[str, Any]] = None


class BuddhiGate:
    """Discernment & causal-uncertainty gate (Buddhi)."""

    def __init__(
        self,
        chitta: ChittaStore | None = None,
        causal_kernel: TernaryCausalKernel | None = None,
    ):
        self.chitta = chitta or ChittaStore()
        self.causal_kernel = causal_kernel or TernaryCausalKernel()

    def evaluate(
        self,
        frame: SensoryFrame,
        premises: Optional[List[Dict[str, Any]]] = None,
        observed_context: Optional[Set[str]] = None,
    ) -> DiscernmentResult:
        notes: List[str] = []

        # 1. Check Chitta-Store common-sense & safety priors
        key = frame.normalized_intent.lower().replace(" ", "_")
        matched = self.chitta.lookup_common_sense(key)
        if matched:
            notes.append(f"Chitta prior matched: {matched['prediction']}")

        # 2. Clinical safety disclaimer check
        if frame.domain == "clinical_imaging":
            notes.append(
                "Clinical imaging context: educational/decision-support only; verify with board-certified radiologist."
            )

        # 3. Causal identifiability check via TernaryCausalKernel (Kleene K3)
        if premises:
            k3 = self.causal_kernel.verify_premise_chain(
                premises, observed_context or set()
            )
            if k3 == TernaryState.FALSE:
                return DiscernmentResult(
                    verdict="BLOCK",
                    k3_state=repr(k3),
                    reason="Contradicts verified causal axioms.",
                    safety_notes=notes,
                    matched_memory=matched,
                )
            if k3 == TernaryState.INDETERMINATE:
                notes.append(
                    "Causal claim has unobserved confounders or missing evidence (Kleene K3 = ⊥). Flag uncertainty instead of guessing."
                )
                return DiscernmentResult(
                    verdict="CAUTION_UNCERTAIN",
                    k3_state=repr(k3),
                    reason="Unidentifiable causal premise; uncertainty must be surfaced.",
                    safety_notes=notes,
                    matched_memory=matched,
                )

        if frame.has_causal_claim and not premises:
            notes.append(
                "Causal language detected without explicit observed premises (K3 = ⊥). Instruct model to qualify uncertainty."
            )
            return DiscernmentResult(
                verdict="CAUTION_UNCERTAIN",
                k3_state=repr(TernaryState.INDETERMINATE),
                reason="Unverified causal assertion; qualify assumptions and confounders.",
                safety_notes=notes,
                matched_memory=matched,
            )

        return DiscernmentResult(
            verdict="ALLOW",
            k3_state=repr(TernaryState.TRUE),
            reason="Grounded and safe to proceed.",
            safety_notes=notes,
            matched_memory=matched,
        )
