#!/usr/bin/env bash
# Run on a laptop: is everything online? With --restart it also restarts both apps.
#
# Usage: ./deploy/check.sh user@host https://public-address [--restart]
set -u
HOST="${1:?Usage: $0 user@host https://public-address [--restart]}"
URL="${2:?Usage: $0 user@host https://public-address [--restart]}"
URL="${URL%/}"
failed=0

for path in /wall /c/meme /c/coffee /c/compliments /api/state; do
  code=$(curl -s -m 20 -o /dev/null -w '%{http_code}' "$URL$path")
  if [ "$code" = 200 ]; then echo "OK    $path"; else echo "DOWN  $path ($code)"; failed=1; fi
done

remote='systemctl --user is-active joyquest-public joyquest-admin; systemctl is-active wifi-watchdog'
[ "${3:-}" = "--restart" ] && remote="systemctl --user restart joyquest-public joyquest-admin; sleep 3; $remote"

echo "--- Pi (services: public app, admin app, Wi-Fi watchdog)"
ssh -o ConnectTimeout=15 "$HOST" "$remote"
[ $? -eq 255 ] && { echo "Cannot reach the Pi. Follow deploy/RECOVERY.md."; exit 1; }

exit "$failed"
