# The advanced licence: a plan (nothing built; for the owner's yes)

Sources: NOTES 12-21 LICENCES, 12-25 AFTERNOON (3), 12-25 ARDS INSTRUCTOR, 12-25 ADVANCED LICENCE;
TODO "ADVANCED LICENCE". Proof: `node tools/scratch/advancedcheck.mjs [drift|handbrake|wet|night]`.
Every number marked CHOICE is the owner's to set.

## What is agreed

A CHECKLIST of skills in the Test Centre, not a test. Each is ticked only when really done. Retries
free and encouraged. The instructor (voice C, p270) speaks, with cues that follow your driving. Real
car-control tips that work in the game and on a real road. Free, optional, a rep bonus, opens
nothing. Listed in LICENCES today as "ADVANCED LICENCE - NIGHT / WET / HANDBRAKE - COMING SOON".

THE FOURTH LESSON IS NOT WRITTEN IN THE NOTES (they say "night, wet, handbrake turns ..."). This plan
reads the four as NIGHT, WET, HANDBRAKE TURN and CONTROL A DRIFT (the drift tick is the one the
owner described in words). See open question 1.

## What exists, and what is missing

| Need | Exists (file) | Missing |
|---|---|---|
| A wet place | the wet SKID PAN: centre (-100, 95), radius 40, mu 0.72, rings at 12/26/40 (`world/levels/tcareas.ts` SKID_PAN, `testcentre.ts` header) | cones on it |
| A dry apron | the pan's tarmac apron, the forecourt, car parks (tcareas.ts) | a marked run-in strip |
| Night / rain per mission | `launch(..., { time: hour, weather: {mode:'rain'\|'heavy', season} })` (`game/state.ts` LaunchOpts, `menuflow.ts` 393); the ARDS sheet passes `time` already | a mission carrying its own hour and weather |
| Is it dark | `headlightsWanted()` (darkness >= 0.35, `world/daylight.ts`); `car.lightsOn` is the player's LIGHTS button; the examiner's "put your lights on" (`ExaminerLine.needsLights`, `engine.ts` 443) | nothing for night driving beyond that |
| Dark obstacles | parked cars with engine and lights off (`ai/trafficParked.ts`, `engine.ts` stoppedCars); lamps reach 32 m (`render/lamptypes.ts`) | a placed unlit obstacle for the lesson |
| Cones | `game.cones` loose cones, `ardscones.ts` (counts only cones YOU hit, stands them up again), `rules.cones` and `ConeSpot` | cones laid on a ring, counted per run |
| Slip angle / drift | `ai/driftRun.ts` readDriftCar (angle, spun, edge), RULES (spin 70 deg off the travel, over 3 m/s, 1.5 s); `ai/driftScore.ts` (slide from 15 deg, link gap 0.6 s); `slipDegOf` (`instructorplan.ts`, used by the instructor) | an orbit reader for the pan |
| Spin detection | RULES.spinRad/spinMs/spinS (driftRun.ts) | - |
| Handbrake input | `game.in`; `car.handbrake`; `hbAfter` | a half-turn reader |
| Wheel lock / ABS | `car.t.lockedF/lockedR`, `car.t.absWorking` (`vehicle.ts` telemetry) | a stop reader |
| Contact | `car.dmgHits` (`rules.contact`) | - |
| Instructor | `missions/instructor.ts` (cue logic, one cue at a time, cooldowns, TTL), `instructorlines.ts` (words as data, clip id = slug + hash of the text), `instructorvoice.ts` (clips by `assets/instructor/manifest.json`, silent when no clip), `instructorglue.ts` (samples; only for `mission.lent`), the box title INSTRUCTOR (`engine.ts` examinerTitle) | lesson cues (the existing ones read the AI's speed plan on a racing line; the pan and the strips have none) |
| Ghost / hint | `ghostrun.ts` exists for laps; guide cards `MISSION_RULES` (`cards.ts`) | not needed; the instructor does it |
| Licence and rep | `save.licences` already lists 'advanced' (`story/save.ts`); `story/ards.ts` is the pattern (marks in `save.done`, rep bonus once) | the ticks as marks, the rep bonus |
| The row | `storyscreens.ts` showLicences, "ADVANCED LICENCE ... COMING SOON" | the list of four ticks |
| Mission shape | `Mission` data + engine (`missions/types.ts`); `lent` means the car starts where the level's grid puts it | a lent car WITH a start (the engine resets only non-lent missions); an `instructor: true` flag so a lesson (not `lent`) gets the INSTRUCTOR box and voice |

Small honest gap: the engine's one goal kinds are stop, lap, steps. The four ticks are each a new
goal reader (small, pure, in `missions/advanced.ts`), not a second engine.

## The four lessons

Lent cars, no cost, nothing kept (as the ARDS test). Cones are the game's own.

### 1. NIGHT

- Place: the ring's top straight at night (hour 23), the dark obstacle round the first bend.
- Car: Kiya Pickanto (the school car, ABS), the lamps reach 32 m.
- Conditions: time 23, dry.
- TICK: LIGHTS on (`car.lightsOn`) within 5 s of the start and kept on, AND you reach a parked
  car with no lights (engine off) with no hit (`car.dmgHits` unchanged) and come to a stop short of
  it. Measured: with 1 s to react, a dark object appears at 32 m and a school-car stop from
  56 km/h needs 32 m dry (HIT), 55 km/h (34 mph) is the fastest that fits; on a wet night 49 km/h
  (30 mph). Under 48 km/h (the Test Centre's 30 mph) every approach fits. No speed number is
  judged: the obstacle is.
- NO TICK: lights off (the instructor says so and does not count the run), a hit, or sailing past
  without stopping.
- Cues: start "LIGHTS ON FIRST, THEN PULL AWAY." / lights off after 5 s "LIGHTS. TAP LIGHTS." / speed
  over 55 km/h with the obstacle not yet seen, "YOU CAN ONLY STOP INSIDE YOUR LIGHTS. EASE OFF." /
  brake pedal on at the sight of it, nothing (let him drive) / success "STOPPED IN YOUR LIGHTS. THAT'S
  THE RULE." / a hit "THERE WAS A CAR THERE. SLOWER, SO YOU CAN STOP IN YOUR LIGHTS. AGAIN." (TIP).
- Real-road tip: never drive faster than you can stop in the distance you can see by your lights.

### 2. WET

- Place: the pan's apron (dry) run-in onto the wet pan, a straight, a barrier of cones.
- Car: Kiya Pickanto (ABS). Weather: rain (the pan is wet tarmac, mu 0.72).
- Event: drive at about 30 mph; at a hidden line a gate "lights" (the world already has painted
  gates); stand on the brake and stop before the cones, steering round a marker cone while
  braking.
- TICK: the pedal down within 1.0 s (CHOICE) of the signal, stopped (< 1 km/h) short of the cones,
  no hit; the steer-round cone cleared when it is there.
- Measured (school car, 48.3 km/h): dry 12.4 m, wet 17.2 m (x1.38); with 1 s to react 25.8 m dry,
  30.6 m wet. At 64 km/h: 21.5 / 29.6 m. ABS worked for 2.4 s with no locked wheel, and the car
  steered while braking (6.5 m sideways in the stop). NOT in the game: the wet is 1.4 times the dry,
  not twice (the real-road rule of "at least double the gap" is the safe one: worn tyres, standing
  water, a cold road).
- NO TICK: late pedal, a hit, over the cones, or releasing the brake early (pedal under half
  while still over 20 km/h, CHOICE).
- Cues: start "IT'S WET. EVERYTHING TAKES LONGER." / over 55 km/h on the run-in "SMOOTH. LESS SPEED,
  MORE ROOM." / the pedal late "BRAKE NOW. FIRM." / success "STOPPED. THAT WAS A LONG WAY ON WET
  ROAD, WASN'T IT?" / a miss "TOO LONG. HALF AGAIN AS FAR ON WET, AT LEAST. AGAIN."
- Real-road tips: wet stopping distance at least double, leave a four-second gap; brake firmly and
  steer (ABS buzz is normal); if the wheels lock (no ABS, game car with none) RELEASE the brake to
  steer again. Measured in the AE86 (no ABS): full pedal and full lock = 0.2 m sideways, wheels
  locked 3.0 s; released when the fronts lock: 10.3 m sideways. So the tip holds in the game.

### 3. HANDBRAKE TURN

- Place: the dry apron beside the pan, a 40 m run-in between cones, markers at the turn.
- Car: Truenoh AE86 (rear drive, no aids). Dry.
- TICK: handbrake pulled (input > 0.5), the heading turns 140 to 270 degrees (CHOICE; the turn is
  very sensitive to speed and when you counter-steer), and the car is moving back the way it came
  at over 3 m/s within 7 s of the pull, no hit. A turn over 270 degrees (spun) or the handbrake never
  pulled: no tick.
- Measured (dry, AE86): 60 km/h, 0.5 s pull: 195 deg TICK; 40 km/h: 262 deg TICK; 50 km/h: 229 deg
  TICK; 30 km/h: 79 deg (not round); a 0.15 s tap at 50 km/h: 24 deg; lock with no handbrake: 61 deg;
  never counter-steering: 435 deg (spun).
- Cues: run-in "BRING IT UP TO ABOUT 40. THEN LOCK AND PULL." / not round "YOU NEED MORE SPEED AND A
  LONGER PULL." / a spin "HANDS BACK ON THE WHEEL. COUNTER-STEER, THEN GET ON THE THROTTLE." /
  success "THERE IT IS. NOW YOU KNOW WHAT THE HANDBRAKE DOES."
- Real-road tip: the handbrake locks the REAR wheels, so on a real road it only ever means a
  skid; use it to park. In a skid, look where you want to go, steer into it (counter-steer) and
  ease the throttle off.

### 4. CONTROL A DRIFT

- Place: the wet pan, an island of 8 cones at radius 18 and a fence of 12 at radius 34, so a lane
  of 16 m round the painted 26 m ring.
- Car: Nissun Sylvya S13 (drift-s13, rear drive, no aids, stock levels). Wet.
- TICK: round the island at least 300 degrees (CHOICE) with a slide (15 deg or more, the drift
  events' own `ANGLE_MIN`, at 30 km/h or more) held in one chain of at least 6 s (CHOICE, links of
  0.6 s or less as `driftScore`), under slide for at least 60 % of the orbit (CHOICE), never spun
  (70 deg off the travel, over 3 m/s, 1.5 s: `driftRun` RULES), and at most a quarter of the cones
  (5 of 20, CHOICE) down. Cones that are all down or a spin: no tick.
- Measured (S13, 10 m/s on the 26 m ring, the game's own slide controller): aim 26 deg: TICK (slide 9.2
  s, best chain 6.2 s, peak 36 deg, 340 deg round, 3 cones down); aim 17 deg: chain 4.5 s, 48 %: no
  tick; 12 m/s: leaves the pan; gripping: peak 11 deg, no slide; full lock and throttle: 79 deg,
  spun. The AE86 on the same pan holds chains of only 3-4 s at best, so the drift car is lent.
- Cues: start "WET PAN. STEADY ROUND, THEN LET THE BACK STEP OUT." / grip only after 6 s "MORE
  THROTTLE. LET IT SLIDE." / over 60 deg "TOO FAR. EASE OFF THE THROTTLE AND STEER WITH IT." / a
  cone "MIND THE CONES." / held for 3 s "THAT'S IT. HOLD IT." / success "THAT'S A DRIFT. YOU HELD
  IT." / a spin "YOU LOST IT. LOOK WHERE YOU WANT TO GO AND AGAIN."
- Real-road tip: counter-steer and ease the throttle for oversteer; look where you want to go, not
  at what you are afraid of; for understeer (the front pushing wide) ease off, do not add lock;
  slow in, fast out.

### Retry and praise (all four)

- One failed try: its own TIP line (above). Two or three in a row: "THIS TAKES A FEW GOES. TAKE A
  BREATH." The ticks stay once ticked. The whole list done: "THAT'S THE LOT. DRIVE SAFELY OUT THERE."
  and the rep bonus (licence row ticked).
- Manners as the ARDS instructor: one cue at a time, a 5 s gap, a cooldown per idea, nothing late.

## Build plan (each step on a ?advlicence switch, testlist entry, TODO line)

1. Data: four missions (`missions/advancedata.ts`: level, car, start, hour, weather, cone spots);
   `lesson` and `instructor` fields on `Mission`; a lent car that also gets a start.
2. Readers, pure (`missions/advanced.ts`): the four ticks above, fed the car each step; unit-tested
   by `tools/scratch/advancedcheck.mjs` shape. Cones: the ARDS cone code generalised (ring layout).
3. Launch: hour and weather on `launch`; the instructor box and voice for these missions
   (`instructorglue.ts` uses `lent`; take `instructor`).
4. Cues: a lesson-cue set beside `instructor.ts` (same manners, new ideas and detectors: slip,
   steer, lights, speed, pedal); lines in `instructorlines.ts`.
5. The licence list: a checklist screen (four ticks, try again), `story/advanced.ts` (marks in
   `save.done`, rep bonus once), the row in LICENCES.
6. Voice: record the clips below with `tools/pacevoice-render.py --lines` (voice C), add to the manifest.
7. Phone test; measure the drift and handbrake windows with a human (the numbers marked CHOICE).

## Voice clips to record (voice C, p270; the clip name is the text's hash, so a changed word is a new clip)

1 LIGHTS ON FIRST, THEN PULL AWAY. 2 LIGHTS. TAP LIGHTS. 3 YOU CAN ONLY STOP INSIDE YOUR LIGHTS. EASE
OFF. 4 STOPPED IN YOUR LIGHTS. THAT'S THE RULE. 5 THERE WAS A CAR THERE. SLOWER, SO YOU CAN STOP IN
YOUR LIGHTS. AGAIN. 6 IT'S WET. EVERYTHING TAKES LONGER. 7 SMOOTH. LESS SPEED, MORE ROOM. 8 BRAKE NOW.
FIRM. 9 STOPPED. THAT WAS A LONG WAY ON WET ROAD, WASN'T IT? 10 TOO LONG. HALF AGAIN AS FAR ON WET,
AT LEAST. AGAIN. 11 BRING IT UP TO ABOUT 40. THEN LOCK AND PULL. 12 YOU NEED MORE SPEED AND A LONGER
PULL. 13 HANDS BACK ON THE WHEEL. COUNTER-STEER, THEN GET ON THE THROTTLE. 14 THERE IT IS. NOW YOU KNOW
WHAT THE HANDBRAKE DOES. 15 WET PAN. STEADY ROUND, THEN LET THE BACK STEP OUT. 16 MORE THROTTLE. LET IT
SLIDE. 17 TOO FAR. EASE OFF THE THROTTLE AND STEER WITH IT. 18 THAT'S IT. HOLD IT. 19 THAT'S A DRIFT.
YOU HELD IT. 20 YOU LOST IT. LOOK WHERE YOU WANT TO GO AND AGAIN. 21 THIS TAKES A FEW GOES. TAKE A
BREATH. 22 THAT'S THE LOT. DRIVE SAFELY OUT THERE. (Existing clips reused: MIND THE CONES, and the
instructor's praise and cone lines.)

## Open questions (each with a recommendation)

1. The fourth lesson: the notes name night, wet, handbrake and (as a tick) control a drift. Is that
   the four, or is the fourth something else (an emergency stop, a skid recovery)? Rec: the four as
   written here; an emergency stop is already inside WET.
2. How hard is the drift tick (6 s chain, 60 % of the orbit, 300 degrees, at most a quarter of the
   cones)? Rec: start there, but loosen to a 4 s chain if the phone test shows a human cannot hold
   it; measured only by the game's own controller so far.
3. Rep bonus: TODO says 15 (ARDS 25), and the wet "double the gap" tip is not what the game does
   (1.4 times). Rec: 15 rep once all four are ticked; keep the tip as a real-road rule, and say in
   the tip "at least double" while the cones make you feel it.
