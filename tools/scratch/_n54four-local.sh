#!/bin/sh
# _n54four-local.sh - the four settings locally, seeds 30 down to 21, Oulton then Croughed each seed, one race at a time
cd C:/Users/Admin/Desktop/G/rac3r/.claude/worktrees/n37-laps
. tools/scratch/_n54env.sh
for seed in 30 29 28 27 26 25 24 23 22 21; do for track in oultonpork-fosters croughed; do
  PAR=1 node tools/scratch/_n54four.mjs $track $seed off,clear,gap,both 2 2>/dev/null | grep '^{' > C:/Users/Admin/Desktop/G/_n54/four/local-$track-$seed.txt
done; done
echo done > C:/Users/Admin/Desktop/G/_n54/four/local.done
