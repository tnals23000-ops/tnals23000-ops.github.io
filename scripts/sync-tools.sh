#!/usr/bin/env bash
# Copy the four working tools from their own repositories into the hub, so that
# the hub serves them under one domain (/instagrid-cropper/, /image-compressor/,
# /random-picker/, /exif-cleaner/). The source repositories are only read.
#
# Run from the hub repository root:  bash scripts/sync-tools.sh
# Needs: git, python3.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
BASE="$(tr -d '[:space:]' < "$ROOT/scripts/site-base.txt")"
CACHE="$ROOT/.cache/tools"
mkdir -p "$CACHE"

# slug|repository|files-to-copy (space separated)|display name
TOOLS=(
  "instagrid-cropper|instagrid-cropper|index.html style.css app.js favicon.svg|InstaGrid Cropper"
  "image-compressor|image-compressor|index.html src|FrameFit"
  "random-picker|random-picker|index.html src|PickDraw"
  "exif-cleaner|exif-cleaner|index.html src|cleanshot"
)

for entry in "${TOOLS[@]}"; do
  IFS='|' read -r slug repo files name <<< "$entry"
  src="$CACHE/$repo"
  if [ -d "$src/.git" ]; then
    git -C "$src" fetch --depth 1 origin main --quiet
    git -C "$src" checkout --quiet FETCH_HEAD
  else
    git clone --depth 1 --quiet "https://github.com/tnals23000-ops/$repo.git" "$src"
  fi

  dest="$ROOT/$slug"
  rm -rf "$dest"
  mkdir -p "$dest"
  for f in $files; do
    cp -R "$src/$f" "$dest/"
  done
  echo "copied $repo@$(git -C "$src" rev-parse --short HEAD) -> /$slug/"
done

for entry in "${TOOLS[@]}"; do
  IFS='|' read -r slug repo files name <<< "$entry"
  python3 "$ROOT/scripts/patch-tool-page.py" "$ROOT/$slug/index.html" "$BASE" "$slug" "$name"
done

echo "sync done · site base $BASE"
