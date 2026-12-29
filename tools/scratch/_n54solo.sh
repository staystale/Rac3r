#!/bin/sh
# _n54solo.sh <tag> [env...] - croughed Evo9, thruston, oulton: all ranks, 3 laps, on the AI link's switches
. tools/scratch/_n54env.sh
tag=$1; shift
for c in croughed-evo9 thruston oulton-fosters; do env "$@" node tools/scratch/_n54meas.mjs $c 3 2>/dev/null | grep '^{' > C:/Users/Admin/Desktop/G/_n54/$tag-$c.json; done
echo done > C:/Users/Admin/Desktop/G/_n54/$tag.done
