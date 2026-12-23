"""
Chitta-Store (Persistent Memory & Syllabus Progress Store)
Merged from Common-Sense-AI and roshans-digital-brain.
"""

import json
from pathlib import Path
from typing import Any, Dict, List


DEFAULT_COMMON_SENSE: Dict[str, Dict[str, str]] = {
    "ball_in_street": {
        "prediction": "Child may follow the ball into the road.",
        "action": "STOP VEHICLE IMMEDIATELY.",
        "urgency": "High",
    },
    "child_crying": {
        "prediction": "Potential hunger, pain, or fear.",
        "action": "Offer comfort and assess needs.",
        "urgency": "Medium",
    },
    "ice_on_road": {
        "prediction": "Friction is reduced; road is slippery.",
        "action": "Reduce speed and increase following distance.",
        "urgency": "High",
    },
}


class ChittaStore:
    """Local JSON-backed memory and Master Syllabus progress store."""

    def __init__(self, store_path: Path | None = None):
        self.store_path = store_path or (
            Path(__file__).resolve().parent.parent / "data" / "chitta_store.json"
        )
        self.store_path.parent.mkdir(parents=True, exist_ok=True)
        self._data = self._load()

    def _load(self) -> Dict[str, Any]:
        if self.store_path.exists():
            try:
                return json.loads(self.store_path.read_text(encoding="utf-8"))
            except Exception:
                pass
        return {
            "common_sense": dict(DEFAULT_COMMON_SENSE),
            "memories": [],
            "syllabus_progress": {
                "completed_topics": [],
                "current_stage": 1,
                "current_topic_id": "1.1",
            },
        }

    def _save(self) -> None:
        self.store_path.write_text(
            json.dumps(self._data, indent=2, ensure_ascii=False), encoding="utf-8"
        )

    def lookup_common_sense(self, key: str) -> Dict[str, str] | None:
        return self._data.get("common_sense", {}).get(key)

    def list_memories(self) -> List[Dict[str, Any]]:
        return list(self._data.get("memories", []))

    def add_memory(self, title: str, content: str, enabled: bool = True) -> Dict[str, Any]:
        item = {
            "id": f"mem_{len(self._data['memories']) + 1}",
            "title": title,
            "content": content,
            "enabled": enabled,
        }
        self._data["memories"].append(item)
        self._save()
        return item

    def get_syllabus_progress(self) -> Dict[str, Any]:
        return dict(self._data.get("syllabus_progress", {}))

    def mark_topic_completed(self, topic_id: str, next_topic_id: str | None = None) -> Dict[str, Any]:
        prog = self._data.setdefault(
            "syllabus_progress",
            {"completed_topics": [], "current_stage": 1, "current_topic_id": "1.1"},
        )
        if topic_id not in prog["completed_topics"]:
            prog["completed_topics"].append(topic_id)
        if next_topic_id:
            prog["current_topic_id"] = next_topic_id
            try:
                prog["current_stage"] = int(next_topic_id.split(".")[0])
            except Exception:
                pass
        self._save()
        return dict(prog)
