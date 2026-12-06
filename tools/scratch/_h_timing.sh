#!/bin/bash
cd C:/Users/Admin/Desktop/G/rac3r/.claude/worktrees/dakar
LOCK=$(sh C:/Users/Admin/Desktop/G/browser-slot.sh H timing)
export CHECK_PORT=8091 CAR=rally-4x4
for lv in stage-sahara-sandpants dakar-1 dakar-3; do
  extra="&ai=5&noaudio=1"; case $lv in dakar*) extra="&dakar=1&ai=5&noaudio=1";; esac
  timeout 150 node tools/framecheck.mjs $lv "$extra" 2>&1 | tail -3 | cut -c1-240
done > tools/scratch/_timing.txt 2>&1
echo done >> tools/scratch/_timing.txt
if [ "$(cat $LOCK)" = "H" ]; then rm -f "$LOCK"; fi
