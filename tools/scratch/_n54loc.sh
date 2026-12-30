#!/bin/sh
# _n54loc.sh <tag> <track> <seeds...> [env...] - the opening suite locally (PAR 2), output to _n54/<tag>.txt
. tools/scratch/_n54env.sh
tag=$1; track=$2; seeds=$3; shift 3
env "$@" TRACKS=$track COUNTS=20 STOPS=10 SEEDS=$seeds DIFF=4 CAR=hatch-rwd LIMITS=10,10,10,10 CARS=ordi-arrs4avant,ordi-arrs2avant,estate-4x4,volvoh-850t5r ROLLS=1 TRACE=1 TRACELIST=1 PAR=2 node tools/openingsuite.mjs > C:/Users/Admin/Desktop/G/_n54/$tag.txt 2>&1
echo done >> C:/Users/Admin/Desktop/G/_n54/$tag.txt
