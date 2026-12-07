export CHECK_PORT=8091
cd C:/Users/Admin/Desktop/G/rac3r/.claude/worktrees/ground
run() { LOCK=$(sh C:/Users/Admin/Desktop/G/browser-slot.sh H); "$@"; [ "$(cat $LOCK)" = H ] && rm $LOCK; }
for s in turini ouninpohja sardinia; do
  run env QUERY="&$s=1" STAGES=$s FRAMES=36000 node tools/stagecheck.mjs > tools/scratch/_run_$s.txt 2>&1
done
echo finished > tools/scratch/_runs.done
