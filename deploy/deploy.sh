#!/usr/bin/env bash
# Builds the backend and the two images from the current commit, brings them to the server and starts them.
# No registry is needed: the images travel through the SSH connection.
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
docker save "naduda-backend:$VERSION" "naduda-frontend:$VERSION" | gzip | ssh "$HOST" 'gunzip | docker load'
scp -q deploy/compose.yml deploy/compose.https.yml deploy/check.sh deploy/backup.sh "$HOST":naduda/

# The server remembers the release before this one, for deploy/rollback.sh.
ssh "$HOST" "cd naduda && { [ ! -f release.env ] || cp release.env previous.env; } && echo VERSION=$VERSION > release.env \
  && docker compose --env-file .env --env-file release.env up --detach --wait \
  && set -a && . ./.env && set +a && ./check.sh http://127.0.0.1:\${PORT:-8200}"
echo "Release $VERSION is running."
