#!/usr/bin/env bash
# Run once on a new server (Ubuntu or Debian) as root: installs Docker and rsync and prepares the folder
# the releases go to. Afterwards fill in PUBLIC_URL and ADMIN_EMAIL in ~USER/naduda/.env.
#
# Usage: ./setup-server.sh USER      USER is the account that deploys and runs the containers
set -euo pipefail
USER_NAME="${1:?Usage: $0 USER}"

apt-get update
apt-get install --yes docker.io docker-compose-v2 rsync
usermod --append --groups docker "$USER_NAME"

HOME_DIR=$(getent passwd "$USER_NAME" | cut -d: -f6)
install --directory --owner "$USER_NAME" --group "$USER_NAME" --mode 700 "$HOME_DIR/naduda"
if [ ! -f "$HOME_DIR/naduda/.env" ]; then
  cat > "$HOME_DIR/naduda/.env" <<SETTINGS
POSTGRES_PASSWORD=$(head --bytes 24 /dev/urandom | base64 | tr -d '/+=')
PUBLIC_URL=https://example.org
ADMIN_EMAIL=
ADMIN_PASSWORD=$(head --bytes 15 /dev/urandom | base64 | tr -d '/+=')
ANTHROPIC_API_KEY=
PORT=8200
# HTTPS with an automatic certificate from Let's Encrypt (needs ports 80 and 443 and a DNS record):
#DOMAIN=example.org
#COMPOSE_FILE=compose.yml:compose.https.yml
SETTINGS
  chown "$USER_NAME:$USER_NAME" "$HOME_DIR/naduda/.env" && chmod 600 "$HOME_DIR/naduda/.env"
fi
echo "Docker is installed. Now set PUBLIC_URL and ADMIN_EMAIL (and the AI key, if wanted) in $HOME_DIR/naduda/.env."
echo "The first admin's password is in that file; change it in the quest desk after the first sign-in."
