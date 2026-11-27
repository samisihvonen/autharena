# Auth-Arena 2.0 — Implementation Plan

**Status:** Planning only.  
**Baseline:** `REPOSITORY_AUDIT.md`.

## Guiding decisions

- Preserve existing Spring Boot control plane and React dashboard.
- PostgreSQL is the durable source of truth.
- Redis Streams is transport, never authoritative storage.
- Spring owns public business APIs and experiment lifecycle.
- FastAPI owns benchmark execution and deterministic verification services.
- Hybrid provider adapters live in Python; provider/model registry remains in Spring.
- Start with one worker and one active benchmark execution.
- Use synthetic, explicitly authorized local fixtures only.
- All schema changes are forward-only Flyway migrations.
- No unrestricted shell, Docker socket access for agents or public target testing.

## Phase 0 — Repository audit

Remote source audit completed. Runtime verification outstanding: Compose validation, Maven tests, pytest, frontend build/lint and service connectivity.

Deliverables: repository audit, this plan, API contract, database design and queue architecture.

## Phase 1 — Stabilize foundation

1. Align Maven compiler/release configuration to Java 21.
2. Fix Compose PostgreSQL environment propagation and frontend API routing.
3. Remove debug output and duplicate provider queries.
4. Standardize local/test/Docker schema evolution on Flyway; stop relying on Hibernate auto-update.
5. Reconcile root API documentation with actual Spring routes and DTOs.
6. Add backend integration tests against PostgreSQL and frontend type/build checks.
7. Decide separately whether tracked `backend/target/` artifacts should be removed from Git.

Exit criteria:
- Clean Docker build and health checks.
- Backend connects with default and custom `.env` credentials.
- Flyway migrates an empty database.
- Existing CRUD/dashboard functionality remains.
- Maven tests, pytest, frontend build and lint pass.

## Phase 2 — Model Registry and providers

Spring:
- Extend provider metadata and model capabilities.
- Add encrypted credential storage; encryption key material comes from outside the DB.
- Credential write/update endpoints; responses expose status only, never secret material.
- Add connection test and model discovery orchestration.
- Validate capabilities before experiment creation.

Python:
- Define provider-neutral model interface.
- Implement Ollama, OpenAI, Anthropic, Google Gemini and OpenAI-compatible adapters.
- Normalize timeout, retry, rate limit and provider errors.
- Add mocked contract tests and opt-in integration tests using user-supplied credentials.

Exit criteria: adapters pass common contract tests; secrets never appear in API, logs, traces or frontend bundles.

## Phase 3 — Agent registry and snapshots

Extend Agent CRUD with:
- RED_TEAM / BLUE_TEAM roles.
- Immutable AgentVersion.
- AgentTool allowlist.
- AgentPermissionProfile.
- Explicit model binding and execution limits.

Snapshot prompt/configuration, model/provider configuration, tool allowlist and permission profile when an experiment is created.

Exit criteria: historical snapshots do not change when registry entries are edited; tools cannot exceed the permission profile.

## Phase 4 — Benchmark Library and AA-001

Create versioned definitions, test cases, fixtures and scoring configuration.

AA-001 — Secure REST API Challenge:
1. Controlled synthetic vulnerable REST API fixture on an isolated lab network.
2. Red Team finding task.
3. Independent deterministic finding verifier.
4. Separate clean Blue Team fixture.
5. Blue Team remediation task with human approval for applying patches.
6. Independent remediation verifier.
7. Regression suite.

No public or third-party targets. No model-controlled arbitrary target URL. Do not expose fixture ports to host by default.

Exit criteria: deterministic fixture lifecycle, independent ground truth, regression-tested verifiers and immutable benchmark/scoring versions.

## Phase 5 — Experiment Manager and queue

Use PostgreSQL state and transactional outbox, then Redis Streams.

Flow:
1. Validate benchmark, model, agent, permission and fixture compatibility.
2. Persist experiment, immutable participant snapshots and planned runs.
3. Insert outbox event in the same transaction.
4. Publisher writes event to Redis Stream and marks outbox row published.
5. Single consumer group worker claims the run atomically in PostgreSQL.
6. Execute only authorized fixture with bounded resources/time.
7. Persist claims and traces separately from verifier evidence.
8. Run independent verifier.
9. Persist verified outcome and score.
10. Commit terminal status, then acknowledge stream message.

Required: pending-message recovery, at-least-once delivery, idempotency, bounded retries, cancellation, timeout and one active run initially.

Exit criteria: crash/restart recovery, duplicate delivery creates no duplicate run/result/score, and PostgreSQL can reconcile queue state.

## Phase 6 — Ground truth and scoring

- Keep model claims separate from verifier outcomes.
- Red Team metrics: verified findings, false positives, coverage, severity-weighted score and evidence quality.
- Blue Team metrics: remediation success, regression pass rate, residual vulnerabilities and collateral breakage.
- Store scoring config version with each result.
- Build leaderboard only from independently verified outcomes.
- Do not imply statistical confidence without adequate samples.

## Phase 7 — Frontend and live monitoring

Extend current dashboard with Model Registry, Agent Registry, Benchmark Library, Experiment Manager, Execution Monitor, Results and Leaderboard.

Spring remains the only frontend business API. Add typed contracts and authenticated WebSocket events. REST reload/reconnect must recover state.

## Phase 8 — Security and release

- API authentication and role-based authorization.
- Audit events for registry, experiment and administrative actions.
- Provider secret encryption/redaction.
- Explicit lab fixture allowlist.
- Separate provider egress from fixture/agent execution; fixture execution has no general egress.
- Non-root, read-only filesystems where possible, dropped capabilities and resource/time/PID limits.
- No Docker socket for agents or fixture containers.
- Immutable historical experiment records.
- Dependency/image scanning, backup/restore and operational runbook.

## Recommended order

Foundation/config fixes → provider adapter contracts and encrypted credentials → immutable snapshots → AA-001 fixtures/verifiers → outbox/Redis worker → scoring → dashboard live updates → security hardening.

Do not parallelize queue and benchmark execution until idempotency and fixture isolation tests pass.
