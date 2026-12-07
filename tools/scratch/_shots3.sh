export CHECK_PORT=8097
R=C:/Users/Admin/Desktop/G/rac3r/.claude/worktrees
run() { LOCK=$(sh C:/Users/Admin/Desktop/G/browser-slot.sh H); "$@"; [ "$(cat $LOCK)" = H ] && rm $LOCK; }
cd $R/ground
for size in "844 390" "390 844"; do set -- $size; W=$1; HT=$2
  run env QUERY="&turini=1" LV=turini X=-94 Y=-709 H=3.12 W=$W HT=$HT OUT=$R/ground/tools/scratch/shots/turini-after2-${W}x$HT.png timeout 90 node tools/scratch/_spot.mjs
  run env QUERY="&ouninpohja=1" LV=ouninpohja X=-3566 Y=-1280 H=-2.73 W=$W HT=$HT OUT=$R/ground/tools/scratch/shots/ouni-after2-${W}x$HT.png timeout 90 node tools/scratch/_spot.mjs
done
echo finished > $R/ground/tools/scratch/_shots3.done
