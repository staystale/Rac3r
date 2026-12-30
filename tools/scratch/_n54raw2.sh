#!/bin/sh
# _n54raw2.sh <outfile> <track> <seed> <env...> - one race of the AI link's field with the incident and split traces kept (env pairs like COLDPLAN=1 OPENCARE=1 TRACKC=2)
. tools/scratch/_n54env.sh
out=$1; track=$2; seed=$3; shift 3
env LINKEDBENDS=1 "$@" EVT=1 OPENING=1 GRID=new DMG=1 RANKSTOP=10 LIMITS=10,10,10,10 CARS=ordi-arrs4avant,ordi-arrs2avant,estate-4x4,volvoh-850t5r ROLLS=1 TRACE=1 \
  node tools/aifieldcheck.mjs $track hatch-rwd 4 20 $seed 2 2>/dev/null | grep -a "^TRACE EVT\|^TRACE SPL\|INCIDENTS\|^OPEN \|^  #" > "$out"
