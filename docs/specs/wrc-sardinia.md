# WRC stage 3: Sardinia (Rally Italia Sardegna) - plan, 12-07

Third famous stage after the Col de Turini and Ouninpohja: Rally Italia Sardegna - narrow, rough, rocky
gravel through scrub, with blind crests; the stages round Pattada (Monte Lerno) are the classic ones.
Behind `?sardinia=1`.

## The real stage and the section used (ASSUMED: the owner may pick another)
Monte Lerno (40.607 N, 9.166 E) is a peak by Pattada, in the Sassari province. The road used is the
grade-2 track OSM way 143209038 (highway=track, tracktype=grade2, no surface tag), 8.2 km real, from
40.6619 N, 9.2165 E to 40.6731 N, 9.2904 E, west to east, about 6 km north-east of the Monte Lerno peak.
I do not know that the rally uses this exact road: it is the longest connected unpaved track of the area in
the map data, so the section and the direction are ASSUMED. At HALF SCALE: 4.09 km, 59 m of rise.
No cut needed: the AI line predicts 4.4 min.

## Map data (as Turini / Ouninpohja)
`tools/sardiniatrace.mjs` (from `tools/ouninpohjatrace.mjs`): OSM way in `tools/venues/sardinia.osm.json`
((c) OpenStreetMap contributors, ODbL); heights EU-DEM 25 m (Copernicus) via Open Topo Data in
`tools/venues/sardinia.elev.json`; half scale, smoothed -> `src/world/levels/venues/sardinia.ts`.

## Reused and new
Reused: the Ouninpohja builder shape (run-up, start, finish, stop zone, ghost segment, `fitClimbRoad`,
`hillClimbOf`), gravel surface, the shared stone / post rules in spikesdress.ts.
New: `world/levels/sardinia.ts` (builder, no drops beside the road) and `sardiniadress.ts` (granite boulders
and cork-oak scrub, at least 5 m off the road edge). Authored jump crests were tried (Ouninpohja's
mechanism, 0.9-1.9 m) and DROPPED: with them the demo driver left the road after the second crest and wedged
27 m off in the scrub; the stage keeps the real heights' rises (59 m in all).

## Fairness rules kept
Boulders and trees no nearer than 5 m to the road's edge; the road is 6.5 m wide; no cliff beside it (a
drop beside the first, narrower version threw the demo car 25 m down).

## CLAUDE.md section 6
1 reference: Rally Italia Sardegna, OSM + EU-DEM. 2 time of day: noon (hot dry Sardinia). 3 features:
rough narrow gravel, granite boulders, cork-oak scrub, the track's real rises. 4 meant to fail you at:
a rough narrow road with rock close. 5 risky bonus: none (a stage: the clock).
6 surface: gravel over a grass / scrub base; weather lays rain.

## Owner questions
1. The section and direction (ASSUMED, see above) and whether the real stage's roads can be named for me.
2. Road width 6.5 m. 3. The name (parody "Sardinia Sardine"). 4. Authored crests as at Ouninpohja? 5. Day only.
