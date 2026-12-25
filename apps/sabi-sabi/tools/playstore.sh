#!/bin/bash
# Builds the file you upload to Google Play: npm run playstore   ->   builds/sabi-sabi-store-<version>.aab
set -euo pipefail
cd "$(dirname "$0")/.."
export PLAY_KEY="${SABI_KEY_DIR:-$HOME/.config/sabi-sabi}/upload.properties"
[ -f "$PLAY_KEY" ] || { echo "You have no key yet. Run this first:  npm run key"; exit 1; }
JDK="${JAVA_HOME_21:-$(ls -d "$PWD"/.jdk/*/Contents/Home 2>/dev/null | head -1)}"
[ -x "$JDK/bin/javac" ] || { echo "Java 21 not found. Unpack a Temurin 21 JDK into .jdk/ or set JAVA_HOME_21."; exit 1; }
export JAVA_HOME="$JDK" ANDROID_HOME="${ANDROID_HOME:-$HOME/Library/Android/sdk}"
export APP_VERSION="$(node -p "require('./package.json').version")" BUILD_NUMBER="${BUILD_NUMBER:-$(($(date +%s) / 60))}"
echo "Checking the game..."; npx vitest run >/dev/null || { echo "A test failed, so nothing was built. Run: npm test"; exit 1; }
echo "Building. This takes a minute or two..."
npx tsc --noEmit; npx vite build --mode app --outDir dist --logLevel error; npx cap sync android >/dev/null
(cd android && ./gradlew --console=plain -q bundleRelease)
mkdir -p builds; out="builds/sabi-sabi-store-$APP_VERSION.aab"; cp android/app/build/outputs/bundle/release/app-release.aab "$out"
signer="$("$JDK/bin/keytool" -printcert -jarfile "$out")"
grep -q "CN=Sabi-Sabi Store" <<<"$signer" || { rm -f "$out"; echo "The file was not signed with your key, so it was removed."; exit 1; }
echo "Done! Upload this file to Google Play:"; echo "  $PWD/$out"
