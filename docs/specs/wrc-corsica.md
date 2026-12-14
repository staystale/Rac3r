# WRC stage 10: Corsica (Tour de Corse) - plan, 12-14

The next of the owner's nine rallies after Condor and Whaanga: a narrow twisting mountain TARMAC road in the
Corsican hills, stone walls and maquis scrub beside it. Behind `?corsica=1`. Same builder and trace tool as
Fafe, Condor and Whaanga.

## The real stage and the section used (ASSUMED: the owner cannot check, so I chose)
The map data holds no named stage road, so the road used is the D 56 (OSM "Strada d'Appricciani" and "Strada
di Bocca Vella", highway=tertiary, surface=asphalt, smoothness=good) in the hills north-east of Ajaccio: OSM
ways 701822222, 1286414159, 1102370962 and 1102370961 (the first 5.5 km of the road, from its north end at
42.1604 N 8.7825 E; the course skips the first 0.5 km). 5.0 km real, 2.5 km at half scale, between 42.1456 N
8.7513 E (427 m, the start) and 42.1580 N 8.7791 E (470 m, the finish), DRIVEN UPHILL. Section, direction,
width (6.5 m, as the other WRC stages; the real road is 5 to 5.5 m) and surface are ASSUMED. The map data has no cliff or
drop beside the road, so none is drawn (the builder has no drops: `roadRiseAt` is null).
How it was chosen: the area north-east of Ajaccio was scanned for D roads (OSM, 25 m EU-DEM heights); each
chain was cut into 5 km windows and the grade after `flattenHairpinRise` read. The D 4 (5.1 km, 14 hairpins
in 5 km) came out at 85 % max (the flattening piles its climb onto the straights between the hairpins), the
D 1, D 181, D 61 and D 70 at 17 to 198 % in most windows. This window: 13.4 % max over 10 m, none over 15 %
(NOTES 12-14 holds the scan).

## Map data
`tools/wrcstagetrace.mjs corsica`: `tools/venues/corsica.osm.json` ((c) OpenStreetMap contributors, ODbL),
`corsica.elev.json` (EU-DEM 25 m, Copernicus, via Open Topo Data); half scale, smoothed, no hairpin folds
(11 bends over 100 degrees, least radius 5.7 m, none pushed) -> `src/world/levels/venues/corsica.ts`.

## Reused and new
Reused: `wrcstage.ts` builder (the stage dressing: chevrons, flags, tape, boards, service park, crowds),
tarmac, the rally bushes. New: `corsica.ts`, `corsicadress.ts`, `wrcscatter.ts` (the roadside scatter as a
plan: trees and rocks, dry-stone walls, crowds, cactus; Mexico uses it too), spec options `lines` (paint the
tarmac stage's edge lines: Turini draws them, the gravel stages none) and `boardsClear` (a sponsor board 18 m
long whose footprint a bend swings onto the road is dropped).

## Dressing and markings
Tarmac, grass base, the edge lines Turini has (no centre line: Turini and the generated alpine stages have
none). Maquis: low dry scrub, pines and oaks (60 % firs), grey granite boulders, dry-stone terrace walls (a
line of 1.5 m stones, 5.5 m past the road's edge, 50 m every 70 m, none across a hairpin), crowds every 420 m.
About 80 scrub trees, 160 boulders and wall stones within 12 m of the edge per km.

## Fairness rules kept
Trees, boulders and wall stones no nearer than 5 m to the road's edge; 6.5 m road; no cliff; no crowd or board
on the road.

## Weather
Climate `warm` (a Corsican rally season has no snow in any season).

## CLAUDE.md section 6
1 reference: the Tour de Corse's mountain tarmac, OSM + EU-DEM. 2 time of day: 11:00. 3 features: a narrow
tarmac climb, 11 hairpins, walls and boulders. 4 meant to fail you at: a wide line through a hairpin into a
wall or boulder, tarmac gives no slide (m 2100 to 2400 is a zigzag of four hairpins). 5 risky bonus: none (the
clock). 6 surface: tarmac over grass.

## Owner questions
1. Section and direction (ASSUMED). 2. Name (PROPOSED parody "Corsican Corkscrew"). 3. Width 6.5 m: narrower
than Turini's 7 m; the pro AI runs wide on it (NOTES 12-14). 4. A centre line too? 5. Stone walls nearer the
road than 5.5 m (the real ones touch the verge) would break the 5 m rule.
