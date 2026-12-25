#!/bin/sh
# Makes the signed file Google Play wants, holdout-play.aab. Run app/make.sh first. Needs ANDROID_KEY (the key file as base64) and ANDROID_KEY_PASSWORD
set -eu
cd "$(dirname "$0")"
[ -n "${ANDROID_KEY:-}" ] && [ -n "${ANDROID_KEY_PASSWORD:-}" ] || { echo "::error::The signing key isn't set up yet. See step 3 of PLAYSTORE.md"; exit 1; }
key=$(mktemp); trap 'rm -f "$key"' EXIT
printf %s "$ANDROID_KEY" | tr -d ' \r\n' | base64 -d > "$key"
(cd android && ./gradlew --no-daemon bundleRelease)
cp android/app/build/outputs/bundle/release/app-release.aab ../holdout-play.aab
jarsigner -keystore "$key" -storepass:env ANDROID_KEY_PASSWORD -sigalg SHA256withRSA -digestalg SHA-256 ../holdout-play.aab upload > /dev/null
jarsigner -verify ../holdout-play.aab | grep -q 'jar verified'
echo "signed, version ${BUILD_NUMBER:-1}"
