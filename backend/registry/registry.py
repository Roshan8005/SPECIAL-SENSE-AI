"""
Versioned Model Registry covering 20 Specialist Divisions.
Local verified models (master-tutor:latest, qwen2.5:1.5b) are active;
BYOK cloud adapters stay status="unconfigured" until an API key is supplied.
"""

import json
from pathlib import Path
from typing import Any, Dict, List, Optional

DIVISIONS: List[Dict[str, str]] = [
    {"id": "01_general_intelligence", "code": "01", "name": "General Intelligence"},
    {"id": "02_master_syllabus_tutor", "code": "02", "name": "Master Syllabus Tutor"},
    {"id": "03_software_engineering", "code": "03", "name": "Software Engineering"},
    {"id": "04_research_synthesis", "code": "04", "name": "Research & Literature Synthesis"},
    {"id": "05_causal_reasoning", "code": "05", "name": "Causal & Symbolic Reasoning"},
    {"id": "06_clinical_radiology", "code": "06", "name": "Clinical & Medical Imaging"},
    {"id": "07_data_analytics", "code": "07", "name": "Data Engineering & Analytics"},
    {"id": "08_mathematics_logic", "code": "08", "name": "Mathematics & Formal Logic"},
    {"id": "09_cybersecurity", "code": "09", "name": "Cybersecurity & Privacy"},
    {"id": "10_cloud_infrastructure", "code": "10", "name": "Cloud & Sovereign Infrastructure"},
    {"id": "11_product_strategy", "code": "11", "name": "Product & Business Strategy"},
    {"id": "12_finance_paper_trading", "code": "12", "name": "Quantitative Finance (Paper Mode)"},
    {"id": "13_web3_testnet", "code": "13", "name": "Blockchain & Web3 (Testnet Mode)"},
    {"id": "14_legal_compliance", "code": "14", "name": "Compliance & Licensing"},
    {"id": "15_media_content", "code": "15", "name": "Media & Technical Writing"},
    {"id": "16_multimodal_vision", "code": "16", "name": "Multimodal & Vision"},
    {"id": "17_voice_audio", "code": "17", "name": "Voice & Audio"},
    {"id": "18_workflow_automation", "code": "18", "name": "Workflow Automation & Agents"},
    {"id": "19_education_curriculum", "code": "19", "name": "Education & Curriculum Design"},
    {"id": "20_verification_governance", "code": "20", "name": "Verification & Governance"},
]


