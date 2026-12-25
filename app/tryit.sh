#!/bin/sh
# Opens the app on a running Android emulator, starts a camp, closes the app, and checks the camp is still there. Run from the repo's root
set -eu
app=game.holdout.camp
# if anything fails, say what the phone recorded about it
trap 'r=$?; [ $r = 0 ] || { echo "--- why"; adb logcat -d | grep -iE "$app|chromium|AndroidRuntime|DEBUG  |lowmemory|Capacitor" | grep -v "ResourcesManager\|PackageManager" | tail -70; }' EXIT
# Android's browser part borrows fonts from Google Play Services, so the phone closes any app like this one when that updates itself, as it does on a new phone. Only then, open it again
open_app() {
  adb shell am start -W -n $app/.MainActivity; sleep "$1"; adb shell pidof $app && return
  adb logcat -d | grep -E "Killing [0-9]+:$app.*depends on provider com.google.android.gms" || return 1
  adb logcat -c; adb shell am start -W -n $app/.MainActivity; sleep "$1"; adb shell pidof $app
}
adb install -r holdout-test.apk
adb logcat -c
open_app 40
adb exec-out screencap -p > phone-home.png
# tap New camp, then Start, by asking the page where they are
cat > /tmp/tap.js <<'J'
const id=process.argv[2];(async()=>{const l=await(await fetch('http://127.0.0.1:9222/json')).json(),w=new WebSocket(l[0].webSocketDebuggerUrl);w.onopen=()=>w.send(JSON.stringify({id:1,method:'Runtime.evaluate',params:{expression:id,awaitPromise:true,returnByValue:true}}));w.onmessage=e=>{const r=JSON.parse(e.data).result;console.log(JSON.stringify(r.result.value));process.exit(r.exceptionDetails?1:0)}})();setTimeout(()=>process.exit(1),30000)
J
page() { adb forward tcp:9222 localabstract:webview_devtools_remote_"$(adb shell pidof $app | tr -d '\r')" >/dev/null; node /tmp/tap.js "$1"; }
page "\$('bNew').click();\$('fresh').click();opts.tips=opts.pop=false;day=5;save();queue.then(()=>nat1('Filesystem','readFile',fileOf('camp'))).then(r=>'file says day '+JSON.parse(r.data).day)" | tee /tmp/saved
grep -q 'day 5' /tmp/saved
sleep 5
adb exec-out screencap -p > phone-camp.png
# the browser part loses its storage, and the app is closed and opened again
page "localStorage.clear();'cleared'"
adb shell am force-stop $app
open_app 25
page "\$('cont').textContent" | tee /tmp/back
adb exec-out screencap -p > phone-back.png
grep -q 'day 5' /tmp/back
# and again a few times, in case it only goes wrong sometimes
for i in 1 2 3 4 5 6; do adb shell am force-stop $app; open_app 15; done
if adb logcat -d | grep -E 'chromium.*Uncaught|Capacitor/Console.*Uncaught|AndroidRuntime.*FATAL EXCEPTION'; then exit 1; fi
echo 'the app opens, and its camps survive'
