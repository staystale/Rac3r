#!/bin/bash
# interleaved frame-time rounds, ?morestones off / on: stage-col-de-fromage and highway
cd "C:/Users/Admin/Desktop/G/rac3r/.claude/worktrees/stones"
for round in 1 2 3; do
  for level in stage-col-de-fromage highway; do
    for extra in "" "&morestones=1"; do
      echo "round $round $level extra[$extra]"
      CHECK_PORT=8096 timeout 200 node tools/framecheck.mjs $level "$extra" 2>&1 | grep "median\|FROZEN\|rror"
    done
  done
done
echo DONE
