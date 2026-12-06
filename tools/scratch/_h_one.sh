#!/bin/bash
cd C:/Users/Admin/Desktop/G/rac3r/.claude/worktrees/dakar
LOCK=$(sh C:/Users/Admin/Desktop/G/browser-slot.sh H)
export CHECK_PORT=8091
timeout 100 node "$1" > tools/scratch/_one.txt 2>&1
echo done >> tools/scratch/_one.txt
if [ "$(cat $LOCK)" = "H" ]; then rm -f "$LOCK"; fi
