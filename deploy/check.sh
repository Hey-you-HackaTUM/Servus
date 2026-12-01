#!/usr/bin/env bash
# Is everything up, and are the public site and the quest desk apart?
#
# Usage: deploy/check.sh PUBLIC_ADDRESS DESK_ADDRESS
#   on the server:   deploy/check.sh http://127.0.0.1:8200 http://127.0.0.1:8201
set -u
PUBLIC="${1:?Usage: $0 PUBLIC_ADDRESS DESK_ADDRESS}"
DESK="${2:?Usage: $0 PUBLIC_ADDRESS DESK_ADDRESS}"
failed=0

# expect ADDRESS STATUS WHAT
expect() {
  local got
  got=$(curl --silent --max-time 20 --output /dev/null --write-out '%{http_code}' "$1")
  if [ "$got" = "$2" ]; then echo "ok     $3"; else echo "WRONG  $3: $1 answered $got, expected $2"; failed=1; fi
}

expect "${PUBLIC%/}/" 200 "the public site's page"
expect "${PUBLIC%/}/screen" 200 "an address the frontend draws itself"
expect "${PUBLIC%/}/api/challenges" 200 "the API behind the public site"
expect "${PUBLIC%/}/api/admin/stickers" 404 "no quest desk API on the public site"
expect "${DESK%/}/" 200 "the quest desk's page"
expect "${DESK%/}/api/admin/stickers" 200 "the quest desk's API"

exit $failed
