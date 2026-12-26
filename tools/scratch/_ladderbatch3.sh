#!/bin/sh
# _ladderbatch3.sh - the gap tyres against their neighbours (TYREGAPS=1 INTERTYRES=1 TYREBALANCE=1)
out="$1"; : > "$out"
run() { node tools/scratch/_tyreladder.mjs "$@" >> "$out" 2>&1; echo >> "$out"; }
run thruston hatch-rwd 0 wl-thrifty,mt-sportsman,hk-ventoos,kd-tarmac,road-sport,et-street,yk-asport
run thruston hatch-rwd 0.5 mt-sportsman,road-sport,kum-wet,yk-damp
run thruston effing-tt 0 pre-spun,all-terrain,cp-cruiser,hk-suv,tm-hwy
run thruston effing-tt 0.7 pre-spun,all-terrain,cp-cruiser,hk-suv,tm-hwy
run thruston porch-gt3r 0 hk-club,yk-club,semi-slick,p-hard
run thruston porch-gt3r 0.8 wl-clubwet,kum-wet,p-wet,p-hard
echo DONE >> "$out"
