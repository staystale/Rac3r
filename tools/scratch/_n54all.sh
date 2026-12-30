#!/bin/sh
# _n54all.sh <tag> <out folder> [env...] - every case, 3 flying laps per rank, one json line each
. tools/scratch/_n54env.sh
tag=$1; out=$2; shift 2
for c in croughed-evo9 croughed-coarsa thruston brands-indy snotterton-100 dongington oulton-fosters; do
  env "$@" node tools/scratch/_n54meas.mjs $c 3 > $out/$tag-$c.json 2>$out/$tag-$c.err
done
echo done > $out/$tag.done
