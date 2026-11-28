# RAC3R - open work

Only what still needs looking at: what is on the phone now, what is being built, what is open.
Finished work (passed, defaulted, dropped, superseded, with its measured numbers and the owner's
verdicts) is in `TODO-DONE.md` and git; the owner's rules, decisions and lessons are in `NOTES.md`.

## 1. UNDER TEST (on the phone now)

The live list is `src/core/fixes.ts` FIX (a switch there = under test) and `src/testlist.ts`. Each
build's full record (what was built, every number) is in `TODO-DONE.md` under its round.

The 11-11 round (14 entries, 11 switches) passed 11-12, and the performance round (carcache,
carcull, the texture warm-up) and the stadium crossovers passed 11-12 ("mostly pass"), their
records in `TODO-DONE.md` (PASSED 11-12). ?underskin (the damage look), ?carparts (steps 1-6:
each car's own crash parts) and ?carshade (every closed car shaded) PASSED 11-17, the default
(TODO-DONE, PASSED 11-17, THE PASS BATCH 4). ?dmgmore (the rolled cars, dragging) PASSED 11-17, the default (TODO-DONE, PASSED 11-17, MORE DAMAGE).
?dmgmore2, ?marktrack, ?scanyah (the tractor) and ?tipping PASSED 11-17, the default (TODO-DONE). On the phone
now: nothing until the Scanyah trailer (?trailer) lands.
?resetclean (bugs 1 + 2, the reset) and ?lamps (bug 5, the headlights) PASSED 11-21, the
default (TODO-DONE, PASSED 11-21, RESET CLEAN AND LAMPS).
?trailer, ?boxhold and ?gridlen PASSED 11-21, the default (TODO-DONE, PASSED 11-21, THE
TRAILER, BOXHOLD, GRIDLEN).
?fpshud, ?marksage (tyre marks on big levels), ?blighty and ?flagfix PASSED 11-21, the default (TODO-DONE,
PASSED 11-21, FPS ROW, MARKS, BLIGHTY, THE FLAG).
(Their records: TODO-DONE, PASSED 11-17, THE TRACTOR AND THE TWO-WHEEL STATE; and MORE DAMAGE 2 AND
MARK TRACK.)

## 2. BEING BUILT

- LOADING, STEP 1: THE VENUE BUILD (owner 11-10 item 13; "yes if it helps"): ?venuegrid - the
  venue builders' near-scans read grids (world/thinggrid.ts, polybands.ts; zones.ts laneAt;
  venuesite.ts nearArmco by number). worldhash SAME on and off. MEASURED: node build, every level,
  laptop: 35.7 -> 29.5 s in all (Spa 2.05 -> 1.29 s, Snoozuka 1.37 -> 0.95, Anglesleazy 1.15 ->
  0.69, Brands 0.85 -> 0.50); the build alone in the browser at CPU x4 (tools/scratch/
  _buildab.mjs, 6 builds each, alternated): Spa 7.57 -> 4.51 s, Sillystone 6.55 -> 4.97,
  Snoozuka 3.37 -> 2.76, Brands 1.94 -> 1.71; Anglesleazy and Thruston the same. The whole page
  load at x4 swings too much to show it (Sweaty Lamb, not touched, 4.6-7.6 s). The renderer's
  floor (step 2) measured and dropped (TODO-DONE, DROPPED 11-23); next the loose cones asleep.
  Awaiting the PC proof and the phone.
- A CRASH'S DEBRIS COSTS LESS (approved 11-23): ?debrisgrid - a moving loose object (tyres,
  cones, panels) meets only the barriers with a segment near its cell (world/barriergrid.ts
  barriersNear, the cars' own, in the same order), none once the walls' reach field
  (world/reachfield.ts, built by ?reachskip's cars - never built by the debris mid-crash: that
  was a 60-65 ms step on the laptop) says no wall is in reach; the cars' resting-object list
  reused. EXACT: tools/scratch/_fieldcones.mjs (19 AI + you, 20 s, Math.random seeded by
  tools/scratch/_seedrandom.mjs - unseeded, two plain runs differ, which is what made the parts
  look inexact before) - the objects' and cars' state hash the same off and on at Brands Snatch,
  The Bird's Mess and Thruston, 2 seeds each, and with ?reachskip on and off. MEASURED (the cones
  step, laptop, Brands Snatch, 3 seeds): p99 2.92 / 2.69 / 2.86 ms -> 2.59 / 2.01 / 2.30 alone,
  1.96 / 1.64 / 1.67 with ?reachskip (that alone 2.84 / 2.55 / 3.75); worst step 4.4-4.8 ms ->
  4.0-6.9 alone, 3.0-4.7 with ?reachskip; steps over 1 ms 494 / 311 / 343 -> 415 / 264 / 372,
  305 / 211 / 242. Built; awaiting the PC proof and the phone.
- PRESCOT FREE (owner 11-23: "go: hand-clean the line and build it with Shelsley's machinery"):
  BUILT behind ?prescot, under HILL CLIMBS - the real Prescott long course (1,127 yards) from OSM
  (tools/shelsleytrace.mjs --venue prescot; the three ways fetched from the OSM API, Overpass at
  capacity): its line HAND-CLEANED (way 300949282 holds the lower climb and Ettore's loop closing
  on itself, 300949284 leaves the loop for Pardon; the club cut-through 300949283 not used; the
  loop driven right-handed) - 1028 m, 44.5 m up (EU-DEM 25 m). Built by Shelsley's builder
  (world/levels/shelsley.ts buildWoodedClimb, Shelsley's own level unchanged: the same build
  fingerprint off, curves, curves + woods), with ?climbcurves (largest shift 0.51 m; roughness p95
  0.68, 0 kinks) and ?shelsleywoods (6315 props). Ettore's loop's way in and way out pass 11.4 m
  apart (centre lines; the road 7.5 m). propcheck, barriercheck clean; the autopilot to the finish
  (102 s); frame median 17.7 ms, work median 4.3 / p99 14.5 ms. Thumbnail painted. Awaiting the
  phone test.
- SHELSLEY SQUALLS' WOODS AND ROAD ENDS (owner 11-23: "trees only next to the road"; "extend
  the road both ways out of sight"): ?shelsleywoods - the run-up and the stop zone 60 -> 250 m
  each (the valley's trees along the run-up too); past the valley's band, a jittered 10 m grid of
  trees out to the map's edge (world/levels/shelsleydress.ts shelsleyFarWoods). Trees 1093 ->
  9500, the map 639 x 964 -> 829 x 1152 m. MEASURED (tools/scratch/_spikesperf.mjs, the whole
  climb, 3600 frames, two runs each, off / on): the game's work median 6.4 / 4.7 -> 5.0 / 5.0 ms,
  p99 18.1 / 12.1 -> 11.3 / 11.9 ms; frame median 17.7-17.8 ms both; load 3.0-3.7 s both - no cost
  at game zoom (the far trees are off screen; at a 0.18 test zoom showing hundreds of them, 51 fps
  against 56). propcheck clean; the autopilot to the finish (53 s). Built; awaiting the phone test.
- SPIKES PEAK'S STONES (owner 11-23: "I can drive through the small stones now"; then on round223,
  solid ones: "small stones don't move when hit anymore?" - collidable AND movable): ?stonesolid
  reworked - the scenery stones (?spikestones) and the drops' boulders (?dropposts) are loose
  stones (world/levels/spikesdress.ts looseStones: by size the small 10 kg, the middle 60 kg or the
  500 kg boulder of cones/stones.ts, ?spikerocks' kinds), no rock props, no solids: 979 small,
  539 middle, 222 boulders with ?spikerocks' 106. Asleep untouched (cones/coneSleep.ts): the
  sim's share a frame 0.6 / 0.8 ms off -> 0.7 / 0.5 on (tools/scratch/_spikesperf.mjs, two runs
  each; the frame's own noise larger). Hit at 10 m/s (_stonehit.mjs, three each): a small one
  driven over twice, shoved 4.9 m once; a middle one 4.8-13.2 m; a boulder 5.4-6.4 m (as
  ?spikerocks' before). Built; awaiting the phone test.
- NITROUS NOOK'S MESSY ARMCO (owner 11-23): ?nnarmco (world/levels/nitrousarmco.ts, this level
  only, after the venue's edge is built): the catch fence's fold by the jump's stand taken out, an
  end trimmed back where it pokes into a lane it does not run along, and the 8 m Armco spur off a
  fork by the jump's crossing dropped (a short run joined to a fence would take its kind).
  venueaudit: fold 1 -> 0, short run 1 -> 0; the 3 "ends at a road" left are the joker's own rails
  ending at its mouths, as L.A. Lively's. Barriers 27 -> 26, Armco 2041 -> 2033 m, catch fence
  461 -> 454 m; barriercheck OK. Photos before / after. OPEN: the owner's answer on the rows
  (Armco + catch fence + bales side by side). Built; awaiting the phone test.
- RESETS NEVER ONTO ROAD NOT DRIVEN (owner 11-23, all tracks: "it then places you on the new bit of
  track, as if you'd driven there"; "resetting at the crossover places you on a different bit of
  track"): ?resetdriven (game/drivenspot.ts) - the reset's record moves only by driving, read at the
  car's level. MEASURED (tools/scratch/_resetdriven.mjs, a race, the reset spot read at the car's
  level; off -> on): Thruston cut 293 -> 407: reset at 405 -> 288; Nitrous Nook cut 344 -> 938:
  935 -> 339; Crossover Cross cut 867 -> 271: 270 -> 862 (5 m behind where it left each time);
  resets at each crossing's middle on both legs, at the jump's ground crossing and on the joker
  lane: own leg, 4-33 m behind, with and without (the crossover misplacement not reproduced by the
  tool with the switch off). aifieldcheck 3 levels x 6 AI x 3 laps: all finish, laps the same.
  Built; awaiting the phone test.
- RESET FAR BACK ON SNOTTERTON'S BIGGEST (owner 11-23: "putting me back too far"; the fix approved
  11-28): ?resetfollow, with ?resetdriven (game/drivenspot.ts followDriven). FOUND: ?resetdriven's
  record moved only to a place no further on than the car had driven + 8 m; through a tight
  hairpin the line driven is 15-20 m shorter than the centre line, the record froze for the rest
  of the race (both then grow together) - a reset 328 m back on Snotterton, an AI's record 1192 m
  behind. NOW: while the car stays on the road its record follows its place step by step (a jump of
  over 3 m a step held, as a time off the road); back on the road the place is taken within the
  car's driving + 25 m (the race's put-back cut); a held record takes the place after 100 m on the
  road. MEASURED (tools/scratch/_resetlag.mjs: a race, the AI driving you and 5 AI, 180 s, a reset
  every 30 s; ?resetdriven before -> with ?resetfollow; the record's lag behind its car, the
  worst of the 6 cars): Snotterton 1192 -> 0 m (resets 4-41 -> 4-5 m back), Brands Snatch 962 ->
  0 (one reset 688 -> all 4-6), Croughed 569 -> 0 (29 / 574 -> 4-5), Dongington 991 -> 0, Malarkey
  532 -> 0, Snotterton 100 388 -> 0, Moanaco 50 -> 0, Thruston and Knobhill 0 -> 0. Left as they
  were: a reset in Moanaco's tunnel goes back to before it (151 m, world/trackunder.ts
  clearOfUnder), and a car in the way steps the spot back (17-18 m once each). The 11-23 cuts
  (tools/scratch/_resetdriven.mjs): Thruston 293 -> 407 resets at 288 -> 288 (GAIN_MIN 60,
  APART_MAX 90), Nitrous Nook 344 -> 938 resets at 339 -> 338, Crossover Cross
  867 -> 271 at 862 -> 862; their crossings and joker the same. simhash / worldhash SAME off (and
  simhash with it on). Built; awaiting the phone test.
