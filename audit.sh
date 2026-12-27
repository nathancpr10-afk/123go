#!/usr/bin/env bash
set -euo pipefail

echo "[1/4] Checking forbidden tel: links..."
if grep -rn "tel:" src/ >/dev/null 2>&1; then
  echo "ERROR: tel: link found in src/"
  exit 1
fi

echo "[2/4] TypeScript check..."
npx tsc --noEmit

echo "[3/4] Production build..."
npm run build && cp dist/index.html preview.html

echo "[4/4] Impeccable check..."
OUT=$(npx --yes impeccable detect src/ --json)
if [ "$OUT" != "[]" ]; then
  echo "ERROR: impeccable findings: $OUT"
  exit 1
fi

echo "AUDIT PASSED: 0 errors"
