# Architecture

Auth-Arena is divided into a React research dashboard, Spring Boot control plane, FastAPI benchmark engine, PostgreSQL persistence, Redis coordination, and isolated lab networks.

The control plane owns registered models, agents, benchmark metadata, experiments and reporting. The benchmark engine executes versioned test cases and independent verification. Ollama is optional and lab execution is restricted to an internal network with no internet route.

All experimental runs should retain dataset versions, random seeds, participant configuration snapshots, traces and verification evidence.
