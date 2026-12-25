#!/bin/sh
# Turns ../index.html into an Android project in app/android, made fresh each time, so change this script and never that folder.
# Needs Node 22+ and ImageMagick. Then: cd android && ./gradlew assembleDebug (needs Java 21 and the Android SDK)
set -eu
cd "$(dirname "$0")"
npm ci --no-audit --no-fund
rm -rf android www && mkdir www && cp ../index.html www/
npx cap add android
res=android/app/src/main/res
# launcher icons. The picture fills the middle, so Android can crop it to any shape
for d in mdpi:48:108 hdpi:72:162 xhdpi:96:216 xxhdpi:144:324 xxxhdpi:192:432; do
  n=${d%%:*}; r=${d#*:}; small=${r%%:*}; big=${r##*:}
  for f in ic_launcher ic_launcher_round; do convert icon.png -resize "${small}x$small" "$res/mipmap-$n/$f.png"; done
  convert icon.png -resize "${big}x$big" "$res/mipmap-$n/ic_launcher_foreground.png"
done
# the picture shown while the app opens
find $res -name 'splash.png' | while read -r f; do s=$(identify -format '%wx%h' "$f"); convert -size "$s" xc:'#12162c' "$f"; done
# fill the whole screen on phones from before Android 15 too, behind the camera hole. Newer ones always do
mkdir -p $res/values-v27
sed '/name="AppTheme.NoActionBar" /a <item name="android:windowLayoutInDisplayCutoutMode">shortEdges</item>' $res/values/styles.xml > $res/values-v27/styles.xml
grep -q shortEdges $res/values-v27/styles.xml
# Android's emoji helper borrows fonts from Google Play Services, and the phone closes the app whenever that restarts. The game doesn't need it
m=android/app/src/main/AndroidManifest.xml
sed -i 's#<manifest #<manifest xmlns:tools="http://schemas.android.com/tools" #;s#</application>#<provider android:name="androidx.startup.InitializationProvider" android:authorities="${applicationId}.androidx-startup" android:exported="false" tools:node="merge"><meta-data android:name="androidx.emoji2.text.EmojiCompatInitializer" tools:node="remove"/></provider></application>#' $m
grep -q EmojiCompatInitializer $m
# each build needs a higher number than the last, or phones and Google Play refuse it
sed -i "s/versionCode 1$/versionCode ${BUILD_NUMBER:-1}/;s/versionName \"1.0\"/versionName \"0.${BUILD_NUMBER:-1}\"/" android/app/build.gradle
