# TEST CENTRE - plan for the owner to approve (nothing is built)

Worker BL, branch worker/testcentre, base 2e9a0c3c. A plan only: src/ is untouched.
Pictures (not in git), folder: C:\Users\Admin\AppData\Local\Temp\claude\s\003456426766\
scratchpad\testcentre\
- testcentre-map-A.png (layout A, all features)
- testcentre-map-A-flows.png (layout A: learner traffic loops and the mission 5 route)
- testcentre-map-B.png (layout B, compact)
- testcentre-parking-moves.png (forward, reverse, parallel)
Drawing script: tools/scratch/_tcmap.mjs (node tools/scratch/_tcmap.mjs <outdir>).

Agreed already (owner 11-22, 12-13, 12-14): see TODO.md "AI PARKING" and "DRIVING LICENCE
ACCOLADE", NOTES.md "ONE AI SYSTEM" and the walkthrough rules. This doc builds on them.

## 1. The map

Name: TEST CENTRE (also its loading screen title: Level.name feeds menu/loadscreen.ts).
Drive on the left. Roads 8 m wide two-way, service roads 6 m. Car about 4.2 x 1.8 m.

### Layout A (the one I would pick): ring + cross, 440 x 320 m

- Outer ring road, 8 m wide, centreline about 1225 m. It is the level's SUBTRACK, as the Test
  Track and the Surface Sandbox are: the lap timer, RESET and the racing line come for free.
- A spine (north-south) and a cross road (east-west) meet the ring and cross at R3.
  Three roundabouts: R1 (top), R2 (bottom), R3 (middle, four arms).
- NW: learner's office, start forecourt, car park A (FORWARD bays, 2 rows x 12, 2.8 x 5.5 m),
  a "turn in the road" stub.
- NE: car park B (REVERSE bays, 2 rows x 10, 2.4 x 4.8 m, a red kerb stop at each bay end).
- SE: Park Street with PARALLEL bays (6.2 x 2.2 m, 8 + 8 + 8), then the CONED COURSE apron
  (160 x 62 m: 8-cone slalom, 3 gates, a coned reverse box).
- SW: the SKID PAN (80 m wide, wet tarmac, rings painted at r 12 and r 26), one access road.
- Cross road east: the HILL START (60 m, 8% grade) and, further west, the zebra CROSSING.
- Mission 5 TEST ROUTE: about 1.8 km, six stops (pull away, roundabout, hill start, crossing,
  park, finish), drawn on the flows picture.
- AI LEARNER TRAFFIC: three loops (outer ring clockwise 3 cars; north-east box 1-2 cars; south-west
  box 1-2 cars) plus cars that leave their loop to park (A, B, C) and later pull out.
  Low volume: 5-7 moving, up to 10 parked.

### Layout B (compact): 360 x 250 m

One ring, one spine, three roundabouts (R1, R2 and one mid-spine), everything inside the ring.
Smaller to build, faster to load, shorter drives between areas.

### The trade-off and my pick

| | A (ring + cross) | B (compact) |
|---|---|---|
| Road variety | ring, 3 junction types, 3 roundabouts | ring, spine, 3 roundabouts |
| Traffic loops | 3 loops, cars meet at R1-R3 | 1 loop, a spine to cross |
| Ground to build | about 140k m2 | about 90k m2 |
| Test route | 1.8 km, a real route | about 1.1 km, repeats roads |
| Time to reach an area | up to 30 s at 30 mph | 10-20 s |

I pick A: the owner asked for an ELABORATE map with lots of roads, and A gives mission 5 a real
route that does not repeat itself. B is the fallback if the phone frame rate or the build size is
a problem; the level is data (see 6), so shrinking A to B-size is a number change on the
apex and bay lists, not a rewrite.

Hill start: I need to check what the level format can do for a steady grade (Level.climb,
world/hillground.ts, bumps). If it cannot give a true 8% on a short road, the fallback is a
raised ramp zone (a Bump) the car stops on. Measure before the build (part 1).

## 2. AI PARKING design

### What the AI already does (reuse)

- The circuit driver (ai/circuit.ts + driver*.ts) follows ONE racing line and Branches (joker,
  pit, start): a branch leaves the line and rejoins it tangent (ai/branchline.ts).
- The PIT STOP is the nearest relative of a parked car: ai/driverPits.ts + world/pitpick.ts pick a
  free box on entry (free neighbours first, shareInBox for "who is in it"), brake into it, stand
  for a time, then leave along the lane and back to the line. Near-enough stops, not exact.
- The highway traffic has trips off the road: ai/trafficTrips.ts, trafficFuel.ts (pull into a
  fuel station and stop), trafficPath.ts (a car follows a polyline of world points with its
  pursuit law), trafficYield.ts. Dice are rolled once per car per junction.
- Reversing: ai/driveOut.ts + ai/revRoom.ts reverse for 1-1.5 s with the wheel turned when STUCK,
  reading the car behind. The car model has a reverse gear (vehicle.ts gear -1, reverseSteer).
- Seeing and dodging: ai/sight.ts, gapPick.ts, stopDodge.ts, hazards.ts (a stopped car is
  avoided). Parked cars sit inside this: a car passing a parked car goes round it.
- Sleeping: parked cars can be idle objects (CLAUDE.md "sleep idle objects").

### What is NEW

1. BAY DATA: Level.bays = [{x, y, heading, len, wid, kind: forward|reverse|parallel, lot}], as
   PitBox is. Painted from the same list (no second copy).
2. PICK A BAY: free bay in a lot the car is turning into (pickBox pattern; shareInBox decides
   "free"; a bay beside a parked car is fine, two cars never take one bay).
3. A MANOEUVRE PLAN: planPark(kind, bay, carSpec) returns a short list of points, each marked
   forward or reverse. Built from the car's own wheelbase and steer lock (minimum turn radius),
   not from the level. Forward: arc in nose first. Reverse: pass the bay, stop level, back in
   on an arc then straight. Parallel: stop level with the car ahead of the gap, back in on two
   locks, then pull forward to centre.
4. A FOLLOWER that drives that plan at crawl speed (under 8 km/h) forwards AND in reverse
   (pursuit steering flips sign when reversing), stops "near enough" as the pit stop does
   (share of footprint in the bay at least 0.9, heading within 8 degrees).
5. DWELL then LEAVE: a random 20-90 s stand (car at rest, asleep), then pulls out: forward bay =
   reverse straight out then forward; reverse bay = drive out nose first; parallel = back
   a little, then forward out with the wheel over. It waits for a gap (sight.ts) before it moves
   into the aisle, then rejoins its loop by a branch.
6. A LITTLE TRAFFIC CONTROLLER: a loop car rolls once per pass of a lot's turn-off (about 1 in 4,
   as the highway trip rates do), only if a bay is free and fewer than the cap are parked. A
   parked car's timer decides when it leaves ("now and then").
7. JUNCTIONS AND ROUNDABOUTS for the loops: give way at the entry to a car already circulating
   (sight.ts + a gap check). The highway has this for its ring junctions; the circuit AI does not.

### ONE AI SYSTEM

No per-level driver. The planner reads physics only (wheelbase, steer lock, grip, slope). The
level supplies DATA (bays, loops), exactly as a circuit supplies its racing line and pit boxes.
The park state lives beside the pit state in CircuitState (a new ai/driverPark.ts, same shape as
driverPits.ts), so every level with bays gets parking and a level without bays gets none.

### Step plan, smallest first

0. Data and a still level: Level.bays, painted bays, a few parked cars placed by hand (no AI).
   Switch ?tcmap.
1. FORWARD bay: pick, plan, follow, stop, dwell, reverse out and go. Measure over 200 parks:
   success (in the bay), contacts, seconds, stuck count. Switch ?tcpark.
2. REVERSE bay: the arc plan and reverse follower; same numbers.
3. PARALLEL bay: the two-lock plan and the gap rule; same numbers. Hardest, last.
4. LEAVE and REJOIN: sight gap, rejoin branch, the "now and then" timer and the cap.
5. LOOP TRAFFIC and roundabout give-way (?tctraffic).

Each step ends with a measure report and a phone test before the next starts. Pass numbers are
the owner's (report them, let the phone test decide).

### Risks

- Reverse steering and the stop point: oscillation or a stuck car (measure with a count of
  stuck/give-up like tools/aifieldcheck.mjs; a stuck car falls back to game/aistuck.ts).
- Big cars do not fit bays: learner traffic uses a small class only (a hatchback set, bay-sized).
- Parked cars read as blockers by passing traffic: they must count only if they stick out
  into the road (check stopDodge/hazards).
- Contacts in narrow aisles (6.5 m): the plan must use the aisle width; the cap on cars moving
  in a lot at once is 2.
- Roundabout give-way is new for the circuit AI and is the biggest unknown (part 5).
- The player bumps a parked car: wake it, let it take the hit like any loose car.
- Sim hashes move (commit tags [sim] [world] [look] as NOTES.md says); phone frame rate with
  about 17 cars (measure on the phone class device).
- Hill grade (see section 1).

## 3. The five missions

All five run in the TEST CENTRE in the school car (a low-statted car, the Pickanto look) with
L plates. Checks use data the game already has: speed (car speed), contact and damage hit
counts (damage.ts counts every hit), cones knocked (cones.ts knocked), the sim clock (time),
RESET (counted), the surface under each wheel (off-road) and "inside a box" by footprint share
(world/pitpick.ts shareInBox, reused for bays and stop boxes). A line crossed is not stored by
the game today: it is a box test on a painted zone (NEW, small).

