#!/usr/bin/env bash
# Run on a laptop: is everything online? With --restart it also restarts both apps.
#
# Usage: ./deploy/check.sh user@host https://public-address [--restart]
set -u
HOST="${1:?Usage: $0 user@host https://public-address [--restart]}"
URL="${2:?Usage: $0 user@host https://public-address [--restart]}"
URL="${URL%/}"
failed=0

# A laptop inside the tailnet reaches a *.ts.net address directly and would skip Funnel.
# So look up the public address and test the same way a stranger's phone gets there.
public_path=()
name="${URL#https://}"
name="${name%%/*}"
if [[ "$name" == *.ts.net ]]; then
  ip=$(curl -s -m 15 "https://dns.google/resolve?name=$name&type=A" |
    python3 -c 'import json, sys; print(next(a["data"] for a in json.load(sys.stdin)["Answer"] if a["type"] == 1))' 2>/dev/null)
  if [ -n "$ip" ]; then
    public_path=(--resolve "$name:443:$ip")
    echo "Testing through the public Funnel address"
  else
    echo "WARNING: no public address found, this test may bypass Funnel"
  fi
fi

for path in /meme /coffee /compliment /screen /api/tags/coffee /api/memes /api/coffee /api/compliments /api/health; do
  code=$(curl -s -m 20 ${public_path[@]+"${public_path[@]}"} -o /dev/null -w '%{http_code}' "$URL$path")
  if [ "$code" = 200 ]; then echo "OK    $path"; else echo "DOWN  $path ($code)"; failed=1; fi
done

remote='echo "version: $(cat ~/joyquest/current/VERSION)"; systemctl --user is-active joyquest-public joyquest-admin'
[ "${3:-}" = "--restart" ] && remote="systemctl --user restart joyquest-public joyquest-admin; sleep 3; $remote"

echo "--- Server (services: public app, admin app)"
ssh -o ConnectTimeout=15 "$HOST" "$remote"
[ $? -eq 255 ] && { echo "Cannot reach the server. Follow deploy/RECOVERY.md."; exit 1; }

exit "$failed"
