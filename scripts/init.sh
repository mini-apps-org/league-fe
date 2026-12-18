#!/usr/bin/env bash
# init.sh: get a session to a known-good start. Run it from the main checkout or a worktree:
#   bash scripts/init.sh
# Environment problems are fatal. A league-be that is not running and a busy port are only
# warnings, because the static checks still work without them. Last, it checks every plan's
# features.json (scripts/check-features.sh) and prints its status counts.
set -euo pipefail

scripts_dir=$(cd "$(dirname "$0")" && pwd)
# Check the checkout you are in, so the main checkout's copy also works from a worktree.
cd "$(git rev-parse --show-toplevel)"

fail() { echo "  FAIL: $1" >&2; exit 1; }
warn() { echo "  WARN: $1"; }
ok() { echo "  OK: $1"; }

echo "[1/5] Toolchain"
node_major=$(node -p 'process.versions.node.split(".")[0]')
[ "$node_major" -ge 24 ] || fail "Node $(node -v); package.json engines needs >=24"
pinned=$(tr -d 'v[:space:]' < .nvmrc)
[ "$node_major" = "$pinned" ] && ok "Node $(node -v)" || warn "Node $(node -v), but .nvmrc pins $pinned (CI uses $pinned)"
command -v pnpm >/dev/null || fail "pnpm not found; run 'corepack enable'"
ok "pnpm $(pnpm -v)"

echo "[2/5] Dependencies"
pnpm install --frozen-lockfile >/dev/null || fail "pnpm install --frozen-lockfile"
ok "installed from pnpm-lock.yaml"

echo "[3/5] Environment"
api_url=$(grep -hs '^VITE_API_URL=' .env.local .env | head -1 | cut -d= -f2- || true)
if [ -z "$api_url" ]; then
  warn "VITE_API_URL is not set in .env.local or .env; pnpm dev falls back to http://localhost:9200 and pnpm build will refuse"
  api_url=http://localhost:9200
else
  ok "VITE_API_URL=$api_url"
fi
code=$(curl -s -o /dev/null -m 3 -w '%{http_code}' "$api_url" || true)
[ "$code" != "000" ] && ok "league-be answers at $api_url (HTTP $code)" \
  || warn "league-be is not reachable at $api_url; the app stops at login, so you cannot verify anything in the browser"
lsof -nP -iTCP:5174 -sTCP:LISTEN >/dev/null 2>&1 \
  && warn "port 5174 is in use; pnpm dev will not start (strictPort). Another worktree's dev server?" \
  || ok "port 5174 free"

echo "[4/5] CI gates"
for gate in format:check lint typecheck test; do
  pnpm -s "$gate" >/dev/null 2>&1 || fail "pnpm $gate; run it on its own to see the errors"
  ok "pnpm $gate"
done

echo "[5/5] Plans"
command -v jq >/dev/null || fail "jq not found; it reads features.json (brew install jq)"
bash "$scripts_dir/check-features.sh" || fail "fix the features.json problems listed above"

echo "Ready. Read the active plan's features.json and handoff.md before writing code."
