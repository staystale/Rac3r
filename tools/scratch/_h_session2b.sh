#!/bin/bash
# H's browser session: lock (poll 1 s), the cost check, the demos, the page loads, unlock only if H
cd C:/Users/Admin/Desktop/G/rac3r/.claude/worktrees/aieng2
set -o noclobber
until echo H > C:/Users/Admin/Desktop/G/.browser-busy 2>/dev/null; do sleep 1; done
echo "lock taken $(date +%T)" >| tools/scratch/_h_s2b.log
export CHECK_PORT=8091
timeout 600 node tools/aiengcheck.mjs >| tools/scratch/_aieng_run3.txt 2>&1
echo "check done $(date +%T)" >> tools/scratch/_h_s2b.log
timeout 300 node tools/aiengdemo.mjs >| tools/scratch/_aieng_demo3.txt 2>&1
echo "demo done $(date +%T)" >> tools/scratch/_h_s2b.log
timeout 200 node tools/scratch/_fmload.mjs "&aiengines=1&sounddist=1" >| tools/scratch/_aieng_load3.txt 2>&1
timeout 200 node tools/scratch/_fmload.mjs "" >> tools/scratch/_aieng_load3.txt 2>&1
echo "load done $(date +%T)" >> tools/scratch/_h_s2b.log
if [ "$(cat C:/Users/Admin/Desktop/G/.browser-busy)" = "H" ]; then rm -f C:/Users/Admin/Desktop/G/.browser-busy; fi
echo "unlocked $(date +%T)" >> tools/scratch/_h_s2b.log
