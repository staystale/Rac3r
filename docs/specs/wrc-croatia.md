# WRC stage 13: Croatia (Croatia Rally) - plan, 12-14

The next of the owner's nine rallies after Japan: a fast, bumpy country TARMAC road in the Zagorje hills
north-west of Zagreb, with cut and patched tarmac, villages, vineyards and fields. Behind `?croatia=1`. Same
builder and trace tool as the other WRC stages.

## The real stage and the section used (ASSUMED: the owner cannot check, so I chose)
The map data holds no named stage road, so the road used is the Krapina-Zagorje county road 2215
(highway=secondary, surface=asphalt, maxspeed 50): OSM ways 162470558, 1079586087 (a bridge), 1132078778 and
1132078777, the course from 6.8 km along the chain that starts at 45.9966 N 15.7887 E (the way's north end,
46.0328 N 15.7732 E, is the start), driven south then south-west to about 45.9913 N 15.7662 E. 5.0 km real,
2.5 km at half scale, 4.8 % max grade over 10 m. Section, direction, width (6.5 m: a 6 m county road;
unmapped, ASSUMED as the other stages) are ASSUMED.
How it was chosen: the county and state roads (D 205, D 1, D 507, 2155 ... 2264) of 45.95-46.12 N, 15.65-15.95
E were chained and cut into 5 km windows, read for hairpins and grade (EU-DEM 25 m, smoothed). Road 2215 from
6.8 km has no hairpin, 4.4 % max over 100 m, mean -0.3 %: fast and rolling. The others had 1 to 13
hairpins or over 15 %.

## Map data
`tools/wrcstagetrace.mjs croatia`: `tools/venues/croatia.osm.json` ((c) OpenStreetMap contributors, ODbL),
`croatia.elev.json` (EU-DEM 25 m, Copernicus, via Open Topo Data); half scale, smoothed, no hairpins ->
`src/world/levels/venues/croatia.ts`.

## Reused and new
Reused: `wrcstage.ts` builder, `wrcscatter.ts`, the stage dressing, tarmac over grass, the rally bushes, the
existing broken-tarmac surface, hay-bale loose objects, the house and church blocks the endless road's
villages use. New: `croatia.ts`, `croatiadress.ts` (plans), scatter functions
`villagesBeside` and `vineyardsBeside`, a loose-object kind choice in `cactusBeside`, builder spec options
`patches` (stretches of the road laid in another surface) and `dressClear` (as Japan).

## Dressing and markings
Tarmac, grass base, edge lines. BUMPY: the traced heights themselves (the fitted road rolls: second difference over 18 m up to 0.5 m), no added crest: 4 crests of 0.4 to 0.7 m (the crest placer) made the demo hit twice at m 1751 (bill 207 to 695, 129 to 133 s) where without them it was 0 hits at 125 s, so none is built. CUT AND PATCHED: 5 stretches of 10 to 14 m of BROKEN TARMAC (the
existing surface, grip 0.86 of tarmac), on the straightest parts (heading within 17 degrees over 80 m
either side), short so the AI plans none (ai/patchPlan.ts: under 15 m). Villages every 800 m (a house every
15 m a side, 70 % of places, red and brown tiled roofs, a church in the first), vineyards (4 rows of low
vines, 90 m, every 500 m, 12 m past the edge), scattered broadleaf trees, loose hay bales in the fields,
crowds every 450 m. The AI line ran worse with 30-45 m patches (the pro 24.6 m off at the patch, against
10.5 m with none), hence the short ones.

## Fairness rules kept
Houses no nearer than 6 m past the edge (whole footprint), vines 11 m, trees 5 m (canopy clear), bales 6
m; 6.5 m road; no cliff; no crowd or board on the road.

## Weather
Climate `warm` (no snow; the real rally is in spring, ASSUMED).

## CLAUDE.md section 6
1 reference: the Croatia Rally's Zagorje tarmac, OSM + EU-DEM. 2 time of day: 15:00. 3 features: a fast
rolling country road, patched tarmac, villages, vineyards. 4 meant to fail you at: a patch or dip met
mid-bend before a village. 5 risky bonus: none (the clock). 6 surface: tarmac over grass.

## Owner questions
1. Section and direction (ASSUMED). 2. Name (PROPOSED parody "Croatian Crumble"). 3. Patches: enough, too
much? Add real crests (they cost the demo a hit)? 4. Vines as small trees: does it read as a vineyard?
