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
