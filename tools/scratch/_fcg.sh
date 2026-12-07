export CHECK_PORT=8091
R=C:/Users/Admin/Desktop/G/rac3r/.claude/worktrees
LOCK=$(sh C:/Users/Admin/Desktop/G/browser-slot.sh H timing)
for i in 1 2; do for tree in tbase ground; do cd $R/$tree; echo "== $tree" >> $R/ground/tools/scratch/_fcg.out; timeout 170 node tools/framecheck.mjs dakar-1 "&dakar=1&noaudio=1" 2>&1 | head -n 2 >> $R/ground/tools/scratch/_fcg.out; done; done
[ "$(cat $LOCK)" = H ] && rm $LOCK
echo finished > $R/ground/tools/scratch/_fcg.done