Story rule kept: a crash or RESET in a licence mission fails it. The restart is free here; the
fee rule (a fee only the first time) is Story's money plan and is not touched.

### 1. Pull away and stop (step-by-step walkthrough)
- Goal: pull away from the forecourt, drive 60 m, stop with the car in the stop box.
- Pass: at least 90% of the car in the box (shareInBox), speed under 1 km/h for 1 s, no
  contact, no cone, no RESET. No time limit (owner 12-15): the time is shown on the sheet only.
- Fail: contact, RESET, the nose past the box end.
- Intro: "PULL AWAY. Hold the pedal gently, steer to the box, then brake. Smooth stops are what
  an examiner wants. The first lesson: the car does what your feet and hands tell it."

### 2. A lap without touching anything (walkthrough)
- Goal: one lap of the ring, clockwise, three roundabouts' worth of bends.
- Pass: the subtrack lap done, zero contacts, no cone, no RESET, wheels on tarmac (off-road
  for over 1 s fails), speed under 50 km/h (30 mph) except for 2 s of grace. The lap counter and
  the checkpoints already exist (subtrack).
- Fail: any of the above.
- Intro: "ONE CLEAN LAP. Keep left, stay on the road and keep to 30. A learner who brushes
  a kerb has not learned yet. Slow is fine."

### 3. Parking (bay, reverse bay, pull out)
- Goal, in order: (a) forward bay in A, (b) reverse into a bay in B, (c) pull out and drive
  out of the lot.
- Pass each: footprint share at least 0.9, heading within 8 degrees of the bay, stopped for 1 s,
  no contact with a neighbour or the kerb stop harder than a nudge (contact count 0). No time limit
  (owner 12-15). A neighbour car is a parked AI learner car.
- Fail: a contact, a RESET. A missed bay may be fixed by pulling out and trying again.
- Intro: "PARK IT. Roll in nose first, then back into the next bay, then pull out. Use your
  mirrors by looking round the car: the camera shows what you cannot."

### 4. The coned course
- Goal: slalom (8 cones), three gates, then reverse into the coned box and stop.
- Pass: zero cones knocked (cones.knocked), box share at least 0.9, under the par time. The par
  is a number set from a measured AI run (tools/scratch drive by autodrive) times a factor the
  owner picks after a phone test; I do not set it.
- Fail: a cone down, a contact, a RESET, over the par.
- Intro: "CONES. Weave through, gate by gate, then reverse into the box. Hit a cone and you
  go again. Look at the next cone, not the one you are passing."

### 5. THE TEST (the examiner; a bit of everything)
- Goal: drive the 1.8 km test route (stops 1-6): pull away, a roundabout, the hill start (stop
  on the grade, pull away without rolling back more than 1 m), the crossing (no more than
  20 km/h over it), parallel park in Park Street, back to the office.
- Fail at once (a MAJOR): contact, RESET, off the road over 2 s, a cone, 80 km/h or more.
- A MINOR (fail at 5 of them; the count is tunable data): over 50 km/h for over 2 s, entering a
  roundabout over 30 km/h, rolling back on the hill, over 20 km/h at the crossing, a parallel
  park share under 0.9 after 2 tries.
- Intro: "THE TEST. An examiner sits beside you. Follow the signs on the route. Five small
  mistakes or one big one and you resit this test only. Pass and you get your licence."
- Fail = resit 5 only. Missions 1-4 stay passed.

### Save data for "fail 5 = resit 5 only"

Profile section (lives with the Story save and its codes, same place as rep and money):

    licence: {
      got: boolean,            // true after mission 5 passes
      passed: [b1, b2, b3, b4, b5],   // per mission; a fail only changes its own flag
      tries: [n1, n2, n3, n4, n5],
      bestMs: [t1 .. t5],
      at: date of the licence
    }

A fail in 5 sets tries[4]++ and leaves passed[0..3] true. The menu offers "RESIT TEST" (just
mission 5) once 1-4 are true; missions 1-4 stay replayable as practice (they never un-pass).
Story restart resets this block (rep rule). The walkthrough "seen" flags are the existing
carsim.rulesSeen keys (guide.ts RULES): tc1 .. tc5.

## 4. The gating

- Locked until the licence: test mode (the free event picker), races, highway runs,
  garage/upgrades, championships. Open: Story/Test Centre, Settings, Accolades, Credits (my
  proposal; see the owner questions).
- How: menu/widgets.ts lockButton on each button with the reason, under ?menudenied
  (is-locked + aria-disabled, the denied tone on a press). One function reads licence.got and
  returns "locked" for the menus above, so a switch off gives the old menus.
- L plates: render/lplates.ts is behind ?lplates / ?lroof today. The build makes the rule
  default in the TEST CENTRE: every car there wears L plates (front and rear) until the licence
  is granted; the roof sign only on the school car and the AI school cars. After the licence
  the player's own cars drop the plates (and the roof sign is school-only). The sprite cache key
  must carry the flag, per car.
- The licence ACCOLADE: kept in ACCOLADES (menu/accolades.ts). Picture idea, 8-bit in our
  style: a landscape card with a pale-green top band and the word LICENCE in the title font,
  a photo box (our driver's helmet and a flat face), the driver's name, the date as numbers,
  a red L crossed out in the corner, and a pixel stamp "PASSED". Dark rim, hard shadow, the menu
  palette. I will draw one for the owner before building (CLAUDE.md "show one first").

## 5. Size and order (each part behind its own switch)

| # | Part | Size | Switch |
|---|------|------|--------|
| 1 | Level data: ring, roads, roundabouts, skid pan, cone apron, office, bays | L | ?tcmap |
| 2 | Look and dress: signs, kerbs, trees, markings, hill, zebra | M | ?tcmap |
| 3 | L plates by rule (player + AI) | S | ?tclicence |
| 4 | AI parking: forward | M | ?tcpark |
| 5 | AI parking: reverse | M | ?tcpark |
| 6 | AI parking: parallel | M | ?tcpark |
| 7 | Leave/rejoin + the now-and-then controller | M | ?tcpark |
| 8 | Learner loop traffic + roundabout give-way | L | ?tctraffic |
| 9 | Mission engine + missions 1 and 2, with RULES cards | M | ?tcmissions |
| 10 | Missions 3 and 4 (built, see the build log) | M | ?tcmissions |
| 11 | Mission 5, the examiner, minors/majors, resit | M | ?tcmissions |
| 12 | Licence save block + gating (lockButton) | M | ?tclicence |
| 13 | Licence accolade picture + display | S | ?tclicence |

Suggested order: 1, 2 (look, drive about), 3, then 4-7 (parking, a phone test after each),
then 8, then 9-11, then 12-13. The parking can run before the missions and the missions 1-2
can use parked cars placed by hand if the traffic is late. Everything off by default; the
final step turns the set on together as the Story's first stage.

Each part needs: a walkthrough card entry where the player sees something new, a testlist.ts
entry, a TODO.md tick, and a measure report with numbers.

## 6. Level data (how it is built)

As a venue: header comment (contents and intended failure), data in src/world/levels/
(testcentre-venue.ts), registered in levels/index.ts. Subtrack = the ring (apexes + width, as
sandbox.ts). Extra roads = Level.lanes (tarmac, width). Roundabouts = circular lanes. Skid pan
and apron = zones (the pan wet tarmac; the base surface under the wet is tarmac). Bay lines,
zebra, arrows = paint. Cones = cones[]. Office = a solid prop. Every number is in the file:
"move that bay" is a number change. Checks as CLAUDE.md section 6 (barriercheck, solidcheck,
overview shot at 844x390 and 390x844).

## 7. Owner questions

1. LAYOUT: A (ring + cross) or B (compact)? I pick A. Look at the two pictures.
2. THE LOOK: grey tarmac and green ground with a small brown learner's office hut, as in the
   picture. Right feel, or more like a real driving test centre (kerbs, bollards, a cafe sign)?
3. THE EXAMINER: a named person on the cards (a voice and a name), or only plain "EXAMINER"
   text?
4. FAULTS IN MISSION 5: show nothing until the end sheet (examiner marks the minors), or a
   small live count? (No new banners either way; I would pick the end sheet.)
5. L PLATES: after the licence, should the player's car lose them everywhere, and should the AI
   learners in the Test Centre keep theirs for good?

## 8. Built: steps 1 and 2 (the level as data, dressed; ?tcmap=1)

Worker BN, branch worker/tcmap. Level id `testcentre`, name TEST CENTRE, category `test` (menu:
TEST GROUNDS, label TRAINING GROUND, no lap shown, as the Sandbox). Nothing else exists yet: no AI
parking, no missions, no licence. Files: `world/levels/testcentre.ts` (assembler and header),
`tcroads.ts` (ring and lanes), `tcparks.ts` + `tcbays.ts` (bay rows), `tcareas.ts` (zones, hill,
cones, area paint), `tcmarks.ts` (road markings), `tcsigns.ts` (boards, lamps, chevrons),
`tcdress.ts` (buildings, fence, kerb lines, hedges, trees), `tcgeo.ts` (helpers), `world/bays.ts`
(the Bay type). ENGINE.md "THE TEST CENTRE" says what is where.

Layout A scaled up to 600 x 450 m (floor +-300 x +-225; fence at +-292 x +-217):
- ring (subtrack) 8 m, 1.40 km, clockwise (keep left), through four roundabouts on its sides
  (top, east, bottom, west; radius 14 m); spine and cross road meet in R3 (radius 17 m);
- NW: learner's office + cafe, forecourt (start boxes), car park A (80 forward bays), a
  turn-in-the-road stub, the zebra on the cross road's west leg; NE: car park B (56 reverse
  bays), the supermarket and its car park (132 forward bays); SE: Park Street (46 parallel bays),
  the coned course (slalom, reversing slalom, 3 gates, a coned reverse box); SW: the skid pan
  (80 m, wet, rings at 12, 26, 40 m); cross road east: the hill start;
