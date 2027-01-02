#!/bin/sh
set -eu

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
SRC_DIR="$ROOT_DIR/v3"
DIST_DIR="$ROOT_DIR/dist"
OUT_ZIP="$DIST_DIR/asmongold-office-itch.zip"

mkdir -p "$DIST_DIR"
rm -f "$OUT_ZIP"

if command -v zip >/dev/null 2>&1; then
  (
    cd "$SRC_DIR"
    zip -r "$OUT_ZIP" index.html styles.css engine.js theme.js themes/
  )
else
  python3 - "$SRC_DIR" "$OUT_ZIP" << 'PY'
import sys, pathlib, zipfile
src = pathlib.Path(sys.argv[1])
out = pathlib.Path(sys.argv[2])
with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as zf:
    for p in sorted(src.rglob("*")):
        if p.is_file():
            zf.write(p, arcname=str(p.relative_to(src)))
PY
fi

SIZE_BYTES=$(wc -c < "$OUT_ZIP" | tr -d ' ')
MAX_BYTES=$((512 * 1024 * 1024))
echo "Built: $OUT_ZIP (${SIZE_BYTES} bytes)"

if [ "$SIZE_BYTES" -ge "$MAX_BYTES" ]; then
  echo "ERROR: zip exceeds itch.io 512 MB limit!" >&2
  exit 1
fi
