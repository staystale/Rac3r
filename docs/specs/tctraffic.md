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

## 7. A busy site and the site's minimap (worker EB, 12-16; PASSED 12-16, default, switch deleted)

Owner 12-16: "even with traffic turned up full, not a lot on the Test Centre" and "the minimap is not
showing the Test Centre roads properly". Measured before (tools/scratch/eb-busy.mjs, node, 600 s of
site time, 2 seeds; the "moving" is the roaming cars on their roads, "parked" the cars asleep in
bays): the site holds 354 bays (97 with a car) and 3.6 km of lane + the 1.4 km ring; 100 % was a
target of 8-14 moving, in fact 8-9 on average, 97 parked.

### 7.1 What the busy site changes (ai/roamBusy.ts)
Only above the slider's middle (50 % and below: the level's own numbers, byte for byte the same runs):
- MOVING TARGET: from the level's [4,7] at 50 % in a line to [10,12] at 100 % (BUSY_TOP), and the
  balance looks every 1 s (not 3) for a car to wake when below the least.
- PARKED: extra cars asleep in free bays at the start (0 at 50 %, 120 at 100 %; bay cars of the
  parked list, woken as any: a bay one leaves is free again, parkPick.ts setBayTaken). The site starts
  full: nothing builds up over minutes (the cars on the move are all there at the start).
