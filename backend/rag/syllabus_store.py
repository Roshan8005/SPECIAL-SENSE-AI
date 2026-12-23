"""
Zero-dependency local BM25/TF-IDF retrieval store for training/master_syllabus.json.
Runs fast on CPU-only hardware without heavy vector DB dependencies.
"""

from collections import Counter
import json
import math
from pathlib import Path
import re
from typing import Any, Dict, List, Optional


TOKEN_RE = re.compile(r"[a-z0-9_]+")


def _tokenize(text: str) -> List[str]:
    return TOKEN_RE.findall(text.lower())


class SyllabusRAG:
    def __init__(self, syllabus_path: Path | None = None):
        root = Path(__file__).resolve().parent.parent.parent
        self.syllabus_path = syllabus_path or (root / "training" / "master_syllabus.json")
        self.data: Dict[str, Any] = {}
        self.docs: List[Dict[str, Any]] = []
        self._doc_freqs: Counter[str] = Counter()
        self._doc_tokens: List[Counter[str]] = []
        self._doc_lens: List[int] = []
        self._avg_len: float = 1.0
        self.reload()

    def reload(self) -> None:
        if not self.syllabus_path.exists():
            self.data = {"stages": [], "fourteen_point_format": [], "total_stages": 0, "total_topics": 0}
            self.docs = []
            return
        self.data = json.loads(self.syllabus_path.read_text(encoding="utf-8"))
        self.docs = []
        self._doc_freqs = Counter()
        self._doc_tokens = []
        self._doc_lens = []

        for stage in self.data.get("stages", []):
            stage_title = stage.get("title", "")
            for topic in stage.get("topics", []):
                doc = {
                    "id": topic["id"],
                    "stage": topic["stage"],
                    "stage_title": stage_title,
                    "title": topic["title"],
                    "summary": topic.get("summary", ""),
                    "key_concepts": topic.get("key_concepts", []),
                }
                text = f"{doc['id']} {stage_title} {doc['title']} {doc['summary']} {' '.join(doc['key_concepts'])}"
                tokens = _tokenize(text)
                counts = Counter(tokens)
                self.docs.append(doc)
                self._doc_tokens.append(counts)
                self._doc_lens.append(len(tokens))
                for tok in counts:
                    self._doc_freqs[tok] += 1

        self._avg_len = (sum(self._doc_lens) / len(self._doc_lens)) if self._doc_lens else 1.0

    def search(self, query: str, top_k: int = 4) -> List[Dict[str, Any]]:
        if not self.docs or not query.strip():
            return []
        q_tokens = _tokenize(query)
        if not q_tokens:
            return []

        n_docs = len(self.docs)
        k1, b = 1.5, 0.75
        scored = []
        for idx, doc in enumerate(self.docs):
            tf_map = self._doc_tokens[idx]
            dl = self._doc_lens[idx]
            score = 0.0
            for qt in q_tokens:
                if qt not in tf_map:
                    continue
                df = self._doc_freqs[qt]
                idf = math.log((n_docs - df + 0.5) / (df + 0.5) + 1.0)
                tf = tf_map[qt]
                denom = tf + k1 * (1.0 - b + b * (dl / self._avg_len))
                score += idf * ((tf * (k1 + 1.0)) / denom)
            if score > 0:
                scored.append((score, doc))

        scored.sort(key=lambda x: x[0], reverse=True)
        return [{**doc, "score": round(score, 4)} for score, doc in scored[:top_k]]

    def get_topic(self, topic_id: str) -> Optional[Dict[str, Any]]:
        for doc in self.docs:
            if doc["id"] == topic_id:
                return doc
        return None
