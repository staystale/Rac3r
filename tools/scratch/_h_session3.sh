#!/bin/bash
# H's simhash session: baseline with the switches off, then with ?aiengines=1&sounddist=1
cd C:/Users/Admin/Desktop/G/rac3r/.claude/worktrees/aieng2
set -o noclobber
until echo H > C:/Users/Admin/Desktop/G/.browser-busy 2>/dev/null; do sleep 1; done
echo "lock taken $(date +%T)" >| tools/scratch/_h_s3.log
export CHECK_PORT=8091
timeout 3000 node tools/simhash.mjs save >| tools/scratch/_sim_off.txt 2>&1
echo "off done $(date +%T)" >> tools/scratch/_h_s3.log
RAC3R_QUERY="aiengines=1&sounddist=1" timeout 3000 node tools/simhash.mjs >| tools/scratch/_sim_on.txt 2>&1
echo "on done $(date +%T)" >> tools/scratch/_h_s3.log
if [ "$(cat C:/Users/Admin/Desktop/G/.browser-busy)" = "H" ]; then rm -f C:/Users/Admin/Desktop/G/.browser-busy; fi
echo "unlocked $(date +%T)" >> tools/scratch/_h_s3.log
