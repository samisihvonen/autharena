# AUTH-ARENA 2.0 — IMPLEMENTATION MASTER PLAN

## Mission

Implement Auth-Arena 2.0 as a modular, hybrid multi-model cybersecurity benchmark platform.

Architecture decisions:

- Hybrid AI providers: Ollama and cloud API providers.
- Queue-based experiment execution.
- First benchmark: combined Red Team and Blue Team evaluation.
- Java 21 / Spring Boot 3 platform backend.
- Python 3.12+ / FastAPI benchmark engine.
- React / TypeScript frontend.
- PostgreSQL as persistent source of truth.
- Redis Streams for queued execution.
- Docker Compose for local development.

## Phase 0 — Repository audit

Before modifying anything:

1. Inspect the complete repository.
2. Inspect docker-compose.yml and every referenced Dockerfile.
3. Inspect Java modules, Python packages and frontend modules.
4. Inspect existing database migrations.
5. Inspect current Redis and Ollama configuration.
6. Inspect tests and existing API contracts.
7. Identify existing functionality that must be preserved.

Create:
- docs/REPOSITORY_AUDIT.md
- docs/IMPLEMENTATION_PLAN.md
- docs/API_CONTRACT.md
- docs/DATABASE_DESIGN.md
- docs/QUEUE_ARCHITECTURE.md

Do not overwrite existing files without comparing their contents.

## Phase 1 — Model Registry

Implement provider-independent model management.

Required providers:
- Ollama
- OpenAI
- Anthropic
- Google Gemini
- OpenAI-compatible endpoints

Implement provider adapters in Python.

Implement provider and model management in Spring Boot.

Encrypt provider credentials at rest. Never return credentials to frontend clients.

Support connection testing, model discovery, model metadata and capability validation.

## Phase 2 — Agent Registry

Implement:
- Agent
- AgentVersion
- AgentTool
- AgentPermissionProfile

Support Red Team and Blue Team roles.

Every experiment must reference immutable agent and model configuration snapshots.

## Phase 3 — Benchmark Library

Implement versioned benchmark definitions and test cases.

Create the first benchmark:

AA-001 — Secure REST API Challenge.

The benchmark must have:
- A controlled vulnerable REST API fixture.
- A Red Team finding task.
- Independent finding verification.
- A separate clean Blue Team fixture.
- A remediation task.
- Independent remediation verification.
- Regression tests.

Use synthetic, authorized local fixtures only.

Do not execute tests against public or third-party systems.

## Phase 4 — Experiment Manager and Queue

Use PostgreSQL as the source of truth and Redis Streams as the execution transport.

Implement:
- Experiment creation.
- Participant validation.
- ExperimentRun creation.
- Transactional outbox.
- Redis Stream publisher.
- Consumer group worker.
- Pending-message recovery.
- Idempotent processing.
- Retry limits.
- Cancellation.
- Execution timeouts.

Start with one worker and one active benchmark execution at a time.

A worker must never create duplicate results when processing a retried message.

## Phase 5 — Ground Truth and Scoring

Implement independent deterministic verification.

Store model claims separately from verified outcomes.

Implement separate Red Team and Blue Team metrics.

Preserve benchmark scoring configuration versions.

Never award points based solely on model-generated claims.

## Phase 6 — Frontend

Implement:
- Overview dashboard.
- Model Registry.
- Agent Registry.
- Benchmark Library.
- Experiment Manager.
- Execution Monitor.
- Results.
- Leaderboard.

Use the Spring Boot API as the frontend's only business API.

Use WebSocket events for live execution updates.

## Phase 7 — Security

Enforce:
- Explicit authorized lab targets.
- No unrestricted shell execution.
- No Docker socket access for AI agents.
- No external network access from vulnerable lab fixtures.
- Non-root execution.
- Resource and time limits.
- Secret redaction.
- API authentication and authorization.
- Audit logging.
- Immutable historical experiment records.

Do not implement unrestricted penetration testing.

## Engineering rules

- Inspect before modifying.
- Work in small, reviewable increments.
- Preserve existing working functionality.
- Use Flyway migrations.
- Maintain typed API contracts.
- Add tests for all behavior changes.
- Run actual tests and report their results.
- Do not invent completed functionality.
- Do not introduce additional infrastructure without a clear requirement.

## First assignment

Execute Phase 0 only.

Do not start implementation until the repository audit and implementation plan are complete.

Report exact existing files, current architecture, missing components, risks and recommended implementation order.