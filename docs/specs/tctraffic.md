# Test Centre learner TRAFFIC (?tctraffic) - plan (worker CH, 12-15)

Owner 12-14: "Test centre shouldn't have AI, it should have traffic. Turning on racer AI shouldn't
do anything [there]. Both traffic and racer AI can know how to park ... it should become one
system." Checked first: NOTES "ONE AI SYSTEM" / "PARKED CARS", docs/specs/test-centre.md part 2,
docs/specs/parked-vehicles.md (step 6), TODO 12-14 NIGHT (1). PASSED 12-16 (owner): the traffic is the default
(the Test Centre level itself is still behind ?tcmap=1); the switch ?tctraffic is deleted.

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

- The machine (decide, plan, follow, stand, back out, merge): stays in ai/driverPark.ts
  (parkStep). `Drv` becomes `ParkHost` in its signatures (types only, no logic).
- `ParkHost` (level, ring path, clock and place, seed): ai/parkHost.ts (new). A racer's `Drv`
  already fits; traffic makes one with makeParkHost.
- Bay pick: ai/parkPick.ts gets `pickBayFor(bay)`, the same trips for one named bay (a possessed
  car leaves its own).
- The follower, planner and route (parkFollow, parkPlan, parkRoute): unchanged.
- Standing and possession: ai/standing.ts unchanged; wakeCar({request}) is the possession call.

The racer's `parkTurn` is unchanged. Traffic calls `parkStep` with its own host, so a racer and a
traffic car park with the same code, the same bays and the same numbers. Pit and fuel stops later
add a phase to this one machine for both drivers.

## 3. Roaming learner traffic (the traffic system, level DATA)

Owner 12-15 (after testing the fixed loops: "a race around it, not what is meant to happen"): cars
that drive around naturally over ALL the roads at random, park, turn the engine off, wait a random
time; any parked car can wake; when one parks another wakes after a while; and those cars park too.
The two fixed loops are gone (ai/trafficLoop.ts, trafficLoopPath.ts deleted). What replaced them:

- ROAD GRAPH (ai/roadGraph.ts, built from the level's own data, kept per level): every lane's
  centre line (Level.lanes) and the ring (Level.subtrack) cut into nodes about 4 m apart; an OPEN
  road meets another by its two END nodes (a pair of junction links to the nearest node within
  4.5 m: a side road joins by one pair, so a car cannot turn about by hopping on and off), two
  CLOSED roads (the ring and a roundabout on it) along their whole length. Direction: a closed lane that is a roundabout (small, 3-25 m radius)
  runs the way its points do (clockwise on the screen, UK); the ring runs the way it runs; a lane
  marked Lane.oneWay (the dual carriageway and its slip roads, tcroads.ts) one way; any other lane
  both ways. Only the largest strongly connected part is kept and dead-end spurs are cut (the three roads
  that end in a car park's aisle: they belong to the parking machine). Every other dead end has a
  TURNING HEAD, level data (tcroads.ts HEAD_ENDS): a small one-way loop of road (a roundabout to
  the graph) beyond the end, round it where houses or the boundary fence leave no room, so a car
  that drives to the end goes round it and back, as a learner would. Each node has a keep-left offset (up to 2 m, less on a narrow road; 0 on a roundabout).
  Nothing is hand-placed. Picture: tools/scratch/di-graph.mjs.
- ROUTE (ai/roadRoute.ts): Dijkstra over the edges (no turning straight back on the road it came
  by; a random cost on each edge so two trips between the same places differ; a small cost per
  junction link), made into a path: node points moved to the left, rounded, one point every
  1.5 m, a speed per point (bends planned back from the end), and the GATES on it
  (ai/roadGates.ts): a stop line 9 m before a roundabout's entry (busy while anyone is on the
  circle within 50 m upstream coming at it within 4.5 s, or standing close upstream), and before
  a side road's joining of a road that goes on (busy while a car comes along it within 3 s or
  stands at it). A car holds at most 25 s at a line, then goes.
