#!/bin/sh
# _tpaip.sh - the ?aipuffs OFF / ON matrix, one browser at a time (lock .browser-busy, held per run)
# runs: name:size:surf:smoke:nodrips:cold. Output _tp-<name>-off.out / -on.out
cd "$(dirname "$0")/../.."
LOCK=/c/Users/Admin/Desktop/G/.browser-busy
export CHECK_PORT=8092 SECS=60
for spec in "$@"; do
  IFS=: read name size surf smoke nod cold <<EOT
$spec
EOT
  for mode in off on; do
    extra=""; [ "$mode" = on ] && extra="&aipuffs=1"
    until (set -o noclobber; echo workerB > "$LOCK") 2>/dev/null; do sleep 20; done
    SIZE=$size SURF=$surf SMOKE=$smoke NODRIPS=$nod COLD=$cold EXTRA=$extra \
      node tools/scratch/_trailpop.mjs > tools/scratch/_tp-$name-$mode.out 2>&1
    rm -f "$LOCK"
  done
done
