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

echo "=== [2/3] Copiando bundle v2 para fallback offline em assets/www ==="
rm -rf "$ASSETS_WWW"
mkdir -p "$ASSETS_WWW" "$OUT_DIR"
cp -a "$ROOT_DIR/dist/." "$ASSETS_WWW/"

echo "=== [3/3] Compilando APK de teste (assembleDebug) ==="
cd "$ANDROID_DIR"
gradle :app:assembleDebug --no-daemon

APK_SRC="$ANDROID_DIR/app/build/outputs/apk/debug/app-debug.apk"
APK_DST="$OUT_DIR/InvestigatorMG-v2.0.0-beta.apk"
cp -f "$APK_SRC" "$APK_DST"
ls -lh "$APK_DST"
echo "=== APK GERADO COM SUCESSO: $APK_DST ==="
