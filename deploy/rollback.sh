#!/usr/bin/env bash
# Switch back to the release before the running one. Data stays as it is.
#
# Usage: ./deploy/rollback.sh user@host
set -euo pipefail
HOST="${1:?Usage: $0 user@host}"

ssh "$HOST" 'set -euo pipefail
  export XDG_RUNTIME_DIR=${XDG_RUNTIME_DIR:-/run/user/$(id -u)}
  cd ~/joyquest
  exec 9>.deploy.lock
  flock -n 9 || { echo "A deployment is running." >&2; exit 1; }
  current=$(basename "$(readlink -f current)")
  previous=$(ls -1 releases | grep -v "\.partial$" | sort | awk -v c="$current" "\$0 < c" | tail -1)
  [ -n "$previous" ] || { echo "No older release to go back to." >&2; exit 1; }
  ln -sfn "$HOME/joyquest/releases/$previous" current.new
  mv -T current.new current
  systemctl --user restart joyquest-public.service joyquest-admin.service
  sleep 3
  curl -fsS -m 10 http://127.0.0.1:8100/api/health >/dev/null
  echo "LIVE: $previous (before: $current)"'
