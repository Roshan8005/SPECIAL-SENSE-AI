"""
Manas (Perception & Intent Framing Layer) merged from Common-Sense-AI.
Parses raw user stimuli, extracts intent, domain cues, and uncertainty markers.
"""

from dataclasses import dataclass, field
import re
from typing import List


@dataclass
class SensoryFrame:
    raw_input: str
    normalized_intent: str
    domain: str
    urgency: str
    detected_cues: List[str] = field(default_factory=list)
    has_causal_claim: bool = False


class ManasPerception:
    """Multi-modal sensory & intent parser (Manas)."""

    CAUSAL_PATTERNS = re.compile(
        r"\b(causes?|caused by|leads? to|proves?|always|never|100%|guarantees?|cures?)\b",
        re.IGNORECASE,
    )
    CLINICAL_PATTERNS = re.compile(
        r"\b(ct|mri|x-ray|radiograph|ultrasound|dicom|lesion|nodule|fracture|stroke|triage|diagnosis)\b",
        re.IGNORECASE,
    )
    SYLLABUS_PATTERNS = re.compile(
        r"\b(stage\s*\d+|topic|syllabus|14-point|quiz|teach|curriculum|master)\b",
        re.IGNORECASE,
    )

    def perceive(self, stimulus: str) -> SensoryFrame:
        cleaned = " ".join(stimulus.strip().split())
        cues: List[str] = []

        domain = "general"
        if self.CLINICAL_PATTERNS.search(cleaned):
            domain = "clinical_imaging"
            cues.append("clinical_terminology")
        elif self.SYLLABUS_PATTERNS.search(cleaned):
            domain = "master_syllabus"
            cues.append("syllabus_learning")

        has_causal = bool(self.CAUSAL_PATTERNS.search(cleaned))
        if has_causal:
            cues.append("causal_assertion")

        urgency = "high" if any(k in cleaned.lower() for k in ("emergency", "stat", "critical", "stop vehicle")) else "normal"

        return SensoryFrame(
            raw_input=stimulus,
            normalized_intent=cleaned,
            domain=domain,
            urgency=urgency,
            detected_cues=cues,
            has_causal_claim=has_causal,
        )
