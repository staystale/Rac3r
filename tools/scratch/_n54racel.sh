#!/bin/sh
# _n54racel.sh <tag> <track> <seeds> [env...] - whole races locally on the AI link's switches
. tools/scratch/_n54env.sh
tag=$1; track=$2; seeds=$3; shift 3
env "$@" node tools/scratch/_n54race.mjs $track hatch-rwd $seeds 5 12 > C:/Users/Admin/Desktop/G/_n54/$tag.txt 2>&1
echo done >> C:/Users/Admin/Desktop/G/_n54/$tag.txt