- ROAMING CAR (ai/trafficRoam.ts, roamCar.ts, roamRoads.ts): a real traffic body (roadCar, contact,
  damage, drawing, in ctx.cars via rebuildCars). A LEG: with the chance Level.learners.parkShare
  the destination is a bay (the parking machine's own pick: pickBay with no ring, scored by the
  straight way to the aisle's entry, any lot, any kind), else a random road point to pass
  through. A random road point is the least-driven one: while any node of the graph has not been
  passed the goal is drawn among those (the nearer likelier, at least 30 m off), and a road no car
  has passed costs 0.6 of its length in a route; once every node has been passed, by 1 / (1 +
  passes) squared. The cars START spread over the site (each the farthest of 40 random nodes from
  those placed). The route is extended 45 m before its end, so a car never stops between legs; a leg
  to a bay ends where the lot's road meets the graph's roads (ParkRoads.keepRoad), the car slows
  to 3 m/s and the machine drives it in (startParkIn): the same forward / reverse / parallel
  plans, numbers and bays as the racers'. Learner pace 7.5-9 m/s, held behind a car by the
  racers' aheadCap.
- PARKING: ai/driverPark.ts takes a ParkHost with `roads` (makeRoadHost, no ring): no brake
  phase and no merge; the road in and out is the route field's chain from the lot, cut where it
  first meets a graph node; at the end of the way out the car waits for a gap (a car coming along
  the road) and hands back to its roads. In the bay: engine off (standing.ts parkCar, request) and
  it stays until the site wakes it (the stand time is open, not a timer of its own).
- THE BALANCE (ai/roamBalance.ts): every parked car, the level's bay cars (a ctx.parked entry,
  standingOwner 'bay') and the cars that roamed and parked, may wake. When a car parks, another
  parked car wakes after wakeAfterS (8-45 s); half of the parked cars also wake themselves after
  waitS (25-150 s). A TARGET number moving at once, Level.learners.moving (4-7): below the least
  one wakes within 3 s, at the most a wake waits 5-12 s. A car is never woken in a lot where a car is moving (parking or leaving: a roaming car in its
  bay with a time to leave counts as moving). A woken bay car is taken out of the
  parked list and made a roaming car (its park state starts in 'stand' on its own bay,
  pickBayFor): the machine starts the engine (1 s), backs out, drives out and it roams. A car
  within 20 m of you, or beside a bay a mission keeps free, never wakes. A parked car in its bay
  takes no physics (asleep until touched).
- Racer AI off: in a level with learners and ?tctraffic the grid is empty whatever the AI count
  (game/racercount.ts).
- ONE SYSTEM: the loop path type became this route path type; the traffic body, spawn, contact
  pass, blocker read, pursuit law, parked list, ParkHost, the machine and standing.ts are the
  ones every other car uses.

## 4. Measure (tools/scratch/di-roam.mjs, node; di-shots.mjs, browser)

