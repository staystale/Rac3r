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

1. SKID CONTROL. The wet skid pan and the dry road that leads to it, Truenoh AE86 (rear drive, no ABS). The
   car starts AT REST at the top of the pan's access road (x -100, y 4, nose south). Two parts, either first,
   both ticked is the lesson (each part ticked is kept in the save, adv1a the slide, adv1b the stop).
   THE WET STOP: the road is dry for 51 m (the AE86 needs 28 m from rest to 45 km/h on dry ground, measured by
   tools/scratch/advrunup.mjs; on puddle it needs 85 m, so the run must be on the road); the painted line is
   at y 58, just inside the pan's edge (y 55), 54 m of run. Through the line at over 40 km/h and the
   instructor says BRAKE NOW; the pedal over half within 1.0 s, round the marker cone (y 78), stopped short of
   the five-cone barrier (y 100). Through the line too slowly is no fail: the instructor says TOO SLOW,
   GO ROUND AND DOWN THE ROAD AGAIN, and the run goes on (tested from rest with controls only, including
   reversing up the road). A cone knocked, a late pedal or going through fails. CATCH A SLIDE: anywhere on the
   pan: a slide of 15 deg or more at over 18 km/h, then the nose back under 6 deg for 0.5 s while moving; a
   nose 70 deg off for 0.4 s is a spin. Braking for the stop does not count as a slide. If the slide comes
   first the instructor says UP THE ROAD, TURN ROUND, THEN DOWN THROUGH THE LINE. The AE86 has no ABS:
   lock the fronts and it will not steer, so let go to steer (the tip). Road tips: brake firmly, steer,
   if the wheels lock let go; wet roads need at least double the gap (a road rule: the game's own wet stop is
   1.4 times the dry).
2. HANDBRAKE TURNS. The dry apron, AE86. Pull the handbrake (input over half, over 22 km/h),
   the heading turns 140 to 270 deg and the car moves back the way it came at over 11 km/h within
   9 s of the pull. A turn over 270 deg (spun) or stalling part way: no tick. Tip: the handbrake
   locks the REAR wheels; on a real road that is a skid, so counter-steer and ease the throttle.
3. DRIFT CONTROL. The DRY apron of the coned course (ring centre 165,117), Nissun Sylvya S13 (stock, no
   aids), an island of 8 cones (radius 10) and a fence of 12 (radius 22), the lane between at radius 16.
   (Not the pan: see "The ground" below.) From rest at its own start, the S13 on the ring's east point. A slide (15 deg or more, over 30 km/h) held in ONE chain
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

## Voice clips (voice C)

The words are in `INSTRUCTOR_LINES` (ideas `adv...` and `brakeNow`), so `node tools/instructorlines.mjs
instructor` lists them with the rest; `tools/pacevoice-render.py --lines` records the missing ones. Every
cue has 2 or 3 wordings (list: docs/specs/voice-lines.md, made by `node tools/voicelinescheck.mjs --page`);
missions/wording.ts picks one; a cue uses all of its wordings before one comes again. A miss's tip is said
as its sheet comes up, not at the next start. `node tools/voicelinescheck.mjs` fails when a
cue has one wording, a wording no clip, a clip no wording, two wordings differ in a number or a side, or
a tip speaks another limit than the rule. A mission loads only its own set of clips (`VoiceSet`).

## Open

The CHOICE numbers (the table) want the phone test; the drift chain was set at 4 s because a person
on a phone has to do it. The robot that proved it is the game's own slide controller.

## The rebuilt lessons (?advlessons2, needs ?advlicence; off = everything above as it was)

Owner 12-26: each lesson says first, simply, in steps, how the car should END UP; the teacher then
coaches by what the car does (feather the throttle, how to start a drift, POWER POWER, TURN MORE,
STEER INTO IT MORE, GET THE BACK OUT, COUNTER STEER); never two lines over each other. Code:
`lessons2.ts` (entry), `lessonskid / lessonbox / lessondrift / lessonnight.ts` (the four PURE readers),
`lessoncore.ts` (cues, the fail table), `lessonlay.ts` (where things are), `lessonlines.ts` (the words),
`lessonbrief.ts` (the prompt as data: `Mission.brief`, also the first-time cards, `cards.ts`).
The numbers are in `NUM` (advanced.ts), those marked L1_ to L4_. Each lesson state is built whole by
`newLessonTwo()`, so a lesson put back to its start runs as new. Voice: role instructor (voice C).

1. SKID CONTROL: AE86 from rest at the top of the pan's road (x -100, y 4). Measured
   (tools/scratch/n27-measure.mjs): 40 mph after 56 m on dry road; from 40 mph the stop is 44 m on the
   puddle, 33 m damp, 30 m dry. So: the white line y 58 (54 m of run), the cone y 82, the barrier y 122
   (64 m past the line). Brake AFTER the line (before it, over 8 m/s, fails), at least 34 mph at the line,
   the pedal within 1 s of it, round the cone, stop short of the barrier; then two caught slides.
2. HANDBRAKE TURNS: a coned box on the dry apron, 12 m gate (x 46), pull line x 58, back x 100, 44 m
   wide (the AE86's turn is big: measured 20 to 25 m on and 20 to 30 m sideways). In at 21 mph or more,
   LEFT first then RIGHT, each a turn of 120 to 300 deg and out of the same gate nose first; a turn
   round outside between; the clock.
3. DRIFT CONTROL: ring centre (165,117), island r 11 (9 cones), lane r 19, fence r 27 (16 cones), a slide
   from 40 km/h, 4 s in a row, 300 deg round, 7 of 25 cones may fall.
4. NIGHT AND WET: 518 m of the Test Centre's roads, left lane: the spine south, left along Park Street
   (six cones to weave in two places), north up the east side, the east roundabout first exit, west over
   the hill, the centre roundabout first exit, south to the box. The game's own driver (autodrive on the
   damp road) does it in 45.3 s; the limit is 1.15 times that.

### How a fail is said, and coaching for what is half right

- `LESSON_FAILS` (lessoncore.ts) is the one table of the ways a lesson fails: the rule in plain words, its
  limit from `NUM`, the tip. The goal card writes "rule, limit", the end sheet "rule, what you did, limit"
  (`failText`), and the tip that opens the next try names the same rule first, then the fix.
- Tips named `lesHalf...` replace the way's own tip when part of the try was right (nearly the speed, braked
  well but did not steer, one slide caught, a good turn but no gas, the slide nearly long enough).
- Cues named `lesNear...` coach while driving on the half that is missing. The instructor says one only when
  he is free, within 1.2 s of the moment, never over another line, at most one every 8 s
  (`COACH_GAP_S`), and nothing when it goes well.
- `node tools/lessoncuecheck.mjs --runs` drives the lent cars well, half well and badly in each lesson and
  prints a row per cue: how it was set off, asked, said.