- Wake delays x 0.4 at 100 % (a parked car wakes sooner).
- Four give-way / jam rules the busier roads needed (all roaming-car rules, busy only):
  1. ONCOMING CARS WITH ROOM PASS: a car coming the other way with more side room than the cars'
     widths + 0.25 m is not "in the way" (on a 5.5 m road two cars on their keep-left lines clear each
     other by less than the racers' blocker margin, and each waited for the other for good).
  2. YIELD: two cars face to face, held up 5 s: the later one backs straight off for 2.5 s (nothing
     behind it) and the other goes on.
  3. A STANDING CAR POINTING AT A JUNCTION IS NO HOLD: a car waiting at the road's end for a gap
     (leaving a lot) was held by the car queued behind it, which waited for it.
  4. PUT-BACKS: a car held up by cars is put back after 20 s (was 120) - only the head of a queue
     (the longest-waiting within 15 m) - on a graph node with no car within 8 m (was: the car's own
     node, onto its neighbours).

### 7.2 Measured (eb-busy.mjs 0.25,0.5,0.75,1 2 600; "off" = the switch off, "on" = ?tcbusy)
Before the rules, the old code at a raised target (n = cars moving at once, level numbers, no extra
parked, switch off), 600 s, 2 seeds (stuck60 = cars still over 60 s, put-backs = the stuck rule put the
car back, contacts = car-car touches counted once per 1 s of touching):
| n moving | stuck over 10 s | stuck over 60 s | put-backs | contacts |
| 12 | 19 / 9 | 12 / 9 | 15 / 11 | 26 / 5 |
| 16 | 57 / 20 | 42 / 16 | 39 / 19 | 121 / 184 |
| 20 | 36 / 50 | 31 / 43 | 52 / 51 | 218 / 5 |
| 26 | 59 | 34 | 44 | 154 |
So today's roads hold about 8 moving before they jam (the slider's old 100 % gave 8-9 on average).
With the four rules (on, 120 extra parked, a fixed target of n; sorted by n):
| n moving | stuck over 10 s | stuck over 60 s | worst still | put-backs | contacts |
| 14 | 51 / 44 | 2 / 1 | 69 / 77 s | 15 / 17 | 107 / 28 |
| 18 | 60 / 55 | 0 / 5 | 57 / 186 s | 20 / 17 | 226 / 80 |
| 24 | 108 / 173 | 4 / 1 | 188 / 64 s | 41 / 43 | 231 / 482 |
The knee is at 12-14: above it the put-backs and touches climb steeply (every extra car a queue
somewhere). 100 % is set to 10-12, under the knee. The slider (switch on):
| slider | switch | target | moving 10 s / 60 s / 600 s (s1) | mean after 120 s s1 / s2 | parked (at 10 s) | stuck 10 s | stuck 60 s | put-backs | contacts | ms a physics step |
| 25 % | off = on | 2-4 | 2 / 2 / 4 | 2.7 / 2.6 | 97 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0.12 / 0.10 |
| 50 % | off = on | 4-7 | 4 / 4 / 7 | 6.1 / 4.8 | 97 | 2 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0.26 / 0.20 |
| 75 % | off | 6-11 | 6 / 6 / 6 | 6.7 / 8.9 | 97 | 5 / 7 | 0 / 6 | 3 / 3 | 41 / 0 | 0.31 / 0.55 |
| 75 % | on | 7-10 | 9 / 9 / 8 | 8.0 / 8.2 | 157 | 3 / 0 | 0 / 0 | 5 / 0 | 24 / 0 | 0.47 / 0.57 |
| 100 % | off | 8-14 | 8 / 8 / 8 | 8.2 / 9.0 | 97 | 4 / 11 | 0 / 9 | 0 / 8 | 48 / 92 | 0.40 / 0.37 |
| 100 % | on | 10-12 | 10 / 10 / 10 | 10.7 / 10.5 | 217 | 6 / 8 | 0 / 0 | 3 / 3 | 17 / 44 | 0.80 / 0.56 |
The switch off at 25 / 50 % is the same run as the switch on (the numbers are identical: the busy rules
are not used up to the middle). At 100 % the site starts with its 10 cars already on the move (10 s)
and 217 parked (97 + 120), nothing builds up; on average 10.6 on the move against 8.6 (+23 %), 2.2 times
the parked cars, the worst car still 23-25 s (was 55-195 s), no car still over 60 s (was 9), put-backs 3
(was 0-8), contacts: still some (a car swinging into a parallel bay in Park Street rubs the roamer
passing it, and two cars meeting at a junction): 17 / 44 counts, each a second of touching, against 48 / 92.
MS A STEP: the traffic's own cost in node on the laptop with other jobs running, 0.4-0.8 ms a 1/120 s
physics step at 100 % (two to a frame at 60 fps: about 1-1.6 ms a frame, to be weighed against 16.7);
the browser frame number is in section 7.4.
What 100 % now means: a target of 10-12 learner cars on the move at once from the first second, 217 cars
parked (61 % of the 354 bays; 50 % keeps the level's 97), a car waking when one parks within 3-18 s.
The capacity of the roads, measured above, is 12-14 moving at once: more than that jams somewhere
(put-backs 15-20 a run, contacts 100-480), whatever the rules; a busier site than that needs right of way
at junctions (right turns across the main road, the dual carriageway's slips, a zebra, lights: section 5).

### 7.3 The minimap (hud/minimapSite.ts, default)
At a level with Level.learners (a road network and a ring only for the lap) the window shows the
site's roads within its reach: every lane (thin, the highway's side-road strokes) and the ring (thick,
the lap's strokes), cut once per level into chunks of ten points with a box each (a frame tests the
chunks, not the roads), from Level.lanes and Level.subtrack - the same lanes and ring the road graph
is made of (the graph leaves out the three lot aisles, which are drawn). The window, its scale, its
orientation (the main view's, the car pushed ahead), the car's chevron and the progress bar are as they
were; the lap's fading line is not drawn there (the ring is drawn whole as one of the roads). The
dots: the roaming learner cars with their engines on, within the window's reach (a parked car is none).
Other levels run the code they ran (the switch and Level.learners gate it): tools/scratch/eb-mapdiff.mjs.

### 7.4 Frame cost and the other checks (12-16, laptop shared with other jobs, so noisy)
tools/scratch/eb-frames.mjs: the Test Centre at 844x390, the car parked mid-site, the slider at 100 %
(startRoam(level, 1)), 20 s of rAF gaps, switch off and on, two rounds interleaved:
| CPU | | median ms | p95 ms | worst gap ms |
| x1 | off, off | 17.8, 17.8 | 18.5, 18.5 | 40, 89 |
| x1 | on, on | 17.8, 17.8 | 18.5, 18.6 | 136, 1584 |
| x4 (phone class) | off, off | 52.5, 36.5 | 72.1, 123.6 | 204, 179 |
| x4 (phone class) | on, on | 53.2, 53.7 | 89.7, 90.3 | 517, 498 |
The median and p95 at x1 are the same (vsync bound, 56 fps); at x4 the laptop's own noise (36-52 ms off)
is larger than the difference. The worst gaps are longer with the switch on (one 1.6 s stall at x1 in one
run of the four, 0.5 s at x4 in both): the node trace of the traffic step (eb-busy.mjs, 300 s at 100 %)
shows the same planning hitches with the switch off (274 ms at 0 s, 198 ms at 54 s) and on (167 ms at 0 s,
156 ms at 17 s; 19 ticks over 8 ms against 21), so the stalls are the first decisions of cars (route
fields, bay plans) that the two have alike; the 1.6 s stall is not seen in
node and is one run (the machine was shared): to be re-measured on a quiet machine.
Hashes with the switches off (PC): worldhash ca54ba4d6066f767... SAME, simhash e5d593308a5e17ac... SAME.
Page load with both switches on (`_fmload.mjs`, "" and "&tcmap=1&tcpark=1&parkedsys=1&tcbusy=1&tcminimap=1"):
0 page errors at 844x390 and 390x844. Other levels' minimaps (tools/scratch/eb-mapdiff.mjs: a circuit,
thruston, and a stage, sweaty-lamb, with and without &tcmap=1&tcminimap=1, the window cut out at both
sizes, car still): byte for byte IDENTICAL (4 of 4).

## 8. The rules of the road (worker EH, 12-16; PASSED 12-16, default, switch deleted)

Owner 12-16 night: "add right of way to the junctions"; the AI follows the same UK rules the player is
tested on; "20 to 30 cars on the level". Section 5's two open items (right-turn conflicts, the slip
road's merge priority) are built here, from the road graph's own data (ai/roadRules.ts).

### 8.1 The rules as built (all numbers in the source constants)
- ROUNDABOUT LANE: a roundabout node keeps the road's keep-left offset (2 m on the 8 m roundabouts,
  1.4 m on a 6 m head, 1.9 m on the mini) instead of 0: the outer, left lane of a clockwise circle.
