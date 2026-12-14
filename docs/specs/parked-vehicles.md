# PARKED VEHICLES - one system for every car that stands and later goes (PLAN, nothing built)

Worker BY, branch worker/parkedsys, base ac815e90. Step 1 of 2: map + plan. src/ is untouched.
Owner 12-14: parked cars on the highway verge, cars at petrol stations, waiting police and the
Test Centre's parked cars should be ONE system: engine off, wake only when we want it, never
because it was bumped. Plan OK'd in chat: parked = engine OFF (no exhaust smoke, no engine sound,
no throttle, handbrake on); a hit just shoves it by its mass, with damage; AI parkers switch off
in the bay and on again when they leave.
Agreed rules this builds on: NOTES.md "ONE AI SYSTEM"; CLAUDE.md section 2 "No duplication",
section 3 rule 9 (wake what sleeps before you push it), rule 7 (HUD reads live state).

## 1. Where the game stops a vehicle today

"Engine" lines = what the engine does while it stands. Nothing in the game has an engine-off
state: the only "off" is a seized/dead engine (physics/engineheat.ts killEngine, enginedeath.ts).

- Row 1: Test Centre bay cars: ai/trafficParked.ts (ctx.parked)
  - Why it stops: the level names a car in a bay (Level.bays carId)
  - Engine / exhaust: runs, idle. No smoke until hit (see 2)
  - Sound: none: not in ctx.list, never heard
  - Lights: headlights follow the field's (sim.ts 233)
  - Body / sleep: real traffic body, handbrake 1, brake 0. Far: out of the lists. Near (40 m):
      live but ASLEEP, not stepped. Moved: stepped; still 1 s: asleep again
  - How it wakes: by being moved (isMoved). Never leaves.
- Row 2: Highway breakdown: ai/trafficBreak.ts (slot.broke)
  - Why it stops: dice: 0.002/s on nearside cars; 4 % of put-back cars
  - Engine / exhaust: runs; smokes only if damaged
  - Sound: idles (AI engine voice, real rpm)
  - Lights: hazards on, brake light 0
  - Body / sleep: PARKED = brake 1 + handbrake 1, on its road; carried if far
  - How it wakes: never: waits, recycled once you pass
- Row 3: Fuel stop: ai/trafficFuel.ts (same slot.broke, stopOff, at)
  - Why it stops: 5 in 40 cars pass a station; 25 % of put-back cars start at a pump
  - Engine / exhaust: runs, idle
  - Sound: idles
  - Lights: left indicator in, right out, none at pump
  - Body / sleep: PARKED while stopped; carried if far
  - How it wakes: timer stop.wait 10-20 s + nearside lane clear, then stop.out, drives on
- Row 4: Police waiting: ai/trafficPolice.ts putWaiting (police.mode 'wait') ; drivePolice
  - Why it stops: 50 % of put-back police cars
  - Engine / exhaust: runs, idle
  - Sound: idles
  - Lights: lightbar off
  - Body / sleep: PARKED or zeroed speed if carried
  - How it wakes: ai/policeWake.ts: a driver with heat passes within JOIN_M; wakeT 1 s; makeChaser
- Row 5: AI racer parked in a Test Centre bay: ai/driverPark.ts phases stand, wait
  - Why it stops: ?tcpark; decides now and then
  - Engine / exhaust: runs, idle, exhaust puffs (it has dmg)
  - Sound: idles
  - Lights: follows field
  - Body / sleep: normal AI car (game.ai), controls brake 1 (holdStill), no handbrake, never
      asleep
  - How it wakes: its own timer park.until (10-30 s), then back > out > wait > merge
- Row 6: Wrecks: ai/trafficDrop.ts (ctx.wrecks) and slot.wreck
  - Why it stops: driverless drop or too injured
  - Engine / exhaust: exhaust puffs (has dmg)
  - Sound: silent (aiengines skips wreck)
  - Lights: hazards
  - Body / sleep: WRECK_INPUT brake 0.7
  - How it wakes: never (recycled)
- Row 7: Unspawned slot: slot.parked (ai/trafficReset, trafficStep)
  - Why it stops: the slot has no car on the road
  - Engine / exhaust: n/a
  - Sound: skipped
  - Lights: n/a
  - Body / sleep: not in the lists at all
  - How it wakes: respawned out of sight
