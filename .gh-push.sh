#!/usr/bin/env bash
# One-time helper: create GitHub repo, push code, enable Pages.
set -u
cd "$(dirname "$0")"

TOKEN=$(tr -d '\r\n ' < .gh-token.txt)
if [ -z "$TOKEN" ]; then
  echo "TOKEN_FILE_EMPTY"
  exit 1
fi

API="https://api.github.com"
AUTH_H=(-H "Authorization: Bearer $TOKEN" -H "Accept: application/vnd.github+json")

USER_JSON=$(curl -s "${AUTH_H[@]}" "$API/user")
LOGIN=$(printf '%s' "$USER_JSON" | grep -o '"login": *"[^"]*"' | head -1 | sed 's/.*"\([^"]*\)"$/\1/')
if [ -z "$LOGIN" ]; then
  echo "LOGIN_FAILED: token sahi nahi lag raha (scope ya spelling check karo)"
  exit 2
fi
echo "LOGIN=$LOGIN"

CODE=$(curl -s -o /tmp/kc-repo.json -w "%{http_code}" -X POST "${AUTH_H[@]}" \
  -d '{"name":"konkan-computers","private":false,"description":"Konkan Computers website: laptops, IT services, software, apps and data entry (Ratnagiri and Goa)"}' \
  "$API/user/repos")
echo "REPO_CREATE_HTTP=$CODE"
if [ "$CODE" != "201" ] && [ "$CODE" != "422" ]; then
  head -c 400 /tmp/kc-repo.json
  echo
  exit 3
fi

git config user.name "$LOGIN"
git config user.email "$LOGIN@users.noreply.github.com"
git add -A
if git commit -m "Konkan Computers website: laptops, IT, software and data entry" >/tmp/kc-commit.log 2>&1; then
  echo "COMMIT=ok"
else
  echo "COMMIT=skipped"
fi

cat > /tmp/kc-askpass.sh <<'ASKPASS'
#!/bin/sh
echo "$GH_TOKEN"
ASKPASS
chmod +x /tmp/kc-askpass.sh

GH_TOKEN="$TOKEN" GIT_ASKPASS=/tmp/kc-askpass.sh GIT_TERMINAL_PROMPT=0 \
  git push -u "https://x-access-token@github.com/$LOGIN/konkan-computers.git" main 2>&1 | tail -5
echo "PUSH_EXIT=${PIPESTATUS[0]}"

PCODE=$(curl -s -o /tmp/kc-pages.json -w "%{http_code}" -X POST "${AUTH_H[@]}" \
  -d '{"source":{"branch":"main","path":"/"}}' \
  "$API/repos/$LOGIN/konkan-computers/pages")
echo "PAGES_HTTP=$PCODE"
if [ "$PCODE" != "201" ] && [ "$PCODE" != "409" ]; then
  head -c 300 /tmp/kc-pages.json
  echo
fi

echo "REPO_URL=https://github.com/$LOGIN/konkan-computers"
echo "PAGES_URL=https://$LOGIN.github.io/konkan-computers/"
