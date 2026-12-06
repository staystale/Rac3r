#!/bin/bash
LOCK=$(sh C:/Users/Admin/Desktop/G/browser-slot.sh H)
export CHECK_PORT=8091
cd C:/Users/Admin/Desktop/G/rac3r/.claude/worktrees/dakarbase
node tools/simhash.mjs save > ../dakar/tools/scratch/_sim_base.txt 2>&1
cp tools/.simhash ../dakar/tools/.simhash
cd ../dakar
node tools/simhash.mjs > tools/scratch/_sim_mine.txt 2>&1
echo done >> tools/scratch/_sim_mine.txt
if [ "$(cat $LOCK)" = "H" ]; then rm -f "$LOCK"; fi
