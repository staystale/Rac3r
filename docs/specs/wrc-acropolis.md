# WRC stage 5: Acropolis (Greece) - plan

Fifth and last famous stage: the Acropolis Rally - rough rocky mountain gravel, hot, dusty, dry-stone
walls, olive trees. Behind `?acropolis=1`.

## The real stage and the section used (ASSUMED: the owner may pick another)
The rally's classic stages lie round Loutraki, Pisia and the Gulf of Corinth (Tarzan, Bauxites near
Delphi, Pyrgos). Overpass over 38.00..38.12 N, 22.85..23.10 E gave the longest connected unpaved ways;
the one used is OSM way 630236299 (highway=unclassified, surface=dirt, "Perachora - Megara", 16.4 km). The
first 5.4 km from the Perachora end (37.9873 N 23.1015 E) are used, east to west: 3.2 km at HALF SCALE
(hairpins pushed apart as in the other traces), 182 m of climb (mean 5.7 %). I do not know that the rally
runs it: the section and direction are ASSUMED. The AI line predicts 3.7 min.

## Map data
`tools/acropolistrace.mjs` (from `tools/sardiniatrace.mjs`): OSM way in `tools/venues/acropolis.osm.json`
((c) OpenStreetMap contributors, ODbL); heights EU-DEM 25 m (Copernicus) via Open Topo Data in
`tools/venues/acropolis.elev.json` -> `src/world/levels/venues/acropolis.ts`.

## Rules kept (owner's standing rules)
Dressed as the generated rally stages are (`wrcdress.ts`, desert theme: chevrons, flags, cones, gantries,
boards, marshals, service park); no painted lines (`sub.noLines`); no Spikes Peak cliff dressing (no drops,
`roadRiseAt` none); the fair rules (tape, stones off the edge, hairpin rise flattened with
`flattenHairpinRise`, fair far ground) default; small rocks (up to 1.2 m) loose with `?looserocks`.
Dry-stone walls are lines of 1.5 m stones 7 m off the road's edge for 55 m, one stretch in 300 m; olive
trees are the dry scrub trees; boulders and trees keep 5 m off the road's edge.

## CLAUDE.md section 6
1 reference: the Acropolis Rally, OSM + EU-DEM. 2 time of day: early afternoon, hot. 3 features: rocky
climb, olive trees, dry-stone walls, dust. 4 meant to fail you at: a narrow rocky climb with hairpins and
stone close. 5 risky bonus: none (a stage). 6 surface: gravel over a dirt base.

## Owner questions
1. The section and direction (ASSUMED). 2. Road width 6 m. 3. The name (parody "Acropolis Anchovy").
4. Wall density.
