# WRC stage 6: Fafe (Rally de Portugal) - plan, 12-14

Next famous stage after the Col de Turini, Ouninpohja, Sardinia, Safari and Acropolis: the Rally de
Portugal's Fafe, fast gravel through plantation hills with big crowds and the Lameirinha jump. Always in the menu.

## The real stage and the section used (ASSUMED: the owner may pick another)
Fafe is a town in the district of Braga (41.451 N, 8.171 W). The map data holds no named rally stage
road, so the road used is OSM way 267322686 (highway=unclassified, surface=gravel), the longest single
gravel road near the town: 4.4 km real, from 41.4583 N, 8.1199 W (about 3 km east of the town centre)
east-north-east to 41.4711 N, 8.0860 W, climbing 241 m. I do not know that the rally uses this road, so
the section and the direction are ASSUMED. At HALF SCALE: 2.19 km. No cut needed (the AI line predicts
2.7 min, the demo driver 174 s).
The jump (the Fafe / Lameirinha jump) is not in the map data and the heights (EU-DEM, 25 m) cannot show a
2 m take-off, so it is an AUTHORED crest (Ouninpohja's mechanism: a cosine hump added to the rise, 2.0 m
high, 24 m half length). It was wanted at the heights' sharpest crest (road m 530: a 15 % climb ending in a
shelf); the straight-before-and-after rule moved it to road m 370. ASSUMED.

## Map data (as Sardinia)
`tools/wrcstagetrace.mjs fafe` (the Sardinia trace with the stage as an argument; Panzerplatte uses the
same file): the way in `tools/venues/fafe.osm.json` ((c) OpenStreetMap contributors, ODbL); heights EU-DEM 25 m
(Copernicus) via Open Topo Data in `tools/venues/fafe.elev.json`; half scale, smoothed, no hairpin folds
(two hairpin-like bends, least radius 11 m, none pushed) -> `src/world/levels/venues/fafe.ts`.

## Reused and new
Reused: Acropolis' layout and dressing helpers (run-up, start, finish, stop zone, ghost segment,
`fitClimbRoad`, `flattenHairpinRise`, `hillClimbOf`, `wrcStageDressing`, off-road filters), the Ouninpohja
jump crest (`placeJumps`, `jumpRise`), gravel, the stage's rally bushes.
New: `world/levels/wrcstage.ts` (one builder for a traced stage, also used by Panzerplatte), `fafe.ts`,
`fafedress.ts` (eucalyptus = leafy trees and pine = firs at 40 %, granite outcrops, crowds on the banks every
380 m and round the crest, trees kept 26 m off the road at the crest and its landing).

## Fairness rules kept
Trees and rocks no nearer than 5 m to the road's edge; 6.5 m road; no painted lines; no cliff beside the
road; the jump is a symmetric hump (the landing is the take-off slope) on a straight, with crowds at it.

## CLAUDE.md section 6
1 reference: Rally de Portugal's Fafe, OSM + EU-DEM. 2 time of day: 13:00, warm. 3 features: fast gravel,
plantation trees, crowds, one jump. 4 meant to fail you at: carrying speed over the crest and landing late
for the bend after it. 5 risky bonus: none (a stage: the clock). 6 surface: gravel over a grass base.

## Owner questions
1. The section and the direction (ASSUMED, see above); can the real stage's roads be named?
2. The jump: authored, at road m 370 (not where the real one is). 3. Road width 6.5 m. 4. The name
(PROPOSED parody "Fafe Flyover"). 5. Day only. 6. The climb: see the grades in NOTES 12-14.
