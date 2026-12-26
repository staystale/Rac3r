#!/bin/sh
# _ladderbatch.sh - the lap-time ladders of the tyre checks (A and job 3): run from the repo root,
# output to the file given. INTERTYRES / TYREBALANCE come from the environment.
out="$1"; : > "$out"
run() { node tools/scratch/_tyreladder.mjs "$@" >> "$out" 2>&1; echo >> "$out"; }
ROAD=wl-thrifty,all-season,hk-ventoos,road-sport,yk-asport,tarmac-rally,ms-sporty,semi-slick
run thruston hatch-rwd 0 $ROAD
run thruston porch-gt3r 0 semi-slick,p-hard,p-medium,p-soft
for wet in 0 0.4 1; do
  run thruston hatch-rwd $wet hk-ventoos,ms-sporty,wl-thrifty-wet,kum-wet,ms-rain,gy-drizzle,yk-damp
  run thruston porch-gt3r $wet p-soft,p-medium,p-wet,p-inter
done
echo DONE >> "$out"
