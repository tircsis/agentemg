#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
ANDROID_DIR="$ROOT_DIR/android"
ASSETS_WWW="$ANDROID_DIR/app/src/main/assets/www"
OUT_DIR="$ROOT_DIR/releases"

echo "=== [1/3] Compilando Web App / PWA (dist/) ==="
cd "$ROOT_DIR"
if [ ! -d "node_modules" ]; then
  npm ci
fi
npm run build

echo "=== [2/3] Embutindo bundle v2.1 para fallback offline em assets/www ==="
rm -rf "$ASSETS_WWW"
mkdir -p "$ASSETS_WWW" "$OUT_DIR"
cp -a "$ROOT_DIR/dist/." "$ASSETS_WWW/"

echo "=== [3/3] Compilando Android App Bundle (.aab) Release ==="
cd "$ANDROID_DIR"
gradle :app:bundleRelease --no-daemon

VERSION_NAME="$(sed -nE 's/^[[:space:]]*versionName[[:space:]]+"([^"]+)".*/\1/p' "$ANDROID_DIR/app/build.gradle" | head -n1)"
VERSION_NAME="${VERSION_NAME:-2.1.0}"

AAB_SRC="$ANDROID_DIR/app/build/outputs/bundle/release/app-release.aab"
if [ -f "$ANDROID_DIR/keystore.properties" ] || [ -n "${KEYSTORE_PASSWORD:-}" ]; then
  AAB_DST="$OUT_DIR/InvestigatorMG-v${VERSION_NAME}-release-signed.aab"
else
  AAB_DST="$OUT_DIR/InvestigatorMG-v${VERSION_NAME}-release-unsigned.aab"
fi

cp -f "$AAB_SRC" "$AAB_DST"
ls -lh "$AAB_DST"
echo "=== AAB GERADO COM SUCESSO: $AAB_DST ==="
