# Auth-Arena 2.0 — API Contract Baseline

**Public business API:** Spring Boot `/api/v1`.  
**Internal execution API:** FastAPI, called only by backend/worker services.

## Current Spring routes

### Platform
- `GET /api/v1/health`
- `GET /api/v1/stats`

### Providers
- `GET|POST /api/v1/providers`
- `GET|PUT|DELETE /api/v1/providers/{id}`
- `POST /api/v1/providers/{id}/test`
- `GET /api/v1/providers/debug` — debug endpoint; remove or restrict before release.

### Models
- `GET|POST /api/v1/models`
- `GET|PUT|DELETE /api/v1/models/{id}`

### Agents
- `GET|POST /api/v1/agents`
- `GET|PUT|DELETE /api/v1/agents/{id}`

### Benchmarks
- `GET|POST /api/v1/benchmarks`
- `GET|PUT|DELETE /api/v1/benchmarks/{id}`

### Experiments
- `GET|POST /api/v1/experiments`
- `GET|PUT|DELETE /api/v1/experiments/{id}`
- `POST /api/v1/experiments/{id}/start`
- `POST /api/v1/experiments/{id}/finish`

The manual start/finish routes are legacy lifecycle operations. Replace behavior with queue-backed commands; arbitrary status updates must not bypass the state machine.

### Results
- `GET /api/v1/results/experiments/{experimentUuid}/runs`
- `GET|POST /api/v1/results/runs`
- `POST /api/v1/results/runs/{id}/status`
- `GET /api/v1/results/runs/{runUuid}/traces`
- `POST /api/v1/results/traces`
- `GET /api/v1/results/runs/{runUuid}/verifications`
- `POST /api/v1/results/verifications`
- `GET /api/v1/results/runs/{runUuid}/findings`
- `GET /api/v1/results/findings/verified`
- `POST /api/v1/results/findings`

Public clients must not create trusted verifier outcomes or verified findings directly. Those writes belong to trusted internal workflows.

### Leaderboard
- `GET /api/v1/leaderboard`
- `GET /api/v1/leaderboard?category={category}`
- `GET /api/v1/leaderboard?category={category}&local={boolean}`
- `POST /api/v1/leaderboard`
- `DELETE /api/v1/leaderboard/{id}`

Leaderboard writes should become derived internal operations from verified scores, not arbitrary user-submitted scores.

## Current FastAPI routes

- `GET /health`
- `GET /benchmarks`
- `GET /benchmarks/{benchmark_id}`
- `POST /experiments`
- `GET /experiments`
- `GET /experiments/{experiment_id}`

The engine currently stores experiments in process memory. It must not remain an independent source of truth.

## Target ownership

| Concern | Owner |
|---|---|
| Provider/model registry and credentials | Spring |
| Provider discovery/test orchestration | Spring → Python adapter |
| Agent registry/version/permissions | Spring |
| Benchmark metadata/version | Spring |
| Experiment create/cancel/status | Spring |
| Outbox and run persistence | Spring/PostgreSQL |
| Queue transport/worker | Redis Streams + worker |
| Model inference | Python provider adapters |
| Fixture execution | Isolated worker/lab runtime |
| Deterministic verification | Python verifier, trusted result persistence |
| Frontend business requests | Spring only |
| Live updates | Authenticated Spring WebSocket |

## Planned endpoint additions (not implemented)

Provider/model:
- `POST /api/v1/providers/{id}/connection-test`
- `POST /api/v1/providers/{id}/models:discover`
- `GET /api/v1/providers/{id}/models`
- `GET /api/v1/models/{id}/capabilities`

Agent versioning:
- `GET /api/v1/agents/{id}/versions`
- `POST /api/v1/agents/{id}/versions`
- `GET /api/v1/agents/{id}/versions/{versionId}`

Benchmark versioning:
- `GET /api/v1/benchmarks/{id}/versions`
- `POST /api/v1/benchmarks/{id}/versions`
- `GET /api/v1/benchmarks/{id}/versions/{version}`
- `GET /api/v1/benchmarks/{id}/versions/{version}/test-cases`

Experiment lifecycle:
- `POST /api/v1/experiments` — validate, snapshot, create planned runs and outbox event.
- `GET /api/v1/experiments/{id}`
- `GET /api/v1/experiments/{id}/runs`
- `POST /api/v1/experiments/{id}/cancel`
- Authenticated event subscription via WebSocket or documented REST event endpoint.

## Conventions

- JSON bodies; UUID resource IDs.
- Bean Validation on user-controlled input.
- Consistent error envelope: machine-readable code, message, request ID and field errors.
- Pagination for growing collections.
- Optimistic concurrency/version checks for mutable registry items.
- Authenticated REST and WebSocket.
- Never expose credentials, internal network details or raw provider error bodies containing secrets.
- Browser never calls FastAPI directly.

Preserve existing response fields where practical. Add version/snapshot fields additively. Deprecate direct mutation routes only after the frontend has moved to queue-backed lifecycle operations.
