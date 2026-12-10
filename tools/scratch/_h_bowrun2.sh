cd /c/Users/Admin/Desktop/G/rac3r/.claude/worktrees/smokepop
LOCK=$(sh /c/Users/Admin/Desktop/G/browser-slot.sh H)
export CHECK_PORT=8090
for v in "|off" "&bowwave=1|on"; do
  SCENE=safari MODE=brake SPEED=6 timeout 120 node tools/scratch/_h_bow.mjs "${v%|*}" "${v#*|}" 2>&1 | tail -2
done
grep -q "^H$" $LOCK && rm -f $LOCK
echo done > tools/scratch/_h_bowrun2.txt
