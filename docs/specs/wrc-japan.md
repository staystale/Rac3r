# WRC stage 12: Japan (Rally Japan) - plan, 12-14

The next of the owner's nine rallies after Corsica and Mexico: a narrow twisting forest TARMAC road in the
hills of Aichi east of Toyota, dense cedar and cypress close to the road, guard rails on the bends. Always in the menu. Same builder and trace tool as Fafe, Condor, Corsica and Mexico.

## The real stage and the section used (ASSUMED: the owner cannot check, so I chose)
The map data holds no named stage road, so the road used is the Aichi prefectural road 490 (Sasado - Odagi
line, OSM highway=secondary) and the start of the national-prefectural road 19 (highway=primary,
surface=asphalt): OSM ways 117257684 and 117261305; the course skips the first 3.5 km. 5.0 km real, 2.5 km at
half scale, from about 35.2025 N 137.3380 E, in the chain's own direction (the way's far end towards its
near end). Section, direction, width (6.5 m: as the other WRC stages; the real road is a two-lane
prefectural road) and surface (OSM gives no surface for road 490; tarmac is ASSUMED, as for every road of
this class in Japan) are ASSUMED.
How it was chosen: the Aichi hills (35.10-35.25 N, 137.35-137.55 E) were scanned for roads of ref 490, 366,
364, 356, 80, 11, 33, 19, 20, 484 and 367, each chain cut into 5 km windows every 500 m and read for
hairpins (over 100 degrees in 80 m), the steepest 100 m (SRTM 30 m, smoothed) and the mean grade. Roads 366
and 364 had 7 to 13 hairpins a window and 17 % over 100 m; road 490 / 19 from 3.5 km: 2 hairpins, 14.6 % max
over 100 m raw, none over 15 %. A gentler window than the hairpin-rich ones, as the brief allowed.

## Map data
`tools/wrcstagetrace.mjs japan`: `tools/venues/japan.osm.json` ((c) OpenStreetMap contributors, ODbL),
`japan.elev.json` (SRTM 30 m via Open Topo Data: EU-DEM does not cover Japan); half scale, smoothed, hairpins
as the real ones (2 bends over 100 degrees, least radius 10.1 m, none pushed) ->
`src/world/levels/venues/japan.ts`.

## Reused and new
Reused: `wrcstage.ts` builder (the stage dressing: chevrons, flags, tape, boards, service park, crowds),
`wrcscatter.ts`, tarmac, the rally bushes. New: `japan.ts`, `japandress.ts` (a plan), and in the builder two
spec options: `rails` (keep the stage dressing's guard rails: the armco the generated alpine stages put on
the outside of ordinary bends, cut where it would come within 2 m of the road's edge and where two corners'
rails overlap) and `dressClear` (the scenery keeps clear of the dressing's boards at their 18 m and of its
tyres; propcheck and venueaudit had trees on boards).

## Dressing and markings
Tarmac, grass base, edge lines (as Turini and Corsica; no centre line). Plantation: a try every 1.5 m each
side, 85 % set a conifer (92 % of the trees are conifers) of 3.6 to 5.8 m, from 5 m past the edge over 24 m,
crowded to the road; a few grey boulders; crowds every 600 m; guard rails on the outside of the ordinary
bends (the existing armco barrier; hairpins keep the stage dressing's tape and tyres).

## Fairness rules kept
Trees, rocks no nearer than 5 m to the road's edge (a tree's canopy and shadow clear of the road); guard
rails 2 m or more past the edge; 6.5 m road; no cliff; no crowd or board on the road.

## Weather
Climate `warm` (the game's nearest to Japan's autumn rally with no snow; rain is possible in every climate).

## CLAUDE.md section 6
1 reference: Rally Japan's forest tarmac, OSM + SRTM. 2 time of day: 10:00. 3 features: a narrow tarmac
forest road, dense cedar, guard rails on the bends, 2 hairpins. 4 meant to fail you at: a wide line into the
trees or a rail. 5 risky bonus: none (the clock). 6 surface: tarmac over grass.

## Owner questions
1. Section and direction (ASSUMED). 2. Name (PROPOSED parody "Cedar Sayonara"). 3. Width 6.5 m. 4. Trees
5 m from the edge: denser or further? 5. Rails on every ordinary bend, or only the tightest?
