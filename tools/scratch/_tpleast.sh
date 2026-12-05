#!/bin/sh
# _tpleast.sh - ?aipuffs ON worst cases again with makeRoom's least-life-left pick, then renderhash
cd "$(dirname "$0")/../.."
LOCK=/c/Users/Admin/Desktop/G/.browser-busy
export CHECK_PORT=8092 SECS=60
run() { out=$1; shift
  until (set -o noclobber; echo workerB > "$LOCK") 2>/dev/null; do sleep 20; done
  "$@" > "$out" 2>&1
  rm -f "$LOCK"; }
S=tools/scratch
EXTRA="&aipuffs=1" SIZE=844x390 SURF=gravel SMOKE=all NODRIPS=1 COLD=1 run $S/_tp-B-least.out node $S/_trailpop.mjs
EXTRA="&aipuffs=1" SIZE=844x390 SURF=gravel SMOKE=all NODRIPS=0 COLD=1 run $S/_tp-Bd-least.out node $S/_trailpop.mjs
EXTRA="&aipuffs=1" SIZE=1280x720 SURF=gravel SMOKE=all NODRIPS=1 COLD=1 run $S/_tp-D-least.out node $S/_trailpop.mjs
run $S/_aip-renderhash2.log node tools/renderhash.mjs --only knobhill,test-track,highway
echo ALLDONE