def _default_registry_data() -> Dict[str, Any]:
    return {
        "schema_version": "1.0.0",
        "divisions": DIVISIONS,
        "models": [
            {
                "id": "ollama-master-tutor",
                "provider": "ollama",
                "model_id": "master-tutor:latest",
                "division": "02_master_syllabus_tutor",
                "divisions": [
                    "01_general_intelligence",
                    "02_master_syllabus_tutor",
                    "05_causal_reasoning",
                    "19_education_curriculum",
                    "20_verification_governance",
                ],
                "role": "primary",
                "modalities": ["text", "code", "mermaid"],
                "context_window": 4096,
                "local_or_cloud": "local",
                "privacy_tier": "sovereign_local",
                "cost_tier": "free_local",
                "license_notes": "Qwen2.5-1.5B Apache-2.0 base + local Modelfile",
                "enabled": True,
                "status": "active",
                "latency_ms_est": 2500,
                "last_tested": "2026-12-24",
            },
            {
                "id": "ollama-qwen25-1.5b",
                "provider": "ollama",
                "model_id": "qwen2.5:1.5b",
                "division": "01_general_intelligence",
                "divisions": [
                    "01_general_intelligence",
                    "03_software_engineering",
                    "04_research_synthesis",
                    "07_data_analytics",
                    "08_mathematics_logic",
                    "09_cybersecurity",
                    "10_cloud_infrastructure",
                    "11_product_strategy",
                    "12_finance_paper_trading",
                    "13_web3_testnet",
                    "14_legal_compliance",
                    "15_media_content",
                    "18_workflow_automation",
                ],
                "role": "secondary",
                "modalities": ["text", "code"],
                "context_window": 4096,
                "local_or_cloud": "local",
                "privacy_tier": "sovereign_local",
                "cost_tier": "free_local",
                "license_notes": "Apache-2.0",
                "enabled": True,
                "status": "active",
                "latency_ms_est": 2200,
                "last_tested": "2026-12-24",
            },
            {
                "id": "byok-gemini-2.5-flash",
                "provider": "gemini",
                "model_id": "gemini-2.5-flash",
                "division": "04_research_synthesis",
                "divisions": ["01_general_intelligence", "04_research_synthesis", "16_multimodal_vision"],
                "role": "secondary",
                "modalities": ["text", "code", "vision"],
                "context_window": 1048576,
                "local_or_cloud": "cloud",
                "privacy_tier": "byok_cloud",
                "cost_tier": "paid_byok",
                "license_notes": "Google Gemini API (BYOK)",
                "enabled": False,
                "status": "unconfigured",
                "latency_ms_est": 900,
                "last_tested": None,
            },
            {
                "id": "byok-groq-llama-3.3-70b",
                "provider": "groq",
                "model_id": "llama-3.3-70b-versatile",
                "division": "03_software_engineering",
                "divisions": ["01_general_intelligence", "03_software_engineering", "18_workflow_automation"],
                "role": "secondary",
                "modalities": ["text", "code"],
                "context_window": 131072,
                "local_or_cloud": "cloud",
                "privacy_tier": "byok_cloud",
                "cost_tier": "paid_byok",
                "license_notes": "Llama 3.3 Community License via Groq (BYOK)",
                "enabled": False,
                "status": "unconfigured",
                "latency_ms_est": 500,
                "last_tested": None,
            },
            {
                "id": "byok-openrouter-qwen-72b",
                "provider": "openrouter",
                "model_id": "qwen/qwen-2.5-72b-instruct",
                "division": "08_mathematics_logic",
                "divisions": ["04_research_synthesis", "08_mathematics_logic", "11_product_strategy"],
                "role": "backup",
                "modalities": ["text", "code"],
                "context_window": 32768,
                "local_or_cloud": "cloud",
                "privacy_tier": "byok_cloud",
                "cost_tier": "paid_byok",
                "license_notes": "OpenRouter BYOK",
                "enabled": False,
                "status": "unconfigured",
                "latency_ms_est": 1200,
                "last_tested": None,
            },
            {
                "id": "byok-openai-gpt-4o-mini",
                "provider": "openai",
                "model_id": "gpt-4o-mini",
                "division": "11_product_strategy",
                "divisions": ["01_general_intelligence", "03_software_engineering", "11_product_strategy"],
                "role": "backup",
                "modalities": ["text", "code", "vision"],
                "context_window": 128000,
                "local_or_cloud": "cloud",
                "privacy_tier": "byok_cloud",
                "cost_tier": "paid_byok",
                "license_notes": "OpenAI API (BYOK)",
                "enabled": False,
                "status": "unconfigured",
                "latency_ms_est": 950,
                "last_tested": None,
            },
            {
                "id": "byok-anthropic-claude-haiku",
                "provider": "anthropic",
                "model_id": "claude-3-5-haiku-latest",
                "division": "20_verification_governance",
                "divisions": ["03_software_engineering", "14_legal_compliance", "20_verification_governance"],
                "role": "verifier",
                "modalities": ["text", "code"],
                "context_window": 200000,
                "local_or_cloud": "cloud",
                "privacy_tier": "byok_cloud",
                "cost_tier": "paid_byok",
                "license_notes": "Anthropic API (BYOK)",
                "enabled": False,
                "status": "unconfigured",
                "latency_ms_est": 1100,
                "last_tested": None,
            },
        ],
    }


class ModelRegistry:
    def __init__(self, registry_path: Path | None = None):
        self.registry_path = registry_path or (
            Path(__file__).resolve().parent / "model_registry.json"
        )
        if not self.registry_path.exists():
            self.registry_path.write_text(
                json.dumps(_default_registry_data(), indent=2), encoding="utf-8"
            )
        self.data = json.loads(self.registry_path.read_text(encoding="utf-8"))

    def list_divisions(self) -> List[Dict[str, str]]:
        return list(self.data.get("divisions", DIVISIONS))

    def list_models(self, include_unconfigured: bool = True) -> List[Dict[str, Any]]:
        models = list(self.data.get("models", []))
        if include_unconfigured:
            return models
        return [m for m in models if m.get("status") == "active" and m.get("enabled")]

    def get_model(self, model_id_or_key: str) -> Optional[Dict[str, Any]]:
        for m in self.data.get("models", []):
            if m["id"] == model_id_or_key or m["model_id"] == model_id_or_key:
                return m
        return None
