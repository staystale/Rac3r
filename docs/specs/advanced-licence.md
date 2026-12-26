# The advanced licence (?advlicence=1)

Agreed 12-25: four lessons at the Test Centre, in any order: SKID CONTROL, HANDBRAKE TURNS, DRIFT
CONTROL, A NIGHT AND WET DRIVE. Free, optional, 15 rep once all four are ticked, opens nothing. A
CHECKLIST that checks you really did each one; free retries; the instructor (voice C, p270)
explains with real car-control tips. Built behind `?advlicence=1` (needs `?story&storyhub`); off,
the LICENCES row reads "COMING SOON" as before.

Code: `src/missions/advanced.ts` (the four tick readers, PURE, and THE ONE TABLE of numbers `NUM`;
marked CHOICE = the owner's to set), `advancedata.ts` (the four missions, hour and weather),
`advancedglue.ts` (reads the car, lays cones, hands cues to the instructor), `engine.ts` (goal kind
'lesson'), `instructor.ts` (`cue`, `advance`: the same manners), `instructorlines.ts` (the words),
`story/advanced.ts` (the licence and rep), `menu/advancedsheet.ts` (the checklist). Proof:
`node tools/scratch/advancedreaders.mjs` (every tick and no-tick through the real reader on the
car physics); `tools/scratch/advancedcheck.mjs` (the first measurements).

## The four lessons

Each is a test drive of its own lent car (nothing kept), a mission of the engine, restart free.
The result says what is ticked, what is not and why, and one tip that follows from what went wrong;
the next try opens with the same tip (a second miss in a row adds "THIS TAKES A FEW GOES").

1. SKID CONTROL. The wet skid pan, Truenoh AE86 (rear drive, no aids). Part 1, CATCH A SLIDE: a
   slide of 15 deg or more at over 18 km/h, then the nose back under 6 deg for 0.5 s while moving;
   a nose 70 deg off for 0.4 s is a spin (no tick). Saved when caught (mark adv1a), so a retry
   starts at the stop. Part 2, THE WET STOP: through the painted line at over 40 km/h the
   instructor says BRAKE NOW; the pedal over half within 1.0 s, round the marker cone, stopped
   short of the five-cone barrier; a cone knocked, a late pedal or going through fails. The AE86
   has no ABS: lock the fronts and it will not steer, so let go to steer (the tip). Real-road tips:
   brake firmly, steer, if the wheels lock let go; wet roads need at least double the gap (a road
   rule: the game's own wet stop is 1.4 times the dry).
2. HANDBRAKE TURNS. The dry apron, AE86. Pull the handbrake (input over half, over 22 km/h),
   the heading turns 140 to 270 deg and the car moves back the way it came at over 11 km/h within
   9 s of the pull. A turn over 270 deg (spun) or stalling part way: no tick. Tip: the handbrake
   locks the REAR wheels; on a real road that is a skid, so counter-steer and ease the throttle.
3. DRIFT CONTROL. The DRY apron of the coned course (ring centre 165,117), Nissun Sylvya S13 (stock, no
   aids), an island of 8 cones (radius 10) and a fence of 12 (radius 22), the lane between at radius 16.
   (Not the pan: see "The ground" below.) A slide (15 deg or more, over 30 km/h) held in ONE chain
   of at least 4 s (links of 0.6 s as `driftScore`), under slide for at least 60 % of the time
   since it began, round the island 300 deg, at most 5 of the 20 cones down, never spun (70 deg
   off the travel at over 3 m/s for 1.5 s, or stalled for 1.5 s). Tips: look where you want to go,
   counter-steer, ease the throttle; for understeer ease off; slow in, fast out.
4. A NIGHT AND WET DRIVE. 23:00 in the rain, school car (Kiya Pickanto), from the spine to Park
   Street and east to a dark parked car. Lights on within 5 s and kept on (over 1.5 s off in all
   fails; none at all fails at the stop); at the lamps' reach (32 m before the car) no faster
   than 49 km/h (30 mph: the measured speed that stops inside the lamps on wet road with a second
   to react); stop with the nose 1 to 14 m behind the car; any contact or RESET fails. Tip: never
   drive faster than you can stop inside what your lights show.

## The ground (why the pan is not enough for the drift)

Measured in the real game, per sim step (tools/scratch/n25-advanced-run.mjs prints the surface, its mu,
each wheel's ground, wetness, rain, tyre temperatures, mods and aids once a second): the Test Centre's
pan is PUDDLE (mu 0.58) where the tyres have not been, and TARMAC (mu 0.94) where they have: the tyres
dry the lines they run. Weather dry and rain 0 under the car; tyres warm from 20 to about 70 deg C in
15 s. The earlier node checks drove a uniform "wet" surface (mu 0.72) on a bare car. Now the node check
(tools/scratch/advancedreaders.mjs) builds the car as the game does (tools/scratch/advancedcond.mjs: tyre,
levels, mods and faults, the same as launchSession; the speeds in 5 s match the bare car) and drives
PUDDLE (0.58) on the pan, DAMP tarmac (0.72) in the rain, dry tarmac (0.94) on the aprons. Results:
lesson 1 (slide and stop) ticks on puddle; lesson 4 ticks on damp road; lesson 3 did NOT tick on puddle
with the game's own slide controller at any speed from 7 to 12 m/s (best chain 1.8 s of 4), with the
drift build or the stock car, but ticks on dry tarmac at radius 16 and 10 m/s (6.4 s chain). So the drift
lesson runs on the dry apron. A pan that stays wet the whole way round would need the level's pan to be a
cover that tyres do not dry (a level change: not made).

## Measured (first run, tools/scratch/advancedcheck.mjs; wet = uniform mu 0.72, bare car)

School car at 48.3 km/h on the wet: stop 17.2 m (dry 12.4 m, x1.38); with 1 s to react 30.6 m. AE86
without ABS, fronts locked: 0.2 m sideways in the stop; letting go when they lock: 10.3 m.
Lamps reach 32 m; fastest speed that stops inside them with 1 s to react: 55 km/h dry, 49 km/h wet.
S13 on the wet pan at 10 m/s: a held 26 deg slide gave a 6.2 s chain, 9.2 s of slide, 340 deg round.

## In the real game, per sim step (tools/scratch/n25-advanced-run.mjs, PC, 0 page errors)

The drivers (tools/scratch/advdrivers.mjs, the same file the node check uses) steer once per physics step
(the game's input is an object whose fields are read by the physics each step: 2846 control steps over
247 frames), not once per frame. Ticked in the real game: 1 SKID CONTROL (slide caught, wet stop,
STOPPED AND STEERED), 2 HANDBRAKE TURNS (239 deg), 3 DRIFT CONTROL (9.0 s chain, 300 deg; it took the
sixth try of six speeds and aims: the slide controller is brittle, the node run of the same setting
lost it), 4 NIGHT AND WET DRIVE (37 km/h at the lamps' reach, stopped behind the car). The wet stop's
rolling start and the drift ring's are set up by the script (the pan and ring are too short to
build the speed from rest).

## Voice clips (38, voice C)

The words are in `INSTRUCTOR_LINES` (ideas `adv...` and `brakeNow`), so `node tools/instructorlines.mjs
instructor` lists them with the rest; the list to record, numbered, is
`assets/instructor/advanced-todo.json`. The manifest lists only clips that exist: a line with no
clip is text only, with no error.

## Open

The CHOICE numbers (the table) want the phone test; the drift chain was set at 4 s because a person
on a phone has to do it. The robot that proved it is the game's own slide controller.
