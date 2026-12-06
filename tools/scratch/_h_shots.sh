#!/bin/bash
cd C:/Users/Admin/Desktop/G/rac3r/.claude/worktrees/dakar
LOCK=$(sh C:/Users/Admin/Desktop/G/browser-slot.sh H)
export CHECK_PORT=8091
STAGE=dakar-1 OUT=tools/scratch/dakar timeout 200 node tools/scratch/_dakarshots.mjs >> tools/scratch/_shots2.txt 2>&1
echo done >> tools/scratch/_shots2.txt
if [ "$(cat $LOCK)" = "H" ]; then rm -f "$LOCK"; fi
