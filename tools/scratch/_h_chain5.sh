cd /c/Users/Admin/Desktop/G/rac3r/.claude/worktrees/smokepop
export CHECK_PORT=8090
O=tools/scratch/_h_chain5.txt; : > $O
LOCK=$(sh /c/Users/Admin/Desktop/G/browser-slot.sh H)
echo "== fmload" >> $O; node tools/scratch/_fmload.mjs "" "&bowwave=1" "&bowwave=1&safari=1&safariford=1" 2>&1 | tail -8 >> $O
echo "== AI cost" >> $O
for v in "" "&bowwave=1"; do timeout 110 node tools/scratch/_h_bowai.mjs "$v" 2>&1 | tail -1 >> $O; done
grep -q "^H$" $LOCK && rm -f $LOCK
echo "== frame time (main slot)" >> $O
LOCK=$(sh /c/Users/Admin/Desktop/G/browser-slot.sh H timing)
for r in 1 2 3; do
  echo -n "OFF r$r " >> $O; node tools/scratch/_h_dtab.mjs "" 30 2>&1 | tail -1 >> $O
  echo -n "ON  r$r " >> $O; node tools/scratch/_h_dtab.mjs "&bowwave=1" 30 2>&1 | tail -1 >> $O
done
grep -q "^H$" $LOCK && rm -f $LOCK
echo done >> $O
