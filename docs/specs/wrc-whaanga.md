# WRC stage 9: Whaanga Coast (Rally New Zealand) - plan, 12-14

The coastal gravel road south of Raglan, with the sea on one side and farmland on the other. Behind
`?whaanga=1`. Same builder and trace tool as Fafe.

## The real stage and the section used (ASSUMED)
OSM ways 108705227, 1280734236 and 108705226 ("Whaanga Road", compacted gravel), the Whaanga Coast
Road: 5.0 km real, 2.5 km at half scale, from Ruapuke Beach Road (37.904 S 174.785 E) north-north-west to
37.883 S 174.766 E, driven south to north; heights 20 to 160 m. Direction and section ASSUMED. The road
never comes nearer than 190 m (real) to the coast line in the map: at half scale the sea is 100 m or more
from the road, so it is not beside the car (the camera shows about 25 m each side) but on the
map screen, the thumbnail and the overview. The nearest road that hugs water (Te Papatapu Road, 20-30 m
from a tidal inlet of the harbour) is an inlet, not the sea, so it was not used.

## Map data
`tools/wrcstagetrace.mjs whaanga`: roads in `tools/venues/whaanga.osm.json`, the coastline (OSM way
188183949) in `whaanga.coast.osm.json` ((c) OpenStreetMap contributors, ODbL), heights SRTM 30 m via Open
Topo Data. Half scale, smoothed, no hairpin folds (13 bends over 100 degrees, least radius 5.9 m, none
pushed) -> `venues/whaanga.ts` (road, rise, and WHAANGA_SHORE: the shore every 8 m, game m).

## The sea
The game's own scenery water (Level.covers, cover 'wet', water:true, as Safari's splashes and the
venue lakes): slices 6 m wide laid across the shore's overall direction, each from the shore out 60 m on the
side away from the road, none within 14 m of the road. No new system (`seaOf` in `whaangadress.ts`,
via the new spec option `covers`).

## Reused and new
`wrcstage.ts` (spec options `covers`, `crowdsClear`), `whaanga.ts`, `whaangadress.ts`: shelterbelts of
leafy trees and pines on the land side (a belt every 170 m), boulders and few trees on the shore
side, a crowd every 360 m.

## Weather
Climate `warm` (no snow in any season): the stage is never steep AND snowy.

## CLAUDE.md section 6
1 reference: Rally New Zealand's Whaanga Coast, OSM + SRTM. 2 time of day: 11:00. 3 features: fast
flowing gravel, the sea, shelterbelts. 4 meant to fail you at: carrying the straights' speed into the
tight bends whose runoff is a shelterbelt. 5 risky bonus: none. 6 surface: gravel over grass.

## Owner questions
1. Section and direction (ASSUMED). 2. The sea is out of sight from the road: accept, or move the
route to a road that runs by water? 3. Name (PROPOSED parody "Whaanga Wipeout").
