#!/bin/bash
# Makes your Google Play upload key, once: npm run key
set -euo pipefail
cd "$(dirname "$0")/.."
DIR="${SABI_KEY_DIR:-$HOME/.config/sabi-sabi}"
if [ -e "$DIR/upload.jks" ] || [ -e "$DIR/upload.properties" ]; then echo "You already have a key in $DIR. Nothing was changed."; exit 0; fi
JDK="${JAVA_HOME_21:-$(ls -d "$PWD"/.jdk/*/Contents/Home 2>/dev/null | head -1)}"
[ -x "$JDK/bin/keytool" ] || { echo "Java 21 not found. Unpack a Temurin 21 JDK into .jdk/ or set JAVA_HOME_21."; exit 1; }
umask 077; mkdir -p "$DIR"
export SABI_PASS="$(openssl rand -hex 20)"
"$JDK/bin/keytool" -genkeypair -keystore "$DIR/upload.jks" -storetype PKCS12 -alias upload -keyalg RSA -keysize 4096 -validity 10950 -dname "CN=Sabi-Sabi Store" -storepass:env SABI_PASS -keypass:env SABI_PASS 2>/dev/null
printf 'storeFile=%s\nalias=upload\npassword=%s\n' "$DIR/upload.jks" "$SABI_PASS" > "$DIR/upload.properties"
echo "Done! Your key is in this folder:"; echo "  $DIR"
echo "Copy the whole folder to a USB stick or a private drive now. Never send it to anyone."