- THE OWNER'S LIST OF 11-21 ("digest and fit into the todo ... discuss anything needed before
  actioning"; each item gets a brief plan / the cause before any build, behind its own switch):
  BUGS
  1. RESET STUCK: after a reset the car sometimes cannot pull away - not the slippery-ground case
     (that is fine) - find it.
  2. RESET ROLLED: a reset sometimes leaves the car upside down, or keeps its momentum, after a crash.
     PASSED 11-21 (?resetclean), the default (TODO-DONE, PASSED 11-21, RESET CLEAN AND LAMPS).
  3. NO CHEQUERED FLAG at the finish (seen at Angle Sleezy); every AI race must have a finish.
     PASSED 11-21 (?flagfix), the default (TODO-DONE, PASSED 11-21, ... THE FLAG).
  4. TYRE MARKS CUT OFF in straight lines on one surface (Snoozuka, a couple of turns before the
     tunnel; other tracks too) - a ground-tile edge?
     PASSED 11-21 (?marksage), the default (TODO-DONE, PASSED 11-21, ... THE FLAG).
  5. HEADLIGHT GLOW drawn behind the lamp, on the car's own body: each car's lamps light only what
     a real one would, with their own shape and reach.
     PASSED 11-21 (?lamps), the default (TODO-DONE, PASSED 11-21, RESET CLEAN AND LAMPS).
  6. PEMBREEZY AI: odd behaviour - put back whatever the earlier "fix" changed so it drives like
     every other level; check the line for kinks, queuing, braking on straights (suspect: the
     brake-and-steer-to-avoid rule, to tune with the rest of the AI).
  AI (one phase, the AI rework / tune - the parked ?pbzline / ?driftbrake and 3e's case with it)
  7. THE AI WAITS behind traffic and the police dodge traffic better than racers - find the bug
     (fixes went in before); explain to the owner how the AI looks ahead; make it aware of other
     racers, traffic, police and angry (aggro) cars.
  8. TRAFFIC DODGES RACERS too, gently, by its drivers' skill.
  9. TUNE THE AI with the skill sliders across a range of levels: few crashes (not none), faster
     laps, real racing (rubbing, overtakes, the field moving - not a parade), first corners not
     chaos; fast cars in big packs on tight first corners crash too much now. OWNER 11-21: first-
     corner contact is OK but like real racing, not a pile-up every time; cars behind a crash weave
     and avoid it well and only sometimes add to it.
     THE OWNER'S TESTS FOR THE TUNE (11-21: "it should be possible to test and prove"), measured
     before / after on many levels, seeded, on the PC: (a) FASTER lap times; (b) crashes - mostly
     small, now and then a big one, not a pile-up every race; (c) NO random braking halfway down a
     straight (a per-car brake / lift trace on straights: zero without a real reason); (d) cars do
     not want to touch but are happy to run close (contacts down, close-running time up).
     OWNER 11-21: "we ideally want to TUNE our racer AI not change it - but do what's needed, discuss
     first as always": the sliders / numbers first; a code change only where a bug needs it, planned first.
     THE TUNE PLAN, owner yes 11-21 (?aitune, Worker A): K_BRAKE up on tarmac AND loose ("let the ai
     drivers correct" - no slow loose driving, no odd surface changes); the pedal feed-forward if
     dabbing stays; followers copy the leader's braking but still race; pile-ups by better dodging
     (faster reactions / prediction), NOT lower aggression; close-running clearance; the "why held"
     trace on the highway AND circuits. ONE BASE AI, highway-only tweaks only where essential.
     PASSED 11-22, the default (TODO-DONE, PASSED 11-22, THE AI TUNE): shared hazard awareness, the
     soft return, the steady brake pedal, the gap picker on the highway; ?aitune and ?gapcommit
     dropped; the reverse only when truly stuck - and out with room, sooner (REVERSE OUT WITH
     ROOM passed 11-22, TODO-DONE). Contact costs by kind (?contactcost) dropped 11-22;
     the slider sweep not run (owner 11-22: "I can test, no need for heavy tests atm"). GO ROUND
     EARLIER AND WIDER PASSED 11-22, the default (TODO-DONE, PASSED 11-22, GO ROUND EARLIER AND
     WIDER).
  10. ROLLING STARTS: after the GREEN the cars still move a bit uniform, as a block - each should
     race its own line from the green (owner 11-21: b). PASSED 11-21, the default (TODO-DONE,
     PASSED 11-21, THE ROLLING GREEN AND THE HIGHWAY FAN): each AI's own reaction at the green, a
     few jumping it, the start phase from the release; the highway start's slide to one lane fixed.
  11. AI HANDBRAKE use; drifting later (drift modes / tracks / events).
  FEATURES
  12. FLASHING: PASSED 11-21 (?lampflash), the default (TODO-DONE, PASSED 11-21, TRAILHEAL,
     CABGLASS, LAMPFLASH).
  13. FPS counter as a HUD-list toggle.
     PASSED 11-21 (?fpshud), the default (TODO-DONE, PASSED 11-21, ... THE FLAG).
  14. CAMERA SHAKE in crashes: it already exists (owner 11-21: "there is but it's ok let's leave it
     for now"; it may have changed since the camera keeps the player's car clear of the HUD). Parked.
  15. HIGHWAY: a city theme, Stockholm - PASSED 11-22 (?stockholm, ?keepright), the default
     (TODO-DONE, PASSED 11-22, GETAWAY STOCKHOLM, KEEP RIGHT, POLICE BY SCENERY).

- THE 11-16 QUEUE (every item owner-approved after a brief plan; details in each worker's TODO
  entry as it lands):
  - THE SCANYAH TRAILER (Worker A's joint, finished by Worker C), ?boxhold and ?gridlen PASSED
    11-21, the default (TODO-DONE, PASSED 11-21, THE TRAILER, BOXHOLD, GRIDLEN). Later trailer types:
    a flatbed with visible cargo first (owner: "I don't mind").
  - WORKER B (paused): damage items 4 and 3 passed 11-17, the default. Blighty Park
    RX and the Outer circuit: finished by Worker C 11-21 behind ?blighty=1 (3b below).
  - PIT STOPS (item 16 below): steps 1-2 PASSED 11-22, the default (TODO-DONE); step 3, FUEL, being
    built behind ?fuel. ?pbzline / ?driftbrake for the AI tune (3e). ?siren for the sound pass.

- SPEED, NEXT (owner 11-14 on PERFPASS: "Still seems to drop slightly at times / starting levels
  seems to drop / be slow"; "Pass, fix drops next"). From the phone reports (11-14, ?report=1):
  - LEVEL STARTS: the first ~5 s hold several 150-370 ms frames (Spa 25 of them): the ground and
    pictures made while driving. The LOADING SCREEN (below) does that work before the start.
  - THE FLY-IN (foreman, laptop CPU x4, tools/scratch/_flyprof.mjs, Spa): most of a fly-in frame
    is drawing every prop and loose object one by one (zoomed out: Spa's 8 000 trees and 3 329
    cones each frame; drawProps 1.76 s, drawCones 1.03 s of 4.55 s drawing), not the whole-level
    picture. See SMOOTH FLY-IN.
  - IN RACE: 0.3-0.6 % slow frames, nearly all ZOOMED OUT while new ground tiles go to the GPU.
    Measure first, then spread the uploads over frames (or paint ahead), behind its own switch.
    READ FROM THE REPORTS (foreman, 11-14 14:00-18:00, the owner's phone, 118 674 in-race frames
    after each run's first 600, the fly-ins and the phone's sleeps left out): 473 slow (0.40 %),
    329 of them 26-35 ms (one refresh missed); 72 over 50 ms (one in ~1 650 frames, ~27 s): our
    JS 32, GPU uploads 13, tiles 3, none of those 24. The one real cluster: YAS MARINA (night,
    heavy rain) - six frames of 81-299 ms DRAW (sim 5-15 ms, 2-3 uploads); Le Manky two of 39 ms
    draw. Next: what that Yas Marina draw is (night + rain + zoom), before any change.
  - MENU TAPS: the track lists' lengths and the rally stages' thumbnails PASSED 11-14 (TODO-DONE).

- THE LOADING SCREEN, THE RESTART FIX, THE SMOOTH FLY-IN and THE NIGHT FLY-IN: PASSED 11-14
  (TODO-DONE). Next on it: a LOADING BAR AT THE FIRST PAGE LOAD (owner 11-14: "There's no loading
  bar when the game first loads"): the same panel and bar from the page's first paint (index.html,
  before the code runs), filling as the code, fonts and menu thumbnails load, the blue flash, then
  the menu; behind its own switch.
- BOOT BAR (owner 11-14: "There's no loading bar when the game first loads"): PASSED 11-15 with
  the logo, the default (TODO-DONE).
- LOGO FADE (owner 11-15: no "cheap version of the logo first"): PASSED 11-15, the default
  (TODO-DONE). The test tools (navigator.webdriver) get no boot bar: they click to start at once.

- PASSED 11-15, now the default (TODO-DONE): the forest stage's build leak (and Croughed RX's
  bales), WANTED LEVEL LOST, the weather's notices on MOBILE only, the menu race's NaN, the RX
  walkthrough line. FROM IT (owner 11-15: "Seems ok yes"): the AI's wide-window read with a negative
  clock and a recovery that does not clear a NaN tyre wear - BUILT as plain guards, passed 11-15 with stopped-car avoidance
  (3a2 item 10 below).
- THE JOKER LINE ON ITS OWN ROW: PASSED 11-15, the default (TODO-DONE).
- THE AI EXTRAS (owner passed the list 11-15 morning; JOB 2, one switch each):
  2a. THE AI'S OWN PUT-BACKS BY YOUR RESET'S RULES (bug 4 Q8): BUILT behind the AI crash put-back rule (passed 11-15, the default)
  (FIX.aireset, game/ai.ts; testlist 'aireset'): a rolled AI once still and a too-injured one after
  its pause are put back as the stuck put-back is - from where it last was on the road but never
  ahead of where it is, the next spot 6 m further back while a racer is on it; on the endless road
  the hard-shoulder spot stepped back until clear of every car (you, racers, traffic). MEASURED
  (tools/scratch/_aiputback.mjs, the real game: an AI 30 m back down the run-off from its last spot
  on the road, its injury pause ended; then with that put-back's spot taken by another AI): off -
  put back 24-25.5 m AHEAD of where it was on Thruston, Knobhill RX and a forest stage, onto the
  other AI on Knobhill RX and the stage; on - 4.5-5.9 m behind, and 10.5-11.6 m behind with the spot
  taken, on no car. The endless road (twisty): a racer on the spot - on no car either way (the old
  spot already steps past racers; the traffic is the new part). In the field (tools/scratch/
  _stuckai.mjs, 180 s, seeds 1 and 2, Thruston / Brands / Knobhill RX / a stage / the twisty and
  the motorway): roll and injury put-backs 15 off, 16 on; ahead 0 / 0; onto a car 2 (the twisty)
  / 0; the stuck put-backs as before (98 / 93).
- THE GROUND AT THE ZOOM'S DENSITY + THE PC LOADING DRAW-IN, and THE HIGHWAY OFF-ROAD JERK:
  PASSED 11-15, the default (TODO-DONE).
- THE FRAME-DROP HUNT, PREP: ?gpustat=1 PASSED 11-16, the default with every ?report=1
  (TODO-DONE). The phone's numbers decide what next; nothing is changed yet.

## 3. OPEN, IN THE OWNER'S ORDER

THE ROAD TO THE FINISHED PRODUCT (owner 11-22: "that's about right"): 1 ghost + accolades (PASSED
11-22: TODO-DONE, PASSED 11-22, GHOST CARS AND ACCOLADES), the stage fixes, SPIKES PEAK; 2 PIT STOPS; 3 LOADING + PERFORMANCE (a steady 60 fps: the catch-up spike PASSED 11-22, TODO-DONE; the wins 2-6 to
measure); 4 the new
rallycross tracks + Old Wobbly; 4b 40 MORE CARS (owner 11-22: "before sound and story so it's padded
out and ready", in batches of 10; NO REPEATED CARS - a race / rally / RX / Dakar version is the road car
UPGRADED to that spec, not a second car; the EXISTING PAIRS - Saxo VTR / Saxo Max, Clio RS 200 / Clio Cup,
Fiesta / Fiesta RX and any others - MERGE into one car with upgrade paths when the upgrade system comes); 5 SOUND + SETTINGS (G); 6 UPGRADES + GARAGE + STORY (H, the plan
discussed with the owner first, any time); 7 the CHAMPIONSHIPS (3c). Then MULTIPLAYER (I).
Foreman's rough estimate 11-22: 6-8 weeks at the current pace.

### 3a. The owner's list (11-10: "Add this to the todo and work thru it logically"), round 5

ROUND 5, LOADING AND SPEED:
13. The first load is long, and a circuit loads slower than "I'm able to drive faster than circuits
    even load in an f1" - fix.
14. If a wait cannot be avoided: a loading bar of our cars driving right to left into a traffic jam
    / a wall, crashing and stacking.
15. A performance pass once the list is recorded and its simple parts fixed.
    Owner 11-10: "loading is only if we need it hopefully our performance pass will solve this and
    frame rate dropping below 60 on some tracks with large grids" - so the performance pass FIRST
    (the load times and the big-grid frame rate), the loading bar (14) only if a wait is left.

### 3a2. The owner's list of 11-13 (bugs first, then tracks: "Do all tracks first", then cars)

GO 11-14 (owner: "yes ok to all", "bugs first"): the BUGS (1-10) now, in order, each behind its
own switch; EVERY FIX CHECKED GAME WIDE (owner: "F1 bug jsut f1 cars or all cars make sure fixes
like this get checked game wide / Same for the next"): a car fix on every car, a reset or HUD fix
in every mode (circuit, RX, stage, highway). ITCH.IO: only when ALL these bugs are fixed and
passed, with solid features only (owner: "Only after all bugs").

BUGS (each behind its own switch, measured, then a test link):
1-2. FRONT TYRES and the ROLLED CAR'S SIDE: PASSED 11-14 (TODO-DONE).
1b. BUG 1 CONTINUED, THE FRONT TYRE SMOKE: PASSED 11-15, the default (TODO-DONE).
3. THE HUD COVERS THE PLAYER'S CAR: PASSED 11-15, the default (TODO-DONE).
4. RESETS NEVER AHEAD, NEVER ONTO A CAR, THE POLICE LEFT: PASSED 11-15, the default (TODO-DONE).
5. WRONG WAY ON HIGHWAYS too quick: PASSED 11-15, the default (TODO-DONE).
6. A HIGHWAY RACE WON BY PULLING AWAY while OFF THE ROAD: PASSED 11-15, the default (TODO-DONE).
7-8. ROLLING STARTS HOLD A SPEED and STUCK AI AND TRAFFIC: PASSED 11-15 (TODO-DONE).
9. AI SLOW ON SLIPPERY SURFACES, and the PACE dial: PASSED 11-15, the default (TODO-DONE), the
   live pause-menu dials removed; the AI DRIVERS presets settled (skill +0.10, risk / aggression /
   PACE +0.03 on every difficulty; values and numbers in TODO-DONE). LEFT AS BUILT (no owner
   decision): the MISTAKES THAT SPIN (ai/driverSlide.ts spinChance, spinSteer) - inert in
   practice, 0 spins in 160 runs (the most a car turned from one was 0.66 rad; a spin is 1.22).
10. HIGHWAY AI AND ONCOMING TRAFFIC, and two racers put back onto one spot: PASSED 11-15, the
    default (TODO-DONE).
    STOPPED-CAR AVOIDANCE + THE TWO GUARDS (with the start fix): PASSED 11-15 ("Much better", "Yes"),
    the default (TODO-DONE).
    ROLLING STARTS ON THE SINGLE LANE (owner 11-15: "Rolling start on single lane roads tho seem to
    suffer from the start issue ... It's bad"; "they weave out of oncoming traffic and brake because
    someone weaved and then it gets worse and they don't dodge well enough"): BUILT behind
    the rolling-start fix (passed 11-15, the default) (FIX.rollfix; ai/driverDrive.ts plannedLat, ai/driverTraffic.ts; testlist
    'rollfix'). TRACED (tools/scratch/_rollstop.mjs, a per-car trace at the twisty road's green):
    the racers read the cars from where they MEANT to be across the road before the oncoming car's
    keep-to-your-side clamp, so an oncoming car in its own lane was "in the way" and FOLLOWED - its
    speed, coming at them, made their target -3 to -20 m/s: the field braked to a stop at the green,
    then the stopped-car brake judged the stopped cars and the chain went on. The same start before
    stopped-car avoidance (round57, pre57 worktree): twisty 54 / 55 km/h in the 10 s after the
    green, spread 224 / 252 m; Deaf Valley 58 / 59 km/h, 219 / 243 m - as bad: it was the
    oncoming-car read, not the new brake. FIX: where I mean to be is kept to my side while an
    oncoming car keeps me there; an oncoming car beyond my side's limit is passed, not followed;
    the gap picker's room and the brake's plan never into the other way's lane then; and the
    stopped-car brake: no car counts as stopped through a rolling start's formation and 2 s past
    its green, and "much slower" is under half my own speed (no 5 m/s floor). MEASURED
    (_rollstop, seeds 1 / 2, off / on; 10 s after the green: the car-s judging a stopped car, the
    racers' mean km/h, the field's spread / largest gap; to 60 s: brake events, chained, touches):
    - twisty: judging 10.3 / 10.5 -> 0.0 / 0.3; 54 / 55 -> 95 / 102 km/h; spread 225 / 253 ->
      75 / 189 m (largest gap 210 / 234 -> 36 / 146); brake events 6 / 53 -> 14 / 8, chained 0 /
      1 -> 0 / 0; touches 5 / 8 -> 6 / 1.
    - Deaf Valley (single lane): 8.9 / 5.3 -> 1.0 / 0.5; 58 / 60 -> 90 / 91 km/h; spread 219 /
      249 -> 120 / 173 m; brake events 11 / 21 -> 3 / 11, chained 2 / 0 -> 0 / 1; touches 5 / 3
      -> 4 / 5.
    - dual, motorway, Deaf Valley dual, Naffcar, Dieatona: the start the same (10 s spread and
      speed equal); judging to 60 s dual 1.3 / 34.9 -> 1.2 / 43.5 car-s, motorway 24.4 / 13.2 ->
      11.7 / 11.2, Deaf Valley dual 0 / 17.5 -> 0 / 1.3, Naffcar 13.0 / 30.3 -> 12.5 / 15.6.
    - Stock Car: 106 / 41 brake events (48 / 23 chained) off, 115 / 38 (55 / 21) on, touches
      68 / 44 -> 71 / 43 - unchanged by this; before stopped-car avoidance 69 / 54 touches, the
      same 72 / 74 km/h. Its pile of touches is the oval's own (19 cars in a short bowl).
    STANDING GRIDS AND RUN-INS (the "much slower" change reaches circuits too): _gridstart Brands
    and Knobhill RX seeds 1, 2: 100 m / 250 m times and spreads identical off / on, touches in 30
    s 55 / 33 -> 60 / 32 (Brands), 30 / 52 -> 36 / 53 (Knobhill). _pileups 240 s seeds 1-3:
    Brands touches 291 -> 257, per incident 2.75 -> 3.29, per 10 km 3.55 -> 2.61, into a stopped
    racer 23 -> 34, at 15 km/h+ 77 -> 77, lap 86.5 -> 86.7 s; Knobhill 354 -> 348, 3.37 -> 2.88,
    4.83 -> 5.64, 53 -> 60, 107 -> 109, lap 57.5 -> 58.0 s (these swing 10-20 % by seed).
11. MINIMAP (fuel stations, slip roads, police): PASSED 11-15, the default (TODO-DONE).
12. CHEVRON BOARDS by the real-life rule: PASSED 11-15, the default (TODO-DONE).
13. BARRELS (crash cushions): PASSED 11-15, the default (TODO-DONE).
14. PARKED POLICE wake when passed with a star; speeding past one gives a star: PASSED 11-15, the default
    (TODO-DONE). OWNER 11-15: the wake counts for ANY driver with heat ("Everyone breaking the law"); 60 m
    witness OK; no cap or spread needed ("police already bother whoever is nearest").
15. TRAFFIC LEAVES BY THE SLIPS, STOPS FOR FUEL, JOINS FROM THE ON-RAMPS: PASSED 11-16 with the rates
    raised to a measured 2 in 12 / 5 in 40, the default (TODO-DONE).
15b. FUEL MISSES CARRIED ON: PASSED 11-16, the default (TODO-DONE).

RACE TRACKS:
16. PIT STOPS - steps 1-2 PASSED 11-22, the default (TODO-DONE, PASSED 11-22, PIT STOPS): the pit
    lanes, your stop, the AI's stops, the signposting, your box's colours, fresh tyres at 50 C.
    OPEN: step 3 FUEL (?fuel, the owner's plan of 11-22: real rates, REFUEL NONE / TO THE END / FULL,
    the gauge, a dry reset's splash and penalty); the Nordschleife's GP circuit and pits, later.
    - DECIDED 11-23 (the owner: "make fuel and pit stops on any track with pit stops available";
      the start amount left to us, the foreman's call): fuel is ON wherever pit stops are; a race of
      3 laps or fewer starts with the race's fuel and the 1-lap margin; a race over 3 laps starts
      with HALF the race's fuel and the margin (as far as the tank holds) - always one stop; the AI
      the same (?fuelstart).
    - DECIDED 11-23 (owner: "A, no pits on short tracks"; ?pitmouth): a layout none of whose pit lanes
      meets its road has no pit stops - Cadwallop Club, Snotterton 100, Anglesleazy Club.
    - THE AI'S COOL-DOWN LAP (owner 11-23: yes): after its flag an AI car drives gently, off the
      racing line where safe, so it does not run dry or strand itself while you finish (?cooldown).
    The answers (kept for step 3 and later):
    - ON in F1 / GT / endurance-type real races of MORE THAN 3 LAPS on proper circuits over ~2 km; off
      for sprints, rallycross, stock cars, stages, the highway; test mode: a PIT STOPS on/off option.
    - COMPULSORY only where the real rules make it so (F1 dry: two compounds); extra stops always allowed.
    - Pit lanes: the 20 venues with one mapped; ADD Le Manky and the Nordschleife from the map data.
    - The stop: the driver stops in the box THEMSELVES (no auto-steer; 30 %+ in the box opens the picture
      menu: repairs, tyres same again / wets / slicks / the car's own choices); its time = the player's
      own taps + ~0.5 s, then the race start's GO reused. No pit crew.
    - Fuel: every car carries fuel (its weight counts), topped up per race automatically, refuelling only
      where a race needs it; charged in career / story later.
    - Pit lane: automatic limiter, no penalty. AI: the same rules, a short skill-based delay for the menu.
    - Cost: free in test mode, charged later.
    - THE MENU (owner 11-22, with the owner's icons and mock-up in Desktop/G/owner-art/pitstop, NOT in the
      repo): our normal menu style (no mock-up banner), only the title PIT STOP a bit bigger; one row each
      TYRES / REFUEL / REPAIR with the owner's icons cut out with their glow at our pixel size ("let's try it
      and see"), a bar and value each (wear %, fuel %, damage %); then CONFIRM & GO (the GO) and CANCEL (leave
      with nothing done). TYRES keeps the agreed choice (same again / wets / slicks / the car's own) - the
      mock-up's single REPLACE is wrong. REFUEL only where a race needs refuelling (fuel on the HUD maybe
      later, if it fits nicely). REPAIR all or nothing. Prices: FREE in test mode, $ in Story.
    - THE STOP'S TIME (owner 11-22): the taps + ~0.5 s PLUS the work - repairs and refuelling OVERLAP
      (the longest counts, not the sum); worse damage takes longer to repair; fuel by the litre.
    - THE PLAN'S ANSWERS (owner 11-22): pit-lane limit 60 km/h (the limiter light only); the compulsory stop
      = ONE STOP FOR FRESH TYRES (more tyre types, F1 compounds, later), +30 s at the finish if missed; the
      race runs on while you are in the menu, the AI the same; your box = your grid slot's, in the pit lane;
      fuel after the first build. THE NORDSCHLEIFE: no pit stops now, LATER the GP circuit and its real pits.
      Le Manky's 24-hour pit lane traced (worker/pitstops 5254c8a3, scenery, behind ?pitstops).
    - FUEL ON THE HUD (owner 11-22, with step 3): portrait - on the right, under the HUD stack (below the
      FPS panel); landscape - on the left, under the minimap (the owner's circled screenshots).
    - NO RESET IN THE PIT LANE (owner 11-22): a reset in the pit lane puts you back on the track at the
      pit lane's entrance.
    - WALKTHROUGH (owner 11-15: "Make sure it's all explained in the walk thru the first time an event of
      that type ect starts"): the event rules walkthrough (guide.ts RULES) gets pit-stop cards shown the first
      time a race WITH pit stops starts: the pit lane and limiter, stopping in your box, the menu, compulsory
      stops where they apply, fuel.
17. LITTER / JUNK on race tracks: very light (props we have). To discuss.
18. F1 vs WORLD CIRCUITS in the menu: PASSED 11-16, the default (TODO-DONE, PASSED 11-16, THE PASS
    BATCH 3).
19. LOW RANGE: PASSED 11-17, the default (TODO-DONE, PASSED 11-17, LOW RANGE).

TRACKS (after the RX queue in 3b): DRIFT tracks (none yet; the drift cars exist), PIKES PEAK, other
hill climbs and time attacks.

CARS (after the tracks; FIRST: every car's updated pictures, its rolls and its damage, checked;
"Don't build new cars until that's settled"). A few of each type, real-life copies with parody
names: lorries and artics with CARGO a separate option (flatbed, box, haulage, military, fuel,
milk: fuel and milk spill), a car transporter (loaded and empty), vans, 4x4 trucks, trophy trucks,
Dakar support trucks, a monster truck, Land Rovers, Range Rovers, touring cars, more rally / RX /
Group B, the Toyota TS010 and the Rebellion (Le Mans prototypes), a Porsche 911 GT3 R, a Caterham,
Clio Cup, Saxo Max; buses (school bus, bus, double decker) and everyday cars (Focus, Ibiza, a
"Freeari", Mercedes, Audi, electric: Tesla, BYD and worse) as TRAFFIC and drivable. The Pikes Peak
cars: the Hoonigan pink Porsche, the BMW E36.
CAR TOOLS (owner: "tools first"): BUILT 11-15 - tools/newcar.mjs <id> (every check for one car on
one sheet, shots/newcar/<id>/) and tools/newcarstart.mjs (a new car's starting row from the nearest
car, the real numbers filled in); NOTES "Tools worth knowing". The real cars' published top speed
and 0-100 are in tools/lib/realfigures.mjs (EST where marked; none for the builds and classes).
FOUND while building them (nothing changed): src/carstats.ts, the garage's measured numbers, is
out of date for the Formula Won (saved 347 km/h, 2.8 s, 32.3 m, 1.83 g; measured now 349, 2.9,
34.0, 1.87 - re-run tools/carstats.mjs); tools/tyrecheck.mjs's full run fails 5 of its claims on
the base (the burnout and drift times of the hatch-rwd, the muscle car, the F1 and the Naffcar: the
tyres heat faster than its limits; it is not in CI) - its --car mode shows those times unjudged.

THE 10 NEW CARS (owner-approved names 11-16; one switch and one hand-back each; src/newcars.ts):
1-7 PASSED 11-16, the default with the launches (owner: "all pass apart from my earlier comments"):
   the Porch 911 GT3 Arr, the Caterpillar Seven, the Fjord Transfit, the Fjord Effing-150 Trophy
   Truck, the Honder Civvic Type Arr BTCC, the Lend Rover Defunder 110, the Fjord Focust ST - their
   records in TODO-DONE (PASSED 11-16, THE NEW CARS 1-7 AND THE LAUNCHES). The Mini that never
   spins at a launch: left for now (owner).
   THE FOCUST AS A HATCH and THE SHORT-LAP CREDIT / ROLLGUARD: PASSED 11-16, the default
   (TODO-DONE, PASSED 11-16, THE PASS BATCH).
   OPEN, one switch and one hand-back each:
8 / 8b. THE CLEO CUP (now the Clio III Cup) AND THE CLEO RS 200, THE TRANSFITS LWB AND SWB, the
   Saxo Max, the Strange Rover and the Saxo VTR: PASSED 11-16, the default (TODO-DONE, PASSED
   11-16, THE PASS BATCH).
9 / 10. THE TS010 (reshaped) AND THE ROUTEMONSTER (its wheels, glass, mirrors), and cars 13 / 14,
   THE TESLA and THE M4 GT3: PASSED 11-16, the default (TODO-DONE, PASSED 11-16, THE PASS BATCH 2).
   The two-wheel tipping state (?tipping) and the Scanyah tractor (?scanyah): PASSED 11-17, the
   default (TODO-DONE, PASSED 11-17, THE TRACTOR AND THE TWO-WHEEL STATE). Every car's own crash
   parts (?carparts) and the shading (?carshade): PASSED 11-17 (TODO-DONE, THE PASS BATCH 4).

### 3b. Tracks (the venue helper builds, the foreman reviews, the owner passes; one switch each)

- THE ROC STADIUMS ARE ENOUGH (owner 11-12: "I think that's enough stadiums haha unless the track
  is really special - we have enough for a short championship or two"): Wobbly, Stade de Prance and
  The Bird's Mess built; ACCORDION STADIUM (Sydney 2025) and DUSSELDORK ARENA (2010-11) not built
  unless their track is really special.
- X GAYMS RALLYCROSS, the course L.A. LIVELY: PASSED 11-13, the default (TODO-DONE).
- NEW RALLYCROSS TRACKS (owner 11-10: "keep the originals" - the old stages stay as they are; "Side by
  side ace make them all or at least 4+"). QUEUED for the worker after the performance audit. Owner
  11-13: the REAL ONES FIRST - Holjes, Croft's RX layout, Pembrey, Blyton - then a NITRO-STYLE one
  OUTDOORS (not a stadium: a gap jump over the track, a crossover bridge, banked dirt turns), then
  the HEAD-TO-HEAD SWAP-OVER (two parallel lanes crossing on a bridge, mixed tarmac and gravel).
  NAMES (owner 11-13: "Ok yea names work"): Holjes = HOLY JEEZ (PASSED), Croft RX = CROUGHED RX (PASSED; its own
  full-size level of the Croughed venue; the half-size circuit unchanged), Pembrey = PEMBREEZY, Blyton
  Park = BLIGHTY PARK, the Nitro-style one (after Glen Helen) = GLEN HELLISH, the swap-over = SWAPSIES. Real (traced, real tarmac / gravel
  split, real jumps, real joker), at FULL SIZE as the other short courses (NOTES: track scale), not
  stiff or boring, with the props pass and the barrier check in the first hand-over (NOTES: every
  new track). One switch each. PEMBREEZY ALSO AS A ROAD CIRCUIT (owner 11-13: "Pembreezy for an all
  tarmac race track too"): the Pembrey circuit, all tarmac, at share 0.5 like the other circuits,
  from the same map download as its RX lap. SHARE THE BUILD (owner 11-13: "use the same track where
  possible to save reloading / rebuilding"): a venue's layouts at the SAME scale share one build
  (world/venue.ts venueBuild), and each level, once built, is kept for the session; a short course
  at full size (share 1) beside a half-size circuit is its own build of the same map data.
  HOLY JEEZ PASSED 11-14: TODO-DONE.
  HOLY JEEZ FIRS PASSED 11-15: TODO-DONE.
  CROUGHED RX PASSED 11-15 WITHOUT A JOKER (owner: "no joker if it's not there in real life"):
  TODO-DONE.
  PEMBREEZY (the circuit and Pembreezy RX) PASSED 11-16 with its fences tidied: TODO-DONE. OPEN
  (owner 11-16: the tyre walls "fine as they are").
  BLIGHTY PARK (the RX and the Outer circuit) PASSED 11-21, the default (TODO-DONE).
  THE RX's PUT-BACKS (owner 11-16: "investigate", ~32 a 20-AI race, half at lap 1200-1300 m): FOUND
  (tools/scratch/_pbzoff.mjs - the racing AI alone, rx-super, difficulty 2, seeds 1-5 x 5 laps, every
  excursion past the edge + 1 m off the joker lane; a per-step trace of the driver's target speed,
  pedals and held drift): off the road 42.1 s in 25 laps, 25 excursions, all on the outside of three
  places in the gravel section, 13 of them within 1.5 m of a bale or tyre stack (Croughed RX 0-3.7 s,
  0-2; Holy Jeez 8.5 s, 2; Knobhill 10.4 s, 10 - the same tool and car):
  - lap 1200-1230 m, the left-hander after the gravel hairpin, toward the joker's mouth (out 1.3-14 m,
    the Armco and bales between the lap and the joker lane): the HELD DRIFT on loose ground starts on
    the approach (1170 m) and holds the throttle (0.3-0.8) with no brake through it (ai/driverPedals.ts
    pedals: no brake while drifting), so the car reaches the apex at 72-77 km/h against its 50 km/h
    plan and runs wide; or, drifting at the apex at the plan's speed, the drift's throttle carries it
    out.
  - lap 1310-1355 m and 1440-1545 m, the gravel S-bends: the racing line swings to its 1.6 m margin
    (ai/line.ts LINE_MARGIN) at the outside edge on each exit and the car, at the plan's speed (1330)
    or at full throttle out of the bend (1450-1480, 64-88 km/h), runs 1-6 m past it onto the grass,
    where the bale rows stand 0-3 m off.
  In a race those cars are hit or stop in the bales and are put back. PROPOSED (owner to choose; no
  change made): (1) LEVEL DATA, behind a switch - Pembreezy RX's line kept further from the edge on its
  gravel (a level field for loose-sector line margin). MEASURED as a throwaway (the same tool, not
  kept): 2.6 m -> off 21.0 s, 15 excursions, 1 by a bale, the 25 laps +39 s (~1.6 s a lap); 3.6 m ->
  15.2 s, 13, 2, +18 s. The 1200 m corner stays (its cause is the drift). (2) THE AI (shared, needs the
  owner's OK): no held drift while the car is over its speed plan (brake first) - every loose level
  would change. (3) Bales further out at the three exits - hides it, not proposed.
  OWNER 11-16: fix 1 and fix 2 YES, fix 3 no ("Fix it don't hide it"); "ideally not be a new system
  just a tune of an old one".
  FIX 1 BUILT behind ?pbzline=1 (FIX.pbzline; Level.looseLineMargin, set on Pembreezy RX only; ai/line.ts
  looseLimits - the line's own edge limits, the LINE_MARGIN it keeps, made LOOSE_LINE_M on the level's
  loose sectors; testlist 'pbzline'): 2.6 m in the commit (the owner picks 2.6 or 3.6).
  MEASURED (_pbzoff, the AI alone, 25 laps; off / 2.6 / 3.6): off the road 52.8 / 41.0 / 15.3 s,
  excursions 31 / 24 / 9, within 1.5 m of a bale or tyre 14 / 7 / 1; the 25 laps 2015 / 2030 / 1999 s
  (no lap-time cost to read: the earlier throwaway gave +39 s at 2.6 and +18 s at 3.6 - noise at 25
  laps; the same tool's base run gave 42.1 s and 52.8 s off on two runs). THE FULL FIELD
  (tools/scratch/_pbzrace.mjs on the second PC, 20 AI, 4 laps, rx-super; off / 2.6 m / 3.6 m, seed 1
  then 2): put back 23 / 28, 29 / 23, 34 / 22 a race - half to nine tenths of them at lap
  1100-1300 m (20 / 11, 14 / 15, 26 / 17), the corner after the gravel hairpin whose cause is the
  held drift (fix 2); AI off the road a median 32.9 / 26.9, 36.9 / 23.6, 28.4 / 21.4 s a race; 20 of
  20 AI finished every race; the tool's own driver
  (no put-back) stuck on the gravel in every race, as before. So the line margin alone does not cut
  the field's put-backs; the lone AI's excursions it does (above). PROOF: switch off, simhash SAME
  (13 runs, and a drive run on Pembreezy RX), worldhash --highway 20 SAME (the PC, the base round98
  against the fix).
  FIX 2 BUILT behind ?driftbrake=1 (FIX.driftbrake; ai/driverPedals.ts pedals - the existing drift
  rule tuned, no new system: a drift with the car more than DRIFT_OVER_MS, 1.5 m/s, over its speed
  plan is not held - no drift throttle, and it brakes as any car too fast; testlist 'driftbrake').
  MEASURED, the lone AI (_pbzoff, Pembreezy RX, rx-super, difficulty 2, seeds 1-5 x 5 laps; off /
  on): off the road 46.9 / 11.2 s, excursions 26 / 9 (at 1200-1250 m 7 / 0, 1300-1350 m 6 / 1,
  1450-1500 m 12 / 8), the 25 laps 1979 / 1969 s. THE AI CHECK SET with Math.random seeded (the AI
  tools are not repeatable run to run - wear and debris draw Math.random; a measuring preload gave
  the same number twice; every figure is off / on, summed or meant over the runs):
  - aijokercheck (rx-super, difficulty 4, seeds 1-3 x 3 random seeds, a race's mean s / off s):
    Pembreezy RX 391.6 / 28.7 -> 380.1 / 19.6; X Gayms 220.7 / 24.0 -> 222.0 / 17.3; The Bird's
    Mess 246.2 / 3.3 -> 237.4 / 1.7; Stadeprance 227.0 / 1.2 -> 225.9 / 0.1; Holy Jeez 237.0 / 7.6
    -> 238.9 / 7.6; Knobhill, Slidden Hill, Old Wobbly the same (within 0.4 s). Gates 1 a race as
    before.
  - aifieldcheck (6 AI, 3 laps, difficulty 2, seeds 1-2 x 2 random seeds; off s / incidents /
    resets): Pembreezy RX 918 / 142 / 11 -> 574 / 92 / 3; Knobhill 350 / 55 / 2 -> 325 / 52 / 2;
    Sweaty Lamb (rally-4x4) 725 / 119 / 0 -> 603 / 96 / 0; Holy Jeez 336 / 67 / 0 -> 349 / 59 / 0;
    Grass Track (hatch-rwd) 22 / 4 / 1 -> 33 / 7 / 0 (WORSE, small numbers).
  - aidrivecheck (12 loose levels x rx-super, rally-4x4, hatch-rwd x difficulty 0 / 2 / 4, 2
    random seeds; lap s / off s, all levels): 4853 / 281 -> 4856 / 279, 4363 / 462 -> 4364 / 443,
    4190 / 697 -> 4196 / 681. WORSE: Killder difficulty 4 off 185 -> 197 s, Knobhill difficulty 4
    29 -> 33 s, Grass Track difficulty 4 laps +3.3 s (its off 18 -> 11 s). Thruston (tarmac) the
    same.
  - hwracecheck (90 s, difficulty 2, traffic 0.6; twisty 4242, twisty 7, motorway 4242; 2 random
    seeds): the same, every figure.
  - THE FULL FIELD (_pbzrace, the second PC, 20 AI, 4 laps, rx-super, seed 1 / 2; fix 1's off run
    -> on): put back 23, 28 -> 9, 5 a race (at lap 1100-1300 m 20, 11 -> 1, 1), AI off the road a
    median 32.9, 26.9 -> 11.4, 9.8 s; the tool's own racing driver (no put-back), stuck on the
    gravel in every race before, FINISHED both (5.6, 8.4 s off) - so the race closed when it did
    (347, 361 s; before, 534 s at the grace limit) with the AI on 62, 66 of their 80 laps (2, 6
    finished): put back 0.29, 0.35 -> 0.15, 0.08 an AI lap. No page errors.
  PROOF: switch off, simhash SAME (13 runs; the second PC, the base round101 against the fix).
  NOT TESTED: rally stages (generated, aidrivecheck covers Sweaty Lamb and Killder only), the
  other start types (rolling, the RX start lane but Slidden Hill's, standing on the highway), the
  wet and snow (ground under the drift law changes), circuits' gravel traps (the law is off on
  tarmac), difficulty 1 and 3, the player's own car (untouched: the AI only), phones.
- DEMOLITION DERBY (owner 11-10: "Demolition derby levels classic tarmac circle - and we can reuse
  stock car tracks ect for that too"): a classic tarmac circle arena, and a derby mode on the stock
  car tracks (Stock Car, Grass Track, Old Wobbly). Questions when we come to it (the AI ramming, how
  a car is out, the winner).

### 3c. CHAMPIONSHIPS (plan agreed 11-09: "F1 / Gt / Maybe btcc not dtm", "Sst it is then", "Dakar
ok", "Wrc ok", "we forgot rally cross", "your suggested working order for this is fine")

Names agreed with the owner before they ship (the register: NOTES.md ONE PARODY PER REAL NAME).
1. F1 / GT / BTCC: every planned track is built and passed (F1: Sillystone, Moanaco, Spa-
   Frankenchumps, Monzarella, Snoozuka, Yass Marina; GT: the Nerdburgring Nordschlep, Le Manky,
   Spa, Bathworst, the Dieatona road course; BTCC: the UK venues we have - no new tracks). Open:
   the championships themselves; DUBAI (Dubious Autodrome) a possible extra.
2. WRC: one famous stage per rally remade from the map data as the venues are (Col de Turini,
   Ouninpohja, Sardinia, Safari, Acropolis; Sweaty Lamb is Wales).
3. DAKAR: open desert, checkpoint gates, other racers, Deaf Valley's terrain; short stages (3-6
   min). NO EXTRA HAZARDS (owner 11-09: "jsut what's there terrain cactus other racers ect rocks
   surfaces ect is dangerous enough"); a missed checkpoint a time penalty. NAVIGATION DECIDED (owner
   11-10): a MAP in the pause menu - pixel art, like a real map but not exact, looking like a BOOK
   (its surface in our terrain look), unclear as a real one: NO "you are here", only landmarks and
   rock features; a procedural stage's map from the SAME SEED as the stage. And a small pixel-art
   COMPASS on screen for those events. ("ask any questions when we come to do it".)
4. SST (Stadium Super Trucks): "keep it simple 5-10 tracks and a couple different trucks with
   different specs"; street circuits, our circuits and stadiums, with jump ramps
   (world/flipramps.ts exists).
5. RALLYCROSS: the RX tracks and cars we have (Knobhill RX, Slidden Hill; the Fjord Fiester RX) plus
   the new tracks above. The event HEAD-TO-HEADBUTT (the ROC format): 1v1 heats (best of three, a
   knockout bracket) AND a 4-car race round the whole path - the heats and the bracket a game mode
   to agree with the owner first, after the police (owner 11-11).
6. DEMOLITION DERBY (above).
CARS: talk to the owner once the tracks are done (trucks, a Dakar car / truck).

### 3d. The older open plans (in this order)

The owner's orders as agreed: 10-25 "Then (owner to order): ... sound + settings G, Story +
upgrades H, new levels (Dieatona), multiplayer I"; 11-03 "2 the UPGRADE SYSTEM with the agreed
garage (below); 3 SOUND (ask about every sound first); 4 STORY". The 10-24 order: "9 G sound /
settings -> 10 H upgrades with Story mode -> 11 I multiplayer (spike earlier, to keep the sim
ready for it)".

G. SOUND + SETTINGS (M): pause menu SOUND sub-menu (car, environment, radio channel, menu: each a
volume + mute); a SETTINGS screen off the main menu with the same and the GENERAL DIFFICULTY;
TEST MODE's difficulty applies to that event only; the main difficulty (settings) is for Story.
BANNERS (owner): an option in settings; the difficulty sets its default (on for easy, fewer on
hard, forced OFF on the hardest), changeable without changing difficulty; TEST MODE may change
it for the event. SLAVE FM: the owner's own project on the laptop (read it, NEVER change it);
stream at slaveFM.duckdns.org. SOUNDS: consult the owner on every sound before building it,
and a test to approve - no running ahead.
- ANTENNAS + A CB RADIO (owner 11-07: "talk to me about it when it comes to sound"): a few-pixel
  antenna on the cars that have one, a bolt-on CB radio UPGRADE with push-to-talk - discuss then.

H. UPGRADES + GARAGE + TYRE PRESSURE (XL, with Story mode): every car's today = level 5 of 10;
level 1 near scrap (worn, issues likely). Engine (top speed, acceleration, heat / seize
resistance), Body (every damage and puncture chance; trim colour above 5), Drivetrain
(acceleration, shift speed, grinding chance), Suspension (usable grip; how much the ground steers
you), Quality (random faults: punctures, leaks, 1-30 s power losses with smoke). Tyre pressure in
the garage. New garage screens. Needs C first (the systems it upgrades). Percentages: proposed
after measuring today's chances (Q8).
- [ ] UPGRADES + PROGRESSION: every car from base spec up (BRIEF.md's 10-pip system; the mods seam
  exists, every multiplier 1.0); limited by SERIES ELIGIBILITY (over-upgrade and the car no longer
  qualifies); mods shown with the stats ("Engine v2: top speed +10 mph"). Not started.
- RACE CONVERSIONS AND SERIES ENTRY (owner 11-16): a road car is upgraded INCREMENTALLY, through the
  normal upgrade levels (nothing new), towards its one-make race version: the road Renolt Cleo RS
  200 (Clio III 200 Cup) towards the Cleo Cup race car (switched to the Clio III Cup to pair); the
  road Citrone Saxo towards SAXMAX spec. Story entry rule, owner: "you can't enter Sax Max
  Championship in story mode until you've upgraded your car ... max out bodywork ... because that
  would cover strength and weight". So BODY must cover weight (a stripped, lighter shell) as well
  as strength - today's plan has Body as damage and puncture chance only: confirm when H is built.
  ROAD CARS ARE STOCK (owner 11-16): every road car is its real base standard spec. A championship
  sets its own limits (the series baseline, caps, weight limits); the player upgrades up to them,
  and if over a limit must downgrade, or buy another car - the player juggles it. Upgrades and
  downgrades both exist.
  AI CARS VARY TOO (owner 11-16): each AI car's upgrade level is spread between the series'
  bottom and top limits, like driver skill, so the field has variety.
- THE REPAIR BILL (owner 11-16): after a Story race, back in the garage, the bill pops up, part by
  part (what is missing or broken, a price each), and the player pays it or goes into DEBT.
- THE AGREED GARAGE (owner 11-03, mockup "RAC3R Menu Redesign"; the menu look is done): the
  upgradeable parts' level bars head the sections they apply to (Engine, Drivetrain, Suspension,
  Body, Quality); tap a stat -> its upgrade screen (levels, now vs that level, gains, price);
  TOUGHNESS (Body, per car from its real build, measured from a 50 km/h wall hit); TRAVEL (a
  suspension travel limit: bottoming out, clearance in mud - world/belly.ts); UNITS one game-wide
  setting (a KM/H / MPH chip). TEST garage TRY vs STORY garage BUY; test wear never reaches story;
  paint costs in story.
- With it: COLOURED SPRINGS AND DAMPERS with the suspension upgrade (owner 11-07; the strut a wheel
  throws in its brand colours, render/carparts.ts flatStrut); the Naffcar extras (active AIR
  BRAKES / cowl flaps, aero parts as upgrades; roadmap G).

STORY (Story mode with its garage, money, BUY & FIT, "buy what you last tested" with tick / untick):
- SPIKES PEAK, THE E36's HILL CLIMB (owner 11-22: Pikes Peak style, a real 7 % / 10 % climb, drops
  at the outside edges, barriers only at the worst corners, alone; the name SPIKES PEAK). OWNER on
  round194: NOT RIGHT - "It's built as a highway level it shouldn't be there should only be 3 for
  now. Hill climb should be it's own track type. And be a single line track like how pikes peak
  or other known hill climb tracks are! If they do up and down events that can also be an option
  in the menu instead of selecting laps ect." TAKEN OFF the endless roads (Worker C: the
  ?hillclimb scenery, its generator - switchback / esses / sweeper clusters, road kinds - and its
  tools deleted; the three sceneries again). KEPT for the new track type: the grade engine
  (world/types.ts Level.climb, world/terrain.ts; ?hillgrade its test) and highway/hillground.ts
  (the hillside grid, the drops, the worst corners' armco; the name HILL_NAME). NEXT: the
  hill-climb TRACK TYPE (a real road traced as data, point-to-point like a stage; an EVENT row -
  UP / DOWN / UP + DOWN - in place of laps) - the plan with the owner. Later: snow near the
  summit, the ghost, the start gantry.
  ROUND 1 (THE DATA) DONE (Worker C): the road from OpenStreetMap (tools/venues/spikes.osm.json,
  ODbL), heights from USGS 3DEP via Open Topo Data (ned10m, tools/venues/spikes.elev.json, 20 m
  samples, 10 calls), credited (menu/credits.ts); tools/scratch/_spikesroad.mjs. MEASURED: the
  course 19.99 km, 2858 -> 4298 m (the event's own 2862 / 4302), rise 1440 m, mean 7.2 %;
  steepest 500 m 13.6 %, 100 m 26.5 % (at a hairpin: likely the DEM, to smooth); 51 turns over
  30 deg in 60 m (120 over 10 deg; the event counts 156), 22 hairpins; 25 turns under the venues'
  least radius 10 m at half scale (47 under the 15.5 m default). OWNER'S ANSWERS FIRST (round 2):
  real grades at half scale, the top section's length, widening the tight hairpins.
  OWNER: one run up; real grades at half scale ("let's try it"); the full true course (~10 km,
  the owner tests the length); hairpins "tight is ok, but keep it looking smooth and connected".
  ROUND 2 (THE ROAD AND ITS CLIMB) BUILT behind ?spikespeak (Worker C; tools/spikestrace.mjs ->
  world/levels/venues/spikes.ts, world/levels/spikes.ts): the course at half scale, 9.99 km,
  718 m up (mean 7.2 %), 8.2 m tarmac (the twisty road's lanes), point to point (run-up, the
  finish at the summit, a 60 m stop zone, one ghost segment); the map's polygon smoothed (its
  10-15 deg kinks); 23 hairpins as tight as the real ones (5.1-14.9 m), only the 7 whose road
  would fold (under 5.1 m: 3.8-5.0) pushed apart as a whole, eased back along both legs, no two
  parts of the road under 9.8 m apart; the heights smoothed (median 9 + mean 9 of the 20 m
  samples: the steepest 100 m 26.5 -> 14.2 %, 500 m 13.6 -> 11.0 %); the ground through
  highway/hillground.ts (now any road, laid 300 m ahead as driven). MEASURED: built in 50 ms; the
  autopilot drives it, the hairpins at 22-32 km/h, ~56 fps (one dip to 44), the car's height
  the profile's (138.6 m at 2.7 km). NEXT: round 3, the world (drops, armco, rocks and trees by
  height, the gantry, the summit); the AI; the menu's own category.
- SPIKES PEAK REWORK (owner on round203): BUILT (Worker C), each behind its switch under
  ?spikespeak: ?spikesmooth - the road as true curves (Catmull-Rom points, one a 2 deg of turn:
  5057 -> 9465 points); ?spikemarks - the two-way centre line; ?spikestones - ~1570 small rock
  props off the road; ?spikerocks - ~106 movable stones (cones/stones.ts: 10 / 60 / 500 kg, a 2 %
  puncture a distinct hit, the drive-over chance up by a quarter of what is left each hit, a rock's
  share of the push and its drag: at 10 m/s a pebble 0-4 m, the boulder 2.3-6.3 m); the drops'
  looks (render/droplooks.ts, in the hill shade): ?spikescree (slope over 0.4: ~10-13 % of the
  ground), ?spikeshadow, ?spikehaze - MEASURED 1.0-2.8 ms a shade chunk (no work a frame; the base
  1.0-1.7). ?spikedrops - the kept drop code (hillground.ts hillRoadsideOf: a bend's outside
  falls 25 m past the verge; the road's lookup at REACH; drops kept 60 m clear of other road
  parts, the endless road's 120 m left them only on the first 2.3 km): MEASURED, ground 5-30 m
  past the edge more than 15 m below the road 21-29 % (none without), in 30 stretches up to 5.4
  km (none in the W's or above: the legs within 60 m). The looks on the drops: the hill shade
  darkens them; ?spikeshadow a little more; ?spikehaze hardly seen (ground over 15 m below only
  at the drops' feet). ?spikeshort - the ~5 km course (tools/spikestrace.mjs -> venues/spikes5.ts:
  game m 0-1950, 5300-7050, 8650-9990 joined by R 45 m sweepers of -60 / +60 deg): 5.14 km,
  366 m up (7.1 %), 13 hairpins (least 5.1 m), stretches at least 43 m apart.
- STORY PLAN (owner 11-22, the ladder - later order to discuss as we get there). Currency: £. START
  MONEY BY THE DIFFICULTY picked ONCE at the start of Story (owner 11-22): Mobile game £3,000, Game £2,200,
  Realish £1,600, Real but you're rich £1,200, Real £900; the difficulty LOCKED for that Story save; your first car a low-statted banger. A crash or RESET in a licence event fails it: a free
  restart (a fee only the first time).
  THE DRIVING LICENCE IS THE GAME'S FIRST EVENT (owner 11-22): semi-realistic, BLENDED WITH THE
  WALKTHROUGH that pops up (it teaches the controls); TEST MODE LOCKED until you have the driving licence.
  1. DRIVING LICENCE: 4 events in a car park (drive round the parked and moving cars without a crash;
     pull up in a space; reverse park; pull out, round again and out onto a road) in the school car,
     teaching every control; run as a mini championship (all 4 for the trophy, the licence).
  2. SOLO HIGHWAY RUNS unlock: pick 5-10 km and the traffic density, survive; more money the quicker,
     always some - THE MONEY FLOOR, always available.
  3. ADVANCED DRIVING LICENCE: 3-4 events (night, wet, handbrake turns ...), a mini championship.
  4. ARDS RACE LICENCE: one clean lap under a fair time (the AI average x ~1.15 in a fixed hire car) on one
     of ~5 UK circuits.
  5. GRASS TRACK + SMALL ENGLISH HILL CLIMBS (popular ones you can throw a cheap car round and come back
     to in another class / upgraded; coned or small - NOT Pikes Peak yet). TO BUILD before / with Story.
  6. ROAD CARS ON UK CIRCUITS, then up naturally. (Owner 11-22:) several road-car championships open
     at once, by power band (low to high powered road cars) - the order is open, but at first you can
     only afford a car / the money for one; the 40 new cars must give a good spread for this.
  STREET RACES (the highway, story speak): ALWAYS available, not pushed. Randomised: field size, a class
  you own, the drivers' skill - scaling with your Story progress. An entry fee by Story progression; the
  pot: 20 cars - the winner most, the next 3 most of the rest, a little to 5th; 10 cars - top 3; 5 cars -
  winner takes all. Police: fines rising with the wanted level and crimes, speed cameras too; BUSTED 3
  TIMES IN ONE STREET RACE = the car impounded, a release fee.
  RESTART CAREER (owner 11-22): a RESTART STORY option for when you run out of money. Licences once
  earned are KEPT whatever difficulty they were earned on: a restart (or a fresh career after them)
  skips past the licences to "about to buy your first car" with that difficulty's start money; the
  difficulty can be CHANGED at a restart (otherwise locked per save).
  REPLAYS: Story events stay replayable as another way to earn, always IN SPEC (the event's class /
  spec limits - no fast car in a slow race).
  (Owner 11-22:) a restart keeps ONLY the licences you have finished; all other trophies, money,
  cars and upgrades are lost. A replay pays HALF the first win, but never less than enough to cover
  basic damage plus a little bonus; street races and solo highway runs pay as normal.
  BUYING CARS (owner 11-22): the start money buys a few cars, more on easier difficulties. A FAKE
  MARKETPLACE of used-car adverts: randomised cars, each priced at random within its range by its
  CONDITION; each advert in our menu style - the car's image, its stats and upgrades listed below - and
  a TEST DRIVE button that opens a solo endless-highway run in it.
  SAVES: a SAVE CODE (copy out / paste back) - "still unsure", to discuss more; Safari wipes site data
  unvisited for 7 days.
- SPIKES PEAK'S OWN TRACK TYPE (owner 11-22: "its own track type"): BUILT under ?spikespeak (Worker
  C): TEST MODE's HILL CLIMBS (menu/tracks.ts; world/levels/category.ts LISTED_UNDER - by kind
  still a point-to-point stage), not in RALLY STAGES or ALL TRACKS; one run up, no LAPS row, solo
  by default, VS AI staggered starts (a stage's); its bests and ghost by direction 'up'
  (Level.ghostDir). MEASURED (tools/scratch/_hillmenu.mjs, both sizes): HILL CLIMBS listed after
  RALLY STAGES, Spikes Peak not in ALL TRACKS, no LAPS row VS AI, ghostDir 'up'. Its card has no
  painted thumbnail yet (tools/thumbs.mjs). AWAITING THE PHONE TEST.
- SHELSLEY SQUALLS (owner 11-22 / 11-23: the English hill climbs for Story's early rungs, "before
  or with Story"; Shelsley Walsh first): BUILT behind ?shelsley, under HILL CLIMBS - the real course
  traced (tools/shelsleytrace.mjs: OSM's two raceway ways, the heights EU-DEM 25 m via Open Topo
  Data, saved in tools/venues/shelsley.*.json) at FULL SIZE: 912 m, 103 m up (the event's 1,000
  yards, 100 m), mean 11.3 %, steepest 20.5 % over 100 m in the height data; its corners a left at
  ~100 m, a left at ~250 m, a kink at ~400 m, THE S at ~500-620 m (a left of 54 deg / 30 m into a
  right of 54). Spikes Peak's machinery (world/levels/spikes.ts's run-up, stop zone, hillside,
  ghosts up; world/levels/shelsley.ts), the road 7.5 m (SHELSLEY_ROAD_M: the owner's number),
  tarmac, grass off it, a wooded valley (world/levels/shelsleydress.ts: 1093 trees, solid, thinning
  from 5 m past the edge; 34 bales on the corners' outsides; spectators at the S). propcheck,
  barriercheck clean; photos both sizes, day and night, with ?climbshade (the plain shade bands
  the road on any climb, as Spikes Peak's). OPEN: the stage's rally tape lines its corners as every
  stage's (?hillnotape takes it off); no AI (solo). AWAITING THE PHONE TEST.
- NITROUS NOOK (owner 11-22: the real gap jump over the track with the "on the bridge" rule for the
  cars under it, ~1.3 km, ~half dirt, banked dirt turns, the joker round one banked turn, floodlit,
  under RALLYCROSS): FIRST LAYOUT written on the laptop (PC mode, unverified) behind ?nitrousnook -
  tools/scratch/_nitrousdata.mjs (L.A. Lively's generator laid again; the venue file a placeholder
  until the PC runs it): a figure of eight over the crossover bridge, its east lobe curling round
  so the jump's straight (80 m out of a hairpin) flies over the lobe's own first straight (the lower
  road at ground level; contact.ts apartInAir: no contact more than 1.4 m apart in height); ~1.35
  km as laid, ~52 % dirt; every corner banked to 12 deg (VenueSpec.camber); the joker round the
  west lobe's north-west corner. CHECKED (PC job c34 and the laptop): the generator's file in
  (1348.8 m, 53 % dirt, the joker +112.8 m); verify OK; propcheck, barriercheck clean. THE LAP
  READ: where the lap crosses itself on the ground either leg is the nearest centre line - the
  progress is now held within 14 m of such a crossing and taken up past it (world/gradecross.ts,
  found as the level is built: Nitrous Nook's one, at the jump, the bridge's left out; game/order.ts
  progressOf, game/session.ts). The tools' "three laps a lap" (aifieldcheck, aijokercheck) was
  their own read - at no level and never held on the bridge: both now read the lap as the game
  does (tools/lib/lapread.mjs; aijokercheck steps the crossings too). Now: aijokercheck rx-super
  laps 65.5-67.4 s, the joker lap 75.9-76.9 s, one joker each; aifieldcheck (6 AI, 3 laps) laps
  73.4-86.1 s, 0 put back, ~14.5 s off a car (each lap's ~5 s off); a real race (_ovalrace, the
  game's own count) laps 73.5-78.5 s. THE JUMP (tools/scratch/_nitrousjump.mjs, held at a speed):
  the c34 "100 km/h short" was the tool's window ending before the touchdown; the landing table
  lengthened 12 -> 30 m (its face still 1 m clear of the road below): rx-super clears to the deck
  from 70 km/h, the hatch from 80, the slower land on its face; every car 3.8-4.8 m over the road
  below; the landings at the load cap (2.6) at every speed. AUDIT: a tyre heap in a tree moved; the
  rest as L.A. Lively's (armco ends at the joker's mouths 3, a catch fence's fold by the jump
  stand), an 8 m Armco piece by the jump's crossing left. OPEN: the joker's +113 m (~10 s; L.A.
  Lively's +52) - the owner's call. AWAITING THE PHONE TEST.
- CROSSOVER CROSS (owner 11-22: outdoors, ~1.2 km, two lanes swapping over on a bridge, tarmac
  with some gravel the same on both lanes, no joker, floodlit, under RALLYCROSS): FIRST LAYOUT
  written on the laptop (PC mode, unverified) behind ?crossovercross - the stadiums' generator in
  an open-air mode (tools/scratch/_rocdata.mjs crossovercross: venue.bowl 'none', grandstands
  along chosen stretches), 1189 m, nine corners (east, north-west and south-west hairpins, a bowed
  east and west, the north pinched into an S), gravel on both lanes' north side, the split start
  on the outer lane's east side, floodlight pylons, paddock and dressing. CHECKED (PC job c33 and
  the laptop): verify OK; propcheck, barriercheck clean; venueaudit 166 props, 891 tyres (the
  stadiums 900-1097), one "fold" - 2 cm at an Armco's end by the crossover (37.8,58.5), nothing
  seen. THE AI: aifieldcheck put every car back ~150 times a race - and did the same on Wobbly
  and the Bird's Mess: it never stepped the crossings (the cars met the portals' walls and the
  bridge's cars) - fixed (tools/aifieldcheck.mjs: world/crossings.ts clampWorld where the level
  has crossings, contact only on the same level). Now (difficulty 2, 6 AI, 3 laps, seeds 1 / 2): 0
  incidents, 0 put back, contact 3.9 / 7.6 s, laps 60.4-70.2 s (the Bird's Mess 53.7-62.8, 0 / 1);
  aijokercheck rx-super laps 53.7-55.1 s (the Bird's Mess 46.6-48.6); a real race in the game
  (tools/scratch/_ovalrace.mjs, the player on an AI driver, 1 AI) no put-back, 0.1 s contact,
  laps 57.6-64.2 s. Photos both sizes, day and night (pc-shots/c33). AWAITING THE PHONE TEST.
- SPIKES PEAK's DROPS AS CLIFFS (owner 11-22: "the sections are still too distinct / not clearly
  drops"; then "draw it with smoother but random edges, and make nearby sections one section or a
  smooth blend") - five switches to compare, each alone: ?dropdepth (render/dropcliff.ts: darkness
  and a little haze by depth below the road, eased in over 35 m, in place of the steepness's
  darkening), ?droplip (a light rock rim where the ground breaks away, a dark band to 9 m below
  it), ?dropstreaks (rock and scree streaks 1 m across running down the fall), ?dropposts
  (world/levels/spikesdress.ts: 195 posts - the rally stake alone, no reflector post exists - and
  65 boulders on the verge where the ground falls 5 m past the edge), ?dropblend
  (render/shadeblend.ts: each threshold wobbled by a smooth 3 m noise, the chunk computed 3 cells
  wider and box-blurred 2 cells each way - the 1 m staircase is the heights sampled once a metre
  and interpolated: a sharp drop edge steps). The four looks photographed (laptop,
  _spikeslook-c{base,depth,lip,streaks,posts,all}-at{1100,2400}): their edges stepped in 1 m
  blocks; their cost within the runs' spread (0.84-2.29 ms a chunk, base 1.0-1.24). ?dropblend
  written on the laptop unverified; its verify, photos and cost on the PC (job c32). AWAITING.
- SPIKES PEAK NOT PASSED 11-22 (owner: "the road looks hexagonal / not smooth"; the drops "look awful
  in contrast to our normal terrain texture"). FOUND by photographing each switch on and off at the
  same spots (tools/scratch/_spikeslook.mjs, 2400 and 3600 m): ?climbshade made both - its height
  term, the height above the nearest road with the shade's 0.25 m reference, flipped whole bands on
  the road's own 3 % crown and bumps (the stepped blocks across the road and along its verge) and
  lit and darkened the hillside in hard blocks, a light contour where the ground crossed a road's
  height, a seam where the nearest road changed between hairpin legs; ?spikeshadow's drop shadow
  came on within a few cells past a steep verge (2 m blocks: the road read square by square). The
  road's own edge lines are smooth in every shot. REWORKED (?climbshade v3, the same switch): no
  height term and no road lookups - the slope's light as any level's plus the STEEPNESS (ground
  steeper than 0.3 darker toward 1.2, whichever way it faces) in 12 steps, not 4
  (render/tilesShade.ts cellShade), and none on the road itself; ?spikeshadow's road read blended
  between the 2 m squares and eased in over 45 m (smoothstep; was linear over 25). 1.5-2.6 ms a
  shade chunk. Before / after: tools/scratch/_spikeslook-{all,v5all}-at{2400,3600}-*.png.
  THE SHADOW'S HALF-METRE STEPS (foreman 11-22: still a staircase at the drop's edge): with
  ?spikeshadow on a climbing level the shade is drawn blended between the four cells round each
  point (render/glshade.ts, the shader's soft path: 4 texel reads, not 1; the cells and their
  cost the same, 1.7-2.0 ms a chunk) - the fade in the ground's own texels. The laptop's frame
  rate the same (56, low 12-14); the phone's GPU not measured. Every other level reads one cell as
  before. Photos: _spikeslook-v6all-at{2400,3600}-{390x844,844x390}.png.
- SPIKES PEAK, the owner's yeses 11-22 (Worker C): ?climbshade (v1/v2, replaced above). ?hillnotape - CORRECTION: SPIKES PEAK's 1587-2143 loose objects are the rally TAPE
  posts (world/load.ts tapePass, at every stage corner), not floodlight tyre rings (cornerTyres: 0
  there) - no tape on a hill climb: its loose objects 106 (its stones). The thumbnail painted
  (assets/thumbs/spikes-peak). PUGOAT: the Pugoat 306 Maxxi (cars.ts; NOTES already). AWAITING
  THE PHONE TEST.
- [ ] STORY MODE: ROOKIE SEASON (grass track, stock car, time trials: hillclimb / runway cones) ->
  ROOKIE 2 (similar events, track variations, harder to win); we pick the events; money / points
  also for NOT finishing top 3; replayable events / championships for more money (finish 5th,
  earn, upgrade, come back and win). Not started (the menu shows Story locked). Outside TEST MODE
  the setup's SEASON slider gives way to the global season then.
- [ ] BRIEF.md open questions before the economy: rivals vs ghosts, the broke-player floor, fuel /
  damage persistence, what a pip is worth in lap seconds.

I. MULTIPLAYER (XL): possible on the web now - WebRTC works in Safari and inside an iPhone app
wrapper, so it is built once. Needs a small signalling server (room codes) and a relay for strict
networks; one phone hosts the race (best connection, measured in the lobby), the others send
inputs and get the cars back. A SPIKE (two phones on the tunnel) before committing.
- Owner (10-24): "Multiplayer: no rush; talk it through in detail when we get there."
- Owner (11-22): "Multiplayer is still a desire but only after we iron out most issues and keep
  the FPS constant at 60" - so it comes after the finished product (below), gated on a steady 60 fps.
- A player too far behind is LEFT BEHIND (the endless road would grow past memory): a hard limit by
  time or distance; the place at that limit is the result (first out of a 10-car race = 10th).
- The other players' cars are drawn through the same off-view cull as the AI's (render/screen.ts
  forEachDrawnCar; CARCULL), or a full online grid loses it. Every phone must build the same world:
  worldhash (tools/worldhash.mjs) is the check that the build is identical.

### 3e. Small open items

- THE TYRE CHECK'S WHEELSPIN BANDS (tools/tyrecheck.mjs test 3; widened twice in batch 1, +4 then
  +8 C - foreman 11-23: never again; a car that fails it is reported with its numbers). WHAT THEY
  MEAN, MEASURED (tools/scratch/_spinslip.mjs): 8 s full throttle from rest on wet tarmac, the
  driven tyres warm ~0.25-0.3 C a metre of slip they scrub. Under +1.5 C: no spin (the Yawris,
  Pollo 0 m; the Fiester 2.8 m). Under +8 C, A LITTLE spin, the driven tyres only the warmer: the
  Pugoat 106 17.6 m (+4.9 C), Coarsa 20.3 m (+5.7), Ibiza 28.0 m (+7.3). Over +8 C (~30 m, ~4 s
  over 3 m/s), A REAL SPIN, the driven tyres 5 C+ over the rest: the Saxo VTR 30.6 m (+8.4), Astra
  36.1 m (+8.8), Qashqai 41.9 m (+11.5), Golf 67.7 m (+17.3). The line sits between the Ibiza and
  the Saxo VTR. Better later: judge by the slip scrubbed (the tool's numbers), not the heat.
- FOR THE AI REWORK / TUNE (owner 11-16: "still looks like on tarmac Pembreezy too many drivers
  come off the track - maybe this should be saved for the ai rework / tune as they seem to go off
  to regularly / pile up on first corner"; "that the same on dongington ect"): the AI on
  Pembreezy's tarmac, Dongington and other circuits leave the track too often and pile up at the
  first corner. PARKED HERE TOO (owner: "Yes they should wait too"): the two built Pembreezy RX
  fixes, ?pbzline=1 (the line margin on its gravel) and ?driftbrake=1 (no held drift over the
  speed plan), stay behind their switches, off the test list, numbers in TODO 3b. Not fixed now: measure it with the AI tools (seeded,
  tools/scratch/_seedrandom.mjs) as the first case of the AI tune, beside ?driftbrake / ?pbzline.
- FARTMOOR (owner 11-08): a highway theme - a super country lane with crossroads and traffic.
- THE WOODEN-FENCE CENTRAL RESERVATION (11-09 NEXT on the varied reservation): the varied
  reservation passed 11-09 (git 3195055; the dual carriageway has wood 15 %, highway/presets.ts) -
  check with the owner whether anything is left, else close it.
- BRANDS SNATCH: kerbs on the closed GP loop (11-07: "Not yet").
- THE NORDSCHLEP and LE MANKY in full (both passed 11-10 as SIMPLE first builds): the pit lanes,
  roads, buildings and stands; the Nurburgring GP circuit; the Bugatti circuit.
- DRIVER NAMES (K16): every AI racer a name (parody puns, the NOTES rule) with the number on the
  scoreboard / results; the player sets their own in settings with safeguarding (no swearing, slurs
  or racism; a filter that catches spaced / leetspeak spellings). Proposal / mockup first. S-M.
- THE STUDIO NAME in the credits (menu/credits.ts says "made by G"): a parody pun, to be picked; a
  line there for anything else the game takes.
- CARS IN THE WEATHER (Q9 ideas, approved 10-24): mud and dust building up on the car body; a wet
  sheen on cars in rain.
- TECH DEBT: objcheck fails on main (Killder: 6 of 1118 objects at rest move at load);
  JokerRule.estCost is read but never set (an unfinished car's joker always costs 5 s); thick mud
  road stretches keep their white edge lines (road.ts strokeRibbonEdge omits dirt / mud / grass, not
  thick mud); two Surface types (cars.ts, world/types.ts) and the renderer's / HUD's car shapes
  narrower than the traffic's (loop.ts casts) - one car type; carstats a little stale (a re-measure
  moved 6 numbers by 0.1 after 11-03); KNOWN BUGS (tools/runall.mjs KNOWN): racecheck, an RX race
  with two jokers - case C stuck on lap 3, no +30 s penalty.

- NEXT AI REWORK (owner 11-22, on SPIKES PEAK): "AI seem to really struggle staying on the road on the
  hairpins / don't brake appropriately" - the hill climb's tight hairpins (R 5-15 m) at real grades; for the
  next AI rework, not now.

- OWNER 11-23 MORNING DECISIONS: batch 2 names approved; the GC8 Impreza DROPPED (the Subaroo WRZ is
  the Impreza - one car, many specs) and ADDED instead: the Ford Sierra RS Cosworth, the Peugeot 205 GTi,
  the Renault 5 GT Turbo (12 cars; parody names to approve); the M3 E46 its own car; rare classics at
  their real traffic share. Fuel: real rates, the 1-lap start margin kept. TURBO LAG approved (behind a
  switch). PERF: global fixes only - the AI deciding 30 times a second first, then other global wins (no
  device cap, no cheap far-away AI). RESETS (all tracks): only ever back onto track already driven this
  lap (?resetdriven, Worker C). Nitrous Nook: banking and joker as built. Hill climbs: smooth corners;
  SPIKES PEAK's patches round one corner blended into one, no rim; Shelsley: woods across the map, the
  road running on past the start and finish. NEXT AI REWORK, plan first: too slow through sharp corners,
  braking / steering on straights at nothing, overshooting sharp hairpins; the beached cars at Ste
  Devote; the SUVs' incidents. BUILT (Worker A, approved plan E -> A+B -> C -> D -> F/G -> H): E
  ?beached; A ?aispeed (the plan's tight-corner factor 2 m, not 6) and C ?aiexit (the throttle
  within the grip circle on the exit), on the phone together. aifieldcheck (8 circuits x hatch / F1
  x 3 seeds, Realish): A+C laps median 1.0 % quicker (9 of 16 quicker, 5 slower), incidents 486 ->
  497 (car-to-car hits 82 -> 55, spins 102 -> 86, put-backs 40 -> 64), off-road +9 %. DROPPED,
  measured worse: 0.95 of the cornering grip (incidents 641), B - 0.85 of the braking grip
  (incidents 961), the downforce counted in the plan (the F1 at Thruston 0 -> 61 put-backs). The
  early braking was the plan's 0.70 braking curve followed exactly (no other trigger); D next:
  the pedals hunt (alone: brake / throttle both pressed ~10 % of the time, ~70 flips a minute).

## 4. IDEAS / PARKED (one line each; the full wording is in TODO-DONE.md)

- Judder: Safari's held frames - "ignore judder, it's ok atm"; before itch a screen recording.
- itch.io: build #2201136 (10-24); push only when the owner says; the page pictures ready, unloaded.
- The lean drawing plan (paused 10-17) and fixed zoom steps (only for the lean path).
- The minimap simplified, if ever needed (owner offered; no need measured).
- Outside TEST MODE the setup's SEASON slider gives way to the global season (with Story mode).
- STORMS + LIGHTNING (K19): flashes, darker sky, gusts; thunder later (sounds: ask). Cost first.
- HEAT SHIMMER (K20): a faint wobble over hot tarmac; measure the phone's cost first.
- LOOSE-GROUND SIDE GRIP (K14): a berm against the sidewall on gravel / sand - to discuss.
- SPARKS ON BARE RIMS by the wheel's own spin (a wheel spinning on its rim).
- MORE VEHICLES (e.g. an M3 as its own car).
- Tyre marks adding grip on the racing line; mud carried onto tarmac - not built, ASK if wanted.
- The highway AI's dodging (owner: "let's leave it for now"; "ai don't dodge properly").
- Weak drivers over-driving on purpose (felt grip, R4 part 2) - on hold, owner to discuss.
- WATCH: an AI F1 field spins more since the real aero (its braking without ABS) - when it comes up.
- WATCH: the menu race on the highway sat still once (cars at 0 km/h) - not reproduced.
- WATCH: markjump (a rim mark after a reset, 11-04) - "unless I see it again".
- WATCH (found 11-15, section 2 THE MENU RACE'S NaN): a NaN car state once in menucheck (11-04).

## 5. QUESTIONS FOR THE OWNER

- ANSWERED 11-15: CROUGHED RX'S JOKER - none (owner: "no joker if it's not there in real life");
  the hand-laid loop removed, the level passed (TODO-DONE).
- CROUGHED RX'S START (worker 11-15): no source found says where Croft's rallycross grid stood.
  Built: the grid on the circuit's Main Straight (the start lane), the line where it meets the lap
  north of the pits, the first corner Clervaux (a 2016 report: "spun into the gravel at the first
  corner" - Clervaux's trap). RECOMMENDED: keep it.
- CROUGHED RX'S BIG SCREEN (worker 11-15): no screen prop exists (existing props only): a board
  labelled LIVE stands in by the start. RECOMMENDED: a big-screen prop (new art) if you want one.
- ANSWERED 11-14: Deaf Valley's exit names KEPT ("There ok for Death Valley"); the countryside
  highway levels: names in the same style if they lack them ("I think it has them tho already") -
  check, make them only where missing. CHECKED (foreman): the countryside list exists, with four
  plain real towns; owner "Pun them": GHOULE, SKUNKTHORPE, BRIGGADOON, HOWDY-DEN behind
  `?exitpuns=1` (highway/extras.ts SLIP_NAMES); PASSED 11-15, the default.
- ANSWERED 11-14: Dongington Park's catch fence in front of the Hollywood grandstand KEPT (owner:
  "Keep dongerton catch fence"); its test-list reminder removed.
- ANSWERED 11-14: GitHub tidied (owner: "The 108 only"): the 109 branches whose every change is in
  main deleted; kept: experiment/hudtext and 14 old versions / October experiments (worker/091,
  093, 119, 224; foreman/birdsmess, dongington-venue, moanaco-venue, police, police2, portals,
  snotterton-venue, stadiumtyres, thruston-venue, wobbly-venue).
- ANSWERED 11-14: the black wire / rope fence replaced on the old levels too ("Replace it there
  too"; "Oh is that not already done"). CHECKED (foreman): it IS already done - no level builds a
  'fence' barrier any more (all 63 levels and the stages built and counted: 0). Closed.
- PARKED 11-15 (owner: no siren "until we do all sound" - "With sound" meant WITH THE SOUND
  PASS, misread as a go): off the test link and the test list; the code stays behind `?siren=1`,
  off, for the sound pass. Was: a police SIREN. BUILT 11-15 behind `?siren=1` (FIX.siren; env
  SIREN=1), to approve: a police car chasing - its light bar flashing (`car.blues`) - sounds; a
  cruising or waiting one (and an angry driver) is silent. Synthesised as the engine is
  (`audiosiren.ts`, no files): the UK two-tone, 600 / 800 Hz, ~0.6 s each (the wail and the yelp
  are one constant, `SIREN_TONE`). The nearest 2 chasers heard at most (`game/sirens.ts`); level by
  distance (half at 30 m, silent past 260 m), duller far off, panned left / right; no Doppler
  (the engine has none). Through the master gain (SOUND slider, MUTE); silent on the menu, at
  pause, behind the loading screen and a walkthrough, at the chase's end, while the page is
  hidden. Visual twins already there: the flashing light bar and the HUD's flashing blue behind
  the stars; nothing visual added. MEASURED (laptop): the live game (tools/scratch/_siren.mjs):
  1-2 voices while chasers are lit, 0 at pause (2 again on RESUME), 0 within 0.5 s of the heat
  clearing, 0 on the MAIN MENU; the siren's frame step 0.009 ms (CPU x1) / 0.035 ms (x4); frame
  work with 3 chasers, off / on: x1 median 9.5 / 8.0 ms, x4 79.1 / 78.7 ms (noise). Its level
  (rendered, tools/scratch/_sirenwav.mjs): at 25 m ~11 dB under the engine at 110 km/h, ~6 dB
  under it passing at ~10 m. Switch off: worldhash, simhash (all runs), renderhash (highway) SAME.
  AT THE SOUND PASS, OWNER TO HEAR: the pattern (two-tone / wail / yelp), its level, Doppler.
