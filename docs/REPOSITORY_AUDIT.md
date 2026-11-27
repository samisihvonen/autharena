# Auth-Arena 2.0 — Repository Audit

**Scope:** `samisihvonen/autharena`, default branch `main`  
**Method:** GitHub repository metadata, recursive Git tree and source-file inspection.  
**Changes:** No application source was modified.  
**Verification limitation:** Docker, Maven, pytest and frontend commands were not executed; no local runtime checkout was available.

## Executive summary

The repository contains a three-part application skeleton:
- React 19 + TypeScript + Vite dashboard, served by Nginx.
- Spring Boot 3.3.13 control-plane API with JPA entities, repositories, services, controllers and Flyway migrations.
- FastAPI benchmark-engine API.
- Docker Compose services for PostgreSQL 16, Redis 7, backend, benchmark engine, frontend, optional Ollama and a lab runner.

The current implementation is not yet the hybrid, queue-driven benchmark platform described in `PROMPT.md`. Redis Streams execution, provider adapters, immutable configuration snapshots, AA-001 fixture execution, deterministic verification and API security were not found in the inspected source.

The existing CRUD modules and database schema should be extended, not replaced.

## Repository inventory

### Root
- `.env.example`, `.gitignore`
- `API.md`, `ARCHITECTURE.md`, `PROMPT.md`, `README.md`, `SECURITY.md`
- `docker-compose.yml`

No `docs/` directory existed at audit time.

### Backend (`backend/`)
- `Dockerfile`, `pom.xml`
- `src/main/java/com/autharena/AuthArenaApplication.java`
- `agents/`: `Agent.java`, `AgentRepository.java`, `AgentService.java`
- `api/`: `AgentController.java`, `BenchmarkController.java`, `ExperimentController.java`, `LeaderboardController.java`, `ModelController.java`, `PlatformController.java`, `PlatformDTOs.java`, `ResultController.java`
- `benchmarks/`: `Benchmark.java`, `BenchmarkRepository.java`, `BenchmarkService.java`
- `common/`: `BaseEntity.java`
- `config/`: `CorsConfig.java`
- `experiments/`: `Experiment.java`, `ExperimentParticipant.java`, repositories and service
- `leaderboard/`: entity, repository and service
- `models/`: `AIModel.java`, `AIModelRepository.java`, `AIProvider.java`, `AIProviderRepository.java`, `ModelService.java`
- `results/`: `ExecutionTrace.java`, `ExperimentRun.java`, `SecurityFinding.java`, `VerificationResult.java`, repositories and `ResultService.java`
- `users/`: `Role.java`, `RoleRepository.java`, `User.java`, `UserRepository.java`
- Resources: `application.properties`, `application-docker.properties`, `application-local.properties`
- Flyway: `V1__initial_schema.sql`, `V2__results_and_leaderboard.sql`
- Test: `PlatformControllerTest.java`

### Benchmark engine (`benchmark-engine/`)
- `Dockerfile`, `.dockerignore`, `requirements.txt`
- `app/api/main.py`
- `tests/test_api.py`

No provider adapter package, queue worker package, benchmark fixture package or deterministic verifier module was found.

### Frontend (`frontend/`)
- `Dockerfile`, `nginx.conf`, `package.json`, `package-lock.json`, `vite.config.ts`, TypeScript configs
- `src/App.tsx`, `App.css`, `api.ts`, `index.css`, `main.tsx`, `pages.tsx`
- public and source assets

### Tooling and generated files
`.kilo/` contains agent configuration and bundled ADBC/Jupyter skills; these are development resources, not Auth-Arena runtime modules.

The recursive Git tree also contains committed `backend/target/` build output. This is generated material, not source of truth. `.gitignore` does not currently ignore `target/`. Confirm whether it is intentionally versioned before cleaning it; this audit does not delete it.

## Current architecture

### Spring Boot control plane
The Maven project uses Spring Boot 3.3.13. `pom.xml` sets `java.version=17`, while both backend Docker build and runtime images use Java 21. Dependencies include Spring Web, Validation, JDBC, Spring Data JPA, Hibernate, Actuator, PostgreSQL, Flyway and Spring Boot Test.

Existing domain areas include providers/models, agents, benchmarks, experiments/participants, runs/traces/findings/verifications, leaderboard, users and roles.

`ModelService.testConnection()` currently checks only that a provider is enabled and has a non-empty base URL. It does not make a provider request, discover models or validate capabilities.

### FastAPI benchmark engine
The engine uses Python 3.12, FastAPI, Uvicorn, Pydantic, HTTPX and pytest.

`benchmark-engine/app/api/main.py` defines three in-memory benchmark descriptors:
- `jwt-security-v1`
- `prompt-injection-v2`
- `incident-response-v3`

`POST /experiments` validates the benchmark and requires participants, then stores an experiment in a process-local Python dictionary. Sandbox mode forces `external_network` false in the request model. Process restart loses experiment records. This is a prototype API, not a persistent queue consumer or benchmark executor.

### Frontend
React 19, TypeScript, Vite, React Router, Recharts and Lucide React are used. Dashboard, model/provider views, experiment views, leaderboard and results exist; several other pages are placeholders.

The API client defaults to absolute `http://localhost:8080/api/v1`. The backend port is not published to the host in Compose; Nginx already proxies `/api/` to the backend. Unless a build-time `VITE_API_BASE_URL` is supplied, the default is inconsistent with the container setup. A relative `/api/v1` URL is the natural Compose/Nginx arrangement.

## Docker Compose audit

