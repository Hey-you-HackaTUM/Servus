#!/usr/bin/env bash
# Starts the release that ran before the current one. Its images are still on the server.
# The database is not turned back: a release that changed tables can only be undone together
# with a backup from before it (deploy/README.md, "Backup and restore").
#
# Usage: deploy/rollback.sh user@host
set -euo pipefail
HOST="${1:?Usage: $0 user@host}"

ssh "$HOST" 'cd naduda && [ -f previous.env ] || { echo "There is no earlier release." >&2; exit 1; } \
  && cp release.env undone.env && cp previous.env release.env \
  && docker compose --env-file .env --env-file release.env up --detach --wait \
  && set -a && . ./.env && set +a && ./check.sh http://127.0.0.1:${PUBLIC_PORT:-8200} http://127.0.0.1:${DESK_PORT:-8201} \
  && echo "Running again: $(cat release.env)"'
