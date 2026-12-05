#!/bin/sh
# _tpafter.sh - the single-shot checks after the matrix (lock per job): enter, fade, field, renderhash
cd "$(dirname "$0")/../.."
LOCK=/c/Users/Admin/Desktop/G/.browser-busy
export CHECK_PORT=8092
while [ ! -s tools/scratch/_tp-F-on.out ]; do sleep 30; done
job() { out=$1; shift
  until (set -o noclobber; echo workerB > "$LOCK") 2>/dev/null; do sleep 20; done
  "$@" > "$out" 2>&1
  rm -f "$LOCK"; }
S=tools/scratch
EXTRA="" job $S/_aip-enter-off.log node $S/_aipshot.mjs enter 844x390 enter-off
EXTRA="&aipuffs=1" job $S/_aip-enter-on.log node $S/_aipshot.mjs enter 844x390 enter-on
EXTRA="" job $S/_aip-fade4.log node $S/_aipshot.mjs fade 844x390 fade4
EXTRA="&fadesteps=1" job $S/_aip-fade8.log node $S/_aipshot.mjs fade 844x390 fade8
EXTRA="&aipuffs=1" job $S/_aip-field844.log node $S/_aipshot.mjs field 844x390 field-on
EXTRA="&aipuffs=1" job $S/_aip-field390.log node $S/_aipshot.mjs field 390x844 field-on
EXTRA="" job $S/_aip-field844off.log node $S/_aipshot.mjs field 844x390 field-off
job $S/_aip-renderhash.log node tools/renderhash.mjs --only knobhill,test-track,highway
