#!/usr/bin/env bash
# Point the hub at a different host (for example the custom domain when it is
# connected). Rewrites every absolute URL the site publishes and then re-syncs
# the tool copies so their canonical URLs follow.
#
# Usage: bash scripts/set-site-base.sh https://example.com
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OLD="$(tr -d '[:space:]' < "$ROOT/scripts/site-base.txt")"
NEW="${1:?usage: set-site-base.sh https://new-host}"; NEW="${NEW%/}"

if [ "$OLD" = "$NEW" ]; then
  echo "already $NEW"
  exit 0
fi

FILES=(
  "index.html"
  "about/index.html"
  "privacy/index.html"
  "terms/index.html"
  "contact/index.html"
  "404.html"
  "robots.txt"
  "sitemap.xml"
)

for f in "${FILES[@]}"; do
  [ -f "$ROOT/$f" ] || continue
  python3 - "$ROOT/$f" "$OLD" "$NEW" <<'PY'
import sys
path, old, new = sys.argv[1:4]
with open(path, encoding="utf-8") as fh:
    text = fh.read()
out = text.replace(old, new)
if out != text:
    with open(path, "w", encoding="utf-8") as fh:
        fh.write(out)
    print(f"updated {path}")
PY
done

printf '%s\n' "$NEW" > "$ROOT/scripts/site-base.txt"
bash "$ROOT/scripts/sync-tools.sh"
echo "site base is now $NEW — update the canonical/og:url of the tool repositories too if they should follow."
