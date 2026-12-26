# Drift: the slide controller, the drift track and the drift event (?drift)

Status: PASSED 12-16 (owner): the controller, the track, the event and the AI rounds 1-7 are the
default, `?drift` and `?driftevent` are deleted (`?driftrec` stays, a tool). Below, "behind
`?drift`" and "off" are the history of the build. Owner direction (12-14): one AI, a slide
controller inside it that holds a TARGET SLIP ANGLE; a DRIFT TRACK in the track select; on drift
events, and only there, the AI drifts as much as it can, and its skill decides how well (angle,
speed, line = the score a drift event gives).

## 1. One AI, the event asks

No second driver, no per-level code. The AI's physics rules are unchanged. What changes is what the
EVENT asks of the drivers: a drift event is data (`DriftEvent`: `{ angle, zones }`, `world/driftevent.ts`)
carried by the level that hosts it (`Level.drift`) and handed to every driver as `ctx.drift`
(`game/ai.ts`, only with the switch on). `ai/driftEvent.ts` turns it into the controller's inputs. A
race with no drift ask never reaches the controller. Later rally stages ask for a small angle on
loose ground the same way (`angle` 0.15 to 0.25 rad), and drift events in Test mode and Story set
`ctx.drift` from the race type: the controller is the same, only the number differs.

## 2. The slide controller (`ai/driftControl.ts`)

Signs as the physics: + is left; `side` = the turn's side (+1 left).

- DRIFT ANGLE `angle = -side * atan2(vLat, vLong)`: positive with the nose into the corner off the
  way the car travels. AIM `= event angle x (0.55 + 0.45 skill) x share(curvature)`: the full angle
  in a bend of R 70 m or tighter, none at R 150 m or straighter; held over a short dip in the
  curvature (linked bends are not one arc) and shaped by where the car runs on the path.
- STEERING `= FRONT + path - KR (yaw - v kappa) - KI integral(cross) - side (KB (angle - aim) + KBD d(angle)/dt)`
  - `FRONT` = the front axle's own slip direction (the wheels point along where the front is going:
    the COUNTERSTEER, with no table of angles);
  - `path` = the Stanley term on the COURSE (a drifting nose is meant to be off the path), a small
    correction (clamped to 0.565 rad), never turning in further while the angle is 2.6 x the aim;
  - the angle's own feedback on the wheels: more angle than aimed = turn out.
- THROTTLE `= THR0 + KV (speed plan - v) + KD (aim - angle) - KDD d(angle)/dt`: the speed plan is a
  little more where the car runs inside the path, less outside (the radius of a held drift is set by
  its speed, its angle by the wheels); a floor (0.89) while the angle is short of 0.7 of the aim
  and the speed is under 2 x the plan.
- START (grip -> feint -> init -> hold): when the angle is under 0.4 of the aim, the bend asks, the
  car is over 9 m/s and under 2 x the plan: a FEINT (0.16 s the other way, the better drivers:
  skill over 0.55), then full lock into the corner with the throttle full and, for a car whose
  drive is at the back, the HANDBRAKE (up to 0.9 s or until the angle is 0.3 of the aim). Power-over
  and handbrake entry are the same phase (a car with the power breaks the rear loose on the throttle
  alone). The start ends at 0.45 of the aim, earlier by the angle's own rate (0.25 s lead).
- STABILITY LIMITS: past `1.45 x aim + 0.12 rad` or 1.25 rad (72 deg) the slide is CAUGHT (throttle
  shut, the wheels along the travel); a slide that is over 3 x the speed plan is dropped (the driver
  brakes as ever). The path's integral and every term are limited; the divisions are guarded.
- WHAT IT NEVER READS: the level, its category, a car's name. It reads the car's velocity and yaw,
  the road and the ask.

## 3. How the event sets the target; how skill maps

The ask `angle` is the event's target at full skill (a drift event 0.5 rad = 29 deg on the Ebisoo
track (chosen on the AI table below; a drift car holds 0.3 on the pan in R 22 to 40 m bends); rally stage slides 0.15 to
0.25). The driver's skill (0..1, already in `traits`) maps to:

| what | at skill 0 | at skill 1 |
| --- | --- | --- |
| angle aimed | 0.55 x the target | the target |
| angle wander (slow, seeded) | +/- 0.06 rad | none |
| speed plan in the event | 0.67 x the grip plan | 0.84 x |
| feint (turn the other way first) | none | yes (skill over 0.55) |
| reaction (already: ai/reaction.ts) | 1/30 s | 1/60 s |

Fewer spins with skill is not a rule: it falls out of the wander and the gains.

## 4. The score a drift event gives (`ai/driftScore.ts`)

Per step while sliding (angle over 15 deg, 50 km/h or more, not spun):
`points = 40/s x angle/60 deg x ((km/h - 50)/100 + 0.5) x lineFactor x combo`, with
- `lineFactor` 1.25 within 1.5 m of the zone's clip point (the painted ring), falling to 0.4 at 6 m,
  0.7 outside a zone;
- the COMBO: +0.25 for each slide linked to the last within 0.6 s, to x3; a spin or a longer break
  resets it.
The same function scores the AI laps (`tools/scratch/_driftai.mjs`).

## 5. The drift track: Ebisoo Minimart (`world/levels/drifttrack.ts`)

