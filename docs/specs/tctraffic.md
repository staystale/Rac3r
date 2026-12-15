# Test Centre learner TRAFFIC (?tctraffic) - plan (worker CH, 12-15)

Owner 12-14: "Test centre shouldn't have AI, it should have traffic. Turning on racer AI shouldn't
do anything [there]. Both traffic and racer AI can know how to park ... it should become one
system." Checked first: NOTES "ONE AI SYSTEM" / "PARKED CARS", docs/specs/test-centre.md part 2,
docs/specs/parked-vehicles.md (step 6), TODO 12-14 NIGHT (1). Everything is behind ?tctraffic=1
(with ?tcmap=1); off = today, byte for byte.

## 1. What exists

- The traffic (ai/traffic*.ts, game.traffic) is the highway's: slots on road s/offset, recycled
  by distance from you. Its only off-lane driver is ai/trafficPath.ts (a car on a polyline). It has
  no closed loops, no give-way at a roundabout and no parking. The Test Centre parks real traffic
  bodies in bays already (ai/trafficParked.ts: handbrake, asleep until touched).
- The racer's parker (ai/driverPark.ts + parkPick/parkPlan/parkRoute/parkFollow) is one state
  machine: ring > brake > in > stand > back > out > wait > merge > ring. It reads only the level
  (bays, ground), a ring (points, spacing, the car's index) and the car. It is already written
  against `drv.level`, `drv.main`, `drv.state` and `drv.traits.seed`, nothing racer specific.
- ai/standing.ts: parkCar / wakeCar({request}) / tickStanding / releaseCar. Bay cars are parked
  with { request: true } and nothing asks yet (step 6).

## 2. The SHARED PARK CORE (what moves where)

Nothing is written twice. The machine stays where it is and is made a core by its input type:

| piece | where | change |
| --- | --- | --- |
| the machine (decide, plan, follow, stand, back out, merge) | ai/driverPark.ts (parkStep) | `Drv` -> `ParkHost` in its signatures (type only; no logic) |
| `ParkHost` (level, ring path, the clock and place, seed) | ai/parkHost.ts (new, types + one maker) | a racer's `Drv` already fits; traffic makes one |
| bay pick | ai/parkPick.ts | + `pickBayFor(bay)`: the same trips for one named bay (a possessed car leaves its own) |
| the follower, the planner, the route | parkFollow / parkPlan / parkRoute | none |
| standing / possession | ai/standing.ts | none: wakeCar({request}) is the possession call |

The racer's `parkTurn` is unchanged. Traffic calls `parkStep` with its own host, so a racer and a
traffic car park with the same code, the same bays and the same numbers. Pit and fuel stops later
add a phase to this one machine for both drivers.

## 3. Learner traffic (the traffic system, level DATA)

- Level data: `Level.learners` (world/levels/tclearners.ts): the loops (closed polylines in the
  driving order, left-hand), the car list (small hatchbacks, bay sized), how many, the share
  wearing L plates. The traffic reads it; no Test Centre code in ai/.
- ai/trafficLoop.ts (new, part of the traffic): `ctx.loops`. A loop car is a real traffic body
  (roadCar, damage, contact, drawing as every traffic car), in ctx.cars via rebuildCars. Each
  step: look at the road (a blocker ahead on its path: the shared `blockerOf`), the give-way
  gates, then drive the path by pursuit at learner pace (7.5-9 m/s, ~30 km/h; bends by the
  path's own curvature) - or, while its park machine drives, the machine's controls.
- GIVE WAY: a roundabout is read from the level (a closed lane loop: its centre and radius). A
  path that enters it has a stop line before the entry; a car holds at the line while anyone
  (any car, you included) is on the circle upstream of the entry, moving round it or standing
  on it, within a time gap, and goes when the gap is clear.
- PARKING: each loop car on the ring has a host and calls parkStep: the same decision, bay pick,
  forward-in, stand, back out, merge. ?parkedsys on: engine off in the bay, `parkCar(.., {request})`.
- POSSESSION (parkedsys step 6): now and then (a draw per car, a cap on cars moving at once) a
  loop system asks a parked bay car to leave: `wakeCar(car, {request:true})`, the 1 s start,
  then the car is taken out of `ctx.parked` (no handbrake stepping) into a loop car whose park
  machine starts in 'stand' with its own bay (`pickBayFor`): back out, along the aisle, merge,
  loop, park again later. It is driven only while a system asked for it; a bump never wakes it.
- Racer AI off: in a level with `learners` and ?tctraffic the grid is empty whatever the AI count
  (game/grid.ts spawnAI: count 0). No per-level AI code.

Where the highway slots and the loop cars SHARE code (one traffic, two path types): the traffic
body and its spawn (roadCar, rebuildCars, ctx.cars), the contact pass, the blocker read
(blockerOf), the pursuit law (trafficPhys pursuitInput, stepTrafficBody), despawn (clearAround) and
the parked list. traffic.step dispatches: highway slots to stepTraffic, loop cars to
ai/trafficLoop.ts, which holds only the loop path-following, the gates and the park hand-off.

## 4. Measure (tools/scratch/ch-*.mjs, node + browser)

300 s of site time, both seeds: parks completed / failed, stuck cars (no progress > 20 s),
car-car contacts, give-way holds at a roundabout, the player driven through (traffic reacts, no
ram), frame time against the site without traffic; pictures at 844x390 and 390x844.
Hashes: worldhash and simhash SAME with ?tctraffic off.

## 5. Not in this step (reported)

Reverse and parallel bays (the parker is forward-only today), stop/give-way at the T-junctions
(markings are painted; the loops use the ring and the spine, not those T arms), zebra, lights.
