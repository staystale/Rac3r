#!/bin/sh
# dr-pc.sh SHA TAG 'G json' [seeds] [diffs] - the round-7 table on the PC (G goes as base64: no quoting trouble)
S=C:/Users/Admin/AppData/Local/Temp/claude/s/003456426766/scratchpad/driftline
B=$(printf %s "$3" | base64 -w0)
sh C:/Users/Admin/Desktop/G/pc-run.sh DR-$2 "$1" "set GB64=$B&& set SEEDS=${4:-3,5,7}&& set DIFFS=${5:-0,1,2,3,4}&& set PAR=3&& set TAG=$2&& node tools/scratch/dr-qtab.mjs" > $S/dr-table-$2.txt 2>&1
