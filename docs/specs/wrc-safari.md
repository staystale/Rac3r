# WRC stage 4: Safari (Kenya) - plan, 12-08

Fourth famous stage after the Col de Turini, Ouninpohja and Sardinia: the Safari Rally Kenya - fast
rough red-earth roads across the open Rift Valley savannah, fesh-fesh dust, acacias, rocks, and water
across the road. Behind `?safari=1`.

## The real stage and the section used (ASSUMED: the owner may pick another)
The rally's stages lie round Naivasha (Kedong, Loldia, Sleeping Warrior, Hell's Gate, Elmenteita).
Overpass over -1.05..-0.80 N, 36.20..36.50 E gave the longest connected unpaved ways; the one used is the
track "Sandharvest kedong" (OSM way 815172853, highway=track, no surface tag), 8.9 km real, from
-0.8989 N 36.4250 E to -0.9578 N 36.4054 E, north to south, in Kedong Valley. I do not know that the rally
uses it: the section and direction are ASSUMED. At HALF SCALE: 4.44 km, a descent of 92 m (the SRTM
grades halved). The AI line predicts 4.8 min.

## Map data (the venues' way)
`tools/safaritrace.mjs` (from `tools/sardiniatrace.mjs`): OSM way in `tools/venues/safari.osm.json`
((c) OpenStreetMap contributors, ODbL); heights SRTM 30 m (NASA / USGS) via Open Topo Data (Kenya is
outside EU-DEM) in `tools/venues/safari.elev.json` -> `src/world/levels/venues/safari.ts`.

## Rules kept (owner's standing rules)
Dressed as the generated rally stages are (`world/levels/wrcdress.ts`: chevrons, flags, cones, gantries,
boards, marshals, service park); no painted lines on the earth (`sub.noLines`); no Spikes Peak cliff dressing
(no drops, no scree, `roadRiseAt` returns none: soft shading); the fair rules (tape cut at props and tight
bends, stones off the edge, hairpin climb flattening, fair far ground) are the default; small rocks (up to
1.2 m: termite mounds and stones) are loose stones with `?looserocks`. Acacias and boulders keep 5 m off the
road's edge. Two water splashes (scenery water covers, 16 m long) cross the road at 38 % and 72 %.

## Built
`world/levels/safari.ts` (builder), `safaridress.ts` (acacias, boulders, mounds, the splashes).

## CLAUDE.md section 6
1 reference: the Safari Rally Kenya, OSM + SRTM. 2 time of day: late morning. 3 features: red earth, open
savannah, acacias, termite mounds, dust, water across the road. 4 meant to fail you at: a fast loose road
with rocks and water across it. 5 risky bonus: none (a stage). 6 surface: dirt (loose red earth) over a dirt
base.

## Owner questions
1. The section and direction (ASSUMED). 2. Road width 7.5 m. 3. The name (parody "Safari Sapphire").
4. How many splashes, how deep (they are puddle water: slower, less grip). 5. Fesh-fesh dust as a visual
only effect: not built.
