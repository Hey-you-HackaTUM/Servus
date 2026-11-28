#!/usr/bin/env bash
# Runs on the server (called by deploy.sh): test the new release, then switch to it.
# Layout in ~/joyquest:
#   releases/<version>/   code, built frontend and its own Python environment
#   current -> releases/<version>
#   shared/env            settings        shared/data/     uploaded pictures
#   shared/assets/        frontend files of all releases, so open pages keep working
#   shared/backups/       data dumps made before each switch
set -euo pipefail

VERSION="${1:?Usage: $0 version}"
ROOT="$HOME/joyquest"
RELEASE="$ROOT/releases/$VERSION"
SHARED="$ROOT/shared"
KEEP=5
APPS="public admin"
export XDG_RUNTIME_DIR="${XDG_RUNTIME_DIR:-/run/user/$(id -u)}"

exec 9>"$ROOT/.deploy.lock"
flock -n 9 || { echo "Another deployment is running. Try again in a minute." >&2; exit 1; }

mkdir -p "$SHARED/data" "$SHARED/assets" "$SHARED/backups"
if [ ! -f "$SHARED/env" ]; then
  # first release with this layout: take over the old settings
  grep -s '^PUBLIC_URL=' "$ROOT/backend/.env" > "$SHARED/env" || true
fi
grep -q '^DATA_DIR=' "$SHARED/env" || echo "DATA_DIR=$SHARED/data" >> "$SHARED/env"

echo "--- preparing $VERSION"
python3 -m venv "$RELEASE/.venv"
"$RELEASE/.venv/bin/pip" install -q --disable-pip-version-check --timeout 60 --retries 8 \
  -r "$RELEASE/backend/requirements.txt"
ln -sfn "$SHARED/env" "$RELEASE/backend/.env"
cp "$RELEASE"/frontend/dist/assets/* "$SHARED/assets/"
rm -rf "$RELEASE/frontend/dist/assets"
ln -s "$SHARED/assets" "$RELEASE/frontend/dist/assets"

# check <port> <path>...: every path must answer 200
check() {
  local port=$1 path
  shift
  for path in "$@"; do
    curl -fsS -m 10 -o /dev/null "http://127.0.0.1:$port$path" || { echo "FAILED: port $port $path" >&2; return 1; }
  done
}
verify() { # verify <public port> <admin port>
  local asset
  asset=$(grep -oE '/assets/[^"]+\.js' "$RELEASE/frontend/dist/index.html" | head -1)
  check "$1" /api/health /screen /meme /api/challenges /api/memes /api/compliments /api/coffee "$asset" &&
    check "$2" /api/health / /api/admin/memes /api/admin/compliments /api/admin/tags
}
wait_for() {
  local i
  for i in $(seq 40); do
    curl -fsS -m 2 -o /dev/null "http://127.0.0.1:$1/api/health" 2>/dev/null && return 0
    sleep 0.5
  done
  return 1
}

echo "--- test run next to the live version"
pids=()
trap 'kill "${pids[@]}" 2>/dev/null || true' EXIT
for pair in "public 8190" "admin 8191"; do
  read -r app port <<<"$pair"
  (cd "$RELEASE/backend" && MODERATION_WORKER=0 exec "$RELEASE/.venv/bin/uvicorn" "app.$app:app" --port "$port" >"$RELEASE/test-$app.log" 2>&1 9>&-) &
  pids+=($!)
done
if ! { wait_for 8190 && wait_for 8191 && verify 8190 8191; }; then
  tail -n 25 "$RELEASE"/test-*.log >&2
  echo "The new version failed its test run. The live version was NOT changed." >&2
  exit 1
fi
kill "${pids[@]}"
wait "${pids[@]}" 2>/dev/null || true
pids=()

(cd "$RELEASE/backend" && "$RELEASE/.venv/bin/python" scripts/backup.py dump "$SHARED/backups/before-$VERSION.json")

switch_to() { # atomic
  ln -sfn "$1" "$ROOT/current.new"
  mv -T "$ROOT/current.new" "$ROOT/current"
}
restart() {
  local app
  for app in $APPS; do systemctl --user restart "joyquest-$app.service"; done
}

echo "--- switching"
previous=$(readlink -f "$ROOT/current" 2>/dev/null || true)
switch_to "$RELEASE"
mkdir -p "$HOME/.config/systemd/user"
cp "$RELEASE"/deploy/joyquest-*.service "$RELEASE"/deploy/joyquest-*.socket "$HOME/.config/systemd/user/"
systemctl --user daemon-reload
for app in $APPS; do
  if ! systemctl --user is-active -q "joyquest-$app.socket"; then
    # only once: the app used to hold the port itself
    systemctl --user stop "joyquest-$app.service" 2>/dev/null || true
    systemctl --user enable -q --now "joyquest-$app.socket"
  fi
  systemctl --user enable -q "joyquest-$app.service"
done
restart

if ! { wait_for 8100 && verify 8100 8101; }; then
  journalctl --user -u 'joyquest-*' -n 30 --no-pager >&2 || true
  if [ -n "$previous" ]; then
    switch_to "$previous"
    restart
    echo "The new version failed after switching. Rolled back to $(basename "$previous")." >&2
  fi
  exit 1
fi

# keep the last releases for rollbacks, never the running one
ls -1dt "$ROOT"/releases/*/ | tail -n +$((KEEP + 1)) | while read -r old; do
  [ "$(readlink -f "$old")" = "$RELEASE" ] || rm -rf "$old"
done
ls -1t "$SHARED"/backups/*.json | tail -n +21 | xargs -r rm -f
echo "LIVE: $VERSION"