A parody of Ebisu Minami. Category `drift` (menu DRIFT, label DRIFT TRACK), only listed with the
switch on. Half a lap as segments (a straight, arcs of radius and turn) driven twice turned half
round, so it always closes: a 140 m entry straight, R 40 +60 deg, R 28 -70, R 28 +80, R 26 -60,
R 26 +75, an R 22 +95 deg hairpin. 12 m of race tarmac, 706 m a lap, centred on the origin, a floor
100 m round it. Kerbs on every tight bend (`autoKerbs`), armco on each bend's outside, a paint ring
and three cones just past the inside edge at each apex (the event's zones), gantry, grandstand,
paddock apron, floodlights by the busy corners (lampplan), thumbnail shipped.

## 6. Measured

SKID PAN (node, a flat dry lab surface, 60 s after a 6 s run-in, `tools/scratch/_dpone.mjs`; the angle
is the controller's own reading, the circle radius is the path):

| car, R, aim | mean angle | spread | in a drift | speed | spins/min | off the circle |
| --- | --- | --- | --- | --- | --- | --- |
| drift car, R 22, 17 deg | 15.1 deg | 4.5 | 91 % | 51 km/h | 0 | 4 % |
| drift car, R 28, 17 deg | 12.6 deg | 4.0 | 92 % | 58 km/h | 0 | 0 % |
| drift car, R 18, 20 deg | 18.4 deg | 13.6 | 82 % | 42 km/h | 0 | 25 % |
| drift car, R 28, 26 deg | 16.0 deg | 25 | 55 % | 41 km/h | 0 | 26 % |
| road RWD car (M135i), R 22, 17 deg | 7.4 deg | 7.8 | 47 % | 41 km/h | 0 | 6 % |

A held drift needs the speed to match the radius (the car's lateral grip in a drift is about 0.62
of mu x g): at a radius the speed cannot carry, the angle will not hold; the road car with its
aids does not reach the aim.

AI ON THE DRIFT TRACK (node, the drift car alone on Ebisoo Minimart, 3 flying laps, `tools/scratch/_driftai_table.mjs`,
seeds 3 and 5 x difficulty 0-4; the event asks 0.5 rad; a car nearly still for 5 s is put back on the line
as the game does; "drift" = 15 deg or more at 50 km/h or more, "slide" = 15 deg or more at 29 km/h or more,
the lap's speeds here are 40 to 65 km/h):

| seed, difficulty | lap s | mean angle | drift % | slide % | spins | puts back | score a lap |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 3, 0 | 52/58/49 | 22.6 | 4 | 25 | 0 | 0 | 15/7/12 |
| 3, 1 | 53/43/42 | 22.3 | 6 | 18 | 0 | 0 | 32/4/18 |
| 3, 2 | 89/54/76 | 41.7 | 14 | 27 | 2 | 0 | 179/91/105 |
| 3, 3 | 52/81/42 | 34.8 | 13 | 27 | 1 | 0 | 98/80/63 |
| 3, 4 | 44/72/55 | 37.1 | 15 | 31 | 1 | 0 | 62/73/104 |
| 5, 0 | 52/53/53 | 26.7 | 10 | 21 | 0 | 0 | 36/42/30 |
| 5, 1 | 48/57/38 | 26.3 | 8 | 21 | 0 | 0 | 29/23/17 |
| 5, 2 | 48/55/63 | 40.9 | 12 | 27 | 2 | 0 | 90/68/58 |
| 5, 3 | 60/51/53 | 33.8 | 15 | 27 | 2 | 1 | 87/73/89 |
| 5, 4 | 46/78/67 | 34.7 | 12 | 27 | 1 | 0 | 79/73/70 |

Mean: drift 10.9 %, slide 25.1 %, score a lap 60, 9 spins and 1 put-back in 30 laps (all 30 laps
finished). The score and the angle rise with difficulty; spins stay at 0 to 2 in 3 laps. In the real game
(stepped clock, 60 frames a second, 3 AI cars, the 4 s round the first bend) 52 % of the AI car-frames
were sliding.

ROUND 2 (each tried against the table above, same seeds; kept only if better):
- slide speed per bend (look 70 m ahead, braking 7 m/s2, the lap cap on the speed plan, braking to it
  before the turn-in): drift 9.7 % / score 45 against 9.9 % / 52 without: NOT better, dropped. Braking
  while ploughing or over the plan inside a slide: drift 2.5 to 6 %, score 7 to 25: much worse, dropped.
  A slide begun at up to 2 x the plan's speed (power-over at speed) is what makes the slide start.
- the flick started at once when the bend's side changes (instead of after the angle has died away):
  drift 8.6 % / slide 16 % / score 33 against 9.7 / 19 / 42: worse, dropped.
- the drift line through the clip rings (zone clip offset as event data, eased over the zone): drift 8.9 %
  / score 44 against 10.3 / 50, clips 194 against 185: not better, dropped.
- the event's angle: 0.2 rad: score 31; 0.3: 50; 0.4: 56; 0.5: 60 (slide 26 %); 0.6: 59 and twice the
  spins. KEPT: 0.5 (level data, EBISOO_ANGLE).
- the two stalls of round 1: the car had spun at the hairpin at about twice the slide's speed and left the
  road (beyond the floor, nothing near it); the node tool had no put-back. With the game's put-back
  (a car nearly still for 5 s is set on the line) none stalls; the real game has that (game/ai.ts aiReset).

## 7. Left

- Slides last 1 to 4 s a bend; the share of a lap is about a quarter (slide) and a tenth (drift at 50 km/h):
  the lap's own speeds are low (40 to 65 km/h) and the changes of direction still let the slide go.
- The controller's gains were fitted on the skid pan (flat, dry, one car): R 18 m / 26 deg and a
  road car with aids hold poorly.
- No in-game drift score display (`ai/driftScore.ts` is the pure scorer; HUD is a later round).
- Rally stage slides (`angle` 0.15 to 0.25) and Story / Test mode drift events set `ctx.drift`;
  not built here.

## 8. The drift event: SOLO QUALIFYING (?driftevent, with ?drift)

Owner 12-15: a drift event runs like a real one (D1GP, Formula Drift), not by position: judged solo
runs first (this step), tandem battles later. The AI count is the number of COMPETITORS; only one car
is on the track at a time. Off (`?driftevent` absent), nothing here runs: the race is as before.

THE FORMAT (data on the event; built in `ai/driftRun.ts`, `game/driftqual.ts`):
- Competitors: you and the AI count's opponents (AI 8 = you + 8). The AI count 0 is a practice
  qualifying of one. The run order is the grid draw (`shared.gridSlot`): your place in the order is
  the slot the setup would give you; the AI take the other places in the field's order.
- Each competitor does TWO SOLO RUNS. Pass 1: everyone's run 1 in the order, then pass 2: everyone's
  run 2 in the same order. One car on the track: the level's spawn (Ebisoo: 10 m before the line), a
  standing start, the start lights, through the line, ONE LAP, to the line again (716 m on Ebisoo), no
  other car.
- The BEST of the two runs counts. The order of the table: best score, then the other run's, then the
  run order.
- After every run a standings table (the scoreboard) shows everyone's runs so far.

THE JUDGING (the scorer of section 4, unchanged: `scoreStep`; the angle, the speed over 50 km/h, the
line through the clip zones, the combo) and a run's own rules (`ai/driftRun.ts`, the same code for you
and for every AI):
- A run is over when the car has driven the lap from the start (arc length along the lap, 716 m: the
  10 m run-up and the 706 m lap) and its score is the scorer's sum, a whole number.
- ENDED, 0 POINTS (the run is stopped where it happens; the numbers are `RULES` in `ai/driftRun.ts`): a
  SPIN (the car's heading 70 deg or more off its travel at over 3 m/s for 1.5 s), a STOP (under 1 m/s
  for 8 s, counted from the green), OFF THE COURSE (the car's middle more than 3.5 m past the road's
  edge, which is the armco, for 1 s), the RESET button, or 150 s without finishing.
- Where the numbers came from (`tools/scratch/cv-qualsim.mjs`, 8 AI x 2 runs on Ebisoo against the REAL
  armco, the AI of section 6): a spin held 0.4 s and 1 m past the edge for 1 s ended 16 of 16 runs at
  difficulty 2 (and 79 of 80 over difficulties 0-4); 1.5 s, 3.5 m and 8 s let 5 of 80 finish (below).
  No number here is a target: they are what a swing, a wall and a stall look like in the data.

HOW YOUR RUN FITS: the order is a queue. Your turn: the car on the spawn, the start lights (the
game's own: red, red, red, green), the world as in any practice; the run ends at the lap's end or on a
rule above, the world stands still for a moment and the BOARD comes up (the results pane).
THE AI'S RUNS ARE SIMULATED, NOT SHOWN: each is the real AI driver (`createAIDriver` with the event's
ask, so skill moves the score as measured in section 6) on the real car physics (the same ground,
fence and damage steps the game gives an AI car), one at a time, in the background, with a frame
budget, while the board is up. Why: a real event shows a few runs and lists the rest, and a run is 40
to 90 s: watching 16 of them is 15 minutes. You watch none. The board fills in as each run is done.
The runs before your turn are simulated when the event starts; the rest of the pass when you have
driven; so you wait for the simulation only on the board, never in a run.

HOW IT ENDS: after the last run, the QUALIFYING SHEET (the results pane: rank, car, best, run 1,
run 2), then RESTART (a new qualifying, new order), TRACK SELECT, MAIN MENU. No podium: it is a
qualifying, not a final.

HUD: no new banner. The run's score is on the board at the run's end, and (section 11, 12-15) while you
drive the lap panel's box shows RUN n/2, the score so far and your best in place of the lap clock.

BUILT, MEASURED (12-15):
- THE FIELD AGAINST THE ARMCO (node, `cv-qualsim.mjs`, 8 AI x 2 runs, the car drift-s13, seed 3, the numbers
  above): runs that finished / ended by a spin / off / a stop, by difficulty 0 to 4: 1 / 5 / 5 / 5; 2 / 6 /
  1 / 7; 2 / 3 / 0 / 11; 0 / 6 / 0 / 10; 0 / 6 / 0 / 10 (of 16 each). Finished runs score 3 to 56 points.
  So 5 of 80 AI runs finish and most fields are all zeros with a few small scores. WHY: the drift AI of
  section 6 was fitted with no fence (the node tool has no `clampWorld`); with the real armco it runs wide
  at the first bends (the 70 m of road after the line holds R 40 +60 deg then R 28 -70 deg at 22 m/s) and
  ends against the wall, in a spin, or still. Tried and dropped (not better): a smaller ask (angle 0.2 and 0.3 at difficulty 2 and 4, the strict numbers:
  1, 0, 0 and 0 of 16 finish), the game's own put-back of a car that stood still for 4 s (it came back into
  the same wall: 2 of 32 finish, 20 of 32 ran to the 150 s cap). The event is the judge; the AI's survival is the AI's own
  work (CK / the drift lane).
- PLAYER AND AI THROUGH THE SAME JUDGE, the real game (`cv-qualify.mjs`, 844x390 and 390x844): a field of 8 AI
  (9 drivers, 18 runs): every run scored or ended by its rule, the best of two counts, the sheet's order is
  the best, then the other run, then the run order (the check reads the sheet's DOM and the state:
  `rankOk`). A scripted driver (the race AI, no drift ask) finished both runs on your car: 17 and 8 points.
  The same AI with the drift ask on your car (1 of 16 runs finished: 2 points).
- THE WAIT (the board's frames give the simulated runs 40 ms each, the world drawn behind): 8 AI on this
  desktop: 4.8 to 7 s of simulation (about 250 us a step, 120 steps a second, 16 runs of 8 to 150 s each);
  with the CPU throttled 4x (the phone-class budget of tools/framecheck.mjs): 25 s of simulation, 59 s on
  the boards in all (a software-drawn page behind), the whole event 103 s with an idle driver (two runs of
  5 to 14 s). Worst case: every run to the 150 s cap, 16 x 150 s x 120 = 288 k steps. The runs before your
  turn are simulated before your first run, the rest after each of yours: three waits.
- RESTART x6 with a field of 3: the heap after GC 35.8 to 37.2 MB, the DOM 65 nodes every time; the same
  restarts with the event off grow 36.6 to 39.7 MB (the game's own field build), so the event adds none.

## 9. Build log 12-15 (CY): survival with the armco, and judging like a real event

### 9.1 With the fence: the baseline and its cause
Every drift tool now runs with the world's barriers (`_driftai.mjs`: `clampWorld` + the damage hit, FENCE=0 for
the old fitting; `cv-qualsim.mjs` already did). Baseline (`cy-qsall.mjs`, 16 AI x 2 runs x seeds 3 and 5 = 64 runs a
difficulty, the drift car): finished 19 / 9 / 4 / 3 / 1 of 64 at difficulty 0 to 4 (30 / 14 / 6 / 5 / 2 %): HIGHER
skill finished LESS. `_driftai.mjs` with the fence: 0 of 30 laps (115 put-backs a run: the car comes back to the
same wall).
CAUSE (per-step dump, `cy-dump.mjs`, difficulty 2 AI 3): the car comes to the first bend at 22 m/s and holds
22.3 m/s through R 40 and into R 28 whatever the plan said (18.6, then 15): (1) the slide's start allowed up to 2 x
the plan's speed and gave it full throttle with the handbrake; (2) the hold's throttle floor (0.89) held to 2 x the
plan; (3) the plan read the bend only 10 m ahead (`driftSpeed(read.kappa)`), nothing braked for it (the slide
controller's brake is 0). A held slide's radius is set by its speed: 22 m/s is a 70 m arc, the road is 28 to 40.

### 9.2 The survival fix (inside the one AI, `ai/driftEvent.ts`, `ai/driftControl.ts`)
- SLIDE PLAN (`slidePlan`): the bends of the next 70 m, each at 1.3 x `driftSpeed`, raised by braking 7 m/s2 over
  the distance less the 14 m turn-in lead: the entry speed is set for the slide. Outside a slide the car brakes to it
  (over 1.04 x). 1.0, 1.25, 1.5 and 1.6 x tried: 1.3 best at difficulty 4.
- A slide begins under 1.1 x the plan (was 2.0), the start's power is cut over 1.1 x (handbrake and lock do the
  start), the throttle floor holds only under 1.05 x (was 2.0).
- A gentler start: lock 0.5 (was 0.69), at most 0.6 s (was 1.2). Tried: 1.0 s / 0.6 and 1.2 s / 0.69 finish 30 / 33 %
  and 27 / 19 % at difficulty 2 / 4 against 58 / 70 %.
- Not built: trading angle for line near the edge; reversing out of a wall (a stuck car stays to the 8 s stop rule).
RESULT (finished of 64 runs; points: before in the old rate unit, after in the judges' 100):

| difficulty | finished before | finished after | spins / off / stop after | mean pts finished before | after | drift share after |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 19 (30 %) | 20 (31 %) | 5 / 31 / 8 | 17 | 10 | 3 % |
| 1 | 9 (14 %) | 22 (34 %) | 2 / 33 / 7 | 29 | 6 | 4 % |
| 2 | 4 (6 %) | 37 (58 %) | 2 / 19 / 6 | 30 | 11 | 6 % |
| 3 | 3 (5 %) | 46 (72 %) | 1 / 11 / 6 | 42 | 15 | 5 % |
| 4 | 1 (2 %) | 45 (70 %) | 2 / 5 / 12 | 62 | 16 | 7 % |

Finishing now rises with skill (31 to 70 %) and so does the score. THE COST, plainly: drift share (angle 15 deg or
more at 30 km/h or more, of run time) is 3 to 7 %: a car that survives the armco at the plan's speeds mostly
grips round, so the judges' ANGLE part is 1 to 4 of 25. The fenceless fitting (25 % slide) was reached at 22 m/s and
the wall. Open for the owner: how much finishing to trade for angle; the next lever is the start (an angle built at
the plan's speed). Difficulty 0 and 1 mostly run off (wander of the angle with skill 0: 31 and 33 off of 64).
Pictures: scratchpad `driftai/cy-r40r28-before-after.png` (AI 1, difficulty 4, 844x390).

### 9.3 Judging: the mapping (`ai/driftJudge.ts`)
Formula DRIFT's own page ("Formula DRIFT 101") gives: LINE 1-25 (line judge; inner clipping points and outer
clipping zones set by the judges), ANGLE 1-25 (angle judge: the slip angle across the pass, pushed in as many places
as possible, minimal mid-corner steering, smooth transitions), STYLE 1-30 (style judge: smoothness and
excitement, aggressive flicks, closeness to walls, difficulty, fluidity, proximity to the lead car), and a style
mark 1-10 from each of the line and the angle judge. It states no total; the sum is 25 + 10 + 25 + 10 + 30 = 100.
(An older fan page lists 25 / 25 / 30 + 10 + 10; another lists 40 / 40 / 20: not used.) D1GP: line, angle, speed,
style with the judges' own weights: not confirmed here (EST). So: LINE 25, ANGLE 25, STYLE 50 (WEIGHTS: one place).

| real judging | the scorer had (rate score, section 4) | now (`driftJudge.ts`) |
| --- | --- | --- |
| line: inner clip points, outer zones, in order, by proximity | one ring per bend, a factor on the rate | per bend an OUTER zone then the INNER clip point, met in order (a stage pointer along the lap), each by its nearest miss (full 1.5 m, none 6 m); inner 60 %, outer 40 % of a bend; line = 25 x the mean of the bends |
| angle held through the zones | angle x rate everywhere | 25 x the mean over bends of (mean slip angle while drifting in the zone / 0.8 of the event's angle, 1 max) x the share of the zone drifted |
| style: speed, commitment, smoothness | speed in the rate; a combo | 50 x (40 % mean drift speed 30 to 100 km/h, 30 % the share of the run drifting (full at 55 %), 30 % the angle's hunting (rad/s, full under 0.4, none at 2.2)) |
| deduction: straightening | none | 3 per bend where the angle dropped at speed after drifting |
| deduction: a spin | the run ends, 0 | the same, and a swing (a spin begun) -5 |
| deduction: wheel off the course | the run ends after 1 s past 3.5 m | -1 a second past the road edge, to 10 |
| deduction: hitting a clip marker | none | -2 per bend where the car's middle is on the cones (`markLateral`, level data) |
ONLY SLIDING SCORES (owner 12-25: no slide, no score): a clipping point or zone counts only when it is met drifting;
the whole of STYLE is multiplied by the share of the run spent drifting (full at 55 %); each deduction above is a
PERCENT of what the run earned, not points, so it cannot wipe out a run that did drift. Measured, finished runs: a
stock hatch gripping round 1-4 of 100 (before 16-31), the drift field 6-16.
The numbers beside FD's (outer zones, deductions' sizes, style's parts) are EST. The ring/cone/outer data are Level
data on Ebisoo (`world/levels/drifttrack.ts`, `zones[].outerAt/outerLateral/outerR`). The rate score
(`scoreStep.points`) stays (the tools read it); a run's RANKED POINTS are the judges' total (0 when the run ends
on a rule). Total 0 to 100; many AI runs finish with deductions that take most of it (markers and the
inside: the AI cuts the inside kerb).
THE BOARD: each finished run's cell is its points with the split under it (`L` line, `A` angle, `S` style, `-` the
deductions); your last run's line reads `LINE n . ANGLE n . STYLE n . -n`. No new banner. Pictures: scratchpad
`driftai/cy-board/sheet_844.png`, `sheet_390.png`.

## 11. Build log 12-15 (DA): the score box, the points-first sheet, the drift guide

Owner 12-15 after testing qualifying: no points on screen, the final unclear, no guide for drift.
All behind ?driftevent; off, nothing here runs (laps.ts asks `driftHud()`, which is null with no qualifying).
- SCORE BOX (`hud/laps.ts drawHudLapDrift`, numbers from `game/driftqual.ts driftHud`): the lap panel's own rect
  (same size and place) holds, row 1: `RUN n/2` (green) left and `<score> PTS` right; row 2: `BEST <pts> PTS` or
  `BEST --`. The live score is `splitOf(run.score.judge, run.event).total` (the judges' total of what has been done
  so far: it builds as the zones are met and the deductions come off; no change to CY's files); after the end, the
  run's final points. Shown from the intro to the last board (0 PTS before the run), not on the sheet. No banner, no
  floating numbers. The lap time is not shown: drift judging ignores time.
- SHEET (`menu/driftsheet.ts`): titled QUALIFYING (the sheet's sub-line ends FINAL); the BEST and each run's POINTS are
  the big number (1.25 em), the split `L17 A5 S27 -27` (or the end reason: SPIN, OFF, STOP) small (0.7 em) under it;
  every run cell has the small line (empty = a blank), so all rows are the same height.
- GUIDE (`guide.ts RULES.drift`, `game/menuflow.ts eventKind` -> 'drift' when `driftQualOn()`): 8 cards, the first
  time (rulesSeen 'drift') and from PAUSE > RULES: the goal, line + angle, style, start a drift (HAND / SPACE), hold
  it, points lost, the score sheet, the format. The qualifying's first board now waits for the cards (`stepDriftQual`: not while
  `guidePending` / `rulesPending`), as the guide opens over the field.
- NOT BUILT: the tandem battles (the format card says they follow).

### 9.4 Round 2 (CY, 12-15): angle at the plan's speed, inside cuts, the low-skill wander
Same table, 3 seeds (96 runs a difficulty), round 1 head (after the foreman merge) against round 2:

| diff | finished r1 | r2 | drift share r1 | r2 | angle pts (of 25) r1 | r2 | deductions r1 | r2 | mean pts all r1 | r2 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 31 (32 %) | 38 (40 %) | 2 % | 5 % | 1.0 | 1.5 | 32.2 | 35.0 | 2.1 | 1.9 |
| 1 | 31 (32 %) | 64 (67 %) | 4 % | 7 % | 1.6 | 2.2 | 32.5 | 33.9 | 2.1 | 4.1 |
| 2 | 53 (55 %) | 69 (72 %) | 6 % | 8 % | 1.8 | 2.3 | 28.2 | 29.8 | 6.5 | 8.7 |
| 3 | 58 (60 %) | 61 (64 %) | 5 % | 7 % | 1.5 | 2.0 | 27.8 | 27.6 | 8.0 | 9.0 |
| 4 | 66 (69 %) | 67 (70 %) | 7 % | 9 % | 2.0 | 2.4 | 27.4 | 26.8 | 10.4 | 11.4 |
(angle pts and deductions are means over finished runs; run-to-run noise is about 7 runs of 96.)
KEPT: the hold's base throttle 0.5 (was 0.277): the hold carries the power that keeps the rear slipping (the
throttle also steers the angle: kd), finish up and share up at every difficulty. The angle's wander cut by the
room to the road's edge (`DriftRef.room`: none within 1.2 m of the edge, all from 4.2 m in): d1 64 of 96 finished
against 53 without, d0 51 against 48, inside the noise but never worse.
1. ANGLE AT THE PLAN'S SPEED: measured on this car (the stock drift S13, 5.8 s to 100 km/h: about 170 kW, not 400 kW;
   `tools/scratch/cy-hb.mjs` drives it on the Ebisoo tarmac): at 16 to 20 m/s the handbrake plus full lock gives 5 to 8
   deg after 1 s and the yaw dies; a feint (0.3 s the other way) then full throttle and lock gives 10 to 15 deg
   after 1.5 s at 19 m/s: the angle builds slowly, a bend is 1.5 to 2.5 s. Tried, 96 runs at difficulty 2 and 4 (finish /
   share): a longer feint 0.3 s (39 / 29 %, 6 / 11 %), the start's power kept to 1.4 x the plan (49 / 54 %), the
   handbrake only in R under 30 m (47 / 55 %), no handbrake (41 / 58 %), a longer start 0.9 s (40 / 23 %), a higher
   throttle floor (68 / 65 %, 7 / 9 %), kd 0.6 to 1.5 (finish falls, share 7 to 11 %), thr0 0.7 (64 / 61 %, 9 / 10 %).
   Only the base throttle 0.5 was better. The angle points stay at 2 of 25: a car that holds R 28 to 40 inside 12 m of
   road at its plan's speed (15 to 19 m/s) slips about 5 to 10 deg, not 25 to 30. More angle at this speed needs more
   engine than this car has (the owner's 400 kW car is not in the garage), or more road.
2. INSIDE CUTS: tried a line for the front axle (the outer zone, then the clip point, then out, from the zones as
   data, eased by a cosine between the points; `lineK` 0.5 and 1): finish 55 / 44 % and 39 / 9 % at difficulty 2 / 4
   against 78 / 67 % without: DROPPED, deductions fell only from 30 to 26. Tried the aim cut by the inside
   excursion (`kxa` 0.03 to 0.1): finish 40 / 60 %, points 6.6 / 12.7 against 8.8 / 10.5: not better, DROPPED. A
   finished run's deductions are about 4 straightened bends (13), 4 to 5 bends on the cones (9) and 5 to 10 s past the
   edge: the car slides short and cuts the inside after the apex. NOT SOLVED.
3. LOW SKILL OFF (difficulty 0 and 1): off 55 and 52 of 96 became 41 and 25. The rest of d0 is the hairpin (R 22) at
   the plan's 6 to 9 m/s and the 2nd and 3rd bends: not the wander. A higher minimum slide speed (12, 14, 16 m/s)
   did nothing there.

## 10. Round 3 (CY, 12-15): the drift event deals DRIFT-SPEC cars; the lock is an upgrade; the AI knows its score

### 10.1 What was dealt, and why it was stock
`game/grid.ts spawnAI` dealt the VS AI field: `aiCarIds` = YOUR car's id for every AI (AI CARS: same, the default) or
your class's cars (AI CARS: class), each made by `makeCar(id)` at its STOCK row. A build is dealt at its race levels only
where `rallyField` holds: your levels put you in a class that has builds (`buildClassAt`), or `?buildlist` is on and your
class has builds (`fieldHasBuilds`), or the race has an upgrade spec (`aiBuildFor`). The Drift Pro class has plain
`cars` and, with the road versions moved out, the drift cars are `builds` of it, reached at their
race levels [8,6,7,7,8] (the E46 [7,6,7,7,8]); none of the three held at a drift event, so every AI was the road
version (S13: 151 kW, steerMax 0.56, ABS and TCS on the others) and, with the switches off, the old drift row (0.85 lock,
no aids). Your car was fitted from the garage levels (stock unless you picked others). The tuning of rounds 1 and 2
was on that old row (`makeCar('drift-s13')`, no switches): it is NOT the drift-spec car.
### 10.2 The dealing (behind ?driftevent; `game/driftdeal.ts`, hooked in `game/grid.ts`)
- the field: ids from the Drift Pro series (`carclass.ts` family drift, type Pro: its cars and its builds), a shuffled
  deck dealt in turn; all fitted at their race levels (`fitDriftBuild`: levelMods, faultMods, rally/drift spec:
  the row's steering lock, rear axle, no aids, yaw inertia). Measured (`cy-deal.mjs`, race levels):
  S13 mods.power x2.79 (421 kW, 1200 kg, lock 0.85, no aids), S15 x2.17, RX-7 x1.58, Chaser x1.70, Skyline x2.02,
  Supra x1.73, 350Z x1.93, E46 x1.00 (its row), all lock 0.85, aids off.
- you: a series car left at its STOCK levels is fitted at its drift build when the event starts (`fitPlayerDrift`);
  levels you set yourself are kept.
### 10.3 The table with the real field (3 seeds, 96 runs a difficulty, `cy-qsall.mjs`, laptop)
Race-spec field, the AI's push (10.5) on, throttle 0.6 / kd 0.4 (10.4):

| diff | finished | spin / off / stop | drift share | angle pts of 25 | deductions | mean pts (finished) | mean pts (all) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 64 (67 %) | 3 / 26 / 3 | 6 % | 2.0 | 33.7 | 6 | 4.2 |
| 1 | 60 (63 %) | 1 / 22 / 13 | 7 % | 2.4 | 32.4 | 8 | 4.9 |
| 2 | 51 (53 %) | 15 / 13 / 17 | 9 % | 2.6 | 33.0 | 9 | 4.8 |
| 3 | 65 (68 %) | 11 / 7 / 13 | 11 % | 3.5 | 31.6 | 12 | 8.2 |
| 4 | 64 (67 %) | 11 / 6 / 15 | 10 % | 3.7 | 31.3 | 13 | 8.6 |

Before this round's changes (the race-spec field with round 2's gains, push off, no lock ladder; PC, sha d7971e0e):
finished 36 / 35 / 50 / 60 / 67 %, share 4 / 6 / 7 / 9 / 10 %, angle pts 1.3 / 1.9 / 2.3 / 3.1 / 3.7, pts (all)
1.4 / 1.8 / 2.8 / 5.4 / 8.1. THE FINDING: 421 kW does not change the picture much: the race-spec cars slide 6 to 11 %
of the run, like the old row; the road is 12 m wide, R 22 to 40, and the speed plan (15 to 19 m/s) bounds the angle.
### 10.4 Angle ideas re-tried with the power (diff 2 and 4, 96 runs each; noise about 10 runs)
base (thr0 0.5, kd 0.085): 44 / 57 % finished, share 7 / 9 %, angle 2.3 / 2.9; feint 0.3 s: 36 / 34 %, 9 / 11 %, 2.5 / 4.6 (spins
15 / 21: dropped); start power to 1.5 x plan: 35 / 63 %, 4 / 6 %; no handbrake: 38 / 44 %, 3 / 4 %; thr0 0.277: 34 / 49 %;
thr0 0.7: 55 / 67 %, 9 / 10 %, 2.9 / 4.2; a longer start 1.0 s lock 0.69: 32 / 39 %, 9 / 12 %, points 1 / 4 (dropped); kd 0.6: 59 / 65 %,
9 / 10 %, 2.4 / 3.6; thr0 0.7 + kd 0.6: 56 / 51 %, 10 / 15 %, 2.9 / 4.8 (27 spins at d4); thr0 0.6 + kd 0.4: 65 / 66 %,
9 / 11 %, 2.5 / 4.1, points 6.0 / 9.0: KEPT (`GAINS.thr0` 0.6, `GAINS.kd` 0.4). The feint, the start power and the handbrake
pull are `GAINS` entries now (feintS, powerOver, hbPull), defaults as before.
### 10.5 THE AI KNOWS ITS SCORE (`game/driftdeal.ts driftPush`, `game/driftsim.ts readPush`)
Once a bend (the judge's stage pointer has passed another bend) an AI reads its running total (`splitOf`), projects it
over the lap and compares it with its target: the best finished run of the event so far (`noteFieldBest`; the AI runs
only: your runs are in `game/driftqual.ts`, which should call `noteFieldBest(points)` in `record` - not done here) or its own
earlier run. Behind by 10 % or more with 3 bends or fewer to go: it pushes (angle ask up to +35 %); ahead by 25 %: it
plays safe (angle ask down to -25 %). One comparison per car per bend, no per-step cost. The speed plan was first moved by
the push too (+/- 10 %): mean pts (all) 4.3 against 4.5 with no push; moving the angle ask only: 6.2: KEPT that
(`GAINS.push`, `pushAngle`, `pushSafe`, `pushSpeed` 0).
### 10.6 THE STEERING LOCK IS AN UPGRADE (owner 12-15; behind ?upvariety)
`upgradevariety.ts steerLockAt`, limits as data in `upgradeprofiles.ts` (LOCK_LIMITS, EST): from the car's stock lock
(0.56, or its row's) in equal steps over SUSPENSION from its stock level to its own limit at level 10: drift-heritage RWD
cars (S13, S15, Skyline, Chaser, Supra, AE86, E46, RX-7, 350Z) 0.87 rad (50 deg); other rear-drive 0.70; four-wheel 0.62;
front-wheel 0.58. `levelspec.ts levelSpecOf` puts it on the spec with the rally build's fields, for the player
(game/menuflow.ts), the AI at a build (game/grid.ts), an AI at its levels (game/aiupgrades.ts) and the drift build
(driftdeal.ts); `driftspec.ts` no longer sets `steerMax` with ?upvariety (the aids, rear axle and inertia stay).
The S13 at its race SUSPENSION 7 has 0.72 (it had 0.85). Lock by SUSPENSION 1..10 (`cy-lock.mjs`): S13 0.56 until its stock 4,
then .61 .66 .72 .77 .82 .87; saloon-rwd (stock 3) .58 .60 .62 .64 .66 .68 .70; Golf-type FWD .56 .. .58; wrz-awd .57 .. .62.
Racing: a saloon-rwd AI lap on Thruston (`cy-lap.mjs`, difficulty 4, 3 laps): SUSPENSION 10 laps 63.71 s with 0.56, 63.68 s
with the 0.70 lock; stock suspension identical with the switch on and off (67.66 / 64.69 / 64.59); the AI's steer input
falls .67 to .53 (the same wheel angle): the AI and the player read `spec.steerMax`. The drift table with the ladder
(`UPVARIETY=1`): finished 74 / 65 / 68 / 51 / 50 %, share 7 / 9 / 10 / 13 / 12 %, angle pts 2.1 / 2.2 / 2.4 / 4.3 / 4.0,
spins up to 19 / 20 at d3 / d4, mean pts (all) 4.6 / 4.2 / 6.7 / 7.3 / 8.5: more angle, more spins, the points the same.

### 10.7 Round 4 (CY): is the angle limit PHYSICS or CONTROLLER? (a measurement; no physics changed)
Tools: `tools/scratch/cy-pan.mjs` (open loop: a steady circle at V, an initiation, a PD hold of the body angle, the rear
axle's telemetry), `cy-panai.mjs` (the slide controller on the pan at race spec, the telemetry averaged over the held
slide). The S13 at race levels, aids off: mods.power 2.79 = 421 kW, 1200 kg, lock 0.85, mu 1.18,
gears 3.32 / 1.90 / 1.31 / 1.00 / 0.75, final 4.25, wheel R 0.303 (redline 7200 rpm: tops 16.2 / 28.3 / 41.1 m/s in 1 / 2 / 3).
- CAN IT REACH 30 deg+ AT 15-21 m/s? YES, open loop: full lock plus throttle reaches 41-51 deg; the handbrake then power
  reaches 47-54 deg (54 / 49 / 47 at 15 / 18 / 21 m/s); a feint then lock only 16-17 deg; in 3rd gear (manual) the feint reaches 36
  deg and the handbrake 85+ (a spin: a PD hold of mine does not catch it). No aid acts (the S13 build has none: TCS steps 0).
- CAN IT HOLD IT? The slide controller on the pan (R 30, aim 30 deg, `cy-panai.mjs`): at 15 m/s it holds 33 deg for 83 % of the
  time, rear slip 34 deg, rear slip speed 15.9 m/s, rear drive force FxR 4.6 kN, rear lateral FyR 3.2 kN (peak 7.1 kN), lateral
  acceleration 6.7 m/s2 (0.68 g), rpm 6900 on the limiter 69 % of the time, wheels spinning 100 %, gears 1 / 2. At 18 m/s it holds 33 deg only
  55 % of the time and the speed falls to 12.9 m/s (radius 39 m, 4.3 m/s2); aiming 40 deg: 18 to 29 % of the time. Manual 2nd gear:
  34 deg at 15 m/s 87 % of the time (R 35, 6.4 m/s2), 42-45 deg at 12-14 m/s. Nothing holds 30 deg+ at 18 to 21 m/s on R 30: the
  car settles to 12-15 m/s.
- WHY (the model, with the numbers):
  1. THE REAR AXLE'S LATERAL SHARE FALLS WITH WHEELSPIN. At a held 33 deg the rear tyres spin 90-110 % over road speed (slip
     speed 11-17 m/s on 13-15 m/s); the friction vector follows the slip velocity (the combined-slip axle in physics/wheelspin.ts), so the
     lateral force is FyR 3.0-4.3 kN of a 7.1 kN peak (42-60 %) while FxR 3.2-4.6 kN: |F| 5.2 kN, 73-80 % of peak (slideGrip 0.85). A
     real drift car runs its rear 20-50 % over (EST), so most of its tyre force is sideways. Our lateral capacity in a held drift is
     0.5 to 0.7 g; a D1 / FD car at 60-80 km/h holds 30-50 deg on 0.9 to 1.2 g (EST).
  2. THE REV LIMITER CUTS THE POWER. The auto box holds its gear while sliding (powertrain.ts: no upshift while the car is
     drifting or the wheels spin over 2.5 m/s), so at 15-18 m/s the car sits in 1st / 2nd with the wheels spinning at 28-33 m/s:
     the 7200 rpm limiter is on 57-100 % of the time and the wheel torque averages 105-180 N.m against 530 N.m free: about 140 kW
     of 421 reaches the road. That is why 421 kW did not change the angle picture (round 3): the power is gear-bound.
  3. NOT the cause: the tyre curve (peak at about 8 deg, 0.85 of peak from about 20 deg, no cliff, vehicle.ts TUNE), a torque cap
     or TCS (none), yaw inertia (Izz 6054 kg m2, the same row as before), the lock (0.85 rad is reached; the controller uses 0.5-0.85).
- SO: the 30 deg is reachable and holdable at about 15 m/s (R 30); above that it is the model's lateral capacity in a held drift
  (0.5-0.7 g) and the gear / limiter, with the controller's contribution on top (it cannot pick the gear: the auto box is
  not under its control). Real-car comparison numbers are EST. Owner discussion before any physics change: the candidates are
  (a) the wheelspin's lateral share (the combined-slip axle), (b) the auto box's gear hold in a slide (so a car in a drift runs
  2nd / 3rd at about 1.3 x road speed), (c) the limiter's torque cut.
- ROUND 5 (proposal, controller only): a sustainable-angle map from the pan (angle against speed, radius, throttle, gear) as the
  controller's data; the aim = the sustainable angle at (speed, bend radius) not the event's fixed angle (about 33 deg at 15 m/s
  R 30, falling to 20 deg at 18 m/s); the speed plan from the measured held lateral acceleration (0.65 g, not the 1.3 x 0.62 mu g
  of round 1); and a gear request in the driver's output (shiftUp) while sliding, if the owner agrees the box stays auto.

### 10.8 Round 5 (CY, 12-15): the sustainable-angle map, the held-acceleration plan, the feathered throttle, the handbrake
Controller only, behind `?drift`; each a `GAINS` entry in `ai/driftControl.ts`; no physics changed. OWNER DECISIONS (12-15): the AUTO BOX STAYS as it is
(it holds the gear in a slide on purpose), no tyre change; so the driver's GEAR REQUEST I built first was DROPPED (code and flag removed); the HANDBRAKE is a tool of the
kit. Race-spec field, push on, 3 seeds, 96 runs a difficulty (finish, drift share, angle pts of 25, deductions, mean pts of all runs).
THE FEATHERED THROTTLE: what rear wheelspin (the driven wheels' lead over road speed) holds the most with the box as it is? The pan
(`cy-panai.mjs SPIN`, R 30, aim 30 deg, a PI on the throttle for the spin ratio; V 12 / 15 / 18 m/s):
| spin ratio | angle held | in the slide | speed kept | rear lateral force (peak 7.0 kN) | on the limiter |
| --- | --- | --- | --- | --- | --- |
| the AI's own throttle (0.5 to 0.9) | 24 / 33 / 34 deg | 48 / 81 / 53 % | 14 / 15 / 13 m/s | 4.0 / 3.1 / 4.2 kN | 15 / 75 / 73 % |
| 0.1 | 21 / 16 / 26 | 9 / 3 / 24 % | 12 / 16 / 10 | 4.9 / 5.9 / 4.4 | 0 / 92 / 53 % |
| 0.2 | 19 / 18 / 23 | 26 / 17 / 25 % | 12 / 14 / 14 | 5.1 / 5.0 / 5.2 | 28 / 0 / 0 % |
| 0.35 | 19 / 25 / 25 | 41 / 60 / 41 % | 15 / 14 / 14 | 4.3 / 4.9 / 4.8 | 21 / 0 / 0 % |
| 0.5 | 27 / 31 / 31 | 79 / 66 / 55 % | 15 / 15 / 15 | 4.1 / 4.4 / 4.3 | 0 / 0 / 9 % |
| 0.8 | 29 / 34 / 33 | 99 / 58 / 60 % | 16 / 13 / 13 | 3.0 / 3.9 / 4.2 | 71 / 78 / 80 % |
The most lateral force is at a LOW ratio (0.1-0.2: 5-6 kN) but the angle is not held there (the slide closes: 3-26 % of the time); the ratio that holds the
angle AND the speed at 12-18 m/s without sitting on the limiter is about 0.5 (27-31 deg, 55-79 % of the time, speed 15 m/s, gear 2, rpm 5300-5500, 4.1-4.4 kN). It is
`GAINS.spinTarget` (`feather()`: a PI on the throttle in the hold, capped by the speed plan's own throttle when over 1.15 x the plan).
THE HANDBRAKE (`startPull`, `holdPull`; `GAINS.hbMode`): a pull to START the slide only in a tight bend (R under `hbR` 40 m) at 11-21 m/s, 0.45 s less 40 % of the
driver's skill, while the angle is under 0.3 of the aim; a short pull of 0.2 s (less 40 % of skill) to ADD ANGLE when the hold's angle is under `hbAdd` 0.55 of the aim, the road
has room (`DriftRef.room` 0.5 or more) and `hbGap` 1 s have passed; the catch is the hold's own countersteer once released. Round 4: a long pull spins at 15-20 m/s.
THE TABLE (finished of 96; share; angle pts; mean pts of all runs), difficulty 0 / 1 / 2 / 3 / 4:
| setting | finished % | drift share % | angle pts | mean pts |
| --- | --- | --- | --- | --- |
| base (handbrake as round 4: a 0.9 s pull in every start of a rear-drive car) | 60 / 69 / 57 / 59 / 64 | 6 / 8 / 9 / 10 / 10 | 1.8 / 2.4 / 2.7 / 3.2 / 3.6 | 2.9 / 4.7 / 5.6 / 6.4 / 7.1 |
| handbrake as a tool (hbMode 1: KEPT, default on) | 58 / 71 / 57 / 59 / 66 | 5 / 7 / 7 / 8 / 9 | 1.9 / 2.0 / 2.2 / 2.6 / 3.0 | 3.3 / 4.7 / 5.3 / 7.3 / 11.0 |
| hbMode + spinTarget 0.5 | 55 / 70 / 59 / 61 / 51 | 6 / 6 / 9 / 11 / 11 | 2.0 / 2.0 / 2.3 / 3.3 / 3.4 | 3.3 / 5.3 / 6.2 / 8.1 / 10.2 |
| hbMode + spinTarget 0.35 | 51 / 66 / 59 / 69 / 54 | 5 / 6 / 8 / 10 / 9 | 1.8 / 2.2 / 2.5 / 2.9 / 3.2 | 2.8 / 5.2 / 6.2 / 12.1 / 9.1 |
Diff 2 and 4 only (96 runs): spinTarget 0.5 alone 49 / 43 % finished, share 9 / 14 %, angle 2.5 / 4.6 (the angle up, the finish down by 18-24 points, 27 spins at d4: NOT kept);
0.35 alone 55 / 59 %, angle 2.7 / 3.9; 0.8 alone 53 / 40 %. aimMap (the sustainable-angle map) 76 / 84 % finished, share 5 / 5 %, angle 1.5 / 1.1, mean pts 9.2 / 16.6: it
turns angle into finishing and points (deductions 33 to 19), flag OFF; planA 8 (the held lateral acceleration 0.8 g): 66 / 48 %, pts 4.0 / 5.1: worse, OFF (planA 6.4: 65 / 53 %,
pts 3.3 / 3.3). Hold throttle and handbrake variants (hbR 30, hbStart 0.3, hbAdd 0.4, hbGap 0.6 / hbAdd 0.7): all inside the noise of hbMode.
READ: the handbrake as a tool is better where the points are (d3 / d4: 7.3 / 11.0 against 6.4 / 7.1, deductions 32 to 26) at the same finish and a little less angle (3.0 against 3.6 at d4), so it is
KEPT; the feathered throttle raises the angle only by spending the finish, and the map and the plan lower the angle or the points: all three OFF. The angle stays 2 to 4 of 25 at every
setting: the wheelspin share of the rear axle (10.7) is what limits it, not the controller. Noise: about 10 runs of 96.

## 13. The TANDEM BATTLES after the qualifying (?driftevent; DF, 12-15)

Owner 12-15: "the drifting only does the qualifying, there is no final run yet, where you are head-to-head with
another car"; no lap count in a drift event's pre-race menu, test mode included. All behind ?driftevent; off, nothing
here runs (`tandemAskFor` is null, the ask's `pace` / `brake` are unset, the laps row is as before).

### 13.1 The real format (Formula DRIFT / D1GP, from memory: the real rules are EST here)
- QUALIFYING seeds a bracket of the TOP 16 (Formula DRIFT: Top 32 then Top 16 on bigger fields; D1GP: Top 16 / Top 8).
- A BATTLE is two runs: each driver leads once and chases once. The two cars start close, the chase just behind.
- The LEAD is judged on its own qualifying-style run (line, angle, style).
- The CHASE is judged on PROXIMITY (how close it stays), on MIMICKING the lead's line and angle, matching or
  out-angling it, and its own style.
- Deductions: passing the lead (unless the lead errs), causing contact, a spin, going off the course.
- The judges pick the battle's winner; a draw is ONE MORE TIME (the pair is run again).

### 13.2 Mapped to our judge (data and weights; every number EST: the series publish no formula)
- Bracket size: the largest power of two within the field, at most 16 (`game/tandembracket.ts bracketSize`): 16 or more
  drivers Top 16, 8 to 15 Top 8, 4 to 7 Top 4, 2 or 3 a FINAL alone, 1 none (the qualifying sheet stays). AI 8 (9
  drivers) = Top 8 and the 9th watches. Seeded by the qualifying rank, 1 v last in bracket order (1 v 8, 4 v 5, 2 v 7,
  3 v 6: `seedOrder`), so the top seeds meet last.
- A battle = 2 runs, run 1: the better seed (`a`) leads, run 2: `b` leads. A battle's TOTAL for a driver = its lead
  run's points + its chase run's points (each of 100). The higher total wins; within 3 points (`OMT_MARGIN`) it is ONE
  MORE TIME: the pair again, once; still within 3: the higher seed.
- LEAD run: `ai/driftJudge.ts` exactly as qualifying (line 25, angle 25, style 50, deductions): `lead.run.points`.
- CHASE run (`ai/tandemJudge.ts`, `CHASE`): PROXIMITY 40 (time-weighted: full at 10 m centre to centre, none at 35 m),
  LINE 20 (its lateral against the lead's at the same lap metre: full within 1.5 m, none at 6 m; the lead leaves a
  trace by lap metre), ANGLE 20 (its angle against 0.9 of the lead's where the lead is over 0.1 rad: matching or
  out-angling is full), STYLE 20 (its own style part of the judge, speed / commitment / smoothness). Deductions:
  a PASS (ahead of the lead by 2.5 m for 0.5 s, once in 4 s) -10, CONTACT (centres nearer than 0.85 of a car length,
  once in 2 s) -5, a swing -5, 1 a second off the course; at most 40. A spin, a stop or leaving the course ends the
  run with 0, as qualifying (`RULES`). No pass or touch counts against it while the lead is stalled (under 3 m/s
  or spun).
- The lead's MISTAKE (spin, off, stop: its run ends 0) ends the pair run: the chase is judged as far as it went and
  keeps `MISTAKE_KEEP` 0.6 of its marks plus the rest by how far it got. The lead finishing its lap first: the chase
  is judged to the end of its own lap, the proximity measured while the lead is still on its lap.
- Both runs are judged to their end: a chase that is out leaves the lead its lap (the rest of your pair is run
  at once on the board when it is your run that ended first).

### 13.3 The AI as lead and as chase (the one AI)
- LEAD: its qualifying drive (the push reads the field's best).
- CHASE: the one AI driver with a FOLLOWING TARGET: the event's ask gains `pace` (the speed plan's scale) and
  `brake`; `game/tandemsim.ts askChase` sets them each step from the lead's place: pace = 1 + 0.045 x (gap - 11 m)
  + 0.05 x (lead speed - own), within 0.5 to 1.2 (0.6 at under 5 m), and its asked angle is the lead's, 1.1 x, within
  0.6 to 1.1 of the event's. Too close and closing (under 8 m): a brake, 0.12 per m/s closing + 0.05 per m short, at
  most 0.5 (`driftOr` puts it over the driver's own). It never rams: measured contacts below.
- Both cars in a live battle are the world's: the AI car is in `game.ai` with the lead's or chase's ask (game/ai.ts
  `aiWant` reads `tandemAskFor`) and no other car in its way; in the background the same ask and judging are stepped
  by `game/tandemsim.ts stepPair` with `carContacts` between the two.

### 13.4 The flow, the board, the score box, the cards
- After the last qualifying run (`game/driftqual.ts endQualifying`) the bracket board comes up (`game/tandem.ts`):
  the drift sheet's own table (`menu/driftsheet.ts`, heads POS / CAR / QUAL / one column a round): each driver's
  battle points in a round column, with `WON` / `LOST` / `LIVE` and `V` the opponent's number. While the AI's
  battles are computed (a 40 ms slice a frame) the line reads RUNNING THE BATTLES; on your turn the button is
  BATTLE n, then RUN 2, then ONE MORE TIME if it is drawn. A driver who did not make the bracket (the 9th of 9)
  watches the same board run to the final sheet (TANDEM RESULT: placings, winner).
- Your run: the board's button hides the menu, the AI car is put on the track (the lead on the spawn, the chase 12 m
  behind), the cards on the first time, the lights, the world runs. At the end the world shows it for 0.9 s, then the
  board again. RESET ends your run (0).
- SCORE BOX (`hud/laps.ts drawHudLapDrift`): row 1 `LEAD` or `CHASE` left and the live points right; row 2
  `BATTLE n . RUN k/2`. The chase's live points are its marks so far. No banner.
- GUIDE: `guidetandem.ts` RULES.tandem, 4 cards (the format, when you lead, when you chase, the chase's lost points), the
  same card path, shown the first time a battle starts (`rulesSeen('tandem')`) and replayed from PAUSE > RULES
  (`menuflow.ts eventKind` is `tandem` while the battles are on). Card 8 of the drift deck now names the battles.
- NO LAP COUNT: `menu/setup.ts addLapsRow` hides the LAPS row when the level has a drift event and ?driftevent is on,
  in every mode.

### 13.5 Measured (DF, 12-15; `tools/scratch/df-tandemsim.mjs`, 8 AI, each pair run twice with each leading, seeds 3 and 5 = 32 pair runs a difficulty, laptop, drift cars at their race levels)
| diff | both runs finished | lead mistake (run ends) | mean proximity (share of 40) | contacts counted | passes counted | mean chase pts | mean lead pts |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 24 of 32 | 6 | 0.78 | 12 | 1 | 42 | 6 |
| 1 | 23 of 32 | 4 | 0.71 | 14 | 14 | 39 | 8 |
| 2 | 26 of 32 | 3 | 0.77 | 17 | 7 | 41 | 10 |
| 3 | 14 of 32 | 13 | 0.78 | 8 | 14 | 38 | 9 |
| 4 | 15 of 32 | 12 | 0.77 | 6 | 12 | 40 | 9 |
(contacts and passes are the judge's counted events: a touch is the centres within 0.85 of a car length, a pass is 2.5 m
ahead of the lead for 0.5 s, neither counted while the lead is stalled.) The chase finishes its own lap in nearly every
run where the lead does not err; a pair run that ends early is the LEAD's mistake (spin, off, stop) at the higher
difficulties, as in qualifying (9.2). Cost: about 150 us a step for two cars: a pair run (45 s) takes about 0.8 s of node
time, so the 7 battles of a Top 8 (14 pair runs, more with a draw) cost about 12 s on the laptop, run in 40 ms slices a
frame while the board is up (`tandem.simMs`). THE FIRST TRY, for the record: with the speed scale alone (no `brake`) the
chase passed or hit the lead in 8 of 8 runs (a car in a held slide does not slow for a lower plan speed: the controller's
brake is 0 there); the `brake` over the driver's controls (under 8 m and closing) took contacts to 2 and passes to 0 in the
same 8 runs. WEIGHTS FINDING: a chase run scores 25 to 70 (mostly proximity, 30 to 39 of 40) while a lead run scores
5 to 20 (the qualifying's own low numbers, 10.3), so a battle total is mostly its CHASE points; the judge's
weights are EST and are one table (`CHASE`) if the owner wants the lead to count more.
Open (owner): the draw margin (3 points), the chase's weights, the mistake rule (the pair run ends, the chase keeps 0.6 +
0.4 x its progress), whether the lead should be able to shake the chase (it never tries: its drive is its qualifying one).

## 12. Build log 12-15 (DE): the drift recorder (drift round 6, step 1)

`?driftrec=1` (with `?drift`, `?driftevent` and `?report=1`; `FIX.driftrec`) records YOUR qualifying runs for
the AI that will learn from the owner (NOTES Decisions, "DRIFT AI LEARNS FROM THE OWNER"). Nothing for the AI yet.
- `game/driftrec.ts`: `driftRecStart` (your run begins), `driftRecStep` (after the judge's read, every physics
  step; a row every 0.1 s of sim time and one at the run's end), `driftRecEnd` (the run is recorded in its
  competitor: the trace is posted ONCE). Read-only; off, none of it runs and nothing is posted.
- SAMPLED BY SIM TIME (0.1 s), not per course metre: the cost is the same at any speed, a standing car still shows
  (the stop rule), and every row carries the course distance `s`, so a reader can resample per metre.
- The post: `kind: "trace"` (ui/report.ts `trace()`), `run` (car, difficulty, event), `weather`, `frames: []` and
  `trace`: `v` (recorder version, 1), `level`, `car`, `name`, `levels` (the build's spec levels, null at stock),
  `run` (1 or 2), `end` (finished / spin / stop / off / reset / time), `points`, `split` {line, angle, style,
  deduct, total} (null unless finished), `lapM`, `durS`, `dtS`, `cols`, `rows`.
- Columns of a row: `t` s since the green; `s` course distance m; `lat` m off the centreline (+ left of travel,
  the course's own side); `x`, `y` m; `head` rad; `speed` m/s; `beta` rad body slip, signed (the velocity's
  lateral part over its forward part, as `readDriftCar`); `yaw` rad/s; `angle` rad the judge's drift angle (+
  into the bend); `steer` -1..1; `throttle`, `brake`, `hand` 0..1; `gear`; `rpm`; then the judge's RUNNING split
  `line`, `angleP`, `style`, `deduct` (whole points, `splitOf` of the run so far).
- `tools/drifttrace.mjs`: lists the log's trace posts, `--get N --out F` writes one as JSON. Reads the log only.

## 14. Build log 12-15 (DJ): the AI that learns from the owner (drift round 6, steps 1-4)

NOTES Decisions 12-15 ("DRIFT AI LEARNS FROM THE OWNER", "THE AUTO BOX STAYS", "THE HANDBRAKE IS AN ESSENTIAL AI
TOOL", "ONE AI SYSTEM"). Behind `?drift` (the GAINS flag `learn`, default 1; `learn` 0 = exactly the round-5 controller);
off `?drift`, nothing here runs. Source: the owner's 16 qualifying traces on Ebisoo (section 12; 9 finished 24-49 points,
7 ended in a mistake: 1 spin, 4 off, 2 reset; cars S13, RX-7, E46, Chaser).

### 14.1 The profile (level data: `world/levels/driftprofile.ts`, built by `tools/driftprofile.mjs`)
`node tools/drifttrace.mjs --get N --out F` for each trace, then `node tools/driftprofile.mjs --level ebisoo --out
src/world/levels/driftprofile.ts F1.json ... [--plot DIR]`. Driving numbers only (no session, no agent). Each finished run
is resampled per course metre, then per 2 m of the lap the WEIGHTED (by points: the 49 counts twice the 24) mean and spread of
- `lat` the line (m off the road's middle, + left), `beta` the body slip (rad, signed as the physics), `speed`, `thr`;
- `hb` the share of runs on the handbrake and `pulls`: his handbrake PLACES (clusters of pulls within 14 m: lap metre, length,
  share of his runs; 12 places, 11-64 % of his runs each, 0.2-0.8 s long).
What he does (mean while sliding 22-28 deg, 25-43 % of a lap sliding, 14-16 m/s in the bends, 20-23 m/s on the straight):
the slip alternates with the bends at 0.3-0.45 rad (17-26 deg) peaks; the line takes the inside by 2-4 m at the apex and the
outside by 1-3 m at the entry; the speed is 12-17 m/s in the bends. He lifts on the throttle (to 0) at the rev limiter and as a flick, and
pulls the handbrake at the transitions. Picture: scratchpad `driftlearn/profile.png` (the mean, the 1 sd band, the mistake onsets A / W / H).

### 14.2 His mistakes: where and how each began (7 patterns, `EBISOO_MISTAKES`)
Onset = the last moment the run was inside his own spread (line within 1.6 sd, slip under 0.3 rad over his mean); the pattern is
the state there and the 2 s after it (line change, slip, speed every 0.25 s). By what grew first:
| kind | runs | where (lap m) | the state at the onset | how it grew |
| --- | --- | --- | --- | --- |
| angle (OVER-ROTATION) | 3 (a spin at 396, offs at 593 and 223) | the flick at 21 m/s after the straight (396); the R28 right-left hairpin approaches at 9-14 m/s | speed at his mean (z -2.3 to +0.4), slip 0.3-0.6 | slip 0.3 -> 1.0-1.3 rad in 1.2-1.6 s with the steering held in, the throttle cut late; a low-speed one (9 m/s) never closed |
| wide (the line lost) | 3 (resets at 221 and 622, an off at 240) | the exit of the first R28 (221-240) and the hairpin entry (622) | slip under 0.1, speed at his mean, line within 1.5 sd | 3-8 m wide in 1.0-1.6 s at 12-14 m/s with full throttle and little slip (the front pushes), then the wall |
| hand (held too long) | 1 (an off at 638) | the hairpin exit | slip 0.26, 12 m/s | the handbrake held 1.1 s: speed 12 -> 3 m/s, 10 m wide |
His mistakes cluster: 221-240 (3 runs), 593-638 (3), 396 (1).

### 14.3 The tracking (`ai/driftLearn.ts`, the controller's hooks in `ai/driftControl.ts`; no replay of inputs)
`ai/driftEvent.ts ownerTargets` reads the car's lap metre (`querySubtrackInto`, the judge's own) and asks `learnStep` for the
TARGETS; `driftStep` reaches them with its own law (steering, throttle, the handbrake); the one AI, the box as it is.
- ANGLE: the aim = his slip at the lap metre `lnLead` (0.6) s of travel ahead (the flick starts early), x (0.6 + 0.4 skill) x the driver's style x
  `lnAngle` (1.15); the side of the turn is the side his slip says (`ownerSide`). Replaces the event's fixed angle x curvature.
- LINE: the path error is the error to his line (`LearnRef.line`) less a dead band (`band`, the tolerance): `onTarget`.
- SPEED: the plan = his speed with the braking the owner needed (60 m ahead, 6 m/s2) x the driver's pace x its skill pace; replaces
  `slidePlan` (the car brakes before the turn-in as it did).
- HANDBRAKE: pulls at HIS places (`profile.pulls`): the driver draws once a run, per place, whether it pulls (his share of runs there), and
  pulls for his length from 2 m before it; `lnHand` 2 = together with the controller's own start pulls (rear-drive cars only; 1 = his places only).
- PER DRIVER: tolerance = 1 x his spread at skill 0, 0.25 at skill 1: the targets wander inside it (a slow seeded wobble of the slip and the
  line) and a line error inside `band` is let go; style offsets from the seed: angle +-10 %, line +-0.6 m, pace +-4 %.
- MISTAKES: once a run a driver draws a mistake with the chance 0.06 + 0.5 (1 - skill)^1.6 (his rate: 7 of 16 runs), picks one of the 7 patterns
  and starts it within 8 m of where he made it. While it is fed the controller gets what the pattern did: `angle` = the slip target grows along his
  curve and the catch is held off, `wide` = the line target runs out along his curve with little slip, `hand` = the handbrake held his length.
  It is fed for 0.25 + 0.9 (1 - skill) s + 0.5 s (a better driver notices sooner); after that the controller's own law catches the slide or not.

### 14.4 Measured (the qualifying table, PC, 3 seeds x 16 AI x 2 runs = 96 runs a difficulty, race-spec field, same sha base ce526868)
BASE (round 5, the controller as it was) -> NEW (learn on):
| diff | finished BASE / A / B | drift share BASE / A / B | angle pts of 25 | deductions | mean pts (all runs) | spin / off / stop (B) |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 54 / 79 / 75 % | 5 / 5 / 7 % | 1.8 / 1.3 / 2.2 | 34.7 / 26.9 / 33.3 | 2.5 / 8.9 / 5.0 | 0 / 20 / 4 |
| 1 | 66 / 85 / 72 % | 6 / 5 / 8 % | 1.9 / 1.5 / 2.6 | 33.0 / 26.0 / 31.7 | 4.4 / 10.5 / 6.7 | 2 / 21 / 4 |
| 2 | 52 / 90 / 84 % | 8 / 5 / 10 % | 2.2 / 1.5 / 3.2 | 30.4 / 23.6 / 31.3 | 5.8 / 13.8 / 9.3 | 5 / 8 / 2 |
| 3 | 63 / 94 / 78 % | 8 / 5 / 10 % | 2.5 / 1.6 / 3.4 | 29.7 / 21.9 / 30.9 | 7.7 / 16.9 / 9.8 | 8 / 5 / 7 |
| 4 | 60 / 90 / 83 % | 9 / 6 / 10 % | 2.7 / 2.0 / 3.9 | 26.6 / 20.6 / 28.7 | 9.7 / 18.7 / 13.2 | 5 / 8 / 3 |
(angle pts and deductions are means over the finished runs; mean pts of the finished d4: 16 / 21 / 16.) A = the first learner (his handbrake places only,
angle x 1.0: `lnHand` 1, `lnAngle` 1); B = the one KEPT (`lnHand` 2: his places and the controller's own start pulls, `lnAngle` 1.15). B is
better than BASE in every column at every difficulty; A scores more points and finishes more but slides LESS than the base (share 5-6 %), so it is
not kept as the default (it is one flag: G {"lnHand":1,"lnAngle":1}). THE OWNER: 25-43 % of a lap sliding (the finished runs 25-43 %), angle 6-12 of 25, mean
score 34-49 of the finished. SO: the lap SHARE and the ANGLE points are still far from his (10 % against about 35 %, 3.9 against 6-12 at d4); the
points and the finish moved toward him. What holds the angle is the same as in 10.7-10.8: with the box as it is the controller reaches
0.2-0.4 rad of the 0.4-0.45 it is asked at his speeds only part of the time (the pictures: the slip follows his bends but peaks late and low), and the more it is
asked (angle x 1.3: 10 % share, 4.4 angle pts, 78 % finish) the more it spins or runs off. The line: in a slide the controller holds his line to about 3 m (the first
picture), not to the 1 m of the owner's spread, and the line points stay 17 of 25 (his 17-20).
TANDEM (`dj-tandemall.mjs`, 8 AI, each pair run twice, seeds 3 and 5 = 32 pair runs a difficulty): 
| learn | diff | both runs finished | lead mistake | mean proximity (of 1) | contacts | passes | chase pts | lead pts |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| off | 0 / 1 / 2 / 3 / 4 | 15 / 22 / 18 / 17 / 14 of 32 | 15 / 8 / 11 / 14 / 13 | 0.78 / 0.76 / 0.69 / 0.72 / 0.74 | 4 / 10 / 15 / 18 / 20 | 13 / 5 / 8 / 6 / 10 | 39.5 / 37.8 / 32.5 / 35.7 / 31.1 | 1.0 / 3.7 / 3.2 / 4.5 / 7.4 |
| on (B) | 0 / 1 / 2 / 3 / 4 | 18 / 24 / 19 / 16 / 26 of 32 | 7 / 5 / 6 / 9 / 4 | 0.78 / 0.77 / 0.72 / 0.71 / 0.73 | 17 / 6 / 7 / 4 / 3 | 14 / 5 / 11 / 21 / 8 | 34.2 / 40.8 / 35.5 / 35.0 / 47.6 | 4.9 / 7.5 / 9.9 / 9.8 / 15.6 |
Over the five difficulties: pair runs where both finished 86 -> 103 of 160, the lead's mistakes 61 -> 31, contacts 67 -> 37, passes 42 -> 59, proximity the
same (0.72-0.78 either way), the lead's points 4 -> 9, the chase's 35 -> 39. The chase code is untouched (`pace`, `brake`); it follows a lead that now falls
less often. The same off column from an earlier sha (2acc12ac) differs by a few counts (the tandem sim has no fixed seed for the contact order): the noise is a few runs.

### 14.5 What did not move, and what was tried (d4, seeds 3 and 5, 64 runs, noise about 6 runs / 2 points)
d4, seeds 3 and 5 (finished of 64 / mean pts of all / share / angle pts), learner on, mistakes off unless said:
| setting | finished | mean pts | share | angle |
| --- | --- | --- | --- | --- |
| round 5 controller (learn 0) | 44 (69 %) | 10.8 | 9 % | 2.9 |
| learner, slip read 0.3 s ahead | 40 (63 %) | 12.2 | 9 % | 3.4 |
| slip read 0.6 s ahead (KEPT: the flick starts in time) | 61 (95 %) | 19.5 | 6 % | 2.0 |
| 0.45 s / 0.8 s ahead | 56 / 61 | 15.7 / 18.4 | 8 / 5 % | 2.7 / 1.6 |
| 1.0 s ahead | the runs crawled to the 150 s cap: dropped | | | |
| his handbrake places off (the controller's own pulls only) | 61 | 16.4 | 8 % | 2.9 |
| his places AND the own pulls (lnHand 2; this and the next row with the mistakes ON) | 60 (94 %) | 17.7 | 8 % | 2.8 |
| + the angle x 1.15 (KEPT) | 55 (86 %) | 14.9 | 11 % | 4.0 |
| the angle x 1.3 | 50 (78 %) | 12.7 | 10 % | 4.4 |
| his speed x 0.9 | 50 | 11.0 | 7 % | 2.0 |
| a longer feint 0.35 s | 49 | 14.0 | 8 % | 3.0 |
| full lock 0.85 in the start | 55 | 16.7 | 9 % | 3.0 |
| lock 0.85 + feint 0.35 + start 0.9 s | 44 | 10.5 | 10 % | 4.0 |
| throttle base 0.3, kd 0.8 | 55 | 14.8 | 5 % | 1.3 |
| steering on the angle error kb 0.8, kbd 0.15 (a gain of the controller itself: not changed) | 59 | 20.9 | 6 % | 1.8 |
| hbPulse 0.4, hbAdd 0.7 | 62 | 19.1 | 6 % | 1.7 |
MISTAKES (`dj-mist.mjs`, seed 3, 32 runs a difficulty): runs that drew one of his patterns / began it: d0 11 / 10 (angle 4, wide 4, hand 2), d2 7 / 7, d4 5 / 5.
The runs that began one ended: d0 7 finished, 3 off; d2 6 finished, 1 off; d4 4 finished, 1 off; the clean runs finished 19 / 20 / 24 of 27.
So a mistake mostly ends in a catch (the controller's own law), and more of them at low skill, as asked. A run that began a mistake and still finished
scores less (the line, the deductions). Picture: scratchpad `driftlearn/pic-mistake-844x390.png` (an AI at difficulty 0, the first R28 exit, an over-rotation that
cut the inside: his run #9 in white).
PICTURES (scratchpad `driftlearn/`, never in git): `profile.png` (the profile and its band), `pic-lap.png` / `pic-ai-vs-owner-844x390.png` (the lap, 844x390:
the blue line is his mean and 1 sd, white his best run, orange the AI), `pic-ai-vs-profile.png` (line, slip and speed against his band: red the learner,
green the round 5 controller), `pic-mistake-844x390.png`.

### 14.6 Tools
`tools/driftprofile.mjs` (the profile and the mistakes from the traces), `tools/scratch/dj-diag.mjs` (one AI run against the profile, samples for the
pictures), `dj-mist.mjs` (how many runs drew / began a mistake and how they ended), `dj-mistshot.mjs` (finds a run with a given mistake),
`dj-tandemall.mjs` (the tandem chase with learn on / off).

## 15. Build log 12-16 (DR): the line inside the slide (drift round 7)

Behind `?drift` (the GAINS flag `drLine`, default 1; `drLine` 0 = exactly the round 6 controller); off `?drift` nothing here runs.
NOTES Decisions 12-15 (one AI, the auto box as it is, the handbrake an AI tool): physics only, no level, category or car name.

### 15.1 The cause (per-step dumps through the first three bends: `tools/scratch/dr-diag.mjs`, `dr-phase.mjs`)
Round 6 matched his speed and his slide timing but not his line. The line error (the car's offset off the road's middle less his mean
line at the same lap metre, d4, 16 runs) was 3.3-3.7 m RMS in every phase: while the controller had the car (hold 3.7 m, init 3.3, caught 4.4)
and while it had not (the grip phase, the racing line of the one AI: 3.3 m, a third of the lap). In a held slide the dump shows why:
- the LINE TERM IS A SMALL STANLEY CORRECTION ON THE STEERING: `path` is clamped to `pathMax` 0.565 rad and, at 5-8 m of error, sits on the clamp
  (path 0.56 for 20 m of travel in the dump), and the steering it adds goes through the ANGLE LOOP (`kb` 1.34 per rad of angle error, `kbd`):
  as soon as the line correction changes the angle, the angle loop turns it back. The line term cannot move the car, only the angle loop
  can, and that holds the owner's slip, not his line;
- the two places where the line could be traded for the angle and the speed were nearly zero: `kx` 0.008 per m on the speed plan (a
  5 m error moves the plan by 4 %) and `kxa` 0.003 rad per m on the aim, which the learner does not even read (`learnAim` takes his slip alone);
- so the radius of the slide is whatever the speed and the angle give: his slip at a speed that is not his radius. The car comes in
  inside before the apex (the start phase's full lock at 17-18 m/s: one dump, 2.4 m inside on the straight growing to 4.7 m before the bend) and runs
  out of the exit to the outside (one dump: 9 m outside, on the road's edge, the angle 0.5 over the 0.36 aimed, the slide caught and the speed
  lost; deductions 26-29).

### 15.2 The law as built (`ai/driftControl.ts`: `insideError`, `holdControls`, `driftStep`; `ai/driftLearn.ts`: `lineAhead`)
In the HELD slide only (phase hold; the start, the catch and the grip are as before; outside a slide the steering is as now).
- LOOK-AHEAD LINE ERROR `e` (m, + = the car is inside of his line, the turn's side): the car's offset now PLUS where its course carries it in
  `drT` = 0.7 s (speed x sin(course - the road's heading here)), LESS his line `drT x speed` metres ahead (`LearnRef.lineAhead`, with the
  driver's own style and wander as the line), less the tolerance band (a driver lets a small error go).
- THE RADIUS OF A HELD DRIFT IS SET BY ITS SPEED (the drift's lateral grip is about 0.62 of mu g, section 2), so the error is traded through
  the pedal first, the angle second, the way a drifter does: inside = widen = more speed and throttle, less angle; outside = the opposite:
  - speed plan x (1 + `drS` e), `drS` 0.3 per m, the share capped at +-`drCap` 0.5;
  - throttle + `drH` e, `drH` 0.1 per m;
  - angle aimed + `drA` e, `drA` -0.05 rad per m (less angle inside), at most +-`drMax` 0.5 rad.
  The signs were measured, not assumed (d4, 16 runs, line RMS m / mean points; round 6 = 3.6 / 9.4): angle +0.15 per m: 4.9 / 0.6 (the
  slide is lost), -0.15: 2.4 / 25 (less angle, line kept, but the angle points fall to 2.2); speed +0.15: 2.9 / 22, -0.15: 3.4 / 9.9; throttle
  +0.3: 3.3 / 20, -0.3: 3.4 / 6.9.
- The path term and the angle loop are untouched; the divisions are guarded (the speed floor of the slip, the clamp of `e` to 8 m).

### 15.3 Measured (PC, qualifying table, Ebisoo, 3 seeds (3, 5, 7) x 16 AI x 2 runs = 96 runs a difficulty; `dr-qtab.mjs`; Math.random seeded per cell: a rerun is the same table)
ROUND 6 (B, `drLine` 0) -> ROUND 7 (kept: `drS` 0.3, `drH` 0.1, `drA` -0.05):
| diff | finished | drift share | angle pts of 25 | deductions | mean pts (all) | line RMS m (all steps / sliding) | spin / off / stop |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 81 -> 89 % | 7.2 -> 7.2 % | 2.2 -> 2.5 | 33.4 -> 27.0 | 5.6 -> 13.3 | 3.77 -> 3.14 / 5.18 -> 3.81 | 1/15/2 -> 0/11/0 |
| 1 | 77 -> 90 % | 7.7 -> 8.5 % | 2.3 -> 3.1 | 31.4 -> 25.7 | 6.9 -> 15.8 | 3.73 -> 3.06 / 4.84 -> 3.60 | 4/15/3 -> 2/7/1 |
| 2 | 81 -> 94 % | 9.5 -> 9.7 % | 3.2 -> 3.8 | 31.3 -> 23.9 | 8.7 -> 20.4 | 3.69 -> 2.63 / 4.72 -> 2.96 | 3/12/3 -> 0/4/2 |
| 3 | 81 -> 91 % | 10.2 -> 10.9 % | 3.7 -> 4.6 | 30.9 -> 22.4 | 10.4 -> 23.2 | 3.59 -> 2.65 / 4.48 -> 2.74 | 5/9/4 -> 0/8/1 |
| 4 | 85 -> 92 % | 10.5 -> 11.3 % | 3.8 -> 4.7 | 28.7 -> 22.4 | 14.0 -> 24.0 | 3.25 -> 2.50 / 3.95 -> 2.43 | 7/4/3 -> 5/2/1 |
Better in every column at every difficulty. (The round 6 column reproduces the section 14.4 numbers: 75/72/84/78/83 %, share 7-10 %, angle 2.2-3.9, deductions 33-29.)
Two other settings run on the same table (the owner may prefer one; they are `G` values):
| setting | d0 / d2 / d4 finished | share (d0 / d2 / d4) | angle pts (d0 / d2 / d4) | deductions (d0 / d2 / d4) | mean pts (d0 / d2 / d4) | slide RMS (d0 / d2 / d4) |
| --- | --- | --- | --- | --- | --- | --- |
| K2 `drS` 0.5, `drH` 0.15, `drA` -0.1 | 85 / 92 / 85 % | 7.2 / 9.1 / 11.1 | 2.4 / 3.3 / 4.5 | 24.4 / 21.8 / 21.9 | 14.6 / 21.4 / 22.0 | 3.52 / 2.71 / 2.57 |
| K3 `drS` 0.5, `drH` 0.2, `drA` -0.05 | 91 / 98 / 88 % | 7.8 / 9.9 / 12.1 | 2.9 / 4.0 / 5.2 | 27.5 / 24.2 / 24.0 | 13.4 / 21.5 / 21.8 | 3.63 / 2.70 / 2.63 |
K3 slides most and has the most angle points (the angle 5.2 of 25 at d4, nearer his 6-12) but spins more at d3-d4 (4 and 6 of 96) and finishes 4 points
less at d4 than the kept one; K2 spins most (11 of 96 at d4). Kept: K1 (the best finish and points at every difficulty; the owner can ask for K3).
Look-ahead (laptop, 64 runs pooled): 0.5 s 2.89 m RMS, 0.7 s 2.65, 1.0 s 2.78 (kept 0.7).
TANDEM (`dr-tandemall.mjs`, 8 AI, seeds 3 and 5, 32 pair runs a difficulty, 160 over the five; round 6 -> round 7): both runs finished 104 -> 125, the lead's mistakes
28 -> 20, contacts 38 -> 38, passes 46 -> 14, mean proximity 0.71 -> 0.73, chase points 36.8 -> 47.5, lead points 9.6 -> 17.7. The chase code is untouched; the lead falls
less and holds a line the chaser can follow (the fewer passes: a chaser that is not given a fallen lead to pass). Contacts the same.

### 15.4 What the law does not do (suggestions, not built)
The remaining line error is mostly OUTSIDE the slide: in the grip phase (a third of the steps, 2.9 m RMS) the one AI follows its racing line,
not his line, and arrives at the next turn-in 2-5 m off it (picture: the green line 280-420 m, +4 m on the straight). Tracking his line there
too (his line as the path the grip steering reads, on a drift event only) is the next step; it is a change of what the grip phase steers to, so it
was not made here ("outside a slide, steer as now").

### 15.5 Tools
`tools/scratch/dr-qrun.mjs` (one table cell with the line RMS vs his profile, phases of the error; Math.random seeded), `dr-qtab.mjs` (the table), `dr-pc.sh` (a table
on the PC with the gains as base64), `dr-q1.sh` / `dr-q4.sh` (laptop quick cells: 16 / 64 runs), `dr-diag.mjs` (a per-step dump of one run through a stretch),
`dr-phase.mjs` (the error by phase), `dr-tandemall.mjs` (the tandem, law off / on), `dr-frame.mjs` (an in-game 844x390 frame).

## 16. Two more drift tracks (?moredrift; owner 12-25: "we needed more drift tracks")

Behind `?moredrift` (src/core/fixes.ts); off, the track list is as it was (`LEVELS` holds 95 levels either way
without it; Ebisoo Minimart's built data is byte for byte the same after the refactor below, checked with
`tools/scratch/n25-snap.mjs`). Both tracks are in the DRIFT category with the drift event's ask (`angle` 0.5,
zones, clip rings, cones, outer zones) and NO `profile` or `mistakes` (those are the owner's recordings of
Ebisoo): the AI reads its fallback (`ai/driftEvent.ts ownerTargets` returns nothing without a profile; the
slide plan and the event's angle steer it, the round-5 controller). Shared code: `world/levels/driftmarks.ts`
(the layout walker, the armco, the ring/cone/zone laying: Ebisoo's, moved out unchanged).
- MAYHEM SPORTSLAND (`meihan-drift.ts`, id `mayhem-drift`): a parody of Meihan Sportsland (Nara). OpenStreetMap
  has no way for the venue (searched by name and by sport over the Nara region), so the road is data in
  Ebisoo's segment style, laid by hand from the venue's published character (a straight to turn in on, a long
  wall-ride into the first corner, a long left sweeper held through); the radii, lengths and the rest are EST.
  Counter-clockwise, 12 m, 663.5 m a lap, a concrete wall on the first bend's outside, 4 scored bends. The first
  and fourth straights are solved so the loop closes (`tools/scratch/n25-close.mjs`).
- SLIDDEN HILL DRIFT (`slidden-drift.ts`, id `slidden-drift`): Slidden Hill's traced road, banks, tyre walls,
  paddock and trees, the whole lap on tarmac (no gravel, no joker), 14 m, 1136.3 m, 4 scored bends (Paddock Hill,
  Devil's Elbow, North Bend, the foot of Hairy Hill; bends under 40 deg are not scored).
Measured (`tools/scratch/n25-drift-table.mjs`, the Drift Pro field at its race levels, 8 AI x 2 runs x seeds 3, 5, 7 = 48
runs a difficulty 0 / 2 / 4, no profile on any of the three so the tracks are alike, Math.random seeded per cell: a
rerun is the same table). Finished of 48: Ebisoo 28 / 27 / 22, Mayhem 33 / 27 / 33, Slidden Hill Drift 17 / 35 / 30;
drift share of run time 6.8 to 9.0 % on Ebisoo, 4.0 to 8.1 % Mayhem, 5.3 to 7.5 % Slidden; spins 0 / 3 / 5, 0 / 0 / 2,
1 / 0 / 0; mean points of all runs 2.2 / 5.0 / 8.4, 11.5 / 11.9 / 19.7, 6.6 / 13.8 / 16.1. Slidden Hill Drift's low-skill
runs go off most (30 of 48 at difficulty 0, the hill and the long lap); the tandem pair runs (`n25-tandem.mjs`, difficulty 2,
8 AI, seeds 3, 5, 7: 48 pair runs a track) both finish in 27 (Ebisoo), 36 (Mayhem) and 30 (Slidden) of 48.

## 17. Two more drift tracks on venues (?hilldrift, ?fudjidrift; owner 12-25: "yes to Knobhill The Hill and the part-reversed Fuji")

Each behind its own switch (src/core/fixes.ts); off, the track list is as it was. Both are venue levels given the drift event
by `world/levels/venuedrift.ts` (`venueDriftLevel`: the level the venue builds, plus the clip rings, cones, outer zones and armco of
`driftmarks.ts` on the bends inside the judged section; Slidden Hill Drift's recipe on a venue; armco is cut where it would cross a
closed-off branch). DRIFT category, id order in `menu/listorder.ts`: Slidden, Knobhill The Hill, Mayhem, Ebisoo, Fudji.
- KNOBHILL THE HILL (`knobhill-drift.ts`, id `knobhill-drift`, 988.2 m): Knobhill Circuit's own road and ground (the venue's data and
  spec, nothing traced again), the whole circuit lap from the pit straight. JUDGED SECTION (READ: Drifted's British Drift
  Championship round report: the launch over the blind crest into Duffus Dip's apex, the rear clip after it, Scotsman, throttle toward
  the end): Duffus Dip, Leslie's and Scotsman = 3 zones (laps 149 / 193 / 257 m). Butcher's to the hairpin is run-back, unscored.
- FUDJI DRIFT REVERSE (`fudji-drift.ts`, id `fudji-drift`, 1266.8 m): a NEW venue, Fuji Speedway's Grand Prix circuit
  (OpenStreetMap, `tools/venues/fujidrift.json` by `tools/osmvenue.mjs`, 1/2 scale, 13 m road, heights SRTM 30 m fitted as 9 hills by
  `tools/scratch/n26-elev-fuji.mjs` + `n26-fit-fuji.mjs`, rms 2 m of a 37 m range). The course (READ, a fan wiki; the owner's
  description): from the 300R through the Dunlop corner and the Hairpin and the 100R to past the Coca-Cola corner, driven the reverse of
  the racing way. The map has no road from the Coca-Cola end back to the 300R, so a RETURN ROAD is laid by hand through the infield
  (`extra` of the config; EST, 1.2 km real); the start line is on it, 180 m of lap before the 300R. 6 zones (laps 179 / 307 / 457 /
  641 / 719 / 800 m). `minR` 25: the real Hairpin eased wider (MEASURED below). The rest of the circuit stands closed off beside it.
Measured with `tools/scratch/n25-drift-table.mjs` (the Drift Pro field, 8 AI x 2 runs x seeds 3, 5, 7 = 48 runs a difficulty 0 / 2 / 4,
NOPROFILE=1, the same tool and settings as section 16). Finished of 48 (difficulty 0 / 2 / 4): Knobhill The Hill 7 / 5 / 12, Fudji
Drift Reverse 6 / 14 / 21 (at the real Hairpin radius, `minR` 15.5: 3 / 6 / 24), against section 16's Ebisoo 28 / 27 / 22, Mayhem 33 / 27 /
33, Slidden Hill Drift 17 / 35 / 30. Mean points of all runs 1.2 / 0.9 / 3.1 and 0.6 / 2.3 / 3.2 (Ebisoo 2.2 / 5.0 / 8.4). Where
runs end: Knobhill at Leslie's to Scotsman (laps 200 to 299, 29 of 48 at difficulty 0; Scotsman is a 90 degree right of a 15 m radius at
the half scale) and at Taylor's hairpin; Fudji at the Hairpin's entry and at the 100R's entry (laps 550 to 599: 27 of 48 at difficulty
2, the 100R is a fast sweeper of 40 to 60 m radius). Tried and left: `minR` 22 / 30 on Knobhill (7 / 4 / 2 and 7 / 7 / 5 finished, no
better), Knobhill at full size (10 of 48 at difficulty 2, the ends move to Scotsman at full size), Fudji without its hills (the same).
The tracks are not tuned to the AI: the numbers are for the owner.
