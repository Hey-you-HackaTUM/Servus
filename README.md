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

`app.main` is the development app with all routes. Deployments run two separate apps:

| App | Module | Contains | Access |
|---|---|---|---|
| Public | `app.public` | wall, challenge pages, public API | everyone |
| Admin | `app.admin` | quest desk, moderation API | private network only, **it has no login** |

## Run the frontend

```bash
cd frontend
npm install
npm run dev
```

Build: `npm run build` · Lint: `npm run lint`

## Pages

| Page | Dev address | Deployed |
|---|---|---|
| Wall with all challenges and QR codes | `/wall` | public app |
| Meme challenge | `/c/meme` | public app |
| Coffee challenge | `/c/coffee` | public app |
| Compliment board | `/c/compliments` | public app |
| Quest desk (admin) | `/admin.html` | admin app, at `/` |

Text submissions stay hidden until someone approves them under **Review** in the quest desk. The live/pause switch of the three challenges works on the public pages. All other quests and numbers on the desk are still mock data.

## Deploy to the Raspberry Pi

```bash
./deploy/deploy.sh user@host
```

This builds the frontend locally and restarts the systemd user services `joyquest-public` (port 8100) and `joyquest-admin` (port 8101). Both listen on localhost only. Publish the public one with Tailscale Funnel and the admin one with Tailscale Serve (tailnet only). **Never expose the admin port through Funnel.** The Pi hosts other projects too, so never run `tailscale serve reset` or `tailscale funnel reset`.

- Settings on the Pi: `~/joyquest/backend/.env` (set `PUBLIC_URL`)
- Data on the Pi: `~/joyquest/data/heyyou.db`
- Logs: `systemctl --user status joyquest-public`
- **Pi offline?** See [deploy/RECOVERY.md](deploy/RECOVERY.md).
- Printable QR codes (on the Pi, in `~/joyquest`): `.venv/bin/python backend/scripts/make_qr.py <public address>`
