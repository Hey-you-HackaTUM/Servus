#!/usr/bin/env bash
# Build the frontend here, copy the app to the server and restart both services.
# The server needs no Node.js. Its data/ folder and backend/.env stay untouched.
#
# Usage: ./deploy/deploy.sh user@host
set -euo pipefail
HOST="${1:?Usage: $0 user@host}"
cd "$(dirname "$0")/.."

(cd frontend && npm run build)

tar --exclude=__pycache__ -cz backend/app backend/scripts backend/requirements.txt frontend/dist deploy |
  ssh "$HOST" 'set -e
    mkdir -p ~/joyquest && cd ~/joyquest
    rm -rf .incoming && mkdir .incoming
    tar -xz -C .incoming
    # Replace the running version only after a complete transfer (a broken one stops above)
    rm -rf backend/app frontend/dist
    cp -a .incoming/. .
    rm -rf .incoming'

ssh "$HOST" 'set -e
  cd ~/joyquest
  [ -d .venv ] || python3 -m venv .venv
  .venv/bin/pip install -q --timeout 60 --retries 10 --resume-retries 10 -r backend/requirements.txt
  mkdir -p ~/.config/systemd/user
  cp deploy/joyquest-*.service ~/.config/systemd/user/
  systemctl --user daemon-reload
  systemctl --user enable -q joyquest-public joyquest-admin
  systemctl --user restart joyquest-public joyquest-admin
  sleep 3
  systemctl --user is-active joyquest-public joyquest-admin
  curl -fsS http://127.0.0.1:8100/api/health && echo
  curl -fsS http://127.0.0.1:8101/api/health && echo'
