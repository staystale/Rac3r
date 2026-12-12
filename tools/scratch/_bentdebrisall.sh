for sz in 844x390 390x844; do for car in hatch-rwd track-rwd; do for off in "" 1; do T=${car%-rwd}$([ -n "$off" ] && echo off || echo on); SZ=$sz CAR=$car OFF=$off TAG=$T SIZES=0.7,1.0 ZOOM=2.5 CHECK_PORT=8091 timeout 100 node tools/scratch/_bentdebris.mjs tools/scratch/out/bentarms2/debris 2>&1 | tail -1 | cut -c1-120; done; done; done
echo ALLDONE
