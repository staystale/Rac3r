#!/bin/sh
# _n54co-stats.sh <outdir of _n54run-set.sh> <old folder with the off results> [track] : the changeover runs against off, paired
# (an off run made with the new counters is taken before the old one of the same seed)
tmp=$(mktemp -d)
cp "$2"/freshlocal-*.txt "$tmp"/ 2>/dev/null
for f in "$1"/*.json; do cp "$f" "$tmp/$( [ "${f##*/}" != "${f##*/off-}" ] && echo a-)${f##*/}"; done
SET=${SET:-off,clear} SEEDS=${SEEDS:-101-120} node tools/scratch/_n54stats.mjs "$tmp" "$3"
rm -rf "$tmp"
