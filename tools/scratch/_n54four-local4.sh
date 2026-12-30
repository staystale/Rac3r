#!/bin/sh
# pass kinds: seeds 1-6, off and both, Oulton then Croughed, one race at a time
cd C:/Users/Admin/Desktop/G/rac3r/.claude/worktrees/n37-laps
. tools/scratch/_n54env.sh
for seed in 1 2 3 4 5 6; do for track in oultonpork-fosters croughed; do
  PAR=1 node tools/scratch/_n54four.mjs $track $seed off,both 2 2>/dev/null | grep '^{' > C:/Users/Admin/Desktop/G/_n54/four/pk-$track-$seed.txt
done; done
echo done > C:/Users/Admin/Desktop/G/_n54/four/pk.done
