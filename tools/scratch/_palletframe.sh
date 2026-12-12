#!/bin/bash
# the cap A/B: LOAD_PART_CAP 48 (as is) against ${RAISED:-64}, three interleaved rounds
cd "$(dirname "$0")/../.." || exit 1
FILE=src/world/debris.ts
for round in 1 2 3; do
  for cap in 48 ${RAISED:-64}; do
    sed -i "s/^const LOAD_PART_CAP = [0-9]*;/const LOAD_PART_CAP = $cap;/" $FILE
    node tools/scratch/_palletframe.mjs "round $round cap $cap"
  done
done
sed -i "s/^const LOAD_PART_CAP = [0-9]*;/const LOAD_PART_CAP = 48;/" $FILE
