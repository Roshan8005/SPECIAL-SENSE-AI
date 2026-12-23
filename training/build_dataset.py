"""
Build chat JSONL training datasets from training/master_syllabus.json.
Outputs:
- training/dataset_stage1.jsonl (Stage 1: 15 topics, 14-point template)
- training/dataset_all.jsonl    (All 12 stages, 207 topics)
"""

import json
from pathlib import Path
from typing import Dict, List


SYSTEM_PROMPT = (
    "You are master-tutor (Special Sense AI), a neuro-symbolic tutor grounded in "
    "Manas (perception), Buddhi-Gate (discernment), Chitta-Store (memory), and Kleene K3 "
    "causal uncertainty logic. Always teach topics using the 14-point topic template, "
    "include clearly labelled Mermaid diagrams for point #6, and flag unverified causal claims as ⊥ (Indeterminate)."
)


def format_14_point_response(topic: Dict, stage_title: str, points: List[str]) -> str:
    tid = topic["id"]
    title = topic["title"]
    sections = [
        f"## Topic {tid}: {title}\n*Stage {topic['stage']} — {stage_title}*\n",
        f"### {points[0]}\n{title} explained from first principles for an absolute beginner: it solves a concrete coordination, reliability, or value-delivery problem in {stage_title}.",
        f"### {points[1]}\nKey concepts and terminology for {title}, including core definitions, actors, and operational context within {stage_title}.",
        f"### {points[2]}\n{title} evolved to overcome manual bottlenecks, fragility, and scaling limits in earlier systems.",
        f"### {points[3]}\n1. Input/request enters the system.\n2. Core rules/protocols process it.\n3. Output is verified and delivered.\n4. State/metrics are recorded.",
        f"### {points[4]}\nInternal architecture separates control plane, execution/data plane, and verification/observability layers.",
        f"### {points[5]}\n```mermaid\nflowchart LR\n  A[Input / User] --> B[Manas Framing]\n  B --> C[{title}]\n  C --> D{{Buddhi-Gate Check}}\n  D -->|Verified| E[Output / Action]\n  D -->|Uncertain| F[Flag Assumptions]\n```",
        f"### {points[6]}\nPrimary standards, categories, and protocols governing {title}.",
        f"### {points[7]}\nReal-world production systems and companies that implement {title} at scale.",
        f"### {points[8]}\nCommon open-source and commercial tools, software, and technologies used for {title}.",
        f"### {points[9]}\nTradeoffs: strengths, limitations, and practical alternatives depending on scale and budget.",
        f"### {points[10]}\nSecurity, privacy, and common failure modes (plus Kleene K3 = ⊥ uncertainty checks when evidence is incomplete).",
        f"### {points[11]}\nHands-on exercise: design and test a minimal working prototype of {title} locally.",
        f"### {points[12]}\nMastery check: (1) Explain {title} simply; (2) Trace the step-by-step flow; (3) Identify 2 failure modes.",
        f"### {points[13]}\nOfficial specifications, RFCs/standards, and primary engineering documentation for {title}.",
    ]
    return "\n\n".join(sections)


def build_records(syllabus: Dict, stage_filter: int | None = None) -> List[Dict]:
    points = syllabus["fourteen_point_format"]
    records: List[Dict] = []
    for stage in syllabus["stages"]:
        if stage_filter is not None and stage["stage"] != stage_filter:
            continue
        for topic in stage["topics"]:
            user_prompt = (
                f"Teach me Topic {topic['id']}: {topic['title']} from Stage {stage['stage']} "
                f"({stage['title']}) using the 14-point topic template."
            )
            assistant_reply = format_14_point_response(topic, stage["title"], points)
            records.append(
                {
                    "messages": [
                        {"role": "system", "content": SYSTEM_PROMPT},
                        {"role": "user", "content": user_prompt},
                        {"role": "assistant", "content": assistant_reply},
                    ]
                }
            )
    return records


def main() -> None:
    base = Path(__file__).resolve().parent
    syllabus = json.loads((base / "master_syllabus.json").read_text(encoding="utf-8"))

    stage1 = build_records(syllabus, stage_filter=1)
    all_records = build_records(syllabus)

    (base / "dataset_stage1.jsonl").write_text(
        "\n".join(json.dumps(r, ensure_ascii=False) for r in stage1) + "\n",
        encoding="utf-8",
    )
    (base / "dataset_all.jsonl").write_text(
        "\n".join(json.dumps(r, ensure_ascii=False) for r in all_records) + "\n",
        encoding="utf-8",
    )
    print(f"Wrote dataset_stage1.jsonl ({len(stage1)} rows) and dataset_all.jsonl ({len(all_records)} rows)")


if __name__ == "__main__":
    main()
