# Drift: the slide controller, the drift track and the drift event (?drift)

Status: built behind `?drift` (steps 1-4); off, the game is exactly as before (worldhash and simhash
the same). Under phone test (src/testlist.ts `drift`). Owner direction (12-14): one AI, a slide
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

The ask `angle` is the event's target at full skill (a drift event 0.3 rad = 17 deg on the Ebisoo
track, which the skid pan shows a drift car holds in R 22 to 40 m bends; rally stage slides 0.15 to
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

AI ON THE DRIFT TRACK (node, the drift car alone on Ebisoo Minimart, 3 flying laps after the standing
lap, `tools/scratch/_driftai.mjs`, two seeds of the drivers' traits; difficulty 0 to 4 = skill 0.4 to 0.8;
the drift counts at 15 deg and 50 km/h or more):

| seed, difficulty (skill) | lap times s | mean angle in a drift | % of time in a drift | spins | off | score a lap |
| --- | --- | --- | --- | --- | --- | --- |
| 3, 0 (0.39) | 48 / 40 / 54 | 25.5 deg | 8 | 0 | 0 | 25 / 14 / 41 |
| 3, 1 (0.49) | 47 / 58 / 47 | 28.2 | 6 | 0 | 0 | 12 / 35 / 34 |
| 3, 2 (0.59) | 1 lap, then stuck | 44.5 | 1 | 0 | 0 | 29 |
| 3, 3 (0.69) | no lap, stuck | 31.5 | 2 | 0 | 0 | - |
| 3, 4 (0.79) | 52 / 61 / 60 | 27.8 | 13 | 0 | 0 | 68 / 86 / 59 |
| 5, 0 (0.37) | 37 / 35 / 36 | 18.8 | 5 | 0 | 0 | 14 / 5 / 12 |
| 5, 1 (0.47) | 42 / 52 / 50 | 23.5 | 7 | 0 | 0 | 8 / 31 / 27 |
| 5, 2 (0.57) | 50 / 46 / 36 | 32.2 | 10 | 1 | 0 | 56 / 13 / 43 |
| 5, 3 (0.67) | 60 / 55 / 62 | 36.6 | 14 | 2 | 0 | 106 / 84 / 82 |
| 5, 4 (0.77) | 60 / 62 / 56 | 34.3 | 15 | 1 | 0 | 99 / 82 / 87 |

The same car and track with no event ask: 36 to 38 s a lap, no drift. The score and the drift share rise
with skill on seed 5 (5 -> 15 %, 10 -> 90 a lap) and are noisy on seed 3; two runs stall after a spin
(the car stuck against the cones or armco; the driver's drive-out does not free it). In the real game
with 3 AI cars: 6 % (landscape) and 9 % (portrait) of car-frames sliding over 24 s.

## 7. Left

- The AI on the track holds a slide for 1 to 4 s a bend, 15 % of a lap at best, and lets it go in the
  transitions: the speed plan is the grip plan x 0.84 (a bend's entry is above the slide's speed:
  the controller starts a slide up to 2 x it), the racing line is not the road's middle, and the
  changes of direction are a flick the controller does not yet plan ahead. A spin can leave a car
  stuck on the cones.
- The controller's gains were fitted on the skid pan (flat, dry, one car): R 18 m / 26 deg and a
  road car with aids hold poorly.
- No in-game drift score display (`ai/driftScore.ts` is the pure scorer; HUD is a later round).
- Rally stage slides (`angle` 0.15 to 0.25) and Story / Test mode drift events set `ctx.drift`;
  not built here.
