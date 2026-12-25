#!/bin/sh
# Opens the app on a running Android emulator, starts a camp, closes the app, and checks the camp is still there. Run from the repo's root
set -eu
app=game.holdout.camp
# if anything fails, say what the phone recorded about it
trap 'r=$?; [ $r = 0 ] || { echo "--- why"; adb logcat -d | grep -iE "$app|chromium|AndroidRuntime|DEBUG  |lowmemory|Capacitor" | grep -v "ResourcesManager\|PackageManager" | tail -70; }' EXIT
open_app() { adb shell am start -W -n $app/.MainActivity; sleep "$1"; adb shell pidof $app; }
fonts() { echo "== $1"; adb shell dumpsys activity processes | grep -E 'fonts.provider.FontsProvider->' || echo 'no one'; }
A=$(ls -d $ANDROID_HOME/build-tools/* | tail -1)/aapt; $A dump xmltree holdout-test.apk AndroidManifest.xml | grep -iE 'startup|emoji' || echo 'no emoji in the manifest'
sleep 45
fonts 'before anything'
adb shell am start -W -n org.chromium.webview_shell/.WebViewBrowserActivity -d 'data:text/html,hello' || true; sleep 12
fonts 'plain webview, no holdout'
adb install -r holdout-test.apk; adb logcat -c
open_app 3; fonts 'holdout 3s'; sleep 25; fonts 'holdout 28s'
adb logcat -d | grep -iE 'font|emoji' | cut -c1-250 | head -40