600 s of site time, both seeds: roads used (share of the graph's nodes driven past), parks done and
failed per kind, wakes, cars moving at once (min / mean / max), stuck cars (no progress 20 s), car
contacts, give-way holds, ms per physics step against no traffic, a heat map of where cars drove.
Hashes: worldhash and simhash SAME with ?tctraffic off.

## 5. Not in this step (reported)

Zebra crossing, traffic lights, right-turn conflicts at junctions (a car on the main road does not
give way to one turning across it), the dual carriageway's slip-road merge priority, the player as
a destination.

## 6. Build log (12-15 / 12-16, worker DI, ?tctraffic, not merged)

Built as section 3. Files: ai/roadGraph.ts (graph), roadRoute.ts (Dijkstra, route path), roadGates.ts
(roundabout and side-road gates), roamRoads.ts (join node, random node, lot road meets graph),
roamCar.ts (types, the car), trafficRoam.ts (the car's step), roamBalance.ts (population and
wakes); parkHost.ts (ParkRoads, makeRoadHost), driverPark.ts (planPark, startParkIn, roads mode),
parkPick.ts (pickBay with no ring, plans kept per bay), world/learners.ts, levels/tclearners.ts,
Lane.oneWay (tcroads.ts: the dual carriageway). Deleted: trafficLoop.ts, trafficLoopPath.ts,
ch-tctraffic.mjs, ch-tcshots.mjs.

MEASURED (tools/scratch/di-roam.mjs, node, 600 s of site time, seeds 1 and 2; the player parked far
away; 12-14 cars in all counting the woken bay cars):
| | seed 1 | seed 2 |
| roads used (share of the graph's nodes driven past) | 81.9 % | 80.8 % |
| parks done / tried (the rest on the way at the end) | 9 / 13 | 9 / 10 |
| parks by kind (forward / reverse / parallel) | 5 / 2 / 2 | 3 / 4 / 2 |
| parks failed (given up or stuck) | 0 | 0 |
| wakes (of them self wakes) | 12 (1) | 12 (4) |
| moving at once min / mean / max | 2 / 5.8 / 7 | 3 / 5.45 / 7 |
| stuck cars (no progress 20 s) | 0 | 0 |
| car-car contacts | 0 | 0 |
| give-way holds (seconds held) | 0 (0) | 2 (1.8) |
| legs / legs to a bay | 33 / 13 | 35 / 10 |
Heat map picture: where every moving car drove (all roads of the graph carry cars; the west
loops and Elm Road are driven least: a random node is drawn, and they have few nodes).
Frames, browser on the second PC (844x390, 15 s, no other timing job): median 16.7 ms off and on,
59.9 fps off, 59.3 fps on, 6 cars live. A first build stalled 7 s once at the first car's decision
(route fields and the first plans): they are built at the start now, each bay's way in and out is
kept (a decision 72 -> 41 ms median, the first only once), and one car at a time looks for a bay.
In node a physics step of the traffic costs 0.7-1.0 ms with the roaming cars (0.005 without), on a
laptop with other jobs running.
Pictures (scratchpad tcroam/, 844x390 and 390x844): the graph, the heat maps, cars roaming
different roads, parking forward / reverse / parallel in lots A, B, S and Park Street, a car
parked, a wake, a pull-out. Hashes with the switch off: worldhash 12fe7d37 SAME, simhash 5fe3c1e3
SAME (the PC's older saved references name stage levels: stale, the all-hashes are the defaults).
Left: zebra, traffic lights, right-turn conflicts at junctions, the slip-road merge priority.
Known: a car beside a mission bay never wakes (the missions keep their cars).

### 12-16 follow-up: every road (worker DI)
The owner asked for ALL the roads. Changes: turning heads at dead ends (level data), junctions join by
their end nodes (no turning about by hopping at a T), goals by least-driven road, cars start spread
out, no wake in a lot where a car is moving, a parked car does not hold a side road's joining, the
roundabout gap 4.5 s over 50 m.
MEASURED (di-roam.mjs, 600 s, final code; roads = the 43 roads of the level: each lane incl. the
8 turning heads, and the ring; "length" = share of 3 m road cells a car passed within):
| | seed 1 | seed 2 |
| roads with at least one pass | 35 / 43 | 40 / 43 |
| road length passed | 83.2 % | 91.8 % |
| parks done / tried, failed | 7 / 11, 2 | 6 / 8, 0 |
| car-car contacts | 0 | 0 |
| moving at once min / mean / max | 3 / 5.9 / 7 | 3 / 5.9 / 7 |
| give-way holds (seconds) | 2 (2.4) | 24 (357: a jam of three cars on the east feeder, cleared by put-backs) |
The coverage is chance-sensitive (other builds of the same idea gave 43 / 43 and 98 % on one seed and
33 / 43 on the other): 600 s is about 30-40 legs. The roads missed are the far corners (the west road
and Oak Close, the forecourt's north road, the T stub's head, Elm Road). Lot contacts seen in
earlier runs (a car leaving next to a car parked by a roamer) are still possible.

### 12-16 fixes: the jam and the parked-car blindness
- THE JAM (east feeder, seed 2): two roaming cars each waited for the other. Car A stood on the
  roundabout's circle at the entry, just joined to a road with a kink in the first metres of its
  route; the racers' blocker read (blockerOf) looks along the NOSE, and the nose pointed at car B
  on the feeder, 4.7 m off its path. Car B held at its line for a car standing on the circle (right).
  Neither could move. Rule fixed: a roaming car reads the car in its way along its ROUTE (the first
  point 5 m off, trafficRoam.ts pathCap), not along its nose.
- PARKED-CAR BLINDNESS: parkPick.ts solidsNear: every car standing within 14 m of a bay (speed under
  0.3 m/s) is a solid box in the plan of a trip to or from it (pickBay for a park, pickBayFor for a
  pull-out); the plans are kept per bay only while nothing stands near (memoised). A parked roamer
  that is asked to leave has its way out planned again first (roamBalance.ts wakeRoamer) and stays
  if no way out is clear; a bay car whose way out is not clear is not woken.
MEASURED (di-roam.mjs, 600 s, final code):
| | seed 1 | seed 2 |
| roads with a pass | 42 / 43 | 43 / 43 |
| road length passed | 96.3 % | 99.3 % |
| give-way holds (seconds) | 1 (1.6) | 3 (3.2) |
| put-backs | 1 | 1 |
| car-car contacts (lots included) | 0 | 0 |
| parks done / tried, failed | 7 / 11, 1 | 7 / 10, 1 |