Services:
- `auth-arena-postgres`: PostgreSQL 16 Alpine, volume, host port 5433.
- `auth-arena-redis`: Redis 7 Alpine, AOF and volume.
- `auth-arena-backend`: Spring Boot, internal 8080.
- `auth-arena-benchmark-engine`: FastAPI, internal 8000.
- `auth-arena-frontend`: Nginx, host port 3000.
- `auth-arena-ollama`: optional `ollama` profile, attached to lab network.
- `auth-arena-lab-runner`: Alpine sleep container; read-only root filesystem, all capabilities dropped and no-new-privileges.

Networks:
- `auth-arena-management`: bridge.
- `auth-arena-labs`: internal bridge with no external routing.

Findings:
1. Redis is provisioned but no Redis client dependency, connection configuration or Streams implementation was found in the backend.
2. Benchmark Engine is attached to both management and lab networks. Its management attachment provides a network path beyond the isolated lab network; this does not satisfy a strict no-egress boundary for untrusted fixture/agent execution.
3. Backend Compose environment only sets `SPRING_PROFILES_ACTIVE=docker`. PostgreSQL reads configurable `POSTGRES_*` variables, but backend credentials are independently defaulted in `application-docker.properties`. Custom `.env` credentials can diverge.
4. Ollama is only on the lab network; engine is on both. The service-name URL is configured, but actual connectivity and inference were not tested.
5. Backend and engine Dockerfiles use non-root users. The lab runner is additionally hardened. Equivalent hardening is not applied uniformly to every service.
6. No Docker socket mount was found.
7. Resource limits are declared under `deploy.resources.limits`; verify actual enforcement with the Compose implementation used locally.

## Database and migration audit

Flyway baseline:
- V1 creates roles/users, providers/models, agents, benchmarks, experiments/participants, indexes and seed data.
- V2 creates experiment runs, traces, verification results, findings and leaderboard entries.

Target gaps:
- No provider credential storage/encryption metadata.
- No immutable `AgentVersion`, `AgentTool` or `AgentPermissionProfile`.
- No immutable experiment participant snapshots.
- No benchmark definition/test-case version tables.
- No transactional outbox.
- No queue delivery/attempt records.
- No deterministic run idempotency key/unique constraint.
- V2 run/experiment UUID references lack declared foreign keys.
- Verification schema stores claimed and verified strings but does not enforce independent verifier provenance.
- Many structured fields are bounded VARCHAR text.

Docker profile enables Flyway and Hibernate schema validation. Local profile disables Flyway and uses `ddl-auto=update`. Standardize schema evolution on Flyway before adding new schema. Never rewrite V1/V2 after they have been applied; add forward-only migrations.

## API audit

Root `API.md` is incomplete relative to implemented Spring routes.

Spring routes include:
- Health and stats.
- Providers and models.
- Agents and benchmarks.
- Experiments, including manual start/finish endpoints.
- Runs, traces, verifications and findings.
- Leaderboard.

FastAPI separately exposes health, benchmark list/detail and experiment create/list/detail. It currently has an independent in-memory experiment store. Target architecture should make Spring the sole public business API and FastAPI an internal execution service.

Frontend API client uses Spring routes. Nginx proxies `/api/` to Spring and `/engine/` to FastAPI. The intended rule should be that browser business operations use Spring only.

## Security findings

High priority:
- No Spring Security dependency/configuration or endpoint authentication/authorization was found.
- `CorsConfig` permits all origin patterns for `/api/v1/**`.
- Benchmark Engine is attached to management and lab networks.
- No encrypted provider credential implementation was found.
- Provider test is a URL-presence check only.
- Python experiment API accepts model/agent strings without resolving immutable registered records.
- Experiment start/finish routes allow direct state changes rather than queue-backed transitions.
- Public result endpoints accept client-supplied findings and verification records; trusted verifier ownership is not enforced.
- User/role tables exist, but authentication/authorization integration was not found.
- No WebSocket event implementation was found.
- Debug provider endpoint and verbose `System.out` diagnostics should be removed or restricted.
- Dashboard `experimentsRunning` stat is populated using total experiment count.
- Model DTOs expose free-form configuration/metadata fields; secrets must never be stored there or returned.

## Tests and verification status

Tracked tests:
- `backend/src/test/java/com/autharena/api/PlatformControllerTest.java`: one MVC health test.
- `benchmark-engine/tests/test_api.py`: health, benchmark list, participant validation, seed reproducibility, sandbox network flag and not-found behavior.

No frontend test suite or GitHub Actions workflow was identified in the repository tree.

**Tests were not run.** Committed `backend/target/test-classes` are not proof of a passing current test run. Run Maven, pytest, frontend build/lint and Compose validation locally.

## Preserve during implementation

Preserve and extend:
- Spring package boundaries and `/api/v1` base path.
- Existing registry, experiment, result and leaderboard domain concepts.
- V1/V2 migration history.
- Current dashboard and existing API methods where contracts remain compatible.
- Service names and local ports unless justified by security/integration requirements.
- Optional Ollama profile.
- Lab runner's existing read-only/capability restrictions.

## Recommended immediate decisions

1. PostgreSQL is the only durable source of experiment/run/result truth.
2. Spring owns public business APIs and experiment lifecycle.
3. FastAPI is an internal execution/verifier service, not a second experiment database.
4. Redis Streams is transport only; use PostgreSQL transactional outbox and idempotent run keys.
5. Separate management/control-plane networking from isolated fixture execution.
6. Align Maven Java toolchain with Java 21 Docker images.
7. Add encrypted provider secrets; never serialize them.
8. Add immutable version/snapshot records before experiments execute.
9. Implement AA-001 using deterministic synthetic local fixtures and independent verifiers.
10. Update API contract and tests incrementally.

## Limitations

This is a remote audit of public `main`. It does not include local uncommitted files, `.env` values, runtime state, database contents, Docker network inspection, service health, test execution or provider credentials. Reconcile with the local working tree before implementation if it differs from GitHub.
