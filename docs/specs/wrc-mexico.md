# WRC stage 11: Mexico (Rally Guanajuato) - plan, 12-14

The next of the owner's nine rallies after Corsica: high dry GRAVEL in the hills round Guanajuato, cactus and
scrub, dusty. Behind `?mexico=1`. Same builder and trace tool as Fafe, Condor and Whaanga.

## The real stage and the section used (ASSUMED: the owner cannot check, so I chose)
The map data holds no named stage road (El Chocolate is not in it), so the road used is the OSM gravel track
of grade 3 (highway=unclassified, surface=gravel, tracktype=grade3) north-west of Guanajuato: OSM ways
199286678, 742226045 and 742226046 (7.8 km; the course skips the first 2.5 km). 5.0 km real, 2.52 km at half
scale, between 21.0838 N 101.2878 W (2483 m) and 21.0736 N 101.3051 W (2453 m), over a crest of 2661 m, in
the way's own direction. Section, direction and width (6.5 m: a ranch road) are ASSUMED.
How it was chosen: the gravel and dirt ways within 12 km of Guanajuato were chained and cut into windows,
the grade after `flattenHairpinRise` read. The window at 2.5 km of this road is 15.2 % max, 10 m over
15 %; the first 2.5 km of it is 20.3 % (528 m over 15 %), the next window past it 165 %.

## Map data
`tools/wrcstagetrace.mjs mexico` (EU-DEM does not cover Mexico: SRTM 30 m via Open Topo Data, as Safari and
Condor): `tools/venues/mexico.osm.json` ((c) OpenStreetMap contributors, ODbL), `mexico.elev.json`; half scale,
smoothed, hairpins as the real ones (11 bends over 100 degrees, 4 of them tighter than the road allows pushed
apart: least radius 3.1 m before, 5.2 m after) -> `src/world/levels/venues/mexico.ts`.

## Reused and new
Reused: `wrcstage.ts` builder, `wrcscatter.ts` (new with Corsica), the stage dressing, gravel over dirt, the
rally bushes. New: `mexico.ts`, `mexicodress.ts`, a spec option `loose` (the stage's loose scenery:
cactus are loose objects, as the Dakar and Deaf Valley have them: a hit snaps them and their spines can
puncture a tyre).

## Dressing and markings
Gravel, no painted lines (as Fafe and Condor). Dry scrub trees (mesquite), reddish boulders, tall and barrel
cactus (loose, none nearer than 4 m to the edge), crowds every 400 m. About 30 scrub trees, 30 boulders and 45
cactus within 12 m of the edge per km.

## Fairness rules kept
Trees and boulders no nearer than 5 m to the road's edge, cactus no nearer than 4 m; 6.5 m road; no cliff.

## Weather
Climate `warm` (no snow ever at the stage's season; the real highland can frost, ASSUMED not modelled).

## CLAUDE.md section 6
1 reference: Rally Guanajuato's high gravel, OSM + SRTM. 2 time of day: 14:00. 3 features: dry gravel hill
road, cactus, red boulders. 4 meant to fail you at: a slide that runs wide into a boulder or snaps a cactus
(a puncture). 5 risky bonus: none (the clock). 6 surface: gravel over dirt.

## Owner questions
1. Section and direction (ASSUMED; can El Chocolate's road be named?). 2. Name (PROPOSED parody "Guanajuato
Guacamole"). 3. Cactus: fair as punctures, or decoration only? 4. Four hairpins were pushed apart (the road
would fold): keep their real tightness?