- Row 8: Scenery props kind 'parkedcar' (highway/city.ts, venuescenery.ts, venue levels,
  render/props/venueprops.ts)
  - Why it stops: decoration: a sprite and a solid box (world/barriers.ts)
  - Engine / exhaust: none: it is not a vehicle
  - Sound: none
  - Lights: none
  - Body / sleep: static prop
  - How it wakes: never
- Row 9: Grid / stage queue / pit box: game/grid.ts, stagequeue.ts, driverPits.ts, pitstop.ts
  - Why it stops: racing: waiting for a green, a pit job
  - Engine / exhaust: engine ON on purpose (racing)
  - Sound: idles
  - Lights: on
  - Body / sleep: held by the start order or the box
  - How it wakes: the race's own rules

Row 9 and the player's own car stay as they are (see 4.6). Row 8 is not a vehicle and stays.

### What is duplicated or tangled today

- Three meanings of "parked": slot.parked (row 7, a spare slot), ctx.parked (row 1, bay cars),
  and the PARKED control set (rows 2-4). A reader cannot tell which is meant.
- Two copies of "the handbrake input": PARKED in ai/trafficBreak.ts (brake 1 + handbrake 1) and
  PARKED_INPUT in ai/trafficParked.ts (handbrake 1, brake 0), plus driverPark.holdStill.
- The idle-engine voice has a dead branch: audioaiengines.ts has a `parked` candidate (idle rpm,
  quieter, PARKED_SHARE) but game/aiengines.ts only passes slot.parked, and it skips those slots
  first, so `parked` is always false. Nothing parked is ever heard "parked"; stopped cars are
  voiced as ordinary running cars at idle (rows 2-5).
- "Wake" exists three times with three clocks: stop.wait (fuel), police.wakeT (police), the
  isMoved/calmT sleep (bay cars). The AI parker has a fourth, park.until.
- Lights: game/sim.ts sets lightsOn = field lights for EVERY traffic car, parked ones too, so a
  parked car at night has its headlights on.

## 2. The owner's bug: why a hit Test Centre car smokes

1. Bay cars are made with roadCar() -> makeCar(): no damage state yet (car.dmg is undefined).
2. render.ts line ~305 draws engine smoke only for traffic cars that have `vehicle.dmg`, so an
   untouched bay car throws nothing. (Highway traffic is the same: no smoke until damaged.)
3. A hit above SCRAPE_DV runs damage.ts hit(): `if (!car.dmg) damageInit(car)` (line 366).
   damageInit() calls engineInit() (physics/engineheat.ts 96), which sets car.engT. From now on
   the car passes the render filter AND `emitEngineSmoke` (render/enginesmoke.ts 445) does not
   return early (it only checks engT !== undefined).
4. emitExhaust() has no "is the engine running" test at all. It puffs every frame at
   EXHAUST_RATE x cold x (0.3 + throttle): the 0.3 is idle. The parked car's throttle is 0 and
   its handbrake is on, but it still "idles": car.rpm is a number, nothing says off.
So nothing turns the engine "on". The engine was always on; the damage state just let the
renderer see it. Visible in cold or cool weather (the cold share is 1 at 2 C, 0.04 at 25 C).
Same cause makes every damaged standing car smoke: rows 2-6.

## 3. PROPOSAL - one module: src/ai/standing.ts

One field on the car says the fact: `car.engineOff` (boolean, set only by this module). Every
system reads that one flag. The module owns the state machine, the wake rules and the shared
handbrake input; the drivers (fuel, police, AI parker) keep only what is theirs (where to stop,
the road, when it is safe) and ask the module for the rest. This extends ai/trafficParked.ts
(its sleep bookkeeping moves in) so there is no second system.

### States (per standing vehicle)

    parked ---(wake trigger matches its rule)---> starting ---(START_S)---> driving
    driving ---(driver brings it to a halt on purpose)---> stopping ---(still)---> parked

- parked: engineOff true, input = STANDING (handbrake 1, throttle 0, steer 0), brake light 0,
  indicators 0, headlights off. May be asleep (not stepped): see below.
