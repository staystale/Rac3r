#!/bin/sh
# _ladderbatch2.sh - the wet ladders (the AI plans for the grip the tyre gives at that wetness) and
# the gap tyres' ladders; output to the file given. Switches come from the environment.
out="$1"; : > "$out"
run() { node tools/scratch/_tyreladder.mjs "$@" >> "$out" 2>&1; echo >> "$out"; }
for wet in 0.2 0.4 0.7 1; do
  run thruston hatch-rwd $wet hk-ventoos,ms-sporty,wl-thrifty-wet,kum-wet,ms-rain,gy-drizzle,yk-damp
  run thruston porch-gt3r $wet p-soft,p-medium,p-hard,p-wet,p-inter
done
echo DONE >> "$out"
