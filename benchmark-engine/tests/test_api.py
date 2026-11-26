from fastapi.testclient import TestClient
from app.api.main import app

client = TestClient(app)


def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"


def test_benchmark_library():
    response = client.get("/benchmarks")
    assert response.status_code == 200
    assert response.json()["count"] >= 3


def test_experiment_requires_participant():
    response = client.post("/experiments", json={
        "name": "JWT Test",
        "benchmark": "jwt-security-v1",
        "participants": [],
    })
    assert response.status_code == 400


def test_experiment_is_reproducible():
    payload = {
        "name": "JWT Test",
        "benchmark": "jwt-security-v1",
        "participants": [{"model": "openai/gpt-4.1", "agent": "react-agent"}],
        "random_seed": 42,
        "repetitions": 3,
    }
    response = client.post("/experiments", json=payload)
    assert response.status_code == 200
    body = response.json()
    assert body["seed"] == 42
    assert body["sandbox_required"] is True


def test_experiment_can_be_fetched_and_sandbox_disables_network():
    payload = {
        "name": "Sandbox Test",
        "benchmark": "prompt-injection-v2",
        "participants": [{"model": "anthropic/claude-3.7", "agent": "react-agent"}],
        "sandbox_required": True,
        "external_network": True,
    }
    created = client.post("/experiments", json=payload)
    assert created.status_code == 200
    body = created.json()
    assert body["external_network"] is False

    fetched = client.get(f"/experiments/{body['id']}")
    assert fetched.status_code == 200
    assert fetched.json()["name"] == "Sandbox Test"

    missing = client.get("/experiments/not-found")
    assert missing.status_code == 404