- starting: engineOff false at the start of the clock, still held (handbrake on) for START_S
  = 1 s (the owner's "~1 s" for police). Headlights back on. No throttle. The 1 s is the
  "engine starts" beat; a driver is not handed the car until it ends.
- driving: normal. The module does nothing to it. Its driver has the controls.
- stopping: the driver is slowing to its place (pump, bay, verge). Engine still on. When the
  car is still and in its place the driver calls park(); only then engine goes off.
Sleep (not stepped) stays a separate flag, `asleep`, used only for cars far from every mover
(today's trafficParked.ts rule: wake within 40 m, sleep after 1 s still). Engine state and
sleep are different things: a parked highway car is stepped (it is in the traffic list); a
parked bay car sleeps. Rule 9: any wake of the body (a bump, a push) un-sleeps it first; this
never starts the engine.

### Wake triggers as data

    type Wake =
      | { timer: number }                      // s parked, then wake (petrol station)
      | { event: 'crime'; rangeM: number }     // a driver with heat within range (police)
      | { request: true }                      // an AI driver asks for this car
    standing.park(car, { wake, owner })        // owner: which system may release it

- A BUMP IS NEVER A TRIGGER. A contact shoves the body (stepTrafficBody, by its mass, with
  damage as now) and may un-sleep it; engineOff stays true. This is the "parking-mode lock":
  engineOff also forces throttle 0 in the one shared input path (vehicle.ts, where the
  throttle is read), so no driver, bug or leftover control can make a parked car pull away.
- standing.wake(car, trigger) checks the trigger against the car's rule; a mismatch does
  nothing. So the crime event cannot wake a petrol-station car and a timer cannot wake a bay car.
- timer: counted in SIM time (rule 3), by standing.step(dt).
- event: the police wake rule stays where the heat is known (policeWake.isPassedByHeat), but it
  now SENDS the event; the module runs the 1 s starting clock (replaces police.wakeT).
- request: the Test Centre parker (section 4, row 1) and any future "wake this car" by an AI.
- A release GATE is allowed on top of a wake (the fuel car also needs the nearside lane
  clear). The gate is a function the owner system passes in; the road knowledge stays there.

### What engine-off means for each system

- Exhaust smoke, backfire, shift pops: none. Where: render/enginesmoke.ts emitEngineSmoke: return
  before emitExhaust / emitBackfires / emitShiftPops when engineOff
- Steam and dark smoke from damage: KEEP: a leaking or hot damaged engine still steams (real).
  Where: emitNose unchanged
- Engine sound (AI voices): none. Where: game/aiengines.ts consider(): skip engineOff cars. The
  dead `parked` idle path in audioaiengines.ts is deleted
- Throttle / drive: forced 0; handbrake 1. Where: vehicle.ts input read; STANDING input
- Engine heat: cools: nothing extra, load is 0. Where: engineheat already heats by throttle x revs
- Headlights, tail glow: OFF while engineOff. Where: game/sim.ts 232-233: lightsOn = fieldLights
  and not engineOff
- Brake lights: 0. Where: one rule in standing (fuel and police set it by hand today)
- Hazards: unchanged: a breakdown keeps its hazards (its own flag). Where: trafficBreak
- Indicators: 0. Where: standing
- Police lightbar / siren: unchanged (waiting cars are already off; chasers are driving). Where:
  sirens.ts
- Damage / contact: unchanged: shoved by mass, damage as now. Where: stepTrafficBody
- HUD, player's car: none now: the player has no engine-off. HUD reads live car state (rule 7), so
  a later "player switches off" needs no new HUD plumbing. Where: see 4.6

Owner choice: lights. I propose NO lights at all on a parked car (real cars on a street have
none). Alternative: dim tail "side lights" on. One line to change; tell me which.

## 4. How each existing user moves onto it

1. Test Centre bay cars (ai/trafficParked.ts): each ParkedCar is created with
   standing.park(car, { wake: { request: true } }). Its live/asleep/calmT logic moves into the
   module unchanged. PARKED_INPUT is deleted (the shared STANDING input). Fixes the bug (section 2).
   WAKE BY AI REQUEST (needed for "a parked car leaves and drives off", TODO AI PARKING): the
   parker asks the module for a car; the car is turned into a game.ai entry (grid.ts
   createAIDriver path) whose driverPark state starts in phase 'back' from that bay, then runs
   the existing out > wait > merge > ring. One AI, the same one that parks. See risk R3.
2. Breakdown (trafficBreak): when broke.stopped becomes true: standing.park(car, { wake: none,
   owner: 'break' }) (it never leaves; recycled). Hazards stay. PARKED const deleted.
3. Fuel stop (trafficFuel): when stop.stopped becomes true: park(car, { wake: { timer: 10-20 s
   as now } }) with gate laneFree. Wake > starting 1 s > driving: stop.out = true, indicator
   right. stop.wait countdown deleted. Pull-in and pull-out lines stay in trafficFuel.
4. Police waiting (trafficPolice putWaiting; policeWake): putWaiting calls park(car,
   { wake: { event: 'crime', rangeM: JOIN_M } }). policeWake keeps isPassedByHeat and the seat
   limit (MAX_CHASERS), sends the event; the module's starting state replaces police.wakeT and
   WAKE_S; on driving, makeChaser as now. PoliceMode 'wait' is replaced by the module's
   parked state (a police car is parked with owner 'police'); isWaitingOurs reads that.
5. AI parkers (driverPark): arrived() calls park(car, { wake: { timer: STAND_S } }) so the
   engine goes off in the bay; startBack() waits the 1 s starting state before the 'back' course
   begins; the existing controls (brake 1) are kept for the standing hold. Phases 'wait' (at
   the ring) and 'in' stay engine ON (driving).
6. Wrecks and drops (trafficDrop, slot.wreck): marked engineOff (driverless: no exhaust).
   Player car, grid, stage queue, pit box (rows 9): NOT touched. The pit box and grid are
   racing stops with the engine on. (Optional later: player parks to switch off - not planned.)
7. slot.parked (row 7) is renamed slot.spare (mechanical, own step, no behaviour change) so
   "parked" means one thing. Scenery props (row 8) are untouched.

## 5. Code deleted when it lands

- trafficBreak.PARKED, trafficParked.PARKED_INPUT (one STANDING input).
- trafficFuel stop.wait countdown; policeWake police.wakeT, WAKE_S, SEAT_WAIT_S timing and the
  'wait' PoliceMode; the isMoved/calmT/asleep code in trafficParked (moved into standing.ts).
- audioaiengines.ts: the `parked` candidate field, PARKED_SHARE, the idle branch in driveOf, the
  `parked` pool field in game/aiengines.ts (never true today).
- fuel/break/police hand-set `car.brakeLight = 0` lines (the module does it once).
- slot.parked name (renamed). ?parkedsys's own switch, once passed.
Net: roughly the same line count, but one place for the rule.

## 6. Risks

- R1 sim hash: engineOff cars get throttle 0 and (for rows 2-4) handbrake-only instead of
  brake 1 + handbrake 1. On hills it may creep. Measure: with ?parkedsys off the hash must
  be identical; on, hold a car on the Test Centre's 8 % hill start and the highway's grades.
  A [sim] tag is expected when it becomes default (CLAUDE.md commit tags).
- R2 one flag, many readers: a missed reader leaves smoke or sound. Mitigation: a test that
  walks every park() user and asserts no exhaust puff and no voice while engineOff (rule 12).
- R3 possession (row 1): a bay car is a TrafficVehicle, an AI racer is a GameCar. Turning one
  into the other, or giving the traffic body a driver, is the riskiest step. Needs the stuck
  watch, order, labels, the learner loops and renderhash checked. If too heavy: the driver
  drives the traffic body directly through the existing driverPark with no GameCar. Decide
  after step 4 is measured. This step is its own owner OK.
- R4 starting beat: 1 s of held car before a police chase or a pull-out. Police already waits
  1 s, so the same. At the pumps it adds 1 s to a 10-20 s stop. There is NO start-up sound
  asset in assets/sound (searched), so "starting" is silent unless the owner wants one made
  (a separate ask).
- R5 lights off at night changes the picture of every parked and stopped car (renderhash [look]).
- R6 damaged parked cars still steam. If the owner wants a hit parked car fully quiet, say so.
- R7 the dmg gate in render.ts hides smoke of undamaged cars today; engineOff must not be
  confused with it. Both stay: undamaged cars (no engT) never smoked and still do not.
- R8 pit-box and grid cars not covered: engine runs there on purpose; if the owner wants a
  grid car silent before the start, that is a separate change.

## 7. Build order, each step behind ONE switch: ?parkedsys

Off = today's game, byte for byte (hash check each step). Each step is tested before the next.

1. FLAG + READERS. car.engineOff; gates in emitEngineSmoke, aiengines, the throttle read, the
   lights line, STANDING input. Nothing sets it yet except Test Centre bay cars. Test: hit a
   bay car at 20 / 40 km/h: puffs counted over 10 s are 0; shoved by its mass as
   before; no throttle.
2. MODULE. ai/standing.ts (states, Wake data, step). Move trafficParked's sleep logic in.
   Test: bay car sleeps/wakes as before (the tcpark checks); hash off identical.
3. HIGHWAY: breakdown, wreck, police waiting (event wake, starting 1 s). Test: police wake
   rate and timing identical (the 11-15 passes), no puffs from stopped cars.
4. FUEL STOP: timer wake, starting beat, drive away. Test: 25 pulled-in cars, all leave.
5. AI PARKER: engine off in the bay, on 1 s before backing out. Test: 12 seeds, parks as today.
6. WAKE BY REQUEST (possession, R3). Own owner OK first.
7. CLEAN UP: delete the old paths (section 5), rename slot.parked, testlist entry, owner pass,
   then make it the default and remove the switch.
The step-1-to-5 measures run on every road and start type (CLAUDE: test the obvious): highway
day and night, Test Centre, a stage start queue, a circuit grid.

## 8. Questions for the owner

1. Lights on a parked car: none (my pick) or dim side lights?
2. A hit parked car that was damaged: still steams (my pick) or fully silent?
3. Silent "engine starts" 1 s beat, or do you want a start-up sound made?
4. Test Centre parked cars leaving by AI request (R3): build in this job or after the switch
   is passed?

## 9. Build log (steps 1-5 built 12-14, ?parkedsys, not merged)

Foreman decisions: parked lights NONE; damage steam and smoke stay, exhaust / backfire / pops
stop; the start is a silent 1 s beat; wake-by-request (step 6) only after 1-5 are clean, in its
own commit. Built: ai/standing.ts (parkCar, wakeCar, tickStanding, releaseCar, markDead,
standingInput), car.engineOff (cleared by reset), readers in render/enginesmoke.ts,
physics/powertrain.ts (the throttle lock), game/aiengines.ts, game/sim.ts (lights). Users moved:
trafficParked (bay cars), trafficBreak, trafficFuel, trafficPolice + policeWake, driverPark,
wrecks and drops. Old paths stay until the owner passes it (step 7), each behind
FIX.parkedsys.

MEASURED (scripts in tools/scratch; ON = ?parkedsys=1):
- The bug (_parkedhit.mjs, bay car hit at 20 / 40 km/h, 10 s of frames): road-level exhaust
  puffs 23 -> 0, backfires 0, throttle 0, engineOff true; shoved 2.31 / 9.82 m both ways.
- Slope hold (_parkedcreep.mjs, 60 s): handbrake alone 0 m to 6 %, 3.4-6.0 m at 7 %, 5-10 m at
  10 %; brake + handbrake 2.2-3.0 m at 7 %, 3-4 m at 10 %. So standingInput adds the brake when the
  slope pulls over 5 % of the weight. The flat keeps the handbrake alone (bay cars shove as before).
- Highway (_parkedhw.mjs, dual + motorway, 3 seeds, 10 km): every breakdown (15 of 15), every
  pump car and every waiting police car had engineOff on; hazards still on on all breakdowns;
  wrecks engine off (2 of 2); no engine-off car moved over 1 m/s.
- Fuel stop (_parkedhw.mjs, player at 18 km/h, lane 1): seed 13 stopped-to-out 12.3 s both ways
  (0.0 s over its drawn wait both); seed 7 17.0 s off, 18.0 s on (different car: the stop dice
  diverge after the first contact between a stopped car and a car behind it, see below).
- Police (_parkedwake.mjs, a waiting car, one star): seed 11, engine off while it waits, on the
  step the driver passes, chase 1.01 s after passing: the same 1.01 s as off. Seed 4242: chased
  before it was passed, off and on alike.
- Divergence of the dice: with the switch ON a stopped breakdown on the flat is held by the
  handbrake alone (it was brake + handbrake), so a car touching it shoves it a little more; in
  seed 13 the first difference is at 176.75 s, a pulling-over car's speed 0.13 against 0.12 m/s;
  breakdown counts after it differ (3 vs 1, 2 vs 1). Not a bug; it is the contact response.
- AI parker (_tcpark.mjs, 5 seeds x 420 s, 4 AI): attempted 34, completed 27, rejoined 20, stuck 0,
  seconds to park 85 mean, contacts with parked cars 0, both ways; engine off in 95.2 % of the
  steps standing in a bay (the other 4.8 % is the 1 s start), never off while driving.
- Night picture (tools/scratch/_parkedshots.mjs, ?night=0.85, Test Centre): off, a parked car's
  headlight beam lights the bays in front of it; on, the bays are dark.
- Checks: tsc, lint 0, thumbcheck 101 of 101, worldhash SAME, simhash SAME (switch off),
  _fmload no page errors at 844x390 and 390x844 for "" and "&parkedsys=1&tcmap=1".

Not done: the dead `parked` idle path in audioaiengines.ts, the old constants and the
slot.parked rename (step 7); wake-by-request (step 6).