- added: the residential loop west of the ring (Oak Close: 2 T-junctions, a mini roundabout, 14
  houses on the loop, a cul-de-sac stub), Elm Road (40 parallel bays both sides, 14 houses), and
  east of the ring a dual carriageway (two 7.5 m carriageways, a jersey barrier, an exit slip and
  an accelerating slip to join, a turn-round roundabout at each end);
- 8 roundabouts (R1-R7 and the mini), 3 more than the 3 asked.

Bays: `Level.bays` (world/bays.ts: x, y, heading, len, wid, kind, lot): 354 = 212 forward (lots A
and S), 56 reverse (B), 86 parallel (P: Park Street, E: Elm Road). Painted from the same rows; about
a quarter hold a static parkedcar prop.

Hill start: a Bump 'table' (bumps cannot make a constant grade and Level.climb works only along the
subtrack, so this is the fallback with the grade peaking at 8 % at the middle of the rise, where
the stop box is). Measured on the built level with bumpAt: see NOTES.md.

Look: tarmac roads with white edge lines (the ring) and centre dashes, give-way dashes at every
roundabout entry, stop lines, zebra with zigzags, painted bays, boards (STOP, GIVE WAY, 30, names),
street lights, grey kerb lines round islands and lots, chevrons on the islands, hedges and trees. No race
kerbs, gravel, grandstands or chequered flag.

Left over / decisions for the owner: no bollard sprite exists (none used); the engine's world edge
(red and white kerb and the gravel run-off) lies beyond the floor, 8 m or more outside the fence;
the lamp plan (category test) adds its own floodlights round the floor and a double row of
street lights; the forecourt start is a later step (the spawn is on the ring so lap, RESET and the
line work as they do on every circuit); a tarmac zone's edge is crisp only as a boxed panel.

## Owner 12-14: gating, refined

- Test mode is greyed in the main menu until the player has tried the test in Story (started the
  Test Centre missions) or backed out of Story.
- From then until the licence, Test mode is open but offers only the Test Centre level.
- After the licence, every level and mode is open.

## 9. Fix round (worker BN, branch worker/tcfix)

Owner: ugly line painting and roads; the cars in the car parks are not real. Done, still behind ?tcmap:
- The parked cars are real roster cars (14 small and family cars): loose objects of kind banger with
  a carId, the car's real mass, its own sprite, asleep while they stand (render/roadcars.ts, cones.ts,
  objects.ts). For the parking AI: Level.bays[i].carId names the car standing in a bay, and that car
  is the object in the level's cones (live: game.cones.list) with kind banger and the same carId, at
  the bay's x, y (within 0.2 m) with its heading.
- Roundabouts: the ring runs onto each roundabout's own circle, so ring and roundabout edges are one
  edge; circles and kerb rings are drawn at 4 degrees (they were 15-degree polygons with corners);
  the islands are plain grass with the kerb ring and the chevrons, no tree (its canopy and its
  shadow were the dark green square and the grey blocks).
