# Auth-Arena 2.0

Autonomous multi-model cybersecurity benchmark platform.

## Local start

```bash
docker compose up -d --build
```

Open http://localhost:3000.

To include the optional Ollama service:

```bash
docker compose --profile ollama up -d --build
```

## Services

- React dashboard: http://localhost:3000
- Spring platform API: internally at port 8080
- FastAPI benchmark engine: internally at port 8000
- PostgreSQL: internal port 5432
- Redis: internal port 6379
- Isolated lab network: no external egress

## Development

```bash
cd frontend && npm install && npm run dev
cd backend && mvn test
cd benchmark-engine && python -m pip install -r requirements.txt && pytest
python -m uvicorn app.api.main:app --app-dir benchmark-engine --host 127.0.0.1 --port 8000
```
