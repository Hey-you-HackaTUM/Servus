#!/usr/bin/env bash
# Builds the backend and the two images from the current commit, brings them to the server and starts them.
# No registry is needed: the images travel through the SSH connection (rsync has to be installed
# here and on the server).
#
# Usage: deploy/deploy.sh user@host
# Before the first time: deploy/README.md, "Setting up a server".
set -euo pipefail
HOST="${1:?Usage: $0 user@host}"
cd "$(dirname "$0")/.."

if [ -n "$(git status --porcelain)" ]; then
  echo "Commit or set aside your changes first: a release is exactly one commit." >&2
  exit 1
fi
VERSION=$(git rev-parse --short HEAD)

backend/gradle-in-docker --quiet bootJar
docker build --tag "naduda-backend:$VERSION" backend
docker build --tag "naduda-frontend:$VERSION" frontend
# The images travel as one file. rsync picks up where it stopped when the line drops, so a shaky
# connection costs time, not the release.
IMAGES=$(mktemp --suffix=.tar.gz)
trap 'rm -f "$IMAGES"' EXIT
docker save "naduda-backend:$VERSION" "naduda-frontend:$VERSION" | gzip > "$IMAGES"
for attempt in $(seq 1 30); do
  rsync --partial --inplace --timeout=30 --rsh="ssh -o ServerAliveInterval=10" "$IMAGES" "$HOST":naduda/images.tar.gz && break
  echo "The transfer was interrupted (attempt $attempt); picking it up again." >&2
  [ "$attempt" -lt 30 ] || { echo "The images did not reach the server." >&2; exit 1; }
done
ssh "$HOST" 'gunzip --stdout naduda/images.tar.gz | docker load && rm naduda/images.tar.gz'
scp -q deploy/compose.yml deploy/compose.https.yml deploy/check.sh deploy/backup.sh "$HOST":naduda/

# The server remembers the release before this one, for deploy/rollback.sh.
ssh "$HOST" "cd naduda && { [ ! -f release.env ] || cp release.env previous.env; } && echo VERSION=$VERSION > release.env \
  && docker compose --env-file .env --env-file release.env up --detach --wait \
  && set -a && . ./.env && set +a && ./check.sh http://127.0.0.1:\${PORT:-8200}"
echo "Release $VERSION is running."
