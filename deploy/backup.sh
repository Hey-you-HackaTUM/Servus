#!/usr/bin/env bash
# Run on the server, in the folder with compose.yml: saves the database and the uploaded pictures
# into backups/. The files contain what visitors submitted: keep them private.
#
# Usage: ./backup.sh
set -euo pipefail
cd "$(dirname "$0")"
NOW=$(date --utc +%Y%m%d-%H%M%S)
mkdir -p backups && chmod 700 backups

docker compose --env-file .env exec -T db pg_dump --username=naduda --format=custom naduda > "backups/database-$NOW.dump"
docker run --rm --user "$(id -u):$(id -g)" --volume naduda_pictures:/data:ro --volume "$PWD/backups":/out alpine \
  tar --create --gzip --file "/out/pictures-$NOW.tar.gz" --directory /data .
ls -l "backups/database-$NOW.dump" "backups/pictures-$NOW.tar.gz"
