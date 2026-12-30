#!/bin/sh
# _n54raw.sh <setting off|both> <seeds...> - raw aifieldcheck output of the opening study's field (LINK=ai), 2 laps, kept for reading by hand
. tools/scratch/_n54env.sh
mode=$1; shift
for seed in "$@"; do
  if [ "$mode" = both ]; then export LINKEDBENDS=1 GAPTEST=1; fi
  OPENING=1 GRID=new DMG=1 RANKSTOP=10 UNTIL=finish LIMITS=10,10,10,10 CARS=ordi-arrs4avant,ordi-arrs2avant,estate-4x4,volvoh-850t5r ROLLS=1 TRACE=1 \
    node tools/aifieldcheck.mjs oultonpork-fosters hatch-rwd 4 20 $seed 2 > C:/Users/Admin/Desktop/G/_n54/raw-$mode-$seed.txt 2>&1
done
echo done > C:/Users/Admin/Desktop/G/_n54/raw-$mode.done
