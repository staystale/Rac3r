# WRC stage 7: Panzerplatte (Rallye Deutschland) - plan, 12-14

The Rallye Deutschland's famous Panzerplatte: the concrete-slab roads of the Baumholder military training
area, fast and narrow, hinkelstein stones along the edge. Behind `?panzer=1`.

## The real stage and the section used (ASSUMED: the owner may pick another)
The map data holds the range's roads: the Ringstrasse Truppenubungsplatz Baumholder (highway=unclassified,
surface=concrete, access=no / military: closed to the public, which is why the rally uses it). The section
is the three OSM ways 91686060, 299496879 and 91682487 chained north to south, 5.14 km real, from 49.6641 N,
7.3108 E to 49.6304 N, 7.3210 E: the longest smooth single named stretch of the ring. I do not know which
part the rally drives, so the section and the direction are ASSUMED. At HALF SCALE: 2.57 km, net rise 24 m (heights vary 118 m real along it)
(a long dip and climb). The real stage's hairpins are not in this stretch (the trace found none), so it is a
fast, flowing stage; a different stretch of the ring (the ways chain on to Smith Barracks) is one change in
`tools/wrcstagetrace.mjs`.

## Map data (as Sardinia)
`tools/wrcstagetrace.mjs panzer`: the ways in `tools/venues/panzer.osm.json` ((c) OpenStreetMap
contributors, ODbL); heights EU-DEM 25 m (Copernicus) via Open Topo Data in `tools/venues/panzer.elev.json`;
half scale, smoothed -> `src/world/levels/venues/panzer.ts`.

## Reused and new
Reused: `world/levels/wrcstage.ts` (the builder shared with Fafe), the generated rally stages' dressing, the
existing concrete surface (no painted lines: slabs have none), `rock` props.
New: `panzer.ts`, `panzerdress.ts`: the HINKELSTEINE (grey solid rocks 1.1-1.6 m, in a row 2.6 m apart on the
outside of each bend, and one every ~70 m on the straights, 1.6 m past the road's edge) and a few oak
copses on the open grass (at least 8 m off the road). The stones are the standing stones' stand-in: the
existing solid `rock` prop.

## CLAUDE.md section 6
1 reference: Rallye Deutschland's Panzerplatte, OSM + EU-DEM. 2 time of day: 14:00. 3 features: hard fast
concrete road, hinkelsteine, open range. 4 meant to fail you at: a slide that goes wide into a stone.
5 risky bonus: none (a stage: the clock). 6 surface: concrete over grass.

## Owner questions
1. The section and the direction (ASSUMED). 2. The stones: 1.6 m off the edge, solid; nearer, farther,
fewer? 3. Road width 6 m. 4. The name (PROPOSED parody "Panzer Pancake"). 5. Day only. 6. Seams across the
slabs (a bump every few metres) would be a new surface system: not done.
