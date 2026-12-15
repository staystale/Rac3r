#!/bin/sh
# ck_parts.sh (worker CK): ablation of ?airecover's four parts on four discriminating cases
cd C:/Users/Admin/Desktop/G/rac3r/.claude/worktrees/aitune
for P in 1 6 8; do
  AICORNER=1 AIRECOVER=1 CKPARTS=$P CKONLY=estonia_dry,shelsley-squalls_dry,naffcar_dry,corsica_rain CKOUT=tools/scratch/aitune/runP$P node tools/scratch/aitune/ck_suite.mjs > tools/scratch/aitune/runP$P.log 2>&1
done
echo PARTS_DONE >> tools/scratch/aitune/runP8.log
