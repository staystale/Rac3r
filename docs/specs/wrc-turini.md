# WRC stage 1: Col de Turini (Monte-Carlo) - plan, 12-06

TODO.md 3c item 2 (owner 11-09, "Wrc ok"): one famous stage per rally remade from the map data as the
venues are (Col de Turini, Ouninpohja, Sardinia, Safari, Acropolis). The agreed order: Dakar, then the WRC
stages. This is the first. Behind `?turini=1`.

## The real stage and the section used (ASSUMED: the owner may pick another)
The Col de Turini (1,604 m, between Moulinet, La Bollene-Vesubie and Sospel) is the Monte-Carlo Rally's night
stage: narrow tarmac, 20-odd hairpins on each face, drops, snow and ice in the shade. This stage is the
EAST face, Moulinet -> the col, the Route de Turini (D 2566): 11.4 km real, a climb of ~780 m, 21 hairpins.
At HALF SCALE (the owner's rule for road stages, `tools/turinitrace.mjs` SCALE 0.5): ~6.0 km, a rise of
~390 m (mean 6.6 %) - about 5-6 minutes. One run, up (`ghostDir 'up'`), a stage that ends at the col.

## Map data (the venues' way, nothing new)
`tools/turinitrace.mjs` (from `tools/spikestrace.mjs`): the road's ways from OpenStreetMap (Overpass,
(c) OpenStreetMap contributors, ODbL) in `tools/venues/turini.osm.json`; the heights from EU-DEM 25 m
(Copernicus) via Open Topo Data in `tools/venues/turini.elev.json` (fetched once, `--fetch`); chained from the
col down, resampled, half scale, Taubin-smoothed, every hairpin that would fold (< FOLD_R 5.1 m) pushed apart
as a whole, the heights smoothed (median, mean) and halved -> `src/world/levels/venues/turini.ts` (generated).
Credits: the OSM and heights lines of `src/creditsdata.ts` MAP DATA.

## What exists and is reused (file:line)
- The point-to-point mountain road: `world/levels/spikes.ts` (`buildSpikes` :97, `straightOn`, `riseAlong`,
  `hillRoadOf` exported), `shelsley.ts buildWoodedClimb`, `climbcurves.ts fitClimbRoad` (the road fitted as
  curves), `highway/hillground.ts` (`hillClimbOf`: the ground rising with the road; `hillRoadsideOf`: the
  drops), `spikesdress.ts` (scenery stones, loose stones, posts on the drops), registration
  `world/levels/index.ts`, the menu category `levels/category.ts`.
- Weather: the OWNER'S RULE is that snow and ice are laid by the WEATHER, never drawn by a stage
  (`world/stageweather.ts` header). So the Monte's snow and ice are `Level.snowy` (the weather plan biased
  to snow, as the snow-themed stages: `game/session.ts:503`, `world/weather.ts`) and the cover system does the
  rest; no snow is painted on the level. ASSUMED.
- Time of day: `Level.hour` (added for Dakar, `game/menuflow.ts applyLaunchOptions`): the night stage starts at
  20.5 h unless the setup picks an hour (only with the day clock on). ASSUMED.
- Props: firs (`tree`, `Level.firShare` 1), `rock` stones, `crowd`, `gantry`, `board`, `marshal`; solids
  from props (`world/barriers.ts solidsFromProps`).

## What is new
`world/levels/turini.ts` (the level builder: Spikes Peak's shape - a run-up, start line, the col as the
finish, a stop zone, the loop closed by one ghost segment - with an alpine dressing: firs, rock, stones, posts
on the drops, a village of houses at the start, crowds on the hairpins), `turinitrace.mjs`, the venue data.
Name (parody, the register decides): "Col de Turnip".

## CLAUDE.md section 6, from the above
1 reference: the real road, OSM + EU-DEM, and the Monte-Carlo Rally. 2 time of day: night (20.5 h), the
Monte's signature. 3 features: 21 hairpins, drops on the outsides, firs, rock, a start village, the weather's
snow and ice. 4 meant to fail you at: the hairpins on a narrow road with a drop beside it, and ice / snow
patches in the shade (the weather). 5 risky bonus: none (a stage: the clock). 6 the surface under the
weather: tarmac on a grass mountainside.

## Risks / owner questions (the end of the report)
Length (6 km at half scale is long for a stage: Spikes Peak's owner trimmed to 5 km); the narrow real road
vs the game's 8.2 m (road 7 m, ASSUMED); the DEM's grades near hairpins are noisy (smoothed as Spikes').

## STATE (12-07): built and checked
Headless: builds in 0.3 s, 5.98 km, 763 props, 3,325 loose objects, AI line predicts 6.85 min (rally-4x4, avg 52 km/h). Checks: propcheck OK, barriercheck OK, solidcheck OK, _fmload (both sizes) no page errors, simhash and worldhash SAME with the switch off, framecheck at CPU x4 about equal to Spikes Peak (work median 58 vs 60 ms).

## OPTION: A SHORTER CUT (not applied, for the owner)
The stage is 6.85 min on the AI line, over the 3-6 min norm. The famous top of the climb, from game m 2230 to the col: 3.75 km, 10 of the 15 hairpins, about 4.3 min (estimate by length). From 1500 m: 4.48 km, 13 hairpins, about 5.1 min. Spikes Peak did the same (a short course from the full road). Needs only the start index and a new run-up.

## OWNER QUESTIONS
1. Which face and direction (Moulinet up, ASSUMED) and which length (full, 4.5 km, or 3.75 km)? 2. Night start and weather-laid snow (ASSUMED). 3. The name Col de Turnip. 4. Road width 7 m against the real 5.5 m. 5. Hairpin count: 15 by the game geometry (21 real before spreading).
