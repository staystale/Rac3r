#!/bin/sh
# _n54co-stats.sh <outdir of _n54run-set.sh> <old folder with the off results> : the changeover runs against off, paired
tmp=$(mktemp -d)
cp "$2"/freshlocal-*.txt "$tmp"/ 2>/dev/null
cp "$1"/*.json "$tmp"/
SET=${SET:-off,clear} SEEDS=${SEEDS:-101-120} node tools/scratch/_n54stats.mjs "$tmp" "$3"
rm -rf "$tmp"
