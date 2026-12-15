#!/bin/sh
# ck_ab.sh (worker CK) - A/B of the speed plan's corner factor K (globalThis.__AI_K), solo d3,d4, both seeds
# usage: sh ck_ab.sh <K>   (runs 3 at a time)
K=$1
cd C:/Users/Admin/Desktop/G/rac3r/.claude/worktrees/aitune
run() { CKK=$K CKMODES=solo CKDIFFS=3,4 CKOUT=tools/scratch/aitune/ab/k$K node tools/scratch/aitune/ck_run.mjs $1 $2 $3 1,2 3 > tools/scratch/aitune/ab/k$K-$1_$3.log 2>&1; }
mkdir -p tools/scratch/aitune/ab/k$K
run fafe rally-4x4 dry & run estonia rally-4x4 dry & run corsica rally-4x4 rain & wait
run dakar-3 rally-4x4 dry & run sardinia rally-4x4 dry & run moanaco civvic-btcc dry & wait
echo ABDONE $K
