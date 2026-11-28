#!/usr/bin/env bash
# Build here, upload a new release and switch to it without interrupting visitors.
# If anything is wrong with the release, the running version stays (see activate.sh).
#
# Usage: ./deploy/deploy.sh user@host
set -euo pipefail
HOST="${1:?Usage: $0 user@host}"
cd "$(dirname "$0")/.."

version="$(date -u +%Y%m%d-%H%M%S)-$(git rev-parse --short HEAD)"
git diff --quiet HEAD -- backend frontend deploy || version="$version-dirty"

(cd frontend && npm run build)

tar --exclude=__pycache__ --exclude=.venv --exclude='.env' -cz \
  backend/app backend/scripts backend/requirements.txt frontend/dist deploy |
  ssh "$HOST" "set -e
    dir=\$HOME/joyquest/releases/$version
    mkdir -p \$dir.partial
    tar -xz -C \$dir.partial
    echo $version > \$dir.partial/VERSION
    mv \$dir.partial \$dir"

ssh "$HOST" "bash ~/joyquest/releases/$version/deploy/activate.sh $version"
