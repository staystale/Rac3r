#!/bin/sh
# runs _trailpop.mjs for the named cases in order: name:SIZE:SURF:SMOKE:NODRIPS:COLD
cd "$(dirname "$0")/../.."
export CHECK_PORT=8092 SECS=60
for spec in "$@"; do
  IFS=: read name size surf smoke nod cold <<EOF
$spec
EOF
  SIZE=$size SURF=$surf SMOKE=$smoke NODRIPS=$nod COLD=$cold node tools/scratch/_trailpop.mjs > tools/scratch/_tp-$name.out 2>&1
done
