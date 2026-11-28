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

Settings in `backend/.env`: `PUBLIC_URL` is the address the QR codes point to (default `http://localhost:5173`), `DB_PATH` the SQLite file (default `backend/data/heyyou.db`).

## Pages

| Address | Page |
|---|---|
| `/` | Quest desk (city staff) |
| `/screen` | hackaTUM event screen |
| `/<code>` | A scanned sticker, e.g. `/meme`, `/coffee`, `/compliment` (the printed posters) |

A sticker's code is looked up in the backend (`/api/tags/<code>`), which says which quest it opens. Stickers are made in the desk (quest editor → QR stickers), which also offers the QR code as SVG.

## One server for everything

`npm run build` in `frontend/`, then run the backend: it serves the built pages and the API on the same port, so a sticker address like `https://<host>/coffee` works directly.

## Run the frontend

```bash
cd frontend
npm install
npm run dev
```

Build: `npm run build` · Lint: `npm run lint`
