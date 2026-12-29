#!/bin/bash
# Builds, then runs the tests: ./check.sh for all of them (about 7 minutes), or ./check.sh camptest uitest for some.
# CHROME=/path/to/chrome if yours is somewhere else. The three that need `npm i peer` run last: sololink linktest mptest
cd "$(dirname "$0")" && python3 build.py || exit 1
C=${CHROME:-/opt/pw-browsers/chromium};[ -x "$C" ] || C=/usr/bin/google-chrome
D=$(mktemp -d);cp *.js *.html "$D";cp -r icons "$D";[ -d node_modules ] && ln -s "$PWD/node_modules" "$D/node_modules"
sed -i "s#/usr/bin/google-chrome#$C#" "$D"/*.js;bad=0
# these run together. A few count real seconds, so they get the machine to themselves
run(){ for t in "$@";do (cd "$D";timeout 170 node $t.js >$t.log 2>&1;echo $? >$t.exit)& done;wait;for t in "$@";do if [ "$(cat "$D/$t.exit")" = 0 ];then echo "ok    $t";else echo "FAIL  $t";tail -n 12 "$D/$t.log"|cut -c1-300;bad=1;fi;done;}
if [ $# -gt 0 ];then run "$@";else
run camptest modetest rulestest shifttest;run asktest militarytest economytest;run worldtest widetest savetest;run solotest steamtest labtest;run curetest coasttest electrictest
run learntest hometest pctest;run uitest touch scene2;run richtest;run fighttest;run sololink linktest;run mptest;fi
rm -rf "$D";exit $bad
