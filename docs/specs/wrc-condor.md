# WRC stage 8: El Condor (Rally Argentina) - plan, 12-14

The next of the owner's nine rallies after Fafe and Panzerplatte: Argentina's high rocky mountain gravel
above Cordoba, with crowds on the rocks. Always in the menu. Same builder and trace tool as Fafe.

## The real stage and the section used (ASSUMED: the owner cannot check, so I chose)
The Camino de las Altas Cumbres is Ruta Provincial 14 (OSM name "Ruta Provincial 14 - Camino del
Peregrino", surface unpaved). The map data holds no named stage road, so the section is OSM ways 128163649
(its last 1.2 km), 681264620, 396983194, 681264617 and 396983201 (its first 1.4 km): 5.2 km real, 2.6 km
at half scale, between 31.635 S 64.943 W and 31.66 S 64.97 W, about 1270 to 1480 m above the sea, DRIVEN
UPHILL (the finish is the high end). Direction, section and width (6.5 m) are ASSUMED.
Why this section and not the plateau top (2000 m, km 0-5 of the way): after `flattenHairpinRise` the
top section's steepest 10 m is 33 %, 590 m of it over 15 %; this one is 18.8 %, 140 m over 15 %, none over
20 % (the scan of 13 start points is in NOTES 12-14).
No jump: the heights (SRTM 30 m) show no crest sharper than a 4 % change of grade, so none is authored.

## Map data
`tools/wrcstagetrace.mjs condor` (EU-DEM does not cover Argentina: the stage names its dataset, SRTM 30 m
via Open Topo Data, as Safari): `tools/venues/condor.osm.json` ((c) OpenStreetMap contributors, ODbL),
`condor.elev.json`; half scale, smoothed, no hairpin folds (10 bends over 100 degrees, least radius 5.9 m,
none pushed) -> `src/world/levels/venues/condor.ts`. New trace options: `fromM` (the course starts part
way along the ways), `reverse` (driven from its far end), `dataset`.

## Reused and new
Reused: `wrcstage.ts` builder, the stage dressing, gravel, the rally bushes. New: `condor.ts`,
`condordress.ts` (grey granite boulders in rows and clusters 3-15 m off the road's edge (bigger ones further out) and outcrops further out, none nearer than 13 m to the edge within 30 m of a bend; dry
scrub trees; a crowd every 330 m on a knoll of four boulders), a spec option `crowdsClear` (a hairpin
crowd whose end would lie on the road is dropped: the tight bends put one there).

## Fairness rules kept
Boulders no nearer than 3 m to the road's edge (13 m at bends); 6.5 m road; no painted lines; no cliff beside the road.

## Weather
Climate `warm` (no snow in any season), so the stage is never steep AND snowy. Real Altas Cumbres can
snow; ASSUMED not modelled.

## CLAUDE.md section 6
1 reference: Rally Argentina's Altas Cumbres, OSM + SRTM. 2 time of day: 15:00. 3 features: a gravel
climb, boulders, crowds on rocks. 4 meant to fail you at: a slide that runs wide into a boulder on the
bend sequence at road m 1300-1500. 5 risky bonus: none (the clock). 6 surface: gravel over dirt.

## Owner questions
1. Section and direction (ASSUMED). 2. Name (PROPOSED parody "El Condor-Blimey"). 3. No jump: want one
authored anyway? 4. The plateau top is too steep to use as traced: use it with the climb scaled down?