- Car parks: aisles 7.3 m (were 6.5); the entrances of car parks A and B and the supermarket now
  end in the middle of an aisle (A's ended inside the bay rows); bay lines end in a short T bar.

## 10. Fix round 2 (worker BN, branch worker/tcfix2)

Owner: parked cars do not collide like the cars they look like; chevrons 90 degrees out; road
markings still wrong. Done, behind ?tcmap:
- Parked cars are real traffic cars (ai/trafficParked.ts), not loose objects: same contact, mass,
  restitution, damage, dents and parts as any car; asleep until touched (none in the contact pass
  while no mover is within 40 m); handbrake on, real tyres once woken. The loose-object stand-in of
  the last round (banger carId, render/roadcars.ts) is removed. Bay.carId / Bay.carPaint name the car
  of a bay; game.traffic.parked is the list ({ car, bay, live, asleep }); match a bay's car by its bay.
- Chevrons: the board lies across the way in, arrows to the driver's left (clockwise), one at every
  way into every island (the ring's own entries too).
- Markings: see ENGINE.md; the ring's painted edge lines are off (they ran across every junction).

## 9. Built: step 4a, the AI parks in forward bays (?tcpark=1, with ?tcmap=1)

Worker BQ, branch worker/tcpark. Forward bays only (lots A and S); reverse and parallel are later
steps. The park state is `ai/driverPark.ts` beside the pit state in the one circuit driver; the
route, the plans, the follower and the pick are `parkRoute.ts`, `parkPlan.ts`, `parkFollow.ts`,
`parkPick.ts` (ENGINE.md "THE AI PARKS" says how). The driver reads only Level.bays, the level's
ground, its solids and lamps and the ring; nothing names a place. Off, nothing changes (worldhash
and simhash SAME).

Measure (tools/scratch/_tcpark.mjs: 4 learner hatchbacks `hatch-fwd` start spread round the ring,
12 seeds x 420 s, deterministic; a give-up is put back on the ring as the game's stuck watch does;
the parked cars as frozen cars at the 97 occupied bays, contact = any overlap, one event per second
apart). Run with the final code:

| | |
|---|---|
| parks attempted / completed (stood in the bay) | 117 / 90 (the rest were still on the way when the run ended, or gave up: 6; one found no bay) |
| rejoined the ring after the stand | 71 |
| final offset from the bay's middle (completed) | mean 0.10 m, worst 0.69 m; over 0.4 m: 1 of 90 |
| final angle off the bay's heading | mean 4.7 deg, worst 22.4 deg; over 5 deg: 6, over 10 deg: 2 |
| square (within 0.4 m and 5 deg) | 83 of 90 |
| seconds from the decision to the stand | mean 79, max 135 (includes the ring leg: the car waits for a road that leaves the ring 190 m or more ahead) |
| stuck (gave up after 3 tries) | 6 |
| lots | A 37, S 53 of the 90 parks |
| contacts with the parked cars | 17 events (mostly while pulling out: the way out clips a neighbour) |
| contacts between AI | 44 counted per car (about 22 pair events): most between a car going in and one coming out on the same road or aisle, 20 of the 44 between two cars neither of which is parking (a ring car runs into one slowing for the turn, or two ring cars touch) |
| solids touched | 26 |
| the same run with the switch off | 0 parked-car contacts, 0 AI-AI, 1 solid |

So it parks cleanly on the way in (offset and angle within the brief for 83 of 90), but it is NOT
clean in traffic: the parked-car and AI-AI contacts above are the failures, and the ring AI do run
into each other a little when one slows to turn off (the switch-off run has none).

What failed on the way, with the fix kept: one shared controls object made four cars steer as one
(per-driver now); the road's middle came from a 2 m grid, so a car drove the road's edge and stalled
on the grass (it is centred by sampling the ground across the road); the flood ran over empty bays
(bays are blocked); street lamps and signs were not in the flood (they are); a one-arc approach
cannot be straight before the nose is in the bay in a 6.5-7.3 m aisle, so the radius and line are
searched against the parked cars; the follower's pedals alternated full throttle and full brake
(gentle gains and a steady push now).

Left: (1) the pull-out clips a neighbouring parked car in most of the contacts above (the planner's margin is
tried widest first but the follower is not exact); (2) a car going in and one coming out meet head-on
on the road: they keep 1.5 m left but there is no give-way between them; (3) a ring car that brakes
for the turn is sometimes run into: the cap is 1.8 m/s2 from 190 m, the cars behind sometimes close
too fast; (4) 6 of 90 parks end more than 5 deg crooked (one at 22 deg); (5) AI cars in the game are
any roster car, so a lorry gets no plan (it simply does not park); the learner class is the
licence step's; (6) the node harness has no game: the phone sim was not run; pictures from the
browser are in the scratchpad only; (7) in the game the four AI of a race all decide in the first 20 s and go to the same car park together (no cap on the cars moving in a lot at once; they queue behind each other on the road); (8) bays whose real parked car has been moved out of them still
read as occupied (Bay.carId).

In the game (browser, 844x390, `tools/scratch/_tcparkshots.mjs`, `?tcmap=1&tcpark=1&ai=4`): the AI were being put back on the ring by the game's stuck watch 15 s after leaving it (fixed: game/aistuck.ts exempts a parking car); with that, cars were seen going in, standing square in a bay between two parked cars and backing out. Pictures in the scratchpad only.

### 9b. Follow-up: one-way car parks, one mover per lot, a pull-out that clears the neighbours

Decisions (foreman, after the first report): (1) the pull-out backs straight until the nose is past
the neighbours' front corners (4.6-6 m, checked against their bay boxes, widest margin first), at
0.9 m/s, then turns; (2) each car park is ONE-WAY as level data: `Bay.flowRad` (world heading of the
aisle's traffic; BayRow.flowRad in tcbays.ts; car park A east, the supermarket west) and the aisle
arrows are painted from it (`arrowsOfRow`, a polyline per arrow); a car parks nose-in and leaves by
the aisle's far end, then round the lot (the exit road is a second route field with every one-way
lot shut to through traffic, so the way out is the lot's margin, not back up the aisle: the margins
were widened, A to the south, the supermarket to the north); (3) one mover per lot (a car that is
going in, backing, or leaving marks `_parkMover`; no other car picks a bay there; the first park of
a driver is 30-120 s in, so they do not all go at once); (4) the turn-off is braked from 280 m at
1.2 m/s2 (was 190 m, 1.8).

Measure, same harness (12 seeds x 420 s, 4 `hatch-fwd`), final code, against the switch off:
| | final | switch off |
|---|---|---|
| parks attempted / completed / rejoined / stuck | 80 / 61 / 48 / 0 | 0 |
| offset from bay middle | mean 0.09 m, worst 0.11 m | |
| angle off bay heading | mean 4.4 deg, worst 5.7 deg; over 5 deg: 5 of 61 | |
| square (0.4 m, 5 deg) | 56 of 61 | |
| seconds, decision to stand | mean 83, max 121 | |
| contacts with parked cars | 0 | 0 |
| contacts between AI, counted per car | 30 (about 15 pair events): 6 car going out against one going in on the entrance road, 8 a ring car and one in the 'brake' phase, 1 in against out | 0 |
| ring-only contacts (neither car parking) | 16 counted per car | 0 |
| solids touched | 0 | 0 |
Not reached: no more ring contacts than the switch off. The ring contacts are between cars running
together at 15-22 m/s (the car that is slowing for its turn is touched by one that has caught it up,
or touches the one ahead); the ring cars are the circuit driver's own following and gap code and
I did not change it. Left: a car going out meets one going in on the entrance road (both keep 1.5 m
left; the road is 6 m); the ring braking's contact count; the car park needs the exit as data
beyond the margin it uses now; the stop-and-correct at 0.3 m was not built (the planner keeps
0.45-0.05 m clear and the measure shows 0 parked-car contacts).

## 11. Built: step 9, the mission engine and missions 1 and 2 (?tcmissions, with ?tcmap=1)

Worker CJ, branch worker/tcmissions. A mission is data (missions/types.ts); one engine
(missions/engine.ts) runs it in the Test Centre; ENGINE.md "THE MISSION ENGINE" says what is where.
- Data: id, level, title, school car (Kiya Pickanto), start spot, goal (a stop box judged by the pit
  stop's shareInBox, or a lap of the subtrack), rules (contact, cones, reset, time, speed with grace,
  road with grace; a stop goal's overrun), hint cards, the next mission, the paint that shows the goal.
- Mission 1, PULL AWAY AND STOP: the forecourt's west end (-185, -100) facing east, a painted stop
  box 60 m on (6 x 3.4 m, hatched, a thick line at its far end). Pass: 90% of the car in the box, under
  1 km/h for 1 s. Fails: any hit, a cone, RESET, the nose past the box's end (no time limit). Cards: PULL AWAY,
  STEP 1 GAS, STEP 2 THE BOX, STEP 3 BRAKE, WHAT FAILS IT, and BRAKE NOW when the car is within 24 m.
- Mission 2, A LAP WITHOUT TOUCHING ANYTHING: the ring from its spawn, one lap (the game's own lap
  counter). Fails: any hit, a cone, RESET, a wheel off the tarmac for over 1 s in a row, over 50 km/h
  for over 2 s in all. Cards: ONE CLEAN LAP, KEEP LEFT, KEEP TO 30, THE LAP, WHAT FAILS IT.
- End sheet: the results screen's pane and grid (PASSED / FAILED: why, one line per rule, RETRY or DO IT
  AGAIN, NEXT: MISSION 2, MISSIONS, MAIN MENU); no new HUD banner. Retry is free.
- In: TEST MODE > TEST GROUNDS > TEST CENTRE > MISSIONS. Gating, the licence block and the save data
  of section 3 are steps 12-13: nothing is saved yet.
- Measured: see NOTES.md (scripted driver passes both; crash, RESET, cone, overrun, time, speed, road
  and touch each fail with the right reason; three retries, no leaks). Pictures in the scratchpad only.

### Build log: steps 5 and 6, reverse and parallel bays (?tcpark, worker CI)

One machine, the bay says the move (Bay.kind). ai/parkKinds.ts plans a reverse or parallel bay in
the forward bay's frame (planFrameOf: a reverse bay turned about, a parallel bay turned a quarter),
so the aisle/road reading, route pick and the follower are shared. The way IN is the way OUT run
backwards: the car drives the aisle past the bay (reverse) or alongside the gap (parallel), stops,
and backs along the reversed path (new phase 'backin'). Reverse: straight 4.4 m out, a 90 degree
arc; pull out is that path forward. Parallel: 0.5 m straight, swing 40-55 degrees out and back
(full lock, then counter-lock), square; pull out backs 0-1.2 m (a look) then swings 30-70 degrees.
Shared-machine fixes: the road's last cell past the aisle entry turned the car about on the spot
(dropStub); lost-from-course measured to the course's lines (a street has points 20-100 m apart);
a back-in course settles its error over 2 m (Course.settleM; it is the only way it ended square).
Learner traffic possession now takes bay cars of any kind.

Measured numbers are in the worker CI report (tools/scratch/ci-park2.mjs: traffic, forced).
Left: a car going in and one pulling out meet at a street's end (2 learner-learner touches at about
1 m/s in 300 s of seed 1, none with a parked car); the reverse bay with both neighbours full is the
tightest (0.32 m, 4.7 deg, one line touched); parallel pull-out with the front car close.

### Build log: step 10, missions 3 and 4 (?tcmissions, worker CN)

Data on the same engine; one new goal kind, `steps` (missions/steps.ts), a list done in order: park (a
bay or box), reach (a box) and gate. New fail reasons: lines, gate.
- Mission 3, PARKING (no time limit): start on car park A's entrance road. Step 1, the crossed bay in A (x -112.2,
  y -46.95, nose north, between two parked cars), nose in. Step 2, car park B's crossed bay (x 50.8,
  y -139.55, between two parked cars), backed in (the car must have reversed there). Step 3, pull out to
  the box on B's entrance road (24, -133.5). The bays are the level's own rows; with the switch the
  level clears them of cars, sets Bay.reserved (the AI's bay pick skips it: no learner takes it) and
  stands a car in the bay each side. The marked bay is shown by the world: a hatched box in the paint.
  Fails: any hit (the parked cars too), a cone, RESET, the car over half in the bay and over a
  neighbour's line. A badly parked car is not a fail: stand still, pull out, try again.
- Mission 4, THE CONED COURSE (no time limit): the apron's own cones, no cone moved. The slalom: two wide
  gates at x 34 and 123 (the car must go through the eight cones, not round them). Three gates of 3.4 m:
  the cone pairs at (132, 97), (146, 111), (160, 97) lie across a zigzag too steep to drive (14 m
  across in 14 m along), so they are driven east, back west, east (a serpentine of two U-turns, painted
  arrows 7 m before each). Then the coned box (6 x 3 at 163, 137.5): drive past it, reverse in from
  either end. Fails: a cone knocked or moved, a gate missed (crossed near it outside its posts, or out
  of order), any hit, RESET.
- PASS LIMITS (for the owner). The AI parker stands within 0.4 m and 5 degrees (SQUARE_M, SQUARE_RAD;
  measured 56 of 61 parks, mean 4.4-4.7 deg). The player: at least 90% of the car (9 x 5 footprint
  samples) inside the lines, the box judged 15 cm bigger for the paint's width, heading within 8
  degrees (AI 5 plus 3), under 1 km/h for 1 s. In metres, with the heading perfect (tools/scratch/
  cn-limits.mjs, school car 3.6 x 1.6 m): sideways off the bay's middle at most 0.75 m in the forward
  bay (2.8 wide), 0.55 m in the reverse bay (2.4 wide), 0.85 m in the coned box; along it at most
  1.1 / 0.75 / 1.35 m. Line rule: the neighbour's line is crossed beyond 15 cm of paint. In the real game
  (car put in the forward bay still for 4 s): 0, 5 and 7 degrees pass, 9 and 12 do not; offsets
  0.3-0.7 m pass. TIMES ARE PLACEHOLDERS: the spec's par from an AI run needs the owner's factor.
  The scripted driver takes 159 s (mission 3, with learner traffic) and 90 s (mission 4); 300 s and
  180 s are about double. The owner should say the par.
- Measured (tools/scratch/cn-tcm34proof.mjs, real game, traffic on): both missions pass; each of a
  crash into a parked neighbour, RESET, a moved cone, a line crossed (0.9 m off the middle), 300 s idle
  (mission 3), a cone hit, a gate missed, the slalom skipped, a solid hit, RESET, 180 s idle (mission 4)
  fails with its own sheet headline; four runs in a row of each (fail, RETRY): cones 38, traffic 7,
  parked 97, DOM 53 every time, heap 111.6-112.3 MB.
- Cards: tc3 (PARK IT, THE MARKED BAY, THE REVERSE BAY, PULL OUT, WHAT FAILS IT) with mid-run hints
  tc3fwd, tc3rev, tc3out; tc4 (CONES, THE SLALOM, THE GATES, THE BOX, WHAT FAILS IT) with tc4box. Mission 2's
  NEXT goes to 3, 3's to 4. No new banner.
- NO TIME LIMIT (12-15, worker CS, owner: "driving tests have no time limit"): the timeS rule, its OUT OF TIME reason and the "OF n S" on the sheet are removed from all four missions (the sheet's TIME row is a plain value, e.g. TIME 158.1 S); the cards no longer name a time. An idle car just sits: leave through the pause menu (RESTART SESSION, TRACK SELECT, MAIN MENU) or the sheet.

### Build log: the logic check, mission 4 reworked, the leniency (?tcmissions, worker DN)

Owner 12-15: "make sure it is all logical ... I don't think mission 4 could be finished ... it should
just be a bit loose: 35 mph is the fail line, advisories over the speed; clipping things or botching
parking is a fail."

FINDINGS (what a player sees, per mission, before this round)
- Mission 1: the goal is clear (the cards, the box painted 60 m ahead, the thick end line). The only
  catch was exactness: 90 % of the five along-samples means every sample inside, so a nose 15 cm past
  the end line failed the stop, or was never accepted.
- Mission 2: clear. The limit was 50 km/h for 2 s in all (the speedo is the only cue). A learner car
  that hits you counts as HITS. Give way at roundabouts is in the card but nothing checks it.
- Mission 3: goals clear (hatched bays), but the reverse bay is 150 m away in another car park with no
  route marks. A park outside the limits (9 degrees, or 0.8 of the car in the lines) never ends: no fail,
  no sheet, the player stands in a bay that looks right with no word. The neighbour's line failed at
  10 % of the car over it.
- Mission 4 (old): why it could not be finished or understood. (1) Three gates 14 m apart but driven
  east, west, east: a serpentine of two U-turns, because the cone pairs lie across a zigzag too steep
  to drive; only the gates had arrows, the slalom and the box had none. (2) The slalom's eight cones
  alternated 3.5 m each side of y 100 11 m apart, so straight through was legal and no cone was a
  gate: nothing said which side to pass. (3) The box (6 x 3, car 3.6 x 1.6) with a cone on each
  corner, 8 degrees, and a reverse from either end. (4) A second row of six cones (the reversing
  slalom) stood in view and was not part of the mission.

MISSION 4 AS BUILT (missions/testcentre.ts; one straight line along y 100 on the apron)
- Start (28, 100) facing east. A white route line runs from the car, weaves round FIVE cones (x 50, 64,
  78, 92, 106; 14 m apart, the line 2.5 m off each, alternating north / south), runs straight on to
  an arrow at x 130, through the coned box (6.4 x 3.4 m at x 142, a cone on each corner) and the car
  stops at a second arrow past it (x 158, pointing back west): the reverse arrow.
- Steps, in order: five SLALOM gates (a gate per cone: the cone is one post, the other post 10 m out on
  its side; passing the wrong side, or skipping a cone, is a missed gate; a detour up to 19 m round the
  line is caught too), then REVERSE BOX (fold, backIn, 8 degrees, 0.9 share).
- The old eight-cone slalom, three gates and box are not made with ?tcmissions (the level takes
  `missionCones`; the reversing-slalom row stays as practice). Cards tc4 / tc4box rewritten.

THE LENIENCY (all data: MissionRules, the park step's fields; the engine reads nothing else)
- SPEED: advisory over 30 mph (48.3 km/h) for 0.5 s in all; FAIL over 35 mph (56.3 km/h) for more than 1 s
  in all (was 50 km/h for 2 s). The sheet: OVER 30 MPH FOR n S (TOP n MPH).
- CONTACT: a HIT (damage.ts dmgHits: a speed change of 1.5 m/s or more, about 5 km/h) fails; a lighter touch
  (any step of contact: `car.dmgTouches`, a counter in damage.ts `hit`) is the advisory A LIGHT TOUCH. A hit
  taken by a car standing still (under 2 km/h the step before) is not counted: the advisory says so.
- CONES: toppled (down over 0.5) or shoved over 1 m off its spot fails; any other touch is A CONE BRUSHED.
- ROAD: a wheel off the tarmac over 1 s in a row fails (as before); a shorter spell over 0.1 s is an advisory.
- STOP BOX: the nose 0.15 to 0.8 m past the end line is an advisory (stop share 0.8, was 0.9); over 0.8 m fails.
- PARKING: done at 0.9 share, 8 degrees, still 1 s (as before). Advisories when it is done: over 4 degrees
  crooked, under 0.95 of the car in the lines, any of the car over the painted line (inside the paint's
  slack). FAILS: over 0.4 of the car in a neighbour's bay (was 0.1) = ACROSS THE NEXT BAY; standing still 4 s with
  the car between 0.15 and 0.5 in the bay, or over 30 degrees crooked = BADLY PARKED (a botched park).
- The sheet: PASSED, n ADVISORIES, the advisory rows in amber under the table (class `adv`), no banner.
- Limits in the real game (car in the forward bay, still 4 s): 0-7 degrees pass (advisory from 5), 9 and 12 do
  not; sideways 0.6 m passes clean, 0.7 m passes with A WHEEL ON THE LINE, 0.8 m does not (0.8 of the car in).

PROOF (tools/scratch/dn-tcmproof.mjs, dn-tcm34proof.mjs, real game, roaming traffic on): see the table in
the worker's report; the scripted driver and three careful, imprecise drivers (a wandering steering input, speeds
2.5-3.9 m/s, stops 0 to 2 m beyond the box) finish mission 4 in 61-73 s.

### Build log: the missions get harder, the cone slalom and THE TEST (?tcmissions2, worker DX)

Owner 12-16: "the 4 learner missions, okay. We need the 5th, though, the full test." On mission 4: no
painted line, just cones and tell people; no reverse, "just stop in a box"; the slalom before any
parking and after a test loop; "progressively more difficult, you're learning to drive". Everything
is behind ?tcmissions2 (with ?tcmap): off, the four missions are exactly as before.

NEW ORDER (the list in missions/testcentre.ts; the number shown is the place in the list, `missionNumber`)
1. PULL AWAY AND STOP (tc1), 2. THE LAP (tc2), 3. THE CONE SLALOM (tc6), 4. PARKING (tc3), 5. THE TEST (tc5).
Ids are the mission's IDENTITY and never move: the old "coned course" (tc4) is not made with the switch,
the slalom is the new tc6. The only save data a mission has today is the walkthrough's `carsim.rulesSeen`
(keys tc1.. and the hint decks); there is no passed flag yet (the licence block of section 3 is a later
step). So an old-order save is right as it stands: tc1, tc2 and tc3 (parking) stay seen, and the new
slalom (tc6) and test (tc5) show their cards once. The sheet, the list and the cards print the place in
the list (MISSION 3 = the slalom, MISSION 4 = parking).

THE CONE SLALOM (tc6): the same line y 100 on the south-east apron, five cones 14 m apart (x 50..106), a ring
painted round each cone, a painted stop box at x 135 (6.4 x 3.4 m, hatched, a thick end line). NO route line,
no reversing. Steps: five `weave` steps, then `reach` the box (the car 80 % in it, under 1 km/h for 1 s). A
`weave` step is a cone: the car's middle must cross the cone's line within 6 m of it and on the OTHER side to the
last cone (the first cone either side). Passing two cones on one side, leaving a cone out or going wide fails
(FAILED: YOU DID NOT WEAVE THE CONES). A cone knocked fails; a brush is an advisory. The card says: weave left,
right, left, right, then drive forward and stop in the painted box, no reversing.

THE TEST (tc5): see the route and the rules in data (missions/testcentre.ts THE_TEST). The route, in order:
forecourt start (the same as mission 1) > right (the service road x -150) > left at the T > the ZEBRA (x -60) >
the CENTRE ROUNDABOUT, 2nd exit east > the HILL START (stop in the box on the east leg's eastbound lane, 8 %,
pull away) > the RING EAST ROUNDABOUT, 3rd exit south > right into PARK STREET > PARALLEL PARK in the marked bay
(the south kerb, a car each side) > west, right up the spine > the centre roundabout, 1st exit west > the
zebra again > right up the service road > STOP in the forecourt's stop box (the OFFICE). About 1.4 km.
- The order differs from the spec's list (pull away, roundabout, hill, crossing, park, office) because the
  zebra stands on the way to the first roundabout; every named stop is there, the zebra and the roundabout twice.
- THE EXAMINER'S DIRECTIONS: the world's own sign system (blue boards at each turn: TURN RIGHT, TURN LEFT, 2ND EXIT,
  3RD EXIT, TURN RIGHT, TURN RIGHT, 1ST EXIT, TURN RIGHT: OFFICE; `missionProps`, only with the switch), the
  painted hill box and bay (the missions' marked box paint), the existing HILL START and ZEBRA boards, and the
  first-time cards (tc5: the whole route in words) plus two hint cards (hill, parallel park). No banner, no route line.
- MAJORS fail at once: a hit (damage.ts dmgHits, 5 km/h or more), a cone knocked, RESET, over 35 mph (56.3 km/h)
  for more than 1 s in all, a wheel off the tarmac for over 2 s in a row, a car across a neighbour's bay (over 0.4
  of it), a botched park (still 4 s part-way in or over 30 degrees crooked). A hit while standing still is not counted.
- MINORS (`rules.minors` 5: the fifth fails it, FAILED: TOO MANY MINOR FAULTS), each listed on the sheet as an amber
  line: a light touch, a cone brushed (each cone), each SPELL over 30 mph (48.3 km/h) for 0.5 s, each spell with a
  wheel off the road for 0.1-2 s, the zebra crossed over 20 km/h (12 mph), a roundabout entered over 30 km/h
  (19 mph), rolling back over 1 m on the hill start, and the park's advisories (a wheel on the line, over 4
  degrees crooked, under 95 % in).
- NUMBERS USED: the speed rules follow the owner's leniency (NOTES 12-15/12-16), which overrides the spec's
  km/h: spec 80 km/h major -> 35 mph / 56.3 km/h for over 1 s; spec "over 50 km/h for 2 s" minor -> over 30 mph
  (48.3 km/h) for 0.5 s per spell. The spec numbers kept because the leniency does not touch them: 20 km/h at the
  zebra, 30 km/h entering a roundabout, 1 m of roll-back, 5 minors, off the road over 2 s (the lap's is 1 s).
  The spec's "parallel park share under 0.9 after 2 tries" is not a minor here: the park step waits until the
  car is parked (0.9, 8 degrees) and a botched or crossing park is a fail (the 12-15 rule).
- Fail 5 = resit 5 only: RETRY starts only this mission; the other four are untouched (no licence block yet).
- The hill start's painted box (areaPaint) lies in the WESTBOUND lane (y +2); the test's own box is painted in
  the eastbound lane (y -2, the left one for a car heading east). The old box is left as it is.

Engine additions (one engine): `MissionRules.minors`; steps `weave`, `hill` (stop, still, pull away,
roll-back measured along the road) and, on gates, `soft` (a checkpoint of a route: crossing it out of order is no
miss), `slowKmh` / `slowText` (a minor for crossing it too fast); `reach.stillS`. Reasons `weave` and `minors`.

MEASURED (tools/scratch/dx-tcm5proof.mjs on the second PC, the real game, scripted driver; pictures in the
worker's scratchpad only):
- Mission 1 passes in 13.4 s, mission 2 in 138.2 s (1 advisory: a wheel off 0.3 s; with roaming learner traffic a
  run can be hit by a learner car, as before), mission 3 (the slalom) in 32.5 s, mission 4 (parking) in 160-163 s
  with 2 advisories.
- Slalom fails: both cones on one side = FAILED: YOU DID NOT WEAVE THE CONES (SLALOM 1 OF 5); driving 14 m wide =
  the same (0 OF 5); straight through the line = FAILED: YOU KNOCKED A CONE; RESET = FAILED: YOU USED RESET.
- Mission 5, scripted drive (the car follows the road through the roundabouts, parks with the two-lock
  reverse): PASSED in 270 s with learner traffic ON and again with it off: ROUTE ALL 14, HILL START DONE (no roll-back
  minor), PARALLEL PARK 100 % and 3 degrees, THE OFFICE DONE, with 3 minors of the driver's own (a light touch and
  two wheels-off of 0.5 s and 1.2 s at roundabout exits), listed on the sheet as PASSED, 3 MINOR FAULTS. The
  zebra taken at 17 mph (over its 12) adds THE ZEBRA TAKEN TOO FAST: 17 MPH (twice: out and back), and the fifth
  minor ends it: FAILED: TOO MANY MINOR FAULTS (13 OF 14 steps, MINOR FAULTS 5 (FAIL AT 5), all five listed) at
  844x390 and 390x844. A hit by a roaming learner car fails a run (seen twice in about ten with traffic on).
- Majors, each from the start with its own sheet reason: a hit FAILED: YOU HIT SOMETHING (HITS 1); RESET FAILED:
  YOU USED RESET; a cone knocked FAILED: YOU KNOCKED A CONE; 37 mph for 1 s FAILED: OVER THE SPEED LIMIT (OVER 35
  MPH 1.0 S) with OVER 30 MPH (TOP 37 MPH) as a minor; over 2 s on grass FAILED: OFF THE ROAD (2.0 S); standing 4 s
  half-way in the bay FAILED: BADLY PARKED (PARALLEL PARK 22 % IN, 42 degrees off).
- Roundabouts taken fast with the scripted driver (8.6-9.5 m/s) slide wide on the 17 m circle: the minor is
  earned, but the car leaves the road; a careful player brakes before the give-way line. A fail-5 RETRY (pressed
  from the sheet) restarts only mission 5: the chosen mission stays tc5, the run is on step 0, the car on the start.
- The old-order save (tc1, tc2, tc3, tc4 seen) under the switch: the list is tc1, tc2, tc6, tc3, tc5 with cards
  seen true, true, false, true, false: parking keeps its seen card, the new slalom and the test show theirs once.
- The sheet text-overlap check (a Range per text node, any two overlapping or running off the screen) is clean on
  the sheets at 844x390 and 390x844, including a test sheet with 3-5 minors (landscape: the minors run full width
  under the table).
- _fmload with &tcmap=1&tcpark=1&parkedsys=1&tcmissions2=1: 0 page errors at both sizes. worldhash
  ca54ba4d6066f76790b17210974c61c4acbde53ea161aa90edc21f9dacb181d2 and simhash e5d593308a5e17ac3ee2926ff07ca88d1e6f2e5ae927d7294215583dc38c7026
  with the switch off (the same as the base 870147db); with ?tcmap=1 the testcentre line is 66e02a8ddfbacc6c on the
  base and on this branch.

### At-fault contacts (?tcfault): DROPPED 12-16

The idea (a learner that drives into you is not your fault) was built behind ?tcfault (worker EE) and then
dropped by the owner: "any contact with another car should be your fault, a fail". The switch and ALL its code
are deleted (contactfault.ts, the closing-speed notes in contact.ts, the shove window, the NOTE line of the sheet,
the learner's back-off after a hit, the missionProgress fields learnerHits / lastContact). A contact with another car
is a hit, as before the switch.

### Build log: the examiner, UK road paint and keeping left (?tcexaminer, with ?tcmissions2; worker EG)

Owner 12-16 night: the examiner speaks, real UK paint and layout, the blue boards go, keeping left is tested.
Everything is behind ?tcexaminer; off, the level, the missions and the sim are exactly as before (worldhash and
simhash totals unchanged, see MEASURED).

THE EXAMINER (missions/examiner.ts, guideexaminer.ts; the lines are data on the mission, types.ts `ExaminerLine`)
- His words are drawn in the walkthrough's own pane (guidestyle.ts `bodyStyled`: same pane, title face and body
  face, title EXAMINER), but NOT as a card: no dim, no buttons, the sim keeps running, every tap goes through, and
  it is never drawn while a card is open. `guide.say()` is called from game/loop.ts after `guide.draw()`.
- WHERE: guideexaminer.ts looks for the free place that is clear of every HUD piece (`hud.keepout`: buttons, speed,
  lap, FPS, tally, chips, lights, pedals, the minimap) by 8 px and the farthest from the middle of the screen (the
  car and the road ahead). Measured: 280 x 61-78 px at the bottom left, above the lights row, at 844x390 (x 12,
  y 252-330) with 0 overlaps. The box is added to `hudKeepout`, so the camera keeps the car from under it as it
  does for the HUD.
- WHEN (THE_TEST, `EXAMINER_LINES`): a line is up while the step in hand is in its range, the car is within its
  lead of the junction (its own metres, or 5 s of driving when further) and its time is not over; it goes when
  the step after the junction's own gate is in hand (the same soft route gates the test already uses).
  1 start "FOLLOW THE ROAD AHEAD AND KEEP LEFT, UNLESS I TELL YOU OTHERWISE." (first 7 s of the run)
  2 forecourt "TAKE THE NEXT RIGHT." (32 m) 3 the T "AT THE END OF THE ROAD, TURN LEFT." (40 m)
  4 centre roundabout "AT THE ROUNDABOUT, TAKE THE SECOND EXIT." (60 m) 5 hill "PULL UP ON THE LEFT WHEN IT IS SAFE." (45 m)
  6 east roundabout "... TAKE THE THIRD EXIT." (55 m) 7 Park Street "TAKE THE NEXT RIGHT." (45 m)
  8 the bay "PARK IN THE MARKED BAY ON THE LEFT." (45 m) 9 the spine "TAKE THE NEXT RIGHT." (45 m)
  10 centre roundabout again "... TAKE THE FIRST EXIT." (40 m) 11 the service road "TAKE THE NEXT RIGHT." (50 m)
  12 the office "AT THE END OF THE ROAD, TURN RIGHT AND PULL UP AT THE OFFICE." (40 m)
- THE BLUE BOARDS are not made with the switch (`missionProps`). The test card "THE SIGNS" becomes "THE EXAMINER".
- Mission 2's KEEP LEFT card says: "In the UK you drive on the LEFT. At roundabouts, give way to traffic from your
  RIGHT and go round clockwise." (the ring is not judged on keeping left: the lap's rules are unchanged).

KEEPING LEFT (missions/keepleft.ts, roadside.ts; `rules.keepLeft` on THE_TEST only: minorS 1, failS 3, wrongWayS 1.5)
- Read from the road graph the learners drive on (ai/roadGraph.ts): the nearest road's centre line, the way of
  travel (the edge that goes the way the car goes on a two-way road; a one-way road or a roundabout has one way
  only), and how far to the LEFT of the line the car's middle is (the AI keeps +2 m there).
- MINOR: the car's middle over the centre line (left < 0) for more than 1 s in a row = one minor fault per spell,
  listed "OVER THE CENTRE LINE (x.x S)" (it counts toward the five).
- FAIL "YOU DROVE ON THE WRONG SIDE OF THE ROAD": the WHOLE car over the line (its middle more than half its
  width, 0.85 m, over) for more than 3 s in a row (sheet row KEEPING LEFT "WRONG SIDE 3.0 S (MAX 3 S)"), or the
  WRONG WAY round a roundabout or along a one-way road (moving against the way, at over 1.5 m/s) for more than
  1.5 s ("WRONG WAY ROUND A ROUNDABOUT").
- NOT JUDGED: within 14 m of a junction (a turn across the road is right there; a roundabout's own way is judged
  everywhere on it), under 1.5 m/s or reversing (the park, the hill start), on a one-way road (the ring, the slip roads, the dual carriageway: two lanes the same way, no wrong half; only its way is judged).
- OVERTAKING A STOPPED CAR: a parked or standing car (traffic.parked, or a roaming learner under 1 m/s) in the car's
  own half of the road (0.2 m to the carriageway's edge, at most 3.6 m, left of the centre line), from 8 m behind to
  30 m ahead of the car, excuses the line (minor and fail) for up to 8 s in a row; a car in a bay beside the
  carriageway does not.
- FOUND ON THE WAY (not changed, for the AI worker): the road graph leaves FIVE circular lanes open - the centre,
  east and west roundabouts, the mini roundabout and one turning head - because their first and last points differ by
  1e-15 (`lane.pts[0] !== lane.pts[last]` in ai/roadGraph.ts `isLoop` and ai/roadGates.ts `roundOf`), so the AI
  treats them as two-way roads, not roundabouts (eg-side2.mjs lists them). roadside.ts closes them for the judge
  only (a circle: 12 nodes or more, ends within 1 m).

UK PAINT (world/levels/tcukpaint.ts; tcmarks.ts, tcarms.ts; all plain white line paint, 0.15-0.2 m lines like the rest)
- LANE ARROWS: every one of the ten T-junction approaches (JUNCTION_LINES) gets a left-and-right fork arrow 13 m before its line,
  in the approach lane (stem 1.5 m, two 1.5 m branches at 40 degrees with solid heads: 3.4 m overall).
- GIVE-WAY TRIANGLE (apex toward the driver, 2.4 x 1.6 m, outline) 7 m before each give-way line (the T-junctions that
  give way) and before each roundabout entry's double dashed line.
- SPLITTER ISLANDS: on each road that comes to a big roundabout (not the mini), a painted island starting 1 m beyond the
  give-way line, 13 m long, 0.7 m half width at the nose tapering to a point, in the road's middle (the learners keep
  2 m left of it); the centre line's hazard dashes now start beyond it. A KEEP-LEFT BOLLARD stands at its nose: a loose
  knockable post (kind 'tapepost', face 'keepleft', 0.15 m, 4 kg, render/keepleftpost.ts: white post, blue disc, white
  arrow), not a solid, so propcheck sees nothing.

MEASURED (tools/scratch/eg-examiner.mjs on the second PC, the real game, pictures in the worker's scratchpad only; code 6ca12c06)
- A scripted mission 5 drive (the DX driver) PASSED, 3 MINOR FAULTS (a light touch, two wheels-off of 0.5 s and 1.2 s at roundabout exits; none for keeping
  left) in 269.5 s at 844x390 and at 390x844. The examiner's changes, logged every 40 ms with the step and place: start "FOLLOW THE ROAD AHEAD" at the
  start; "TAKE THE NEXT RIGHT" from x -159 (step 0), gone at the gate (step 1, -149.3, -85.8); "AT THE END OF THE ROAD, TURN LEFT" from (-148.9, -44), gone at
  step 2 (-120, -2); "... SECOND EXIT" from x -82.8, gone at step 5 (the exit gate); "PULL UP ON THE LEFT" from x 23
  (34 m from the box), gone at step 6; "... THIRD EXIT" from x 131, gone at step 8 (204.5, 30); "TAKE THE NEXT RIGHT" from the ring south of the roundabout,
  gone at step 9 (188, 62.9); "PARK IN THE MARKED BAY" from x 173.7; "TAKE THE NEXT RIGHT" at the spine from x 45; "... FIRST EXIT" from (-1.9, 44.7), gone at
  step 14; "TAKE THE NEXT RIGHT" from x -100 (the service road), gone at step 16; "TURN RIGHT AND PULL UP AT THE OFFICE" from (-151.5, -52), gone at the box.
- Keep-left scenarios (both sizes, same numbers): 1.4 s over the centre line = "MINOR: OVER THE CENTRE LINE (1.4 S)" (sheet picture; MINOR FAULTS 1 (FAIL AT 5));
  the whole car on the wrong side = FAILED: YOU DROVE ON THE WRONG SIDE OF THE ROAD, KEEPING LEFT WRONG SIDE 3.0 S (MAX 3 S), the minor also listed; anticlockwise
  on the centre roundabout = the same headline, KEEPING LEFT WRONG WAY ROUND A ROUNDABOUT at 1.7-1.8 s. OVERTAKE: a parked car standing in the left lane at
  (-62, -2), the car swinging out to 1.4 m over the line and back: with the car 0 minors and 0 s on the wrong side counted; the same path with no car (control):
  one minor (4.1-4.2 s over the line) and 2.7 s on the wrong side (under the 3 s).
- Found by the proof and fixed: the ring through the east roundabout and roundabouts the graph leaves open flagged a correct car as over the line; a roundabout's
  own road now wins there, and one-way roads (the ring) judge only their way.
- The box (canvas text) at 844x390: x 12, y 252-330 (w 280, h 61-78), 0 overlaps with the HUD pieces, inside the screen, the widest word 64 px of 260; at 390x844 x 12,
  y 708-786, 0 overlaps. The sheet text-overlap check (a Range per text node): 0 bad on the minor sheet, the wrong-side sheet and the drive's pass sheet at both sizes.
- worldhash 42b39d11661ab93b13c3938a88acb516cc0e2ce19a816d3e05a88acc1408f256 and simhash 5543fbb6cb7f6508842afec347c29428b12ac80cd5054ee12fe5ea79278789bb with
  the switch off: TOTALS SAME as the clean base (the PC's per-level reference file is stale, its per-level DIFFERENT lines are that); _fmload with
  "&parkedsys=1&tcmissions2=1&tcfault=1&tcexaminer=1" (parkedsys is the default since 12-16, tcfault dropped): 0 page errors at 844x390 and 390x844; tsc 0, lint 0, verify OK, propcheck clean.
- KNOWN LIMITS: the box sits over the keyboard-hint row (PC, no touch controls), which the camera's keepout does not list; the ring and one-way roads have no
  keep-left judging (only their way); a car that is not at a junction but turns across the road (a U-turn) over 1 s is a minor, over 3 s on the wrong side a fail.

THE ROUTE, SIGNALS AND REMINDERS (?tcexaminer; missions/signals.ts, examinerwatch.ts, examiner.ts; data in missions/testcentre.ts `watch`)
- THE FIRST GATE: the test's checkpoints are soft gates (a line across the road, crossed in order). Gate 0 stood at y -86 across the
  forecourt's turning circle (centre -150, -87, radius 7), so a car that went ROUND the circle (clockwise, down its east side at x -143)
  never crossed it and the run hung. It now stands on the service road, y -60 (6 m wide: every way into the road crosses it).
- THE LINES: each names the one junction that is next at the moment it shows. 1 "FOLLOW THE ROAD AHEAD AND KEEP LEFT..." (first 5 s);
  2 "TAKE THE FIRST ROAD ON THE RIGHT." (was "TAKE THE NEXT RIGHT", which also fits the side road on the right at y -14; 32 m, no time lead);
  3 "AT THE END OF THE ROAD, TURN LEFT." (44 m, no time lead); 5 "PULL UP ON THE LEFT, IN THE PAINTED BOX, WHEN IT IS SAFE." (was: no
  place named); 12 "AT THE END OF THE ROAD, TURN RIGHT AND PULL UP IN THE PAINTED BOX AT THE OFFICE." (44 m). The roundabout lines name the
  only roundabout ahead and its exit by number; "TAKE THE NEXT RIGHT" at Park Street and the spine and the service road have no other
  right turn between the line and the junction. ExaminerLine.leadS (default 5): 0 = the metres only.
- A WRONG TURN: each step has the line of road the car should be on (EXAMINER_LEGS, 17 lines: the roads and the roundabout circles). A
  car more than 15 m from the line of the step in hand for 2.5 s is lost: the box says "THAT IS NOT THE WAY I ASKED. WHEN IT IS SAFE,
  TURN ROUND AND GO BACK TO THE JUNCTION." in place of any direction until it is within 9 m again or a step is done. NO FAULT (a real
  examiner redirects; the learner is not penalised for a mix-up). Not re-routed: the run waits for the gate it was on.
- SIGNALS (rules: a minor each, listed "NO SIGNAL BEFORE ..." or "WRONG SIGNAL BEFORE ...", one per manoeuvre, counted in the five):
  13 manoeuvres: the forecourt right, the T left, each roundabout exit (2nd, 3rd, 1st) left, pulling up at the hill and the bay left,
  moving off from the hill and the bay right, Park Street right, the spine right, the service road right, the office right.
  Rule (UK practice, in good time): judged when the car FIRST comes within 12 m of the manoeuvre's place (about 2 s) while its step is
  in hand (a cut corner: when the step is done), the right indicator must be on then or have gone off within 6 s (the wheel cancels
  it as the turn is made) and not already be the answer to another manoeuvre; the other side on, or only a spell of the other side,
  is WRONG; neither is NO SIGNAL. Moving off: judged when the car has moved 2 m from where it stood. The indicator's own cancel
  is unchanged (the wheel turned that way and back, or 8 s).
- REMINDERS (the examiner's box, never a banner): "REMEMBER TO SIGNAL." once per manoeuvre when it is within 42 m, its step is in
  hand, no indicator is on, and he has already said where the turn is (moving off: when the car stands ready); "WATCH YOUR SPEED."
  once per spell over the limit (when the minor is counted). 4 s each, gone when a signal goes on. DIRECTIONS KEEP PRIORITY: a line
  is due for 2 s after it first shows and nothing takes the box then; after that a reminder may, and the line returns after it.

### Build log: round 4 (worker FQ, branch worker/tcround4): the pull-away, the ring, the west knot, UK paint, mission 4's cues

New switch ?tclayout4 (with ?tcmap, best with ?tcmissions2&tcexaminer); the pull-away and the cues sit behind ?tcexaminer, the restart
cards behind ?tcmissions2. With every switch off nothing changes (worldhash 2f814c13..., simhash TOTAL 0bac57ad... unchanged).

**1. Pull away after every stop (?tcexaminer).** After the hill start's stop and after the parallel park (mission 5), the car HOLDS
still, the examiner says "STAY THERE A MOMENT." (2.5 s, my number, the owner said 2-3 s), then "MOVE OFF WHEN YOU ARE READY." until the
car is 4 m on. The step is done once the car is 12 m (hill) / 8 m (bay, my number) on from where it stood; rolling back more than 1 m
is a minor (the hill's own limit, now also the bay's: "PARALLEL PARK: ROLLED BACK n M"). Moving off before he asks is no fault. The
moving-off signal is judged as before (`baygo` is now a `hill`-kind spot: judged when the car has moved 2 m). Code: `missions/steps.ts`
(`beginHold`, `judgeMoveOff`; hillPhase 2 = holding, 1 = moving off), `ExaminerLine.phase / movedM` (missions/examiner.ts),
`Mission step` fields `holdS`, `thenM`, `rollM`. No new banner. Measured in the game (tools/scratch/_tc4mission.mjs): hill box still 1.3 s ->
"STAY THERE A MOMENT."; 2.8 s -> "MOVE OFF WHEN YOU ARE READY."; moved 16 m -> step done.

**2. The ring's roundabouts (?tclayout4).** `tcroads.ts detourAround`: the ring now runs straight at each of its four roundabouts along
the line through the island's middle (radial), turns left onto the roundabout's own circle through a short flare (starts 9 m short of the
circle, meets it 22 degrees round, my numbers) and leaves the same way; the arc is the loop lane's own circle. MEASURED
(tools/scratch/_tc4ring.mjs): how far the ring's centre line strays outside "the straight arm plus the roundabout's road": 2.94 m before ->
0.00 m after at every roundabout; tightest bend of the centre line near each: 14.0 m radius before -> 6.4 m after (the corner onto the
roundabout; the 8 m road is wide enough for it). The ring's entries also get a give-way triangle (with ?tcexaminer).

**3. Layout (?tclayout4).** (a) No mini roundabout: the feeder, the west road, Oak Close and Elm Road meet in one crossroads at (-255, 0)
(Oak/Elm the main road; the feeder and the west road give way: double dashed line + triangle). (b) The four turning heads in open tarmac
(forecourt north road end, service road north end, skid pan road, Park Street's side street) and the three others are gone; the stub's
T-head and Oak Close's cul-de-sac already were T-bars (20 m and 14 m) and stay as the hammerheads, and the west road end gets a 18 m bar.
(c)(d) the dual carriageway and Oak Close are as they were.
LEARNER TRAFFIC CANNOT REVERSE OUT OF A HAMMERHEAD: `ai/roadGraph.ts cutSpurs` drops dead-end spurs from the learners' graph and there is
no turning manoeuvre in the roaming code (only the 2.5 s back-off of two cars face to face, `roamBusy.ts`). Nothing was built to fake it.
MEASURED (tools/scratch/_tc4roam.mjs, 2 seeds x 600 s of site time, node passes = a car's visits to a node of that road; before -> after):
forecourt north road 26 -> 0; service road (the mission-5 start road) 158 -> 7; skid pan road 22 -> 0; Park Street's side street 20 -> 0;
west road 12 -> 0 (+ its new bar 0); Oak Close's cul-de-sac 9 + 2 -> 0 + 0; the stub 40 -> 36 and its T-bar 17 -> 15 (a rump of them stays in
the graph: learners go in and come out, 10 visits in 1200 s, the longest 15 s inside, no car stood still there longer than 2 s: no stuck
learner); the west feeder 70 -> 113, Oak Close 102 -> 99, Elm Road 120 -> 208, the ring 1843 -> 1905, the centre arms the same within the
run-to-run spread (the runs are not seeded alike: two pairs of runs differed by up to 30 % on a road), but Park Street itself fell 300 -> 172
in both pairs (301 -> 172 in the first): fewer places for a learner to go from there. The keep-left judge reads the same graph, so with
?tclayout4 `roadside.ts` reads a graph WITH the spurs (`roadGraphOf(level, true)`), so the service road and the hammerheads are still judged.
Worst a car stood still on any road: 12-15 s
before, 18 s after (Park Street).

**4. UK markings (?tclayout4).** The Y arrow was `tcukpaint.ts laneArrow(.., [-1, 1])` drawn by `approachPaint` 13 m before every side-road
junction (the UK has no arrow at a plain side road): gone. The two grey squares in the owner's shot are NOT paint: they are the car's
EXHAUST puffs (render/enginesmoke.ts, drawn as grey pixel squares at the tail; marks layer 0 stamps; nothing in the level there): left
alone, the foreman asks the owner. Also: the zebra's two solid STOP lines became single broken give-way lines (the UK's zebra approach);
the mini roundabout's white disc is gone with the roundabout; STOP lines remain only at the six junctions that have a STOP board.
The remaining non-UK lines are the mission boxes (a rectangle with crossed diagonals: the goals) and the ring's lap line (a solid line
across the carriageway: the lap's start/finish): kept, they are the game's own goals; ask the owner. There is no painted STOP word
(the paint has no text); noted, not drawn.

**5. Mission 4 (parking): the cues (?tcexaminer) and the start cards on every restart (?tcmissions2).** FOUND (tools/scratch/_tc4park.mjs,
the game's own judge, the car set in the forward bay and left): a park counts only when the car is under 8 degrees off the bay, 90 % inside
the lines (0.15 m slack), under 1 km/h for 1 s (and, for the reverse bay, having reversed in). Measured: square, 0-0.6 m off centre, up
to 5 degrees: counted; 9 or 12 degrees at any offset: not; 0.9 m off centre: share 0.80-0.82, not. A car released at 0.5 km/h stops and
counts; released at 1.5 km/h it was still at 0.93 km/h after 2.2 s and had not counted; at 3 km/h it was at 2.4 km/h after 2.2 s: the car
does not creep but it coasts for many seconds when the brake is not held, and the step waits for it. Handbrake on or off: no difference
at rest. WHAT WENT WRONG for the owner: a park that counted changed nothing on the screen (no cue), and one that did not count said
nothing about why. Now the examiner says "WELL PARKED." for 4 s when a park counts, then the next instruction; while the car is nearly in
a bay (30 % of it in) the box names the first thing missing: "THIS BAY IS TO BE REVERSED INTO...", "STRAIGHTEN UP: THE CAR MUST SIT
STRAIGHT IN THE BAY.", "MOVE INTO THE BAY, INSIDE THE LINES.", "COME TO A STOP. THE CAR MUST BE STILL.", "STAY STILL FOR A MOMENT."; and
a line at each place of the route to car park B (leave A, left at the service road, left at the T, follow the road, 3rd exit, follow the
spine, right into B, back into the marked bay, then forward to the box). The cards for steps 1-3 say where each bay is. Tolerances are
UNCHANGED; suggestions (mine, the owner decides): the stillness limit 1 km/h -> 2 km/h, the angle 8 -> 10 degrees. A restart (pause menu
RESTART, the end sheet's retry) puts the mission's start cards up again (`engine.ts startMission`: `shared.rulesPending = mission.id` when a
run already existed; not with ?rules=0 or automation unless ?rules=1), for every mission; measured: restart -> guide.active, deck tc6.
Tools: _tc4near, _tc4shots, _tc4svg, _tc4sheet (pictures), _tc4ring, _tc4graph, _tc4roam, _tc4park, _tc4mission.
