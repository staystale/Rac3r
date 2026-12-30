#!/bin/sh
# _n54run-set.sh <outdir> <track> <setting> <seed> [seed...] - one race at a time on the AI link's switches (LINK=ai), one json file a seed
# (run from the repo's folder; the switches come from tools/scratch/_n54env.sh)
. tools/scratch/_n54env.sh
out=$1; track=$2; setting=$3; shift 3
mkdir -p "$out"
for seed in "$@"; do
  PAR=1 node tools/scratch/_n54four.mjs $track $seed $setting 2 2>/dev/null | grep '^{' > "$out/$setting-$track-$seed.json"
done
