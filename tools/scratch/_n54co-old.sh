#!/bin/sh
# _n54co-old.sh <four folder> <changeover out dir(s)...> : Croughed and Oulton, the changeover's clear runs against the OFF runs of the same machine (seeds 1-14 PC, 17-30 laptop)
four=$1; shift
tmp=$(mktemp -d)
for f in "$four"/croughed-*.txt "$four"/oultonpork-fosters-*.txt "$four"/local-croughed-*.txt "$four"/local-oultonpork-fosters-*.txt; do
  grep -a '"setting":"off"' "$f" > "$tmp/off-$(basename $f)" 2>/dev/null
done
for d in "$@"; do cp "$d"/* "$tmp"/ 2>/dev/null; done
SET=off,clear SEEDS=${SEEDS:-1-30} FILES='.' node tools/scratch/_n54stats.mjs "$tmp" ${TRACK}
rm -rf "$tmp"
