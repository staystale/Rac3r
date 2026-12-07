# WRC stage 2: Ouninpohja (Rally Finland) - plan, 12-07

Second famous stage after the Col de Turini (docs/specs/wrc-turini.md): the Rally Finland classic near
Jamsa, central Finland: fast flowing gravel through forest, long blind crests that launch the cars, big
landings. Behind `?ouninpohja=1`.

## The real stage and the section used (ASSUMED: the owner may pick another)
Ouninpohja (hamlet at 61.765 N, 24.971 E, municipality of Jamsa) gives its name to the stage on
Ouninpohjantie, a gravel tertiary road (OSM: highway=tertiary, surface=gravel). The way chain used is the
whole named road, 13.15 km real, from its junction with Okskulmantie (node 808641339, 61.7425 N, 25.0801 E)
west to Hamepohjantie (node 808640380, 61.7559 N, 24.9023 E): ways 66942098, 77121546, 696250440, 696250441.
At HALF SCALE (the owner's rule for road stages): ~6.6 km. The real stage is ~33 km and its direction in
the rally is not known to me from the data, so the direction (east to west) is ASSUMED.
The famous jump is by the Yellow House ("Keltainen talo", Kakaristo); I do not know exactly where it is on
this road, so the jumps below are AUTHORED crests on straight stretches, one of them with a yellow house
beside its landing as a nod. ASSUMED.

## Map data (the venues' way, as Turini)
`tools/ouninpohjatrace.mjs` (from `tools/turinitrace.mjs`): the road's ways from OpenStreetMap (Overpass,
(c) OpenStreetMap contributors, ODbL) in `tools/venues/ouninpohja.osm.json`; heights from EU-DEM 25 m
(Copernicus) via Open Topo Data (`tools/venues/ouninpohja.elev.json`); chained from the start, resampled,
half scale, smoothed, any hairpin that would fold pushed apart, heights smoothed and halved ->
`src/world/levels/venues/ouninpohja.ts` (generated). Credits in `src/creditsdata.ts`.

## Reused and new
Reused: the Turini / Spikes Peak point-to-point layout (run-up, start line, finish, stop zone, one ghost
segment), `fitClimbRoad`, `hillClimbOf` (the ground rising with the road), the rise profile as the crest
system (the same heights the physics drives on; tools/crestcheck.mjs measures airtime), gravel surface,
leafy / fir trees (`Level.firShare`), crowd and rock props.
New: `world/levels/ouninpohja.ts` (builder), `ouninpohjadress.ts` (forest, spectators, the yellow house),
authored JUMP CRESTS added to the rise profile (cosine hump, height H, half length L: the crest's radius
is 2 L^2 / (H pi^2); weightless above v = sqrt(g R)).

## Jumps: readable and fair (the rule)
- Only on straight stretches (radius > 400 m for 100 m before and 60 m after).
- A crest is a symmetric hump: the landing slope is the take-off slope, so the landing is never a wall.
- Sizes: 3-4 jumps from a small crest (light) to one big (about 0.6-0.9 s airborne at a quick car's speed;
  measured with the autodrive and `crestcheck`, numbers in the report).
- Readable: spectators at the crest and on the landing side, the hill shading shows the rise, no trees or
  rocks within 40 m of the landing and 12 m of the road along the crest.
- Never a hidden jump: the first is a gentle crest to teach the next ones.

## CLAUDE.md section 6
1 reference: Rally Finland's Ouninpohja, OSM + EU-DEM. 2 time of day: day (summer Finland). 3 features:
gravel, forest, crests / jumps, a yellow house, spectators, a lake glimpse. 4 meant to fail you at: carrying
speed over blind crests then landing straight and braking late for the corner after. 5 risky bonus: none
(a stage: the clock; flat out over the biggest crest is the gamble). 6 surface under any cover: gravel
(loose), over grass verges; weather lays rain or snow (Level.snowy not set).

## Owner questions
1. The section and direction (the whole of Ouninpohjantie, east to west, ASSUMED) and the length (6.6 km
at half scale, ~4 minutes). 2. Where are the jumps (authored, since I do not know the real ones)? 3. The
name (a parody: "Ouninpoohja"?). 4. Day only. 5. Road width (gravel 7 m, ASSUMED).

## STATE (12-07): built and checked; the CUT chosen
The full 6.56 km ran 6.7 min under the demo driver (rally-4x4, 3 AI, 0 hits), over the 3-6 min norm, so
the stage is the MIDDLE 4.0 km (game m 1550-5550 of the traced road): demo driver 242.4 s (4.0 min), 0 hits,
no damage, no stall; AI line predicts 3.4 min. Three jump crests (640 / 2100 / 3200 m of the cut): careful
autodrive airtime 0 / 0.12 / 0.93 s at 91 / 90 / 99 km/h (lowest load 0.33 / 0.00 / 0.00); the radii are 106,
45 and 31 m (weightless above 116, 76 and 62 km/h). propcheck, barriercheck, solidcheck, _fmload OK; worldhash
and simhash SAME with the switch off; framecheck (CPU x4, noisy machine) work median 69-80 ms against Spikes
Peak 89 ms. OWNER: the full road is one change away (CUT_FROM_M / CUT_TO_M in ouninpohja.ts).
