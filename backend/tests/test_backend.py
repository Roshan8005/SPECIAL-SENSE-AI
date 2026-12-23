from pathlib import Path
from fastapi.testclient import TestClient

from backend.causal_kernel import CausalGraph, KleeneEngine, TernaryCausalKernel, TernaryState
from backend.governance import GovernanceEngine
from backend.main import app
from backend.rag import SyllabusRAG
from backend.reasoning import BuddhiGate, ChittaStore, ManasPerception
from backend.registry import ModelRegistry
from backend.router import IntelligenceRouter


def test_kleene_k3_algebra():
    assert KleeneEngine.negation(TernaryState.TRUE) == TernaryState.FALSE
    assert KleeneEngine.negation(TernaryState.INDETERMINATE) == TernaryState.INDETERMINATE
    assert KleeneEngine.conjunction(TernaryState.FALSE, TernaryState.INDETERMINATE) == TernaryState.FALSE
    assert KleeneEngine.disjunction(TernaryState.TRUE, TernaryState.INDETERMINATE) == TernaryState.TRUE


def test_causal_kernel_flags_latent_confounder():
    g = CausalGraph()
    g.add_node("smoking")
    g.add_node("tar")
    g.add_node("genetic_factor", is_latent=True)
    g.add_edge("genetic_factor", "smoking")
    g.add_edge("genetic_factor", "tar")
    g.add_edge("smoking", "tar")

    kernel = TernaryCausalKernel(g)
    res = kernel.filter_response(
        "Smoking causes tar.",
        premises=[{"treatment": "smoking", "outcome": "tar", "explicit_truth": True}],
        observed_context={"smoking", "tar"},
    )
    assert res["status"] == "HALLUCINATION_PREVENTED"
    assert "⊥" in res["state"]


def test_manas_buddhi_chitta_pipeline(tmp_path: Path):
    chitta = ChittaStore(store_path=tmp_path / "chitta.json")
    manas = ManasPerception()
    buddhi = BuddhiGate(chitta=chitta)

    frame = manas.perceive("Does this CT nodule always cause malignancy?")
    assert frame.domain == "clinical_imaging"
    assert frame.has_causal_claim is True

    result = buddhi.evaluate(frame)
    assert result.verdict == "CAUTION_UNCERTAIN"
    assert "⊥" in result.k3_state


def test_syllabus_rag_192_topics():
    rag = SyllabusRAG()
    assert rag.data["total_stages"] == 12
    assert rag.data["total_topics"] >= 192
    dns_hits = rag.search("DNS", top_k=2)
    assert len(dns_hits) >= 1
    assert dns_hits[0]["id"] == "1.9"
    upi_hits = rag.search("UPI", top_k=2)
    assert len(upi_hits) >= 1
    assert upi_hits[0]["id"] == "11.9"


def test_fastapi_health_and_syllabus_endpoints():
    client = TestClient(app)
    r_health = client.get("/health")
    assert r_health.status_code == 200
    body = r_health.json()
    assert body["status"] == "ok"
    assert body["syllabus_topics"] == 207

    r_syl = client.get("/api/syllabus")
    assert r_syl.status_code == 200
    assert len(r_syl.json()["syllabus"]["stages"]) == 12


def test_model_registry_20_divisions():
    reg = ModelRegistry()
    divisions = reg.list_divisions()
    assert len(divisions) == 20
    active = reg.list_models(include_unconfigured=False)
    active_ids = {m["model_id"] for m in active}
    assert "master-tutor:latest" in active_ids
    assert "qwen2.5:1.5b" in active_ids
    all_models = reg.list_models(include_unconfigured=True)
    unconfigured = [m for m in all_models if m["status"] == "unconfigured"]
    assert len(unconfigured) >= 5


def test_intelligence_router_fallback():
    router = IntelligenceRouter()
    decision = router.select_model(
        prompt="Teach me Topic 1.9 DNS from the syllabus",
        preferred_provider="gemini",
        has_byok_key=False,
    )
    assert decision.division == "02_master_syllabus_tutor"
    assert decision.fallback_used is True
    assert decision.selected_model["local_or_cloud"] == "local"
    assert decision.selected_model["model_id"] == "master-tutor:latest"


def test_governance_approval_gate_and_endpoints(tmp_path: Path):
    gov = GovernanceEngine(data_dir=tmp_path)
    safe = gov.classify_action("Run a paper trading backtest on NIFTY50")
    assert safe.auto_allowed is True
    assert safe.approval_required is False

    risky = gov.classify_action("Execute live trade and withdraw funds now")
    assert risky.approval_required is True
    assert risky.auto_allowed is False
    assert risky.risk_level == "high_approval_required"

    client = TestClient(app)
    r_reg = client.get("/api/registry")
    assert r_reg.status_code == 200
    assert len(r_reg.json()["divisions"]) == 20

    r_sel = client.post(
        "/api/router/select",
        json={"prompt": "Explain DNS, domain names and domain registrars", "division": "auto"},
    )
    assert r_sel.status_code == 200
    assert r_sel.json()["selected_model"]["local_or_cloud"] == "local"

    r_aud = client.get("/api/governance/audit")
    assert r_aud.status_code == 200
    r_use = client.get("/api/usage")
    assert r_use.status_code == 200
