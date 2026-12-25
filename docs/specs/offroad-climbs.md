# Extreme off-road hill climbs: facts and a first plan

Owner 12-25: a new event, "quite extreme gradients, need extreme cars and tyres". NOTHING IS BUILT. The plan needs the owner's yes.

## Foreman's proposal (to discuss)
1. SHORT, STEEP, LOOSE: 100-250 m up a quarry or a pit face, in steps: an easy hill (30-40 %), a hard one (50-60 %), a mad one (70-80 % with ledges). The measured table below shows today's trucks already differ there: with a run-up a monster truck climbs 80 % of gravel, a Jimny 50 %.
2. SCORE BY HOW FAR YOU GET, as the real sport: gates up the hill, points for each, points lost for stopping, rolling back or hitting a marker; three goes, the best counts. Reaching the top fastest breaks a tie.
3. CARS: monster and trophy trucks, 4x4s with upgrades, and later one or two real Formula Offroad style buggies (the approved car list has none: names to the owner).
4. TYRES: a paddle or scoop tyre for dirt and gravel (today's paddle is sand only).
5. PHYSICS TO TALK ABOUT FIRST (it touches how cars drive): a car cannot tip over backwards today, tyres keep full load on any slope, and slopes over 100 % all pull alike. Only the tipping matters for the fun of it: the nose lifting is the sport. Off these events nothing may change.
6. ORDER: one test hill with today's cars and physics, on the phone; then decide the rest.

## Measured: Off-road hill climbs: what the game allows today, what the real sport is (facts only)

Repeat: `node --experimental-strip-types tools/scratch/_steepclimb.mjs <carId> results.jsonl` (one car, ~25 s, 280 runs;
GRADES= and SURFS= env lists change the grid), then `node table.mjs`. `trace.mjs` dumps one run
(car surface grade tyre). `probe.mjs` reads the ground height back. results.jsonl = all 2800 runs.

## 1. Physics: every hard limit (rac3r-wt/src)

- Slope force = weight x gradient, PER AXLE under each wheel, gradient capped at 1.0 (45 deg):
  world/wear.ts:702-706 (`gmag > 1 ? 1/gmag`). So any grade of 100 % or more pulls with exactly the
  car's full weight (a real 45 deg slope pulls 0.71 g, a real 60 deg one 0.87 g). Measured: the Kwattro
  pulls -10 688 N at 100 % AND at 150 % (trace.mjs). Grades above 100 % pull no harder.
- The tyre's normal load does not fall with the slope: no slope/cos term in physics/loads.ts or the
  tyre code (grep: only wear.ts, vehicle.ts, roll.ts, lowrange.ts, trailer.ts read slopeLong/Lat).
  Grip stays mu x full weight at any grade, so the only thing that stops a car is engine/gear/slip.
- THE FACE (physics/steepground.ts:19,46-69): ground rising 1.2 m within 0.8 m past the front axle
  (rise >= FACE_RISE, :57) and moving uphill = a wall: the speed into it is removed x1.15, a 'rock'
  hit (damage). On a straight grade that is a grade of 1.5 (56 deg), the file says so (:6-8).
  Wired in world/crossings.ts:64. Below 150 % it never fires.
- THE LANDING (steepground.ts:20,36-39,75-86): a body meeting the ground faster than 13 m/s loses
  0.8 of the excess, damage. (Falling back down a slope is slow, not this.)
- The ground maths: forward-difference slope 0.3 m (wear.ts:653); a wheel on a grade reads it
  from 3 heights. No "too steep to drive" test exists besides the FACE.
- Sliding back / rolling down: vehicle.ts:126-128 SLOPE_ROLL 0.06 g (a parked car rolls free once the
  along-slope pull beats that; its rest-snap is off) and SLOPE_SLIDE 0.35 g (sideways slide), tested
  at :577-578. A stopped car on 10 % rolls already (0.0995 g > 0.06).
- Tipping BACKWARDS: none. physics/tip.ts is a sideways lean only (lateral g); the roll (roll.ts,
  tumble.ts) starts from sideways trips and landings. roll.ts:325 slopePull acts only on a car already
  rolling. No pitch moment from engine torque or a steep nose-up grade exists. (Cars did not flip in
  any of 2800 runs: 0 FLIP verdicts.)
- Power/gear: a 1st gear stall on a grade goes "revs at limiter, wheels spin, slide back" (trace.mjs:
  Kwattro 100 % tarmac rpm 8500 gear 1, speed -22 km/h at 5.5 s). powertrain.ts:163-178 keeps gears
  from hunting on a 1 in 3 slope (MEASURED there); low range exists (physics/lowrange.ts, AI rule at
  STEEP_SIN = 1 in 3, :32, loose = mu < 0.7, :31).
- Wheel spin on loose ground digs (physics/axlegrip.ts:36 LOOSE_SPIN = gravel, dirt, salt, saltlake);
  surface plough drag (surfaces.ts: mud MUD_PLOUGH, thickMud, sand 1.90, gravel 0.25, grass 0).
- Surface grip numbers (surfaces.ts:140-210), mu / peakK / longK: tarmac .94/1.0/1.0, dirt .56/2.1/1.15,
  gravel .62/2.4/1.3, grass .47/1.25/.85, mud .45/2.2/.85, thickMud .38/2.4/.70, sand .55/2.2/.92.
  There is no surface called "dry"; every surface is dry unless WEATHER.wetness (wear.ts dampSurface).
- Ground height of the existing hill levels:
  highway/hillground.ts: a hill climb is a road with a rise (Level.climb); hillside between its parts is
  checked "no slope between the road's parts past 0.75" (:10-11, worst 0.56-0.62). world/levels/spikes.ts
  (Spikes Peak): the real Pikes Peak course at half scale, "real grades" (:2-3), roads ~ 7-11 %.
  dakarhills.ts:19 SLOPE_MAX = 0.6 (hills/pits so no wall a car cannot leave). cityplan.ts, gorge.ts:
  gorge faces are the only ground made steeper than the FACE test (steepground.ts header).
  world/terrain.ts: bump kinds hump/ramp/table/kerb/dip/bowl (:28-60); a ramp's t^2 rise is steepest at
  its lip; Level.climb needs a subtrack road to hang the rise on (terrain.ts:196-229).

## 2. Measured: steepest grade climbed 50 m (percent)

Method: tools/scratch/_steepclimb.mjs. The endless road with Level.climb = grade x distance (a smooth constant slope,
checked: probe.mjs shows heights rising evenly each 0.3 m; the real grade is ~5 % MORE than the
nominal figure at 50-150 %: 2 m of road = 2.1 m of rise at 100 %), the game's own applyGround +
step + FACE clamp; all 4 wheels set to one surface each step; steering by the game's AI driver;
full throttle all the way; tyres warm (60 C); a run ends at 50 m (CLIMB), a 3 m roll back
(SLID BACK), 3 s under 0.4 m/s (STUCK), a roll (FLIP, none seen) or 30 s (20 s with run-up).
Grades tried: 10 20 30 40 50 60 70 80 100 150 %. Value = highest grade that CLIMBED (a `*` means a
lower grade failed, so not continuous).
"stock" = the car's own tyre; "best" = the shop tyre that fits that car with the highest grip on
THAT surface (tyres in the best column: see below).

FROM A STANDSTILL
```
car (stock/best)       tarmac  gravel  dirt   mud   sand  grass  thickMud
gravedigga-monsta stk    40     50      30    10    10     10      0
                  best   30     50      50    20    20     20     10
suzooki-jimminy   stk    30     30      30    10    20     20      0
                  best   30     30      30    30    20     30     30
stadyum-sst1      stk    10     20      20     0     0      0      0
 (super truck)    best   20     30      20    10    10      0      0
effing-tt         stk    10     20      10     0     0      0      0
 (trophy truck)   best   10     20      20    10     0      0      0
rally-4x4 (Kwat.) stk    60     70      60    20    20     20      0
                  best  150*   150      80    40    40     30     20
bmv-e36peak       stk    40     50      30     0     0     10      0
                  best   50     50      30     0     0     10      0
```
FROM A 60 km/h RUN-UP (the car starts the grade at 60 km/h, throttle full)
```
gravedigga-monsta stk    70     80      70    40    40     40     30
                  best   60     80      80    60    50     60     40
suzooki-jimminy   stk    50     50      50    30    40     40     30
                  best   50     50      50    50    40     50     40
stadyum-sst1      stk    50     60      50    30    20     30     20
                  best   50     60      50    40    40     40     30
effing-tt         stk    50     50      50    30    20     30     20
                  best   50     50      50    40    30     30     30
rally-4x4         stk    80     80      70    40    40     50     30
                  best  150    150     150    60    60     60     40
bmv-e36peak       stk    70     70      60    30    30     40     20
                  best   80     70      60    30    30     40     20
```
Notes on the table
- "150" for the Kwattro is NOT a real result of grip: at 100 % it stalls (rev limiter in 1st, slides
  back) while at 150 % the same launch got through the gear change at ~58 km/h (trace.mjs, same
  slope force at both). Treat it as a launch lottery above 80 %: the 100 % cell for the Kwattro on tarmac
  is STUCK/SLID, the 150 % cell CLIMB. GUESS: the standing-start wheelspin/gear timing differs by
  chance, since the slope force is the same. I did not dig further.
- Best tyres picked per surface (all from the shop list): Monsta: Field Lugger ag-lug (every surface);
  Jimminy: mx-bogboss (mud, dirt, grass, thickMud), gravel, fk-dune (sand), stock tarmac; super and trophy
  truck: mx-bogboss (loose), fk-dune (sand), df-trail (tarmac), tm-mudclaw (trophy gravel);
  Kwattro: df-stagegravel (gravel, dirt), tm-mudclaw (mud, grass, thickMud), fk-dune (sand),
  ms-sporty (tarmac); e36peak: stock best on loose (nothing else fits), p-soft on tarmac.
- Surprise: the trophy and super trucks (gearing/power curve; not examined further) are the WORST from
  a standstill (10-30 %): their standing start is limited by gearing/power curve, not tyres, on
  tarmac the trophy truck stalls from 20 % (STUCK at 0.2 m). The monster truck (1500 hp, 4.5 t,
  1.7 m tyres) is best of the trucks: 30-50 % at rest, 60-80 % at 60 km/h.
- 4 of 6 cars take a better tyre on mud/sand/grass; on tarmac and gravel the best tyre changes
  little. The e36peak has no loose tyre it can fit (rim size/class): no change on loose.
- Nothing flipped, nothing hit the FACE below 150 %. The ceiling is traction and gearing, not a
  rule. At 100 % no car climbs 50 m on any surface from a standstill except by the lottery above.
- Not measured: wheelspin + tyre wear/heat over a long climb (tyres were set to 60 C), real hill
  levels (this is a flat-grade road), wet ground, low range, upgrades (engine/gear/tyre stages),
  throttle control (always full), a driver who modulates; a 1 in 1 slope with a car already at
  speed from a flat approach (the run-up starts ON the slope).

## 3. The real sport

Formula Offroad (Iceland; first held 2 May 1965; LIS body founded 1985): READ Wikipedia
"Formula Off Road", akis.is/english/formula-offroad, a beginners' guide (substack).
- Place: closed areas such as rock mines/gravel pits outside towns, 6 to 8 short tracks per event,
  marked with old tyres/flags/sticks, terrain driven as found. READ.
- Scoring: up to 350 points per track by how far the driver gets; the track is split by gates into
  5 zones (0-100, 100-200, 200-250, 250-300, 300-350). Penalties: stop -10, reverse -40, touch a marker
  -20 (1 wheel) / -40 / -80, drive over a marker -50 (-100 if one wheel is left on the track), >90 deg
  off the line -40; final gate half. Points stop on a roll, a stop over 1 min, a 2nd reverse in
  a zone. A timed track: 350 to the fastest, -1 per 1/10 s slower, 3 min limit. Championship
  points 20/15/12... per event; highest total wins. READ.
- Cars: Unlimited (paddle tyres on slicks with paddles welded on, 8-cyl petrol, nitrous adds "a couple
  of hundred bhp", turbo 4-cyl since 2018), Modified (die-cast sand-drag tyres, body must look like
  a road car), Street Legal (Iceland). Auto box with ~5000 rpm stall converter, locked diffs, low
  ratios, hydraulic steering, roll cage, coil or air suspension. READ. Power: 1000+ bhp ("1600 hp" in
  one report, a 1100 kg car in another, from search snippets, single cars). GUESS for the typical
  field; gradient and length are NOT stated on any page I read.
- Four-wheel steer is NOT mentioned in the pages (RECALL: some Icelandic trucks run it; not verified).
- Gradient/length: READ only "steep hills and extreme terrain" / "mud or water" (RECALL: tracks about
  100-250 m long, slopes of 30-45 deg and over, a final steep face; unverified).
- US cousins: rock bouncers (built to run vertical/on their sides, short loose rocky hills, wheelbase
  long) and "bounty hills" (a hill set up to be nearly impossible: $10 000 prize, 30 rock bouncers,
  only two reached the top at the 2018 Holley EFI Shootout, Ultra4s only ones to make it). READ,
  drivingline.com and offroadxtreme.com via search snippets. Places: Hammertown / King of the Hammers
  "Back Door" (Johnson Valley CA), Gorilla Run (Georgia: southern rock bouncing; READ title only).
- Iceland places: Akranes, Egilsstadir, Blonduos, Akureyri (club arena with a Formula Offroad
  arena), Reykjavik. READ. Also Swindon UK 2000, Sjobo Sweden 1990, Bikini Bottoms TN 2016 (Wikipedia).

## 4. Gaps in the game for this event (facts, no design)

- Tyre type: paddle tyres exist only as Dune Paddle for sand (tyres2.ts:69, fits offroad+rally,
  sand 1.45, tarmac 0.8); the best mud tyres are fits ['offroad'] only (Bog-Boss tyres2.ts:63,
  mud 1.8; TRUCK_FITS tyres2.ts:47). Tyre list/grip in TYRE_SURFS order cars.ts:230; makeTyre
  cars.ts:254. No tyre type for "paddle on gravel/dirt/loose rock" (grip numbers only per surface).
- Car class: 'offroad' class exists (cars.ts:198 "OFF-ROAD / ODD"); there are trucks (monster
  newcars12.ts:127, trophy truck, super trucks, tractor cars.ts:644) but no rock bouncer/Formula Offroad
  buggy (V8/turbo, long-travel, paddles, 4WS). Nothing is set up for "extreme tyres" beyond the shop.
- Slope force cap at 100 % (wear.ts:702-706) and no normal-load reduction: grades over 100 % are
  equal to 100 %, and a real 60 deg slope is not distinguishable from 45 deg; FACE wall at 150 %
  (steepground.ts:19) is the only steep-ground rule; between 100-150 % there is neither a wall nor
  more pull.
- Tipping backwards / rearing: none (tip.ts lateral only; roll.ts slopePull rolling cars only).
  A car does not flip over backwards on a near-vertical climb, and a stalled car just slides.
- Scoring: no gates/zones, penalties (stop, reverse, marker), or a "distance reached" score. The
  existing pieces are the hill-climb track type (highway/hillground.ts, world/levels/spikes.ts: one
  road, timed run), cones (cones/, coneGround.ts: markers that fall), and the stage timing
  (ai/stagetiming.ts). None score distance/points.
- Level builder for very steep loose ground: hill climb ground is "a road with a rise" (Level.climb,
  terrain.ts:196-229), generator checks limit slopes to 0.75 (hillground.ts:10), dakarhills.ts SLOPE_MAX
  0.6 (:19) for hills/pits; no builder lays a steep face with a loose surface layer (surface under
  the climb comes from the level's floor/zone surfaces, wear.ts floorSurfaceAt) or a short
  closed bowl of several tracks. Bump kinds (terrain.ts:28-60) have no "constant steep slope".
- Surface wear: wear.ts has per-pass surface wear (BASE_WEAR; stepWear wear.ts:785, not read in detail), the place
  an extension for a rutted hill could start; the tyre dig of LOOSE_SPIN (axlegrip.ts:36) is gravel/dirt/salt only,
  not sand or mud.
- AI: lowrange.ts rule (STEEP_SIN) and the stuck/bogged logic (game/aistuck.ts) exist; nothing
  drives a steep timed climb as a score (ai/stagetiming.ts is road stages).
- Damage on a hard fall back: FACE and LANDING give 'rock' hits only (punctures.ts noteHit).
- Test for the 60 km/h run-up: the real sport gets its speed from a flat approach before the face;
  the game has no such approach flat on these levels (the test slope starts at the start line).
