#!/usr/bin/env bash
# One-time server preparation (Ubuntu or Debian), run as root. Safe to run again.
#
# Usage: ssh root@host 'bash -s' < deploy/setup-server.sh
set -euo pipefail

APP_USER=${APP_USER:-servus}
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -y -qq python3-venv curl valkey-server >/dev/null

# Keep data across restarts: write every change to an append-only file (synced once per second)
conf=/etc/valkey/valkey.conf
if ! grep -q '^appendonly yes' "$conf"; then
  # switch it on in the running server first, so existing data goes into the file
  systemctl start valkey-server
  valkey-cli config set appendonly yes >/dev/null
  sleep 2
  sed -i 's/^appendonly .*/appendonly yes/' "$conf"
  grep -q '^appendonly yes' "$conf" || echo 'appendonly yes' >> "$conf"
fi
grep -qE '^bind 127\.0\.0\.1' "$conf" || { echo "Valkey must only listen locally, check $conf" >&2; exit 1; }
# Valkey needs this to save its data reliably when memory is tight
echo 'vm.overcommit_memory = 1' > /etc/sysctl.d/90-valkey.conf
sysctl -q -p /etc/sysctl.d/90-valkey.conf
systemctl enable -q valkey-server
systemctl restart valkey-server

id "$APP_USER" >/dev/null 2>&1 || useradd --create-home --shell /bin/bash "$APP_USER"
loginctl enable-linger "$APP_USER"

sleep 1
echo "valkey: $(valkey-cli ping), appendonly: $(valkey-cli config get appendonly | tail -1)"
echo "Next: Tailscale, firewall and publishing, see README.md"
