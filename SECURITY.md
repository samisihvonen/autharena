# Security

- No API key is stored in source or returned to the frontend.
- Lab networks are isolated and have no external routing.
- Agent tools must be allowlisted.
- Model-generated commands are never executed as unrestricted shell commands.
- Offensive tools may operate only against explicitly authorized lab targets.
- Remediation patches require human approval before application.
- Provider credentials should use encrypted-at-rest secret storage in production.
