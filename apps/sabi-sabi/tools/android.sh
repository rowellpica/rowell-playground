#!/bin/bash
# Builds the Android app: npm run android   ->   builds/sabi-sabi-store-<version>.apk
set -euo pipefail
cd "$(dirname "$0")/.."
# The build needs exactly Java 21. A private copy lives in .jdk (Temurin 21, not in git); JAVA_HOME_21 can point to another.
JDK="${JAVA_HOME_21:-$(ls -d "$PWD"/.jdk/*/Contents/Home 2>/dev/null | head -1)}"
[ -x "$JDK/bin/javac" ] || { echo "Java 21 not found. Unpack a Temurin 21 JDK into .jdk/ or set JAVA_HOME_21."; exit 1; }
export JAVA_HOME="$JDK" ANDROID_HOME="${ANDROID_HOME:-$HOME/Library/Android/sdk}"
export APP_VERSION="$(node -p "require('./package.json').version")" BUILD_NUMBER="${BUILD_NUMBER:-$(($(date +%s) / 60))}"
npx tsc --noEmit; npx vite build --mode app --outDir dist --logLevel warn; npx cap sync android >/dev/null
(cd android && ./gradlew --console=plain -q assembleRelease)
mkdir -p builds; out="builds/sabi-sabi-store-$APP_VERSION.apk"; cp android/app/build/outputs/apk/release/app-release.apk "$out"
"$(ls -d "$ANDROID_HOME"/build-tools/* | sort -V | tail -1)/apksigner" verify "$out"; ls -lh "$out"
