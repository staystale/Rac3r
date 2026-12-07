export CHECK_PORT=8091
R=C:/Users/Admin/Desktop/G/rac3r/.claude/worktrees
run() { LOCK=$(sh C:/Users/Admin/Desktop/G/browser-slot.sh H); "$@"; [ "$(cat $LOCK)" = H ] && rm $LOCK; }
W=390; HT=844
for tree in tbase ground; do
  cd $R/$tree
  label=$([ $tree = tbase ] && echo before || echo after)
  run env QUERY="&turini=1" LV=turini X=-94 Y=-709 H=3.12 W=$W HT=$HT OUT=$R/ground/tools/scratch/shots/turini-$label-${W}x$HT.png timeout 90 node tools/scratch/_spot.mjs
  run env QUERY="&ouninpohja=1" LV=ouninpohja X=-3566 Y=-1280 H=-2.73 W=$W HT=$HT OUT=$R/ground/tools/scratch/shots/ouni-$label-${W}x$HT.png timeout 90 node tools/scratch/_spot.mjs
done
cd $R/ground
run env QUERY="" LV=stage-mont-brakefade X=36 Y=63.6 H=-1.5 W=$W HT=$HT OUT=$R/ground/tools/scratch/shots/tape-before-${W}x$HT.png timeout 90 node tools/scratch/_spot.mjs
run env QUERY="&stoneclear=1" LV=stage-mont-brakefade X=36 Y=63.6 H=-1.5 W=$W HT=$HT OUT=$R/ground/tools/scratch/shots/tape-after-${W}x$HT.png timeout 90 node tools/scratch/_spot.mjs
run env STAGE=dakar-1 OUT=tools/scratch/dg timeout 250 node tools/scratch/_dshots2.mjs
echo finished > $R/ground/tools/scratch/_shots2.done
