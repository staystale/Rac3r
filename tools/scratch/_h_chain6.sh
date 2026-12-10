cd /c/Users/Admin/Desktop/G/rac3r/.claude/worktrees/smokepop
export CHECK_PORT=8090
O=tools/scratch/_h_chain6.txt; : > $O
LOCK=$(sh /c/Users/Admin/Desktop/G/browser-slot.sh H timing)
for r in 1 2 3; do
  echo -n "OFF r$r " >> $O; node tools/scratch/_h_dtab.mjs "" 30 2>&1 | tail -1 >> $O
  echo -n "ON  r$r " >> $O; node tools/scratch/_h_dtab.mjs "&bowwave=1" 30 2>&1 | tail -1 >> $O
done
grep -q "^H$" $LOCK && rm -f $LOCK
echo done >> $O
