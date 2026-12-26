#!/bin/sh
# _ovalab.sh OLDSHA "level cars diff laps" [seeds]: _ovaldodge.mjs with the old obstacle rule, then this checkout's
old=$1; set -f; args=$2; seeds=${3:-"1 2 3"}; keep=$(mktemp)
cp src/ai/driverObstacle.ts "$keep"; set -- $args
for v in before after; do
  [ $v = before ] && git show "$old:src/ai/driverObstacle.ts" > src/ai/driverObstacle.ts || cp "$keep" src/ai/driverObstacle.ts
  echo "== $v $args"; for s in $seeds; do SHORT=1 node tools/scratch/_ovaldodge.mjs $1 $2 $3 $s $4; done
done
cp "$keep" src/ai/driverObstacle.ts; rm -f "$keep"