- ROUNDABOUT ENTRY: the gate that was (9 m stop line; busy while a car on the circle within 50 m
  upstream comes at the entry within 4.5 s, or stands within 14 m upstream) now also holds at
  the three roundabouts the old graph read as open two-way roads (see 8.2).
- JUNCTION RULES (roadRules.ts, a Gate with a `rule`): at every link of a route from one road onto
  another (not onto or off a roundabout) the car gives way to STREAMS: a stream is the line of a road
  through the junction point and the way its cars travel (road half width + 1 m wide).
  1. A road that ENDS at the junction (a side road, a slip road, the feeder) gives way to the road it
     joins: the stream travelling the way the car is going on that road (the traffic "from the
     right" of a left turn); and, turning RIGHT onto a road that has a lane the other way, that lane
     too. A one-way road (the ring, the dual carriageway) has the one stream.
  2. A car turning RIGHT off a road that goes on, where the road has an oncoming lane, gives way to
     the oncoming stream. Left turns off a road that goes on have no rule.
  Right or left is the sign of the cross product of the way in and the way out (over 0.25 = right);
  "ends" and "has the other lane" are read from the graph's edges. Major and minor are not tagged: the road
  that ends is the minor one; no level data was added.
- THE GAP: a car in a stream conflicts when its time to the junction point is within -2 s .. +2.2 s of the
  time the waiting car needs (its distance / max(its speed, 3 m/s)); a standing car within 4.5 m of the
  point holds it; a car already past it by 3 m, or that is not moving along the stream, does not.
  A car within 5 m of the point going over 2 m/s is committed and does not stop. The stop line is 9 m
  before the point and a car holds at most 25 s (as before).
- NO DEADLOCK: a standing car in the junction holds a waiting car unless it is itself waiting at its own
  line and has waited less (the car that came first goes first); the 25 s timeout stays as the last
  resort (RoamStats.holdTimeouts counts it); the stuck rules (put-back) as before.
- A held car beside the path (more than the two half widths + 0.25 m off it) is no car in the way of
  the stream's cars (roamBusy.ts carsInWay): a slip road's car waits 2 m off the lane it waits for.
- THE TOP OF THE SLIDER: with ?tcrules and ?tcbusy, 100 % is 20-30 moving (RULES_TOP), not 10-12.

### 8.2 A finding in the road data
tcroads.ts makes a roundabout with circleLoop(centre, r, step): its last point differs from its first by
about 1e-15 m when the centre is at y = 0, so the graph read the centre, east and west roundabouts as
open two-way roads (no direction, no entry gate, no left lane); the other five were read right.
A closed lane is one whose ends are within 1e-6 m (roadGates.ts isClosedLane); the old exact test is deleted. The data was not changed.

### 8.3 The scenes (tools/scratch/eh-scene.mjs, node; eh-pics.mjs, the real game; scratchpad tcrules/)
Two roaming cars set on routes that meet; A must give way to B (seconds A held at its line, node / browser):
| scene | A waits for | held (node, off) | held (node, on) | browser, on |
| round: A enters the centre roundabout from the west | B on the circle coming from the right | 0 (it drove in: centre was an open road) | 3.7 s | 3.7-3.9 s |
| right: A turns right off the cross road into the skid pan's road | B coming the other way | 0 | 1.4 s | 1.25-1.35 s |
| side: A leaves Park Street's side street | B along Park Street from the right | 0.1 | 1.8 s | 1.85-2.0 s |
| slip: A on the slip road that merges onto the northbound carriageway | B on the carriageway | 0 | 0.4 s | 0.25-0.35 s |
No contact in any scene; the least gap 3.6-10.9 m. The slip road runs 2 m beside the carriageway lane for its
last 50 m (the data), so the car on the carriageway also slows a little for the merging car; the hold is short.
Pictures (844x390 and 390x844, a car waiting and the car after it went): round / right / side / slip.

### 8.4 The curve (tools/scratch/eh-rules.mjs, node, 100 % slider with ?tcbusy, a fixed target of N moving, 600 s of site time)
217 cars parked (61 % of the 354 bays) in every run. Runs: ?tcrules on / off. Per run, "/" between runs. The sim is not
deterministic run to run (the same code at 25 moving gave 0 and 6 cars still over 60 s), so 5 runs at 25.
| N moving | stuck over 10 s | stuck over 60 s | worst still, s | put-backs | contacts | wait mean (max), s |
| 15 on | 35 / 2 | 0 / 0 | 37 / 23 | 16 / 1 | 85 / 5 | 2.8 (14.5) |
| 15 off | 33 / 54 | 0 / 3 | 43 / 117 | 15 / 20 | 59 / 122 | 2.6 (25) |
| 20 on | 18 / 23 | 0 / 1 | 20 / 73 | 5 / 10 | 92 / 41 | 2.2 (25) |
| 20 off | 116 / 105 | 8 / 4 | 272 / 226 | 45 / 30 | 114 / 114 | 3.2 (25) |
| 25 on | 109 / 164 / 59 / 59 / 64 | 6 / 4 / 0 / 0 / 1 | 400 / 255 / 49 / 39 / 112 | 51 / 57 / 21 / 14 / 20 | 167 / 351 / 177 / 234 / 260 | 7.2 (25) |
| 25 off | 121 / 130 / 156 / 166 / 127 | 2 / 3 / 2 / 4 / 4 | 84 / 110 / 160 / 109 / 579 | 42 / 47 / 45 / 44 / 24 | 442 / 251 / 300 / 192 / 57 | 2.5 (25) |
| 30 on | 118 / 100 | 0 / 9 | 59 / 158 | 40 / 36 | 524 / 263 | 4.8 (25) |
| 30 off | 177 / 230 | 0 / 3 | 53 / 199 | 65 / 61 | 472 / 670 | 3.2 (25) |
The target is reached in every run (mean moving 15.0, 19.9, 24.9, 29.9). With the rules 20 moving is clean (0-1 cars
over 60 s, 5-10 put-backs, against 4-8 and 30-45 without); 25 still has jam episodes (0-6 cars over 60 s, 14-57
put-backs; without the rules 2-4 and 24-47) and 30 more (0-9, 36-40). The rules cut the 10 s stands and put-backs by a
third to a half at 20-30, but the contacts do not fall. What stops 25-30 (eh-jam.mjs, where cars stand over 10 s):
the narrow (6 m) T of Oak Close and its loop in the west (a car held at the line, a car turning into a lot standing in
the junction, two more pressed against it), the knot at the west ring roundabout where the ring, the roundabout's
circle and the feeder road lie on one another (cars nose to nose, 2.8 m apart, one pointing at the other and neither
"blocked" by the route read, so the face-to-face yield does not start until the 20 s put-back), and car park
entrances. What would fix it: junction geometry in the data (the feeder meeting the ring at its own node apart from
the circle; Oak Close's loop with a second way out), a junction-box reservation (one car in a T's box at a time), and
fewer random goals on dead ends and loops (the least-driven rule sends cars to them).
THE PLAYER SEES (a car driven round the ring, 12 m/s; and a tour over the graph): cars moving within 100 m of you 1.3
(15 moving), 2.3 (20), 2.5 (25), 3.2 (30), 3.2-4.2 near junctions (30 on, a tour: 3.8); in the 844x390 screen box
(49 x 22.5 m at zoom 1) 0.1-0.2 cars, zoomed out for speed (81 x 37.5 m) 0.2-0.4. Doubling the cars gives 1.3 -> 3.2
cars in 100 m: the site is 5 km of road and the destinations are uniform over it. Ideas for the foreman: (1) the
random goal drawn with a weight toward roads within 150-250 m of you (a car is then often on the road ahead or behind
you), (2) the least-driven rule kept only for the cars far from you, (3) the highway traffic's own trick: recycle a
parked car that wakes near you, out of sight, rather than anywhere, (4) a few "busy" roads (the lap road, the roads
to the big car parks) given a goal weight in the level data.

### 8.5 Frame cost at 30 moving (laptop, shared with other jobs)
Node, ms a physics step: 0.7-1.2 at 15 moving, 1.2-1.7 at 20, 1.8-2.8 at 25-30 (today's 10-12: 0.6-0.8); a profile of 30
moving shows the time in the car physics and the ground reads (contact, terrain, wear), the roaming code (pathCap,
carsInWay, noteNodes) 2-3 % each; nothing scales with cars x roads (the graph and the gates are read per car; the
gates look at the cars within 45 m). A route search is one a step over all the cars (a car without a route waits its
turn: 30 cars choosing at once in the first frame stalled it 2.7 s at x4, 0.85 s after).
Browser (eh-frames.mjs, 844x390, CPU x4, 20 s, two rounds): today (?tcbusy, 10-12 moving) median 18.3 / 34.8 ms, p95
36.7 / 52.2, worst gap 124 / 127; ?tcrules with 30 moving median 35.6 / 35.8, p95 88.7 / 71.7, worst gap 853 / 796 ms.

## 9. A lighter full-traffic load (worker EO, 12-16/17, ?tcperf, behind its switch)

Why: at 100 % the phone dropped to about 40 fps (owner). Worker EL's profile (x4, 844x390): the x4 frame at 100 % is
2-3x the 50 % frame; roam car physics 34 % of the frame, half of it ground reads; roam decisions 11 %; bay planning 9 %
with 160-410 ms stalls; 26 of 28 roam cars are far (out of view and over 60 m) at any moment.

### 9.1 What ?tcperf does (ai/roamLod.ts; hooks in trafficRoam.ts stepOne / roamStep, roamBalance.ts, parkPick.ts, parkPlan.ts)
- FAR-CAR LOD, the highway's rule (trafficStep.ts assignPhys: physics only for what can touch you; trafficPhys.ts
  carryKinematic: carried, yaw rate and wheel held at what the bend needs, drive-back = drivePhysics's wake: seated on
  the ground, gearFor). A roam car is CARRIED along route.pts (x, y, heading, vx, vy, yaw rate, wheel every step) at
  min(vWant, route.vBend, the cars' and the gate's cap), up 2 m/s2, down 3 m/s2, its sideways offset drifting onto the
  line at 1 m/s, when ALL hold: out of the renderer's view (onScreen: the screen + a 14 m margin) AND over 60 m from you
  (the 844x390 view's half-diagonal is 20 m at rest, so the view + margin is 34 m; the view zooms out with speed and the
  test is the renderer's own); on a road leg (ring / brake phase), not holding, not blocked or yielding; not damaged
  over 0.02 or tumbling; moving along its nose at 1 m/s or more and within 3 m of its route; no hazard car near
  (hazardOf: a car coming closer within 45 m, forcing a hand-back at 30 m; one going the same way or away within 20 m /
  10 m; a standing car only when on the next 45 m of its route, so a car in a bay by the road is none); no stop line
  within 12 m ahead (the gate's cap brakes a carried car to the line from 45 m) and none within 10 m past a junction's
  entry; at least 30 m / 15 m of route left (a bay leg's end 70 / 55 m). Already carried it goes on while over 50 m from
  you, handed back at once under 30 m.
- HAND-BACK (rideFar): where the route is straight (route.vBend at the point >= vWant) when any soft cause says so, at
  once for a forced one (in view and under 30 m, a hazard at 30 m, a stop line at 12 m, damage, holding, route lost).
  1 s of cooldown before it may be carried again (no flapping at the border).
- FAR DECISIONS THINNED: the cars a roam car looks at are those within 45 m (revRoom.ts blockerOf looks 8 m ahead, so
  the answer is the same; the list keeps its order); a far car's pathCap, placeOn and noteNodes run every 4th step (its
  own place in the round), the cap kept between.
- BAY PLANNING: (a) plans made round standing cars (never kept before: solids !== the level's list) are kept per bay
  by what stands there (parkPick.ts solidsKey: the same cars in the same places are the same plan, identical output),
  at most 48 a bay; (b) isClear works a solid at a time (trig once per solid, not per sample point; same answer);
  (c) one plan a frame: the next may start 1/30 s of site time after the last (a car looking for a bay, a due wake;
  a wake that cannot start waits its turn). A single cold plan is still one call (the worst measured 98-128 ms on
  the laptop, node): the tail is the planner's own search, not the number a frame.
- Off, none of it runs (FIX.tcperf checks at every hook).

### 9.2 Measured (node, PC, tools/scratch/eo-proof.mjs, 600 s, 100 %, seeds 1-6, player at (-280,-210) so every car is far:
the best case for the gain; the view box is the game's 37 x 17 m + 14 m margin)
Runs are not repeatable (the same seed gives different numbers on another run: seed 1 off stuck 1 / worst 86 s and 1 / 114 s),
so every run is listed. "stuck" = cars still over 60 s (a bay or a lot excepted), put-backs and contacts per run.

| 600 s, 100 % | runs | moving mean | stuck over 60 s | worst still | put-backs | contacts | ms a sim step | worst step |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| off | 9 | 20.0-22.4 | 1 0 5 2 0 5 1 5 0 (19) | 29-461 s | 14-51 (mean 23.8) | 58-223 (mean 161) | 1.39-1.82 (mean 1.58) | 109-330 ms (mean 192) |
| on  | 6 | 20.2-22.4 | 0 0 0 0 0 0 | 24-60 s | 14-19 (mean 16.2) | 29-188 (mean 109) | 0.92-0.98 (mean 0.95) | 25-100 ms (mean 59) |

Carried: 27-32 % of the far cars' steps (6 of 20 cars at once); 542-687 hand-overs a run, 61-65 % forced (a stop line, a
hazard car, a lot's end). Off-road starts after a hand-over (a car over 2.5 m from its route within 2 s of the switch):
12 12 7 10 12 8 = 61 of 3758 (1.6 %); in a local 600 s run all 13 were forced hand-backs in sharp bends at 2-5 m/s (the
bend allows 2-3 m/s) and 2.5-4.3 m out at the farthest sample; on the PC the farthest of a run is 3.5-12.1 m. The physics
cars cross 2.5 m from their route on their own 69-133 times a run in the same corners, so the hand-over is within what the
roads' corners do anyway, but it is not zero.
OPEN: the largest distance of any car from its route in a run is 12-20 m on (6.9-9.2 m off); not reproduced in two local
runs with the dump on, cause unknown (a car that lost its route at a leg change would show it, so would a put-back).
TRIED AND DROPPED: a carried car slowing at 5 m/s2 (the pedal's own) instead of 3: six runs, 11 cars stuck over 60 s,
put-backs 11-33, against none and 14-19 at 3; the other numbers the same. The first version (a hazard car within 25 m,
12 m forced) jammed worse than off (stuck 5-9 cars, worst 444 s): a carried car handed back at 12 m met a car at a bend,
head to head. The thinning and caps alone (no carrying) are clean (0 stuck, 12 and 4 put-backs, 41 and 38 holds).

### 9.3 Frame cost (laptop, 844x390, CPU x4; tools/scratch/eo-frames.mjs)
The Test Centre, 844x390, CPU x4, the player parked at (-60, -2), the TRAFFIC slider at 50 % / 100 %, 12 s of rAF gaps then a
15 s CPU profile; three rounds interleaved (off, on, off, on...) on one browser; the laptop at 20-50 % load from other work,
so the gaps (a 60 Hz screen: 16.7 / 33.3 / 50 / 66.7 ms steps) are shown with the mean (12 s / frames) and the profile.
Three runs each, run by run:

| | median gap | p95 | worst gap | mean frame (12 s / frames) | profile, ms a frame |
| --- | --- | --- | --- | --- | --- |
| 50 % off | 16.7 16.7 16.7 | 33.4 33.4 33.4 | 66.6 66.6 732.7 | 24.2 22.8 23.7 | 28.4 24.6 24.2 |
| 50 % on  | 16.7 16.7 16.7 | 50.0 33.4 33.3 | 83.4 66.8 49.9 | 25.8 18.9 17.8 | 26.1 21.7 20.4 |
| 100 % off | 33.4 33.3 33.3 | 66.6 66.6 50.0 | 99.9 682.8 133.2 | 42.4 40.4 33.6 | 53.4 88.1 42.1 |
| 100 % on  | 33.3 33.3 33.3 | 50.1 50.1 50.1 | 116.5 116.5 99.9 | 31.0 31.9 32.9 | 32.8 33.8 37.0 |

100 % the mean frame 38.8 -> 31.9 ms (-18 %), the profile 62 -> 35 ms; 50 % 23.6 -> 20.8 ms (noise-sized: 25.8 in one
run). The profile's split at 100 % (ms a frame, mean of three; first-matching rule, tools/scratch/el-sum.mjs): roam car
bodies (stepTrafficBody and the ground reads) 22.8 -> 9.1; roam decisions (pathCap, carsInWay, placeOn, noteNodes)
5.8 -> 1.4; the carry 0 -> 0.7; bay planning 0 / 0 / 7.8 (one run in three had a plan hitch) -> 0 / 0 / 0.4; render
(drawImage, paint) 11-18 -> 9-12. The frame at 100 % is 1.6x the 50 % frame off (EL: 2-3x on a busier laptop) and 1.5x on.
The first timing round (laptop busy: medians 50-166 ms for one setting) was thrown away. The worst gaps off (683, 733 ms) are
the plan hitches; on none is over 117 ms. The phone is not measured: the numbers are laptop x4.

