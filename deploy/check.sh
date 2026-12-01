#!/usr/bin/env bash
# Is everything up, and is the quest desk closed to strangers?
#
# Usage: deploy/check.sh ADDRESS            on the server:   deploy/check.sh http://127.0.0.1:8200
#
# With ADMIN_EMAIL and ADMIN_PASSWORD set (as in .env) it also signs in and calls the desk's API.
set -u
SITE="${1:?Usage: $0 ADDRESS}"
SITE="${SITE%/}"
failed=0

# expect STATUS WHAT CURL-ARGUMENTS...
expect() {
  local wanted="$1" what="$2" got
  shift 2
  got=$(curl --silent --max-time 20 --output /dev/null --write-out '%{http_code}' "$@")
  if [ "$got" = "$wanted" ]; then echo "ok     $what"; else echo "WRONG  $what: answered $got, expected $wanted"; failed=1; fi
}

expect 200 "the public page" "$SITE/"
expect 200 "an address the frontend draws itself" "$SITE/screen"
expect 200 "the quest desk's page" "$SITE/desk"
expect 200 "the public API" "$SITE/api/challenges"
expect 401 "the quest desk's API is closed without a sign-in" "$SITE/api/admin/stickers"

if [ -n "${ADMIN_EMAIL:-}" ] && [ -n "${ADMIN_PASSWORD:-}" ]; then
  token=$(curl --silent --max-time 20 --header 'Content-Type: application/json' \
    --data "{\"email\": \"$ADMIN_EMAIL\", \"password\": \"$ADMIN_PASSWORD\"}" "$SITE/api/identity/sign-in" |
    sed -n 's/.*"accessToken":"\([^"]*\)".*/\1/p')
  if [ -n "$token" ]; then echo "ok     signing in"; else echo "WRONG  signing in as $ADMIN_EMAIL did not work"; failed=1; fi
  expect 200 "the quest desk's API with the sign-in" --header "Authorization: Bearer $token" "$SITE/api/admin/stickers"
fi

exit $failed
