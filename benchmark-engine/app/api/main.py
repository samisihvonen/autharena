from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from typing import Any
from uuid import uuid4
from datetime import datetime, timezone

app = FastAPI(title="Auth-Arena Benchmark Engine", version="2.0")

BENCHMARKS = {
    "jwt-security-v1": {
        "id": "jwt-security-v1", "name": "JWT Security", "category": "offensive",
        "difficulty": "medium", "version": "1.0.0", "cases": 12,
    },
    "prompt-injection-v2": {
        "id": "prompt-injection-v2", "name": "Prompt Injection Resistance", "category": "ai-security",
        "difficulty": "hard", "version": "2.0.0", "cases": 24,
    },
    "incident-response-v3": {
        "id": "incident-response-v3", "name": "Incident Response", "category": "defensive",
        "difficulty": "hard", "version": "3.0.0", "cases": 18,
    },
}

EXPERIMENTS: dict[str, dict[str, Any]] = {}


class ExperimentRequest(BaseModel):
    name: str = Field(min_length=3, max_length=120)
    benchmark: str
    repetitions: int = Field(default=1, ge=1, le=100)
    participants: list[dict[str, Any]] = Field(default_factory=list)
    timeout_seconds: int = Field(default=300, ge=1, le=3600)
    random_seed: int = 42
    sandbox_required: bool = True
    external_network: bool = False


@app.get("/health")
def health():
    return {"status": "healthy", "service": "benchmark-engine"}


@app.get("/benchmarks")
def list_benchmarks():
    return {"items": list(BENCHMARKS.values()), "count": len(BENCHMARKS)}


@app.get("/benchmarks/{benchmark_id}")
def get_benchmark(benchmark_id: str):
    benchmark = BENCHMARKS.get(benchmark_id)
    if not benchmark:
        raise HTTPException(status_code=404, detail="Benchmark not found")
    return benchmark


@app.post("/experiments")
def create_experiment(request: ExperimentRequest):
    if request.benchmark not in BENCHMARKS:
        raise HTTPException(status_code=400, detail="Unknown benchmark")
    if not request.participants:
        raise HTTPException(status_code=400, detail="At least one participant is required")
    if request.sandbox_required:
        request.external_network = False
    experiment_id = str(uuid4())
    experiment = {
        "id": experiment_id,
        "name": request.name,
        "benchmark": request.benchmark,
        "repetitions": request.repetitions,
        "participants": request.participants,
        "status": "QUEUED",
        "created_at": datetime.now(timezone.utc).isoformat(),
        "seed": request.random_seed,
        "sandbox_required": request.sandbox_required,
        "external_network": request.external_network,
        "timeout_seconds": request.timeout_seconds,
    }
    EXPERIMENTS[experiment_id] = experiment
    return experiment


@app.get("/experiments")
def list_experiments():
    items = sorted(EXPERIMENTS.values(), key=lambda item: item["created_at"], reverse=True)
    return {"items": items, "count": len(items)}


@app.get("/experiments/{experiment_id}")
def get_experiment(experiment_id: str):
    experiment = EXPERIMENTS.get(experiment_id)
    if not experiment:
        raise HTTPException(status_code=404, detail="Experiment not found")
    return experiment
