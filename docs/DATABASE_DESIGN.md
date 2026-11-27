# Auth-Arena 2.0 — Database Design

**Database:** PostgreSQL 16  
**Migrations:** Flyway  
**Authority:** PostgreSQL is the durable source of truth; Redis is transport.

## Existing migration baseline

Do not rewrite applied migrations.

### V1 — `V1__initial_schema.sql`
Creates:
- `roles`, `users`, `user_roles`
- `ai_providers`, `ai_models`
- `agents`
- `benchmarks`
- `experiments`, `experiment_participants`

Also creates pgcrypto, indexes and seed rows for roles, providers, models and three benchmark definitions.

### V2 — `V2__results_and_leaderboard.sql`
Creates:
- `experiment_runs`
- `execution_traces`
- `verification_results`
- `security_findings`
- `leaderboard_entries`

## Target logical model

### Providers/models
- `ai_providers`: identity, type, endpoint and enabled state.
- `provider_credentials`: encrypted ciphertext, key version, nonce/IV, credential purpose, rotation metadata and status. Never plaintext.
- `ai_models`: normalized model metadata/capabilities.
- Optional normalized `model_capabilities` if capability querying requires it.

Encryption keys must be supplied outside the DB. API responses expose configured/valid status only.

### Agents
- `agents`: stable identity and current published version pointer.
- `agent_versions`: immutable version, role, model, prompt, architecture, generation settings, tool/permission references and content hash.
- `agent_tools`: version-linked allowlisted tools.
- `agent_permission_profiles`: immutable policy, permitted fixture operations and resource limits.

Published versions are immutable; changes create new versions.

### Benchmarks
- `benchmarks`: stable benchmark identity.
- `benchmark_versions`: immutable definition, fixture reference, test manifest and scoring version.
- `benchmark_test_cases`: versioned test case, role (RED_TEAM/BLUE_TEAM/VERIFICATION/REGRESSION), input reference, expected behavior and verifier reference.
- `benchmark_scoring_configs`: immutable scoring rules/version.

### Experiments and snapshots
- `experiments`: benchmark version, lifecycle, seed, repetitions, timeout and audit timestamps.
- `experiment_participants`: participant order/role and selected registry versions.
- `experiment_participant_snapshots`: immutable resolved model/provider/agent/permission JSON and canonical hash; no secrets.
- `experiment_runs`: participant × repetition × task/phase run with unique idempotency key.
- `experiment_run_claims`: model-generated claims separate from verifier output.
- `execution_traces`: append-only, bounded and sanitized events.

### Verification/scoring
- `verification_results`: verifier identity/version, claim reference, outcome, evidence reference, status, score and scoring version.
- `security_findings`: claims with separate verification status; only trusted verifier workflow sets verified.
- `score_records`: immutable score components and aggregate tied to run, benchmark and scoring version.
- `leaderboard_entries`: rebuildable projection from verified score records, not the primary score source.

### Outbox/audit
- `outbox_events`: event ID, aggregate type/ID, event type, schema version, payload, created/published times and attempts.
- Optional `queue_delivery_attempts`: stream ID, consumer, attempt, error class and timestamp.
- `audit_events`: actor, action, resource, timestamp, request ID and sanitized metadata.

## Constraints and indexes

- Foreign keys from participants to experiments and registry versions.
- Foreign keys from runs to experiments and participant snapshots.
- Foreign keys from traces/claims/findings/verifications/scores to runs.
- Unique `(experiment_id, participant_snapshot_id, repetition, task_key)` or equivalent deterministic run key.
- Unique outbox event ID, benchmark version, agent version and provider credential purpose.
- Checks for non-negative attempts/durations/token counts and bounded score values.
- Index state/created-at for recovery; unpublished outbox rows; event correlation; benchmark/version and leaderboard dimensions.
- Use JSONB for versioned structured configuration/evidence; use typed columns for frequently filtered fields. Avoid unbounded VARCHAR trace payloads.

## Forward-only migration sequence

Exact numbering must be checked against branch before implementation:
1. Provider credentials and capability metadata.
2. Agent versions, tools and permission profiles.
3. Benchmark versions, test cases and scoring config.
4. Participant snapshots and experiment version references.
5. Run idempotency keys, foreign keys and lifecycle indexes.
6. Claims/evidence separation and verifier metadata.
7. Outbox and audit events.
8. Leaderboard projection/backfill if needed.

For each migration:
- Inspect actual DB and Flyway history.
- Test empty DB and V2-upgraded DB.
- Backfill existing rows deterministically.
- Preserve API compatibility.
- Never modify V1/V2 after application.

## Existing data migration

Participants currently store model/agent strings, not foreign keys or immutable snapshots. Resolve strings where possible; mark unresolved rows legacy/unresolved, not runnable.

Existing benchmark rows and FastAPI in-memory descriptors are separate sources. PostgreSQL should own canonical ID/version; engine receives pinned definitions or trusted references.

V2 run UUID references lack foreign keys. Add constraints only after orphan checks/repair.

Historical verification records should be marked legacy/unverified unless provenance proves a trusted verifier produced them.

## Retention and immutability

- Published agent, benchmark and scoring versions are immutable.
- Participant snapshots are immutable.
- Completed run evidence and scores are append-only; corrections create superseding records with audit linkage.
- Secrets never enter snapshots or traces.
- Trace retention and payload limits are explicit.
- Deletion rules must not cascade-delete historical experiment evidence.
