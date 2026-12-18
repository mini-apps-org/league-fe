#!/usr/bin/env bash
# check-features.sh: check every plan's features.json against the harness rules, then print
# each plan's status counts.
#   bash scripts/check-features.sh             # every plans/*/features.json
#   bash scripts/check-features.sh <file>...   # specific files
# Exits 1 if any file breaks a rule. Run it after editing a features.json; init.sh runs it too.
set -euo pipefail

# The statuses are fixed here, not read from the file's statusLegend, so a status cannot be
# made valid by adding it to the legend.
read -r -d '' RULES <<'JQ' || true
def statuses: ["not-started", "in-progress", "implemented", "pass", "fail", "blocked"];
def fields: ["id", "name", "acceptance", "verify", "status", "evidence", "verifiedAt"];
def strings: type == "array" and all(.[]; type == "string" and . != "");
def dated: test("^[0-9]{4}-[0-9]{2}-[0-9]{2}: .");
(.features // error("no features array")) as $features
| ($features[] | . as $f | fields[] as $k | select($f | has($k) | not)
    | "\($f.id // "?"): missing field \($k)"),
  ($features[] | select(.status as $s | statuses | any(. == $s) | not)
    | "\(.id): unknown status \"\(.status)\""),
  ($features | group_by(.id)[] | select(length > 1) | "\(.[0].id): duplicate id"),
  ($features[] | select(has("verify") and (.verify | strings | not))
    | "\(.id): verify must be a list of non-empty strings"),
  ($features[] | select(has("evidence") and (.evidence | strings | not))
    | "\(.id): evidence must be a list of non-empty strings"),
  ($features[] | select(.evidence | strings) | .id as $id | .evidence[] | select(dated | not)
    | "\($id): evidence entry must start with \"YYYY-MM-DD: \": \(.[0:50])"),
  ($features[] | select(has("design")) | . as $f | .design
    | select((type == "object"
        and (.artifact | type == "string" and test("^https://claude\\.ai/(code/)?artifact/"))
        and (.artboards | strings) and (.artboards | length) > 0) | not)
    | "\($f.id): design needs artifact (a claude.ai artifact link) and artboards (a non-empty list of names)"),
  ($features[] | select(.status == "pass"
      and ((.verify | length) == 0 or (.evidence | length) == 0 or .verifiedAt == null))
    | "\(.id): pass needs verify steps, evidence and verifiedAt"),
  ($features[] | select((.status == "fail" or .status == "blocked") and (.evidence | length) == 0)
    | "\(.id): \(.status) needs evidence"),
  ([$features[] | select(.status == "in-progress") | .id] | select(length > 1)
    | "more than one feature in-progress: \(join(", "))")
JQ

if [ $# -eq 0 ]; then
  plans_dir="$(git rev-parse --show-toplevel)/plans"
  # plans/ is gitignored, so a worktree has none; use the main checkout's.
  if [ ! -d "$plans_dir" ]; then
    plans_dir="$(git worktree list --porcelain | awk '/^worktree /{print $2; exit}')/plans"
  fi
  set -- "$plans_dir"/*/features.json
fi

found=false
broken=false
for f in "$@"; do
  [ -f "$f" ] || continue
  found=true
  plan=$(basename "$(dirname "$f")")
  if ! problems=$(jq -r "$RULES" "$f" 2>&1); then
    echo "  FAIL $plan: $problems"
    broken=true
    continue
  fi
  if [ -n "$problems" ]; then
    echo "  FAIL $plan:"
    printf '%s\n' "$problems" | sed 's/^/    /'
    broken=true
    continue
  fi
  echo "  OK $plan: $(jq -r '[.features[].status] | group_by(.) | map("\(.[0]) \(length)") | join(", ")' "$f")"
  jq -r '.features[] | select(.status == "in-progress") | "    in progress: \(.id)"' "$f"
done

$found || echo "  no features.json found"
if $broken; then
  exit 1
fi
