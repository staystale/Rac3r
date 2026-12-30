#!/bin/sh
# _n54c1run.sh <outdir> <track> <seed...> - the opening of a full field (LINK=ai + ?linkedbends), raw output with the traces; to the exit of corner 2
. tools/scratch/_n54env.sh
out=$1; track=$2; shift 2
mkdir -p "$out"
for seed in "$@"; do
  LINKEDBENDS=1 TRACKC=${TRACKC:-} OPENING=1 GRID=new DMG=1 RANKSTOP=10 UNTIL=c2 LIMITS=10,10,10,10 CARS=ordi-arrs4avant,ordi-arrs2avant,estate-4x4,volvoh-850t5r ROLLS=1 TRACE=1 \
    node tools/aifieldcheck.mjs $track hatch-rwd 4 20 $seed 1 2>/dev/null | grep -a "^TRACE OFF\|^OPEN \|INCIDENTS" > "$out/$track-$seed.txt"
done
