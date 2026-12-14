# The Dakar level (?dakar=1) - plan, 12-06

Owner's design (TODO.md 3c item 3, 11-09 / 11-10, picks accepted 12-06): open desert, checkpoint gates,
other racers, Deaf Valley's terrain; short stages, 3-6 minutes; NO extra hazards (terrain, cactus, rocks,
racers, surfaces are enough); a missed checkpoint is a time penalty; navigation by a MAP in the pause menu
(pixel art, a book, no "you are here", landmarks and rock features only, from the stage's seed) and a small
pixel COMPASS on screen; the classic Paris-Dakar look (dunes, rocks, a few villages and wells); time of day
varies by stage, dawn start; stages procedural from a seed. MEANT TO FAIL YOU AT: getting lost, bogging in
soft sand. RISKY BONUS: a dune shortcut that saves time unless you get stuck.

## What exists (reused; nothing is built twice)
- A point-to-point STAGE is a Level with `stage: { finish }`, a subtrack (route centreline) closed by ONE ghost
  segment: `world/subtrack.ts ghostSegment`, laid as in `stagegen.ts genStage` (:663-720) and, for a big world,
  `world/levels/spikes.ts buildSpikes` (:100-175: 10 km, `bounds` + `floor`, `stage`, run-up / stop zone, lazily
  built `{ id, name, _build }` in `world/levels/index.ts:197`). Timing, grid, AI line, resets, ghost, stage
  position all read `LEVEL.stage` (game/session.ts:356, game/order.ts, game/grid.ts, game/stagepos.ts).
- AI racers on a stage follow the subtrack's racing line (ai/line.ts, game/ai.ts:198-286): open ground needs
  no new driver.
- Penalties: `shared.stage.pen` (game/order.ts:188 `penaliseCut`) and the existing `game.notice` text line.
- Terrain: SAND (`world/surfaces.ts:196`: mu .55, peakK 2.2, longK .92, plough 1.9) and its belly sink 0.07
  (`world/belly.ts:15`), ruts (`world/wear.ts`): a car bogs by plough drag + belly drag + ruts - no new bog.
  Zones (`Zone`: rotated, rounded rectangles of a surface, `world/types.ts:90`) lay the dune fields; bumps
  (`Bump`, hump / dip / washboard, `world/terrain.ts`) make them lumpy.
- Props: Deaf Valley's buttes, hoodoos, arches (`world/formations.ts`), shack, wreck, gas station
  (`world/desertjunk.ts`), saguaro / barrel cactus / boulders as loose objects (`highway/canyon.ts`,
  `cones/coneConsts.ts`), `rock`, `flag`, `board` props; solids from props (`world/barriers.ts solidsFromProps`).
- Time of day: `world/clock.ts startEventClock(hour)` (the event's hour; only with the day/night clock on).
- HUD: the top-left column under RESTART / RESET / ? is the minimap's (`hud/minimap.ts minimapAt`, `minimapBox`
  keep-clear); the pause menu is `menu.ts`.

## What is new
1. `src/dakar.ts` - the seeded STAGE GENERATOR: a route (smooth heading walk, ~5 km), gates along it, dune fields
   (sand zones + humps), rock fields, a village and a well; emits a Level in spikes.ts's shape.
2. GATES - `Level.dakar.gates` (data) + `game/gates.ts`: two flag props per gate (drawn by the existing props),
   a crossing test of the player's step against the gate line, a missed one charged in `shared.stage.pen`.
3. The COMPASS (`hud/compass.ts`) in the minimap's place, and the MAP page (`menu/dakarmap.ts`) in the pause menu.
4. Registration behind `FIX.dakar` (`world/levels/index.ts`), menu category rally (`levels/category.ts`).
Small hooks in shared code, all gated by `LEVEL.dakar`: no road drawn (`Subtrack.hidden`, render/road.ts),
no track-cut penalty (`game/order.ts cutsLive`), minimap / progress bar -> compass (`hud/minimap.ts`), a
level default start hour (`game/menuflow.ts applyLaunchOptions`).

## CLAUDE.md section 6 (answered from the design)
1 reference: the Paris-Dakar rally, Sahara (the owner's picks). 2 time of day: per stage, dawn start (6 h, 10 h,
17 h). 3 features: dunes, rock fields, villages, wells, gates, other racers, a map and a compass. 4 meant to
fail you at: getting lost; bogging down in soft sand. 5 risky bonus: a dune shortcut. 6 surface under it: dirt
hardpack (the reg), sand in the dunes. Level as data: yes (seed -> data). Header comment lists contents and
the intended failure.

## ASSUMED (the most conservative reading; the owner decides in the morning)
- Penalty per missed gate 60 s; a gate is 70 m wide (two tall flags); gates ~400 m apart; shown with the
  existing `game.notice` line (no new banner).
- The map shows the START CAMP and the FINISH as labelled landmarks (a map with neither is unplayable); gates
  and the route are NOT drawn; no player mark.
- No road is drawn and no minimap or progress bar on these stages (they would give the route away); the
  compass takes the minimap's corner; it shows north and the car's bearing (the view is north-up).
- Three set stages (seeds), any car; names parody ("Pairs-Dakkar": needs the owner's name register OK).
- The dune shortcut: the route skirts a dune field, a gate's line lies across it; sand there is the bog risk.

## Risks
Big world (marks layer, ground cost, AI line cache at 5 km: spikes.ts proves 10 km works); zones count
(measure frame time); gates need `_prog` order with a hidden subtrack; the pause-menu page is new UI.

## As built (first playable, 12-06)
- `src/dakar.ts` (generator, `buildDakar`, `dakarLengthM`), registered behind `FIX.dakar` in
  `world/levels/index.ts` as `dakar-1..3` (dawn 6.2 h, noon 10 h, evening 16.5 h: used when the setup picks
  no hour). Types in `world/dakartypes.ts` (module-augments Level / Subtrack: types.ts is at its line limit).
- Route 5.3-6.3 km (a heading walk, bends R >= 85 m); a gate every 400 m, 72 m wide, a line of orange and white
  flags every 6 m (`flag` props are knockable); `game/gates.ts` judges the player (in order, a step < 30 m, a
  crossing of the gate line); a miss = +60 s on `shared.stage.pen`, told on the notice card (as a cut is).
  Gates still owed at the finish are charged then (added to `stage.last`).
- Dunes: sand zones with humps; one lies on the inside of the sharpest bend (the shortcut). Rock fields,
  2 villages (shacks), 2 wells, buttes / hoodoos / arches, loose cactus and barrel cactus, red boulders.
- No road drawn (`Subtrack.hidden`), track cuts off (`cutsLive`), minimap and progress bar replaced by the
  compass (`hud/compass.ts`), the pause menu's MAP (`menu/dakarmap.ts`).
- Measured (rally-4x4, the game's demo driver, 3 AI, tools/dakarcheck.mjs on the PC): stage 1 221.7 s (3.7 min,
  6.26 km), stage 2 191.9 s (3.2 min, 5.35 km), stage 3 263.3 s (4.4 min, 6.03 km); all gates passed (15 / 13 /
  14), the gate rule test (skip one gate = 60 s) passes. The driver is a good line driver, a person takes longer.
  `lineRun` predicts 194 / 176 / 219 s. Frame time at CPU x4 with 5 AI (tools/framecheck.mjs, laptop): work
  median 28.6 / 28.0 ms for dakar-1 / -3 against 25.7 ms for the existing Sahara Sandpants stage.
- AI: the stage engine times the AI that start before you by `lineRun` (game/grid.ts:269); those that start
  after drive the route line (the racing line runs through every gate's middle). They are not judged on gates.

## Stages 4-6 (?dakar456, 12-14; src/dakartheme.ts)
Three more stages on the same builder: a theme (data: dakartheme.ts) says how much of each existing feature a
stage lays; no new hazard, no second builder. Stages 1-3 use CLASSIC (their old numbers, built exactly as
before: worldhash / simhash with the switch off SAME). Names are PROPOSED.
- dakar-4 Pairs-Dakkar 4: Canyon Clatter, 8 h, seed 8821, 6.25 km: 40 formations (butte, hoodoo, arch; 1.5 x
  size, 20 m + half size off the route), 9 rock fields of 22, tighter bends (R 70 m), gravel and hardpan, 1-2
  small dune fields.
- dakar-5 Pairs-Dakkar 5: Dune Sea Slog, 18.3 h, seed 9929, 5.33 km: 8-11 dune fields of 220-380 m with 30
  humps at 1.9 x height, 22 large dunes, 8 ridges, sand 83 % of the ground by the field, the shortcut field 230 m.
- dakar-6 Pairs-Dakkar 6: Salt Flat Scoot, 12.5 h, seed 4419, 6.72 km: gentle route (R 130 m), few features, a
  pale playa (dakarplaya.ts: Level.patches of the level's own dirt, so the same grip, drawn with the 'playa'
  look = the concrete texture in salt colours, added to SURFACE_ART only with the switch on).
- Salt lake resets (12-14, measured with a per-step dump on dakar-6): the AI plan their speed through bends
  from the tyres' peak (mu x peakK on dirt = 1.18 g) and arrive 40-60 m/s, run 15-100 m wide and hit what lies
  there (solid rocks, pits, cactus, stones, a gate's poles), lose speed (dmgHits up to 13) and stop; 22 stops of
  6 cars sat at the same bends (route m 1720-1790, 2880-3320, 3890, 5700-6500). The planner is shared AI code
  (ai/line.ts): not changed. In the stage's data: routeClearM 60 (nothing but wadis within 60 m of the line; the
  classic 9 m). Resets per car, 6 AI, seeds 7 / 21: 1,0,4,5,2,1 / 3,0,2,3,2,1 (24 in all) -> 1,1,2,1,0,3 / 0,0,1,1,0,0 (10).
- Note: the ground field draws its materials as texture layers over the base ground (no base fill), so sand and
  gravel read as the brown base with their grain; only the playa has a pale base of its own.

## Owner's questions (the morning)
1. Gate penalty 60 s and gate width 72 m: right? (a missed gate is judged only by crossing order, never by
   your position.) 2. Map: show the camp and the finish as landmarks? (assumed yes; without them the stage
   cannot be followed.) Show the gates' direction as a roadbook line instead? 3. Names: "Pairs-Dakkar" and
   the three stage names for the parody register. 4. The dune shortcut saves ~8 % of the bend's length but
   sand is slow: make the saving bigger (a real detour round a dune lake), or leave it a gamble? 5. Time of
   day only shows with the day / night clock on; per-stage hours 6.2 / 10 / 16.5. 6. Any car allowed (the
   stages are tuned on the rally 4x4's pace). 7. How many stages and how long: three seeds of 5-6 km.

## v2 (12-06, owner after playing it)
Owner: the direction was hard to tell, the map unclear; wanted the player on the map (subtly), more varied
and unpredictable terrain. Done behind ?dakar=1: the map shows YOU as a faint blinking arrow (red, 35-70 %
alpha, redrawn while the page is open), bolder landmarks, labelled START / FINISH, faint contour rings for
hills, a dotted wadi, cliff ticks for drops, a pool for oases; gates are two tall banner poles at the ends
and a red pair at the door (render/props/gatepole.ts); ?dakarhint=1 adds a gold compass tick toward the next
gate (an option to judge, not default). Terrain (src/dakarterrain.ts, seeded, engine heights only: hump,
dip, bowl, ramp bumps + patches + a water cover): 9 steep hills + 3 dune ridges + 22 sharp bits, 4 bowls,
20 hidden pits (shallow dips shown only by the hill-shading), 3 wadis across the route (shallow, wide, sand
floor) + 2 ditches off it, 6 drops (raised tables, steep edges, two boulders), 2 oases, 34 ground patches (gravel
plains, salt = 'broken' look, sand ripples). Everything but the wadis keeps off the AI's line.
