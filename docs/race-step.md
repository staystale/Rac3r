# One race step, in order

What runs in ONE physics step of a race, what it reads, what it writes, and the file. A step is
1/120 s (`PHYSICS_STEP_SECONDS`). The phone runs the same code; the node tools run a part of it
(`tools/aifieldcheck.mjs`: the AI field without the world around it, see the end).

Call chain: `main.ts` frame loop -> `game/loop.ts runSimSteps` (drains the time owed, at most
`MAX_STEPS` steps a frame) -> `stepWorld(inp)` -> three parts, below. Nothing else steps the race.

## Part 1. You and the rules (`game/loop.ts stepPlayerPart`)

1. Your pose is saved for drawing (`car._p`). `placeField` (`game/rollgrid.ts`): on a rolling
   grid every car is put on its slot this step.
2. `stepCarPhysics` (`game/sim.ts`), your car, in this order:
   - `advanceWorldClock`: the world's movers (a bridge train) move.
   - `clampWorld` (`world/crossings.ts`): the fence, barriers, solids, trees, bridge walls push
     the car back. Reads the track query (`world/tyrewall.ts`) and the barrier grid; writes the
     car's x, y, vx, vy. `hit` (`damage.ts`) reads the velocity change this made and adds damage.
   - `applyGround` (`world/wear.ts`): reads the ground under the car (`groundAt` front and rear,
     12 heights `bumpAt` for the wheels' slopes, ruts, surface, wetness) and writes the car's
     surface, ground heights and speeds, slope force, suspension; `stepWear` writes the wear
     cells (ruts, marks, snow, water) under each wheel.
   - Rolling: `stepRoll` (`roll.ts`) instead of the wheels. Otherwise `vehicle.ts step`:
     steering, powertrain (`runPowertrain`), slip angles, axle loads, longitudinal demand, the
     tyre law per axle (`physics/wheelspin.ts computeWheelForces`, ABS and TCS), ploughing,
     stability control, body accelerations, yaw, low-speed blend, tyre temperatures, and last
     `advanceCar` which moves x, y, heading. Then `tripCheck` (`roll.ts`) and `stepTipping`
     (`physics/tip.ts`).
   - Trailer on its pin, `applyBurst`, `stepDamage` (stingers, tyre air, metal), `assertFinite`.
3. Rules and bookkeeping that read your car: fuel gauge, last good place, recovery tracking, the
   joker gate (`stepJoker`), stage, ghost, lap recorder, the highway's window (endless level),
   `stepRace` (`game/rules.ts`: laps, times, cuts), the breadcrumb, `stepStart` (the lights, the
   green), the highway's road frames.

## Part 2. The AI field (`game/ai.ts stepAI`, once per rival, in field order)

`stepAICar(entry, dt)` for each rival:
1. `_p` saved; the driver aids copied from yours (`absOn`, `tcsOn`).
2. `clampWorld` + `hit` (as yours), `stepAIInjury` (a hurt car waits), `applyGround` (as yours).
3. `aiWant` (the THINK). `refreshAIObstacles` (loose cones, lamps near it, every 0.25 s per car).
   Then `entry.drv.drive` = `ai/reaction.ts withReaction`: a driver thinks every 1/60 s (best) to
   1/30 s (weakest), staggered by its seed; between thinks only the hands steer and the pedals
   glide. A think is `ai/driverDrive.ts drive`:
   - place on its line (`advance`), parking, drive-out when stuck, the speed plan for its car
     (`line.ts profileOf`, cached per car and path; made again when the ground's grip step moves);
   - opening care (`firstcorner.ts`), battle (`driverLane.ts`), pits and joker, mistakes, lane
     and start lane, quick line (`clearLine.ts`), tyre care (`driverCool.ts`);
   - `trafficStep`: the other cars (`driverTraffic.ts carsStep`, reads `ai/sight.ts` for who it
     can see), obstacles, racecraft (attack and cover), stopped-car cap, swerve rate;
   - rejoin, steering (`driverPedals.ts steerSlideStep`), pedals (`pedalStep`), drift.
   Reads every other car's x, y, speed; writes only its own `state` and returns the controls.
4. Brake lights and handbrake flag from the controls; `stepAIPhysics`: held cars braked or
   queued, `fuelStep`, low range, then `vehicle.ts step` (as yours), `tripCheck`, tipping, burst,
   trailer, `stepDamage`; `assertFinite`.
5. `stepAIJoker` (the joker gate), `stepAIStuck` (put back when stuck). An error in any of it
   puts the car back on the road (`recoverAI`), it never stops the game.

## Part 3. The rest of the world (`game/loop.ts stepRestOfWorld`)

1. `stepRaceFlow` (`game/sim.ts`): `stepRunningOrder` (`game/order.ts stepOrder`: every car's
   progress along the line, the running order), then `flow.step` (finish, end countdowns).
   `stepMission`, `stepDriftRun`.
2. The world: `stepWeather`, `stepClock`, `stepPuddles`, `stepCoverField` (water, snow, ice
   levels; counts the epoch that makes the AI plan again), `stepOil`.
3. `stepTrafficContacts` (`game/sim.ts`): the traffic cars step (they read the real cars). Every
   racer's `dragMul` and `wakeDown` reset. Then ONE contact pass over all cars,
   `contact.ts carContacts` (every pair once: body touch, then exposed wheels), `noteTouches`
   (a driver was hit), `hit` for every car with its pre-contact velocity, `wakeStep`
   (`physics/wake.ts`: the slipstream between cars on the ground, writes `dragMul`,
   `wakeDown`). Then police, lamps, flashes, roof flaps.
4. `stepLooseCones` (cones, tyres, bales; hit by cars and thrown), `stepTyreMarks` (each car
   stamps its wheels; the marks fade; stored tracks change the ground a little).

## What is remembered between reads (so a change to the sources must say so)

- Ground height (`world/terrain.ts bumpAt`, 16 reads a car-step) adds three small fields; each is
  remembered only for the point's neighbourhood: `naturalHeightAt` keeps the last four cells of
  its 3 m grid; `world/rutfield.ts rutAt` keeps the last four rut depths and reads nothing at all
  while no wear cell holds a rut. A rut is written in ONE place (`wear.ts digRut`); a cell is
  dropped only by `pruneWear` and `clearWear`. Each of the three calls `noteRutChange`. Anything
  new that writes `cell.rut`, or sets, deletes or clears the wear map, MUST call it too.
- The wake pass (`physics/wake.ts`) works out each car's speed and heading cosine and sine once
  a step and shares them over the pairs.
- A rival's plan (`ai/line.ts profileOf`) is kept per car; it is made again for every car when
  the ground's grip step moves (`regripPath`, which reads each point's surface once).
- `debugValue` (`core/debug.ts`) makes the key of each switch once. A switch a tool sets is read
  live, at every use.

## What this order means (for the next tests)

- Every car is stepped with the world as the LAST step left it: the clamp, the ground and the
  think all read positions from the end of the previous step; contacts and the wake are applied
  AFTER every car has moved, and change velocity and `dragMul` for the NEXT step.
- A car's own step is clamp -> ground -> think -> physics. Rivals go in field order, so rival 3's
  think reads rival 2's NEW position and rival 4's OLD one. Any change that reorders cars
  changes results.
- The think does not run every step; the physics does. Anything cached "for a step" must not
  outlive a car move.
- Random numbers: `Math.random` is used by the rig, the hot-tyre wear and some traffic; the AI
  uses its own seeded streams (`parkMiller`). The node tools seed `Math.random`
  (`tools/lib/seedrandom.mjs`).

## What the node tool runs (`tools/aifieldcheck.mjs`)

Per step, per car (its list of the other cars is made once, its dials are read once): `clampWorld` (or barrier and solid clamps), `hit` (with `DMG=1`),
`applyGround`, `drive` (the driver only, no `aiWant` context building), `vehicle.step` (rolls
with `ROLLS=1`), then lap reading, stuck and spin bookkeeping, then every pair `carContact` once
per step. It does NOT run: `stepAIInjury`, the traffic, the order and flow, the world clock,
weather and cover stepping, cones, marks, wake (only with its own `wakeStep` call), lamps, the
player. Stepping is the same 1/120 s.

## The short tests (tools only; they run the node tool's step, so see the end of the section above)

- `tools/aisectioncheck.mjs <level> <from m> <to m>`: a stretch (run-in to exit) with the cars put where, and as,
  a recorded full race had them when its leader reached the run-in (speed, tyre temperature, wear, line offset,
  gaps); per rank: section time, exit speed, off-road seconds, incidents, contacts, places changed, wall time.
  `tools/chicanes.mjs <level>` lists the corners and chicanes to choose a stretch from.
- `tools/aireplaycheck.mjs <crash file>`: the 6 s of a recorded crash (cars within 60 m, from 4 s before), with a
  changed switch, and whether it still happens. Records: `CRASH_FILE=f` on a full `aifieldcheck` race.
- Both put back what a car and a driver's state hold as plain data (`tools/lib/racesnap.mjs`,
  `sectionrace.mjs`), and for a replay everything else a step reads: every driver's reaction phase, random
  stream and held steering (read-only getters on the driver: `ai/circuit.ts hidden`), what it remembers of the
  other cars, the ground wear and its clock, and the seeded random's place. A replay is then EXACT (the same
  incident, to the millisecond and the centimetre: `aireplaycheck` counts them). A section starts with the
  drivers' own numbers and clocks as recorded but no reaction memory.
- `tools/aisectionbatch.mjs` runs many sections in one process (the level built once; every job of a batch
  carries the same switches, which the game reads when it loads); `aisectioncheck` uses it.
