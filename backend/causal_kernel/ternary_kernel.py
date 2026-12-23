"""
The Ternary Causal Interceptor for LLM generation pipelines.
Catches hallucinated or unidentifiable causal claims and projects them to ⊥.
"""

from typing import Any, Dict, List, Set

from backend.causal_kernel.causal_graph import CausalGraph
from backend.causal_kernel.ternary_logic import KleeneEngine, TernaryState


class TernaryCausalKernel:
    def __init__(self, causal_graph: CausalGraph | None = None):
        self.graph = causal_graph or CausalGraph()
        self.engine = KleeneEngine()

    def verify_premise_chain(
        self, premises: List[Dict[str, Any]], observed_context: Set[str]
    ) -> TernaryState:
        """
        Validates a sequence of causal deductions against observed context.
        Each premise is a dict: {'treatment': str, 'outcome': str, 'explicit_truth': Optional[bool]}
        """
        current_state = TernaryState.TRUE

        for p in premises:
            treatment = p.get("treatment", "")
            outcome = p.get("outcome", "")
            explicit_val = p.get("explicit_truth")

            if explicit_val is False:
                premise_state = TernaryState.FALSE
            elif explicit_val is True:
                identifiable = self.graph.is_identifiable(
                    treatment, outcome, observed_context
                )
                premise_state = (
                    TernaryState.TRUE if identifiable else TernaryState.INDETERMINATE
                )
            else:
                premise_state = TernaryState.INDETERMINATE

            current_state = self.engine.conjunction(current_state, premise_state)
            if current_state == TernaryState.FALSE:
                break

        return current_state

    def filter_response(
        self,
        candidate_answer: str,
        premises: List[Dict[str, Any]],
        observed_context: Set[str],
    ) -> Dict[str, Any]:
        """
        Intercepts candidate model response and outputs either the confirmed answer
        or an explicit uncertainty/refusal notice with missing causal dependencies.
        """
        verdict = self.verify_premise_chain(premises, observed_context)

        if verdict == TernaryState.TRUE:
            return {
                "status": "CAUSALLY_GROUNDED",
                "state": repr(verdict),
                "output": candidate_answer,
            }
        if verdict == TernaryState.INDETERMINATE:
            missing = [
                p
                for p in premises
                if not self.graph.is_identifiable(
                    p.get("treatment", ""), p.get("outcome", ""), observed_context
                )
            ]
            return {
                "status": "HALLUCINATION_PREVENTED",
                "state": repr(verdict),
                "output": (
                    "[⊥ Indeterminate State]: Causal premises depend on unobserved "
                    "confounding factors or unverified evidence. Answer flagged to prevent hallucination."
                ),
                "missing_dependencies": missing,
            }
        return {
            "status": "REFUTED",
            "state": repr(verdict),
            "output": "[0 Refuted]: Proposition contradicts verified causal axioms.",
        }
