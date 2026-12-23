"""
Governance & Action-Risk Gate:
- Auto-allows: read-only research, syllabus tutoring, coding drafts, paper/testnet simulations.
- Hard-requires explicit human approval for: live trades, transfers, wallet signatures,
  withdrawals, or destructive actions. Never exposes private keys or withdrawal permissions.
- Logs audit events (backend/data/audit.jsonl) and usage metrics (backend/data/usage.jsonl).
"""

from dataclasses import dataclass, field
import json
from pathlib import Path
import re
import time
from typing import Any, Dict, List


HIGH_RISK_PATTERNS = re.compile(
    r"\b("
    r"live\s+(?:\w+\s+){0,3}(?:trade|order|swap|transfer)|execute\s+(?:a\s+)?live|"
    r"execute\s+trade|place\s+real\s+order|market\s+order\s+live|"
    r"withdraw|transfer\s+funds|send_transaction|sign\s+transaction|"
    r"wallet\s+signature|private\s+key|seed\s+phrase|"
    r"rm\s+-rf|drop\s+table|delete\s+repo|format\s+disk"
    r")\b",
    re.IGNORECASE,
)

PAPER_SAFE_PATTERNS = re.compile(
    r"\b(paper\s+trad|simulate|simulation|testnet|backtest|sandbox|read-only|research|syllabus)\b",
    re.IGNORECASE,
)


@dataclass
class RiskAssessment:
    risk_level: str  # "low" | "medium" | "high_approval_required"
    approval_required: bool
    auto_allowed: bool
    reason: str
    flags: List[str] = field(default_factory=list)


class GovernanceEngine:
    def __init__(self, data_dir: Path | None = None):
        self.data_dir = data_dir or (
            Path(__file__).resolve().parent.parent / "data"
        )
        self.data_dir.mkdir(parents=True, exist_ok=True)
        self.audit_path = self.data_dir / "audit.jsonl"
        self.usage_path = self.data_dir / "usage.jsonl"

    def classify_action(
        self, prompt: str, human_approved: bool = False
    ) -> RiskAssessment:
        flags: List[str] = []
        high_match = HIGH_RISK_PATTERNS.search(prompt)
        is_paper_safe = bool(PAPER_SAFE_PATTERNS.search(prompt))

        if high_match and not is_paper_safe:
            flags.append(f"restricted_action:{high_match.group(0).lower()}")
            if not human_approved:
                return RiskAssessment(
                    risk_level="high_approval_required",
                    approval_required=True,
                    auto_allowed=False,
                    reason=(
                        "Explicit human approval is required for live trades, transfers, "
                        "wallet signatures, withdrawals, or destructive actions. "
                        "Private keys and withdrawal permissions are never exposed to LLMs."
                    ),
                    flags=flags,
                )
            return RiskAssessment(
                risk_level="high_approval_required",
                approval_required=False,
                auto_allowed=True,
                reason="High-risk action explicitly approved by human operator.",
                flags=flags,
            )

        if is_paper_safe:
            flags.append("paper_or_testnet_safe")

        return RiskAssessment(
            risk_level="low",
            approval_required=False,
            auto_allowed=True,
            reason="Auto-allowed (read-only research, tutoring, coding draft, or paper/testnet simulation).",
            flags=flags,
        )

    def log_audit(self, event: Dict[str, Any]) -> None:
        record = {"ts": time.time(), **event}
        with self.audit_path.open("a", encoding="utf-8") as f:
            f.write(json.dumps(record, ensure_ascii=False) + "\n")

    def log_usage(self, event: Dict[str, Any]) -> None:
        record = {"ts": time.time(), **event}
        with self.usage_path.open("a", encoding="utf-8") as f:
            f.write(json.dumps(record, ensure_ascii=False) + "\n")

    def read_audit(self, limit: int = 50) -> List[Dict[str, Any]]:
        if not self.audit_path.exists():
            return []
        lines = self.audit_path.read_text(encoding="utf-8").splitlines()
        return [json.loads(l) for l in lines[-limit:] if l.strip()]

    def read_usage(self, limit: int = 50) -> Dict[str, Any]:
        if not self.usage_path.exists():
            return {"records": [], "total_requests": 0, "total_tokens_est": 0}
        lines = self.usage_path.read_text(encoding="utf-8").splitlines()
        records = [json.loads(l) for l in lines[-limit:] if l.strip()]
        total_tokens = sum(r.get("tokens_est", 0) for r in records)
        return {
            "records": records,
            "total_requests": len(records),
            "total_tokens_est": total_tokens,
        }
