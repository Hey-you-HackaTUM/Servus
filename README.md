# Hey you

**Munich's biggest game of "Hey, you too?"**

hackaTUM 2026 · City of Munich challenge "Happy vibes Munich".
Project context and idea: see `CLAUDE.md`.

## Structure

```
backend/    Python, FastAPI          → http://localhost:8000  (API docs: /docs)
frontend/   React + TypeScript, Vite → http://localhost:5173
```

The frontend always calls the backend via `/api/...`. In dev mode, Vite forwards these requests to port 8000.

## Run the backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements-dev.txt
uvicorn app.main:app --reload
```

Tests: `pytest` (inside `backend/`, venv active)

## Run the frontend

```bash
cd frontend
npm install
npm run dev
```

Build: `npm run build` · Lint: `npm run lint`
