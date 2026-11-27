# Auth-Arena 2.0 — Queue Architecture

**Transport:** Redis Streams  
**Durable authority:** PostgreSQL  
**Initial concurrency:** One worker, one active benchmark execution  
**Delivery:** At-least-once with idempotent processing

## Current state

Compose provisions Redis 7 with AOF, but the backend POM has no Redis client dependency or connection configuration, and no stream publisher/consumer was found. FastAPI stores experiments in process memory and has no queue consumer. Queue execution is not implemented.

## Ownership

- Spring validates/creates experiments.
- PostgreSQL stores experiment/run state, snapshots and outbox.
- Outbox publisher sends committed events to Redis Streams.
- Python worker consumes messages and executes pinned runs.
- Python provider adapters perform model inference.
- Python deterministic verifier checks fixture state and claims.
- Trusted persistence boundary writes results to PostgreSQL.
- Frontend talks only to Spring.

Redis messages are work notifications, not authoritative state.

## Stream and group

Initial stream: `autharena:experiment-runs`  
Consumer group: `benchmark-workers`  
Initial deployment: one stable worker identity.

Small message fields:
- `event_id`
- `event_type`
- `schema_version`
- `experiment_id`
- `run_id`
- `created_at`
- `correlation_id`

Do not include credentials, full prompts, large evidence or arbitrary target URLs. Load immutable snapshots and authorized fixture metadata from trusted storage.

## Transactional outbox

In one PostgreSQL transaction:
1. Validate benchmark version, model/agent records and permission compatibility.
2. Resolve immutable model, agent, permission and scoring snapshots.
3. Create experiment as `QUEUED`.
4. Create planned runs with deterministic unique idempotency keys.
5. Insert outbox event referencing experiment/run IDs.
6. Commit.

Publisher reads unpublished rows, writes to Redis Stream and marks rows published. A crash after `XADD` but before marking published can create a duplicate stream entry; this is expected and handled by idempotency. Use `FOR UPDATE SKIP LOCKED` if multiple publishers are later introduced.

## Worker lifecycle

1. Read message through consumer group.
2. Validate schema and event type.
3. Load run and snapshots from PostgreSQL.
4. Atomically claim run only if claimable; record worker ID and lease/heartbeat.
5. If terminal, acknowledge duplicate without executing.
6. If another live worker owns lease, do not execute concurrently.
7. Execute only pinned authorized fixture and permitted tools.
8. Persist model claims and traces.
9. Run independent deterministic verifier.
10. Persist evidence and score records.
11. Mark run terminal and update experiment aggregate.
12. Acknowledge only after durable commit.

Do not hold DB transactions open during long inference or fixture execution.

## Idempotency

Deterministic run key derives from experiment ID, participant snapshot ID, repetition and benchmark task/phase key. Enforce uniqueness in PostgreSQL. Redis message IDs alone are insufficient.

Result writes must be idempotent:
- Unique finding identity within run/verifier version.
- Unique verification per run/test case/verifier version.
- Unique score component per run/scoring version.
- Terminal transition guarded by current state and claim token.

Redelivery must not create duplicate runs, findings or points.

## Recovery and retry

- Use `XPENDING` for unacknowledged messages.
- Use `XAUTOCLAIM` after an idle threshold to recover abandoned work.
- PostgreSQL lease/heartbeat is authority for active ownership.
- Retry transient provider/network/worker failures only.
- Do not retry invalid input, policy denial or invalid benchmark definitions.
- Persist attempt count.
- Enforce bounded retries and dead-letter terminal failures.
- Acknowledge only after durable retry/failure state is committed.

## Cancellation and timeout

Cancellation is a PostgreSQL state transition through Spring. Worker checks between bounded steps and before expensive provider calls. Fixture runtime receives a strict deadline/resource limits.

Timeout must terminate isolated run process/container without giving agent Docker socket access. Persist timeout evidence and mark `TIMEOUT`; do not rely only on client HTTP timeout.

## Single-active-run policy

Initially one consumer and one active execution semaphore/lease. Multiple runs may wait in queue, but execute serially. Recover pending messages before taking new work.

## Failure matrix

| Failure | Recovery |
|---|---|
| DB transaction fails before commit | No outbox event; caller retries |
| Publisher crashes before XADD | Outbox remains unpublished |
| Publisher crashes after XADD | Duplicate event; worker idempotency |
| Worker crashes before claim | Pending message reclaimed |
| Worker crashes during execution | Lease expires; retry policy |
| Worker crashes after commit before XACK | Redelivery sees terminal run and acknowledges |
| Redis restarts | AOF restores stream; PostgreSQL remains authoritative |
| Redis data lost | Reconcile/re-publish from PostgreSQL |
| Provider timeout | Bounded retry by error class/deadline |
| Verifier rejects claim | Persist rejection; not infrastructure retry |

## Security boundary

- Redis internal-only; no host port by default.
- Use Redis ACL/auth if trust boundary requires it.
- Never put secrets in stream messages.
- Worker receives explicit fixture ID/version and allowlisted capabilities.
- Fixture/agent execution has no general egress.
- Provider API traffic uses controlled adapter boundary.
- No Docker socket for agents or fixtures.
- Non-root worker, dropped capabilities, read-only FS where possible, CPU/memory/PID/time limits.
- Log IDs and sanitized error classes, not secrets or untrusted payloads.

## Observability

Track outbox age/count, stream lag/pending count, worker heartbeat/lease, queue wait, run duration, retries by error class, timeout/dead-letter counts, stuck runs and verifier/scoring latency.

Every event includes correlation ID, experiment ID, run ID and schema version.
