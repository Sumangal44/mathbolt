#!/usr/bin/env bash
set -euo pipefail

KEYSTORE_PATH="$(cd "$(dirname "$0")/.." && pwd)/release.keystore"
if [ -f "$KEYSTORE_PATH" ]; then
  echo "Keystore already exists at $KEYSTORE_PATH"
  exit 0
fi

KEYTOOL="${JAVA_HOME:-/Users/sumu/.gradle/jdks/eclipse_adoptium-17-aarch64-os_x.2/jdk-17.0.21+9/Contents/Home}/bin/keytool"
if [ ! -x "$KEYTOOL" ]; then
  KEYTOOL="keytool"
fi

"$KEYTOOL" -genkeypair -v \
  -keystore "$KEYSTORE_PATH" \
  -alias "${RELEASE_KEY_ALIAS:-aru}" \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000 \
  -storepass "${RELEASE_STORE_PASSWORD:-aru-mathworkout}" \
  -keypass "${RELEASE_KEY_PASSWORD:-aru-mathworkout}" \
  -dname "CN=ARU Math Workout, OU=Mobile, O=ARU, L=Bengaluru, S=KA, C=IN"
