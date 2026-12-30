# AI tuning, step 1: baseline, diagnosis, proposal (worker CK, measured at 42a328d6)
No src change. Tools and raw results: tools/scratch/aitune/ (ck_run.mjs one level+weather per
process, ck_suite.mjs, ck_order/ck_dump/ck_ab*.mjs; results/*.json, *.dumps.json = worst excursion
of each run at 10 Hz, baseline_order.txt, causes.txt, ab/).

## Selection (14 levels, 23 level+weather cases) and why
- Circuits: castle-cum (twisty, crest), monza (fast), moanaco (street, walls, launching bumps),
  naffcar (oval), croughedrx (rallycross, joker), nitrousnook (jumps); cars civvic-btcc, porch-gt3r,
  naffcar, rx-super. Stages in rally-4x4: fafe, sardinia, estonia (gravel, 5 jumps), corsica
  (tarmac), turini (snow), dakar-3 (sand); shelsley-squalls (hill climb, bmv-e36peak); highway.
- Rain on 7 tarmac cases (castle-cum, monza, moanaco, naffcar, croughedrx, corsica, shelsley) and
  2 gravel (fafe, estonia); snow only on turini. Weather frozen at its start (wetness 0.6-1).
## Method
Same step as game/ai.ts (barriers+hit, ground, drive, step+trip+tipping, damage, rolls, put-backs,
stuck watch); puddles and cover field stepped. Per level+weather: seeds 1,2 x difficulty 0-4 SOLO
and a 5-car FIELD (one per difficulty, contact). Circuits: 3 laps from the grid, time = mean of
laps 2-3; stages: line to finish. Excursion = centre past the edge (joker lane excluded); cause:
scripted mistake, contact (<1.5 s), air (<2 s after), else unforced. Reference = fastest AI (no
demo run). Cross-check: fafe d0/d4 123.6/125.9 s, aidrivecheck 121.8/117.4 s. Reruns differ a bit.
## Baseline, SOLO, mean of 2 seeds (time s | off-road s | incidents d0 d2 d4 | worst m off)
```
level_weather         time d0..d4          off s d0..d4          hit+spin+roll+put   worst
castle-cum_dry         57  54  52  50  49 |    0   0   0   1   1 |   0   0   0 |   2
castle-cum_rain        61  57  56  54  53 |    0   0   0   0   0 |   0   0   0 |   0
corsica_dry           152 135 132 159 173 |   16   8   5  29  58 |   4   4  18 |  29
corsica_rain          151 161 179 191 209 |    9  19  41  69  75 |   1  12  36 |  72
croughedrx_dry         54  51  48  47  46 |    3   3   3   3   3 |   0   0   0 |  15
croughedrx_rain        59  56  54  52  53 |    4   3   4   4   6 |   0   0   0 |  15
dakar-3_dry           188 182 182 186 187 |    0   9  27  41  58 |   0   0   0 |  33
estonia_dry           107 114 110 127 127 |   27  35  35  51  56 |   5  14  21 |  25
estonia_rain          114 120 125 127 131 |   32  50  47  50  49 |   8  17  27 |  31
fafe_dry              125 122 121 121 123 |   11  14  21  35  40 |   0   0   3 |  11
fafe_rain             125 122 123 125 128 |   12  17  27  40  48 |   0   3   7 |  19
moanaco_dry            94  89  83  77  86 |   34  21  15   8  40 |  14  12  20 |  28
moanaco_rain          102  95  97  84  87 |   24  21  33   6  12 |  15  12  12 |  28
monza_dry              93  88  85  83  82 |    1   1   1   2   2 |   0   0   0 |   4
monza_rain             97  93  89  88  87 |    1   2   0   1   1 |   0   0   0 |   7
naffcar_dry            30  28  27  26  33 |    0   0   0   2  11 |   0   0  12 |  28
naffcar_rain           32  30  29  28  27 |    0   0   0   0   0 |   0   0   0 |   0
nitrousnook_dry        79  73  70  68  68 |    6   5   5   5   8 |   4   0   2 |  29
sardinia_dry          181 174 170 175 174 |    3   8  14  41  49 |   0   0   3 |  17
shelsley-squalls_dry   30  37  52  43  52 |    3   4  12   4  11 |   1   7   6 |  27
shelsley-squalls_rain  38  49  46  42  42 |    3   5   5  10  10 |   2   5   3 |  27
turini_dry            DNF DNF DNF DNF 446 |  114  83  75 147  97 | 115 129  41 |  73
turini_snow           DNF DNF DNF DNF DNF |  257 224 265 240 236 |  37  38  41 |  35
```
Highway (hwracecheck, 6 racers, traffic 0.6): no car off the road, no wreck at d0/2/4; field mean
121 / 139 / 121 km/h (d4 not faster than d0). Field results: results/baseline_order.txt. Nook and
croughedrx worst 15-28 m = a joker or shortcut line at every difficulty (not a failure).
## What the numbers say
- Circuits dry and wet (castle-cum, monza, naffcar wet) are clean and ordered; wet is +4-6 s.
- Skill order breaks on loose or off-camber levels (of 10 pairs, higher difficulty not faster):
  corsica rain 10, estonia rain 10, estonia dry 9, shelsley dry 9, dakar field 9, fafe rain 8,
  corsica dry 7, naffcar dry d4 7. Off-road s rise d0 -> d4 on every stage (fafe 11 -> 40,
  sardinia 3 -> 49, dakar 0 -> 58, corsica rain 9 -> 75).
- 4625 excursions in 460 runs: 75 % unforced, 12 % within 2 s of air, 6 % mistake, 6 % contact.
- Turini: d0-d3 DNF in 600 s even dry; snow: all DNF, 320 spins, 460 stuck put-backs. Moanaco:
  hits and bills (5-16 k a run) at every difficulty.

## Failure causes (results/*.dumps.json; print with ck_dump.mjs)
1. CORNER AT THE TYRE LIMIT (the big one). Steady grip is planned right (surfacegrip.mjs: real /
   assumed 0.95-0.96, rally-4x4) but the car is held at the plan in long slides: fafe s2030 v 70,
   plan 78-94, slip F 0.52 rad, 10 m wide on dirt; estonia s991 145 km/h at slip 0.2 on a 50-80 m
   bend (plan 175-220), 23 m wide; dakar s3660 150 km/h slip 0.2, then 33 m. driverFelt.ts reacts
   only past 1.6 x peak slip (felt 1.0, then 0.6 too late).
2. NO CREST / JUMP MODEL. Estonia: 123 km/h, plan 130-137, throttle 0.3-0.5 over the lip, slid
   before it, lands 12 m wide. airSpan.ts credits flight only on kicker ramps, not height crests.
3. RECOVERY SLOW AND BLIND. Off the road the plan keeps vT 140-176 km/h at 16-60 km/h on grass:
   naffcar d4 throttle 1, steer -1 for 4 s, 130 -> 16 km/h, 28 m off, 5 rolls in 20 runs; corsica
   rain 72 m run-off in dirt; shelsley sits in a puddle (v 0, throttle 0.7) until the 3 s stuck
   watch; turini stuck put-backs 424, snow 461.
4. ICE / SNOW NOT IN THE PLAN. Turini s480-500: ice 0.12, snow 0.32, packed 0.36 under vT 88-110
   km/h, felt grip 1.0; the car stalls at a hairpin 12 m off.
5. NO BACKING OFF AFTER AN OFF: the pace gain is fixed, so more skill = more offs (the inversions).

## Proposals, ranked by failures fixed (each one rule in the one AI, physics only)
A. Corner speed from the tyre/ground's own peak slip and its fall-off past peak (aPeak in car.t,
   groundAt): a margin on loose ground and in long bends, not one K 0.88. Fixes cause 1 (75 % of
   excursions are unforced). EVIDENCE, global K 0.88 -> 0.72, solo d3+d4, 2 seeds: off-road s fafe
   161 -> 91, dakar 194 -> 87, sardinia 201 -> 78, moanaco 39 -> 14, corsica rain 336 -> 270,
   estonia 190 -> 192 (jumps, bends: no gain); times equal or faster. On tarmac the same K costs
   castle-cum +3 %, monza +1.8 %, naffcar +4 % but d4 rolls 5 -> 0: so scale by surface and slip
   peak, not global. Prove: ck_suite before/after, same seeds: off s, hits, order, time.
B. Crest / jump model: from the road height profile find lip and landing; lift or brake so the
   landing is survivable, square to the lip, no steering in the air. Fixes cause 2 (12 % of
   excursions; estonia 22 %, dakar 29 %, shelsley 50 %). Prove: air s and bill per jump, post-
   landing excursions, crestcheck, nook / moanaco / estonia.
C. Recovery by physics: off the road take the target speed from the ground under the wheels, gate
   the throttle by driven-wheel slip, steer to the nearest rejoin heading, reverse sooner at
   speed 0 on soft ground. Fixes cause 3 (long tails, most hits and put-backs). Prove: m and s
   per excursion, put-backs, naffcar d4, shelsley, corsica rain.
D. Plan the lowest grip over the braking and corner stretch (ice, snow, puddles are not averaged
   away). Fixes cause 4. Prove: turini dry and snow finish rate.
E. After an excursion or a slide past peak the driver plans lower for some corners, then recovers.
   Fixes cause 5. Prove: order inversions 0 of 10. Work order: A, C, B, D, E; each measurably
   better or dropped.
## Unsure
- Node, not the phone. Dakar has no visible edge (scratchpad aitune/ck-dakar-3-3700.png): its off s
  is against the nominal road. No demo-driver reference. Loose cones not simulated. Highway dry.

## Build log (step 2, worker CK; ck_suite = all 23 cases, seeds 1+2, d0-4, solo + field, seeded dice)
Before = run0 (switches off). A = run AF (?aicorner), A+C = run ACG (?aicorner + ?airecover).
Compare: ck_cmp.mjs <dirA> <dirB>; outputs runAF_vs_run0.txt, runACG_vs_runAF.txt.
A ?aicorner (ai/cornerGrip.ts): corner grip x 1/(1+0.26 (peakK-1)), by speed (none <= 15 m/s,
 whole >= 25 m/s); ice / snow patches in a corner (r < 150 m) planned in full. Tarmac and wet tarmac
 cases are identical to the digit (castle-cum, monza, naffcar, moanaco, shelsley, corsica, turini dry).
 Totals, 23 cases: off-road s 679 -> 574, inversions 95 -> 80, rolls 77 -> 71, hits 2565 -> 2367,
 bill 2627 -> 2158 k, put-backs 1561 -> 1446 (stuck 992 -> 983), DNF 29 = 29. Per level (off s/run,
 time): fafe dry 26.8 -> 15.1, 122.3 -> 123.7; fafe rain 31 -> 19.5; sardinia 22.4 -> 10.4,
 174.8 -> 178.1 (+1.9 %); estonia dry 40.3 -> 27.4, 114.4 -> 106.4; estonia rain 43.8 -> 30.6;
 dakar 27.9 -> 5.4, 184.8 -> 186.3; turini snow 241 -> 220 (still DNF), turini dry unchanged.
 WORSE: croughedrx dry +1.4 % lap, rain +1.5 % lap, 12 -> 21 hits, 2 rolls; nitrousnook +0.3 %;
 estonia rain inversions 6 -> 8 (but 8 s faster); fafe dry hits 16 -> 18, field contacts +.
 Tuning on the way: whole-range K x0.82 cost the rallycross levels 5-7 % (slow hairpins, clean
 before): fixed by the speed ramp and by planning only ICE / SNOW patches in corners (puddles and
 the road's own tarmac-to-gravel change had cost them +2-4 %). Ice: the plan still asks up to
 111 km/h on ice rows of the worst-excursion dumps (127 before; mean 72 -> 65 km/h): TURINI NOT FIXED.
C ?airecover: REMOVED (step 3; recover.ts, its wiring, switch and types are gone). Three built forms:
 steer + throttle + reverse (vs A: off-road s 574 -> 533, rolls 71 -> 59, bill 2158 -> 2021 k, but
 stuck put-backs 983 -> 1117, DNF 29 -> 31; turini, shelsley rain, corsica dry, nook worse);
 a target-speed cap off the road (estonia -2.4 s, corsica rain off -3 s, shelsley +8 s: dropped);
 C' = steer + throttle only (run CP vs run AF, 23 cases): off-road s 574 -> 566, inversions 80 -> 81,
 rolls 71 -> 65, hits 2367 -> 2299, bill 2158 -> 2016 k, put-backs 1446 -> 1413, DNF 29 -> 27
 (turini). Level by level it moves both ways: WORSE corsica dry off 20 -> 27, estonia rain off
 31 -> 36 and inversions 8 -> 10, shelsley dry hits 36 -> 47, shelsley rain stuck 9 -> 17,
 croughedrx dry hits 9 -> 19 (field contacts up on several). Gains of 1-7 % in totals with four
 levels clearly worse: not measurably better, so removed. Naffcar's 20 rolls never moved: the roll
 comes at the first kerb / grass contact, before any recovery rule acts.
Checks: tsc 0, lint 0, verify OK, thumbcheck OK (102 levels), worldhash and simhash SAME with both
 switches off, _fmload "" and "&aicorner=1&airecover=1": 0 page errors at both sizes.

## Step 3 (worker CK)
1. C' dropped (above).
2. TURINI WEDGES (s 2244, s 3788) = LEVEL DATA, not the AI. Per-step dump (ck_run.mjs CKTRACE=2244,
 ck_turini.mjs): at s 2242 the pro AI, 17 m/s on the road's right side (2.4 m off the middle of a
 7 m road), meets a 'block' solid of radius 3.5 m centred 1.0 m left of the road's middle at
 s 2248: the car stops dead (damage hit, heading thrown 6 rad), then sits in the oil and puddles its
 own crash leaks. At s 3788 the wedge is a 'board' (radius 9, 1.2 m left of the middle, s 3800)
 and a 'block' 1.8 m right of it. tools/propcheck.mjs lists them: 'turini' FAIL = 7 blocks, 1 board,
 1 marshal ON the road (the reworked turini-1 / turini-2 pass). The ground there is plain tarmac
 and grass, no cover. Nothing touched; the 430-500 stuck put-backs and the DNFs of 'turini' in every
 table are this, not grip: that stage should not be a measure of the AI (use turini-1 / -2).
3. B ?aicrest (crest / jump model from the height profile): REMOVED, not measurably better. Built:
 crest = road climbs over 4 % and the profile turns over (kappa over 0.004); the speed over it is kept
 under max(fair-landing speed = 5 m/s closing / grade, the speed it stays down at = sqrt(g/kappa));
 where the plan would fly, the road 30-40 m either side is planned at 0.5-0.7 of the corner grip (a
 straight lead-in and landing). The cap alone did nothing on Estonia (it rarely binds) and slowed
 Nook's kickers (take-off 74 -> 57 km/h, lap +2.4 %). The lead-in is the part that works on Estonia:
 5-case test vs A (estonia dry / rain, nook, fafe, moanaco), seeds 1+2, d0-4:
  lead-in 0.5 / 40 m: estonia dry hits 98 -> 64, bill 95 -> 57 k, rolls 6 -> 2, lap 106.4 -> 102.8;
   but fafe dry lap +4.8 %, nook hits 26 -> 47, moanaco hits 182 -> 195.
  lead-in 0.7 / 30 m (full 23 cases vs run AF): off-road s 574 -> 562, inversions 80 -> 83, rolls
   71 -> 64, hits 2367 -> 2447, bill 2158 -> 2140 k, put-backs 1446 -> 1520, DNF 29 -> 33 (turini).
   Estonia dry hits 98 -> 75, bill 95 -> 72 k, rolls 6 -> 4; estonia rain hits 172 -> 155; air at
   Estonia 113.7 -> 111.2 km/h, landing heading error 5.3 -> 5.5 deg (unchanged), worst off-road in
   the 3 s after landing 1.1 -> 0.9 m. WORSE: moanaco dry hits 182 -> 247, sardinia hits 27 -> 36
   and off 10.4 -> 13.2, fafe dry inversions 0 -> 2, fafe rain hits 24 -> 33, turini dry DNF 9 -> 13.
 The landings are not the damage (landing bill 0 on Estonia, heading error 5 deg either way): the
 harm is the bend before a lip, which a corner-speed cut cannot separate from the same bend on a
 road with no lip. Landing bill is real only on moanaco (67 k, 1.2 s flights at 119 km/h).
 Raw: runB0 (A only), runB1 (cap + lead-in 0.5 / 40 m), B1m1 (cap only), B1m2 (lead-in 0.5 / 40 m
 only), runBF (lead-in 0.7 / 30 m, all 23 cases).
 After removal src equals the step-2 A state minus airecover. Compare: runCP_vs_runAF.txt,
 runBF_vs_runAF.txt; tools: ck_air.mjs (flights, landing error), ck_height.mjs, ck_turini.mjs.

## Step 4: pace and running wide (worker CW, ?aiwide)
Tools (tools/scratch/aitune/): cw_gap.mjs (the 10-level selection, 2 processes, stages as a STAGGERED
field, single file 9 m apart, 30 s between starts, each timed from its own release), cw_tab.mjs
(gap table), cw_pred.mjs (lineRun prediction), cw_sp.mjs / cw_line.mjs / cw_road.mjs (spacing and
radius dumps); ck_run.mjs gained CKREF (the demo driver), CKSTAG, CKTR (per-step trace), the line's R /
plan / limit at each excursion. Results: results-cw/ (gap_before, gap_after_aiwide, suite, prediction).
REFERENCE: the owner's 1:34.05 (Croatia, Mikra R1) is the only human time. The demo driver
(autodrive.ts, K 0.40, a careful driver) laps Croatia in 141 s clean: not a good-player reference.
The autopilot is the AI at difficulty 4. So per level the reference = the fastest CLEAN solo AI run
(off road <= 2 s). On Croatia it is 87.7 s before and 92.8 s after the fix, the AI's d4 93.2 s.
CAUSE (found by per-step traces, not tuning): the racing line's `sp` (m between two points) was
total / count. A stage's lap lists its return leg (the ghost) as a few long segments, so on every
rally stage and every Dakar stage sp was 1.4-2.1 x the real spacing (Croatia 1.98 m against 1.00 m;
cw_sp.mjs). The planner turns metres into points with it, so: every line radius was read 1.4-2 x
too big (corner speeds x 1.2-1.4 too fast; Croatia s 768: plan 113 km/h at "R 102", real R about 50),
the braking pass braked at 1.5-2 x the decel it planned (the plan fell at 1.1-1.2 g where it meant 0.66 g), the steering and speed look-ahead were half as long, smoothing windows half as wide. The
car then met the corner in the friction circle's edge (ay 1.1 g at s 700, 150 km/h, no grip left to
brake, slip F 0.5 rad at s 760, 29 m wide). Higher pace made it worse: d0-d2 were saved by the pace
dial, d3-d4 not (Croatia off road 0 / 5 / 9 / 16 / 17 s at d0-d4, d4 SLOWER than d0). Circuits (closed,
evenly spaced points) were right; Naffcar/stock car's spacing is uneven but was left as it was.
FIX (?aiwide, ai/centreStep.ts): where the lap has a return leg, sp is the points' middle spacing.
Off = as before (worldhash and simhash SAME). Nothing else changed: no pace dial, no per-level code.
GAP TABLE, solo, mean of 2 seeds, time s and % over the reference (fastest clean AI on that level);
d0 d1 d2 d3 d4; off road s per run in brackets. BEFORE -> AFTER:
 croatia (Mikra R1): 89.9 90.5 91.0 97.0 101.4 (0 5 9 16 18) -> 106.2 101.3 97.5 94.8 93.2 (0 0 0 0 0)
 corsica: 143.9 132.4 132.0 136.3 171.3 (10 7 5 12 51) -> 162.7 154.7 148.7 144.7 142.2 (9 10 9 7 7)
 japan: 107.3 101.3 101.7 123.3 138.4 (2 0 1 23 33) -> 129.3 122.3 116.1 112.3 109.9 (5 5 3 3 3)
 fafe: 123.5 126.8 120.4 118.5 119.8 (7 21 25 33 45) -> 148.7 139.8 134.2 130.0 128.4 (0 1 3 2 4)
 sardinia: 180.6 173.8 169.5 171.9 184.8 (2 10 15 34 53) -> 224.9 209.2 200.1 194.1 190.6 (5 1 1 0 1)
 estonia: 104.8 105.2 106.8 117.4 123.6 (29 29 38 44 50) -> 119.5 112.2 106.5 102.3 100.3 (0 0 0 1 1)
 dakar-3: 189.2 182.9 182.9 186.9 189.1 (0 9 26 40 52) -> 219.0 204.9 194.6 187.2 182.9 (0 0 0 1 4)
 monza, castle-cum, croughedrx (no return leg): identical to the digit.
 AFTER, gaps to the reference d0..d4: 14 9 5 2 0 % (croatia), 16 10 6 3 1 (corsica), 18 12 6 3 1
 (japan), 16 9 5 1 0 (fafe), 19 11 6 3 1 (sardinia), 20 12 6 2 0 (estonia), 18 11 5 1 -1 (dakar).
 Skill order is right on every stage (inversions 86 -> 20 over the 12 suite cases, 0 of 10 on every
 dry stage). The top difficulty is at the reference and, on Croatia, 1 % under the owner's 1:34.05.
 d0-d2 are SLOWER than before on stages (the old d0 was fast because it ran 1.2-1.4 x the corner speed
 the tyres hold): d0 +15-25 %. No pace was raised: the top is already at the good time.
FIELD (staggered, 5 cars one per difficulty): same picture (croatia d4 94.8 -> 95.2 clean).
PREDICTION (the time the game gives a car that did not drive: lineRun x 1.12 at its difficulty's
pace, game/grid.ts placeStageCar), d0 / d2 / d4 against the driven solo time at d0 / d2 / d4:
 croatia: 161.7 148.5 141.7 (driven before 90 91 101: +60..+40 %) -> 111.4 101.5 96.5 (driven 106 97.5 93: +5 +4 +4 %)
 corsica 235 213 201 -> 183 166 156 (driven 163 149 142: +12 +11 +10 %); japan 201 183 174 -> 148 134 127
 (driven 129 116 110: +15 +16 +15 %); fafe 224 201 189 -> 165 147 138 (driven 149 134 128: +11 +10 +8 %);
 sardinia 342 309 292 -> 248 224 211 (driven 225 200 191: +10 +12 +11 %); estonia 194 175 166 -> 134
 121 114 (driven 120 106 100: +12 +14 +14 %); dakar-3 309 278 262 -> 245 220 206 (driven 219 195 183: +12 +13 +13 %).
 WHY it was pessimistic: lineRun adds sp per point and takes the profile's speeds, both from the same
 wrong sp (twice the distance at the already-too-fast speeds); the pace cap of 1 is not the cause
 (d4 pace .985). With ?aiwide it comes out near the 1.12 factor placeStageCar means; it is not
 fudged, and STAGE_DRIVEN_RATIO is untouched (the factor now over-states a little: driven / predicted
 is 0.9-1.06, so 1.12 is slightly high on the rally stages measured).
FULL SUITE for side effects (the 12 cases with a return leg; the other 11 cannot change and monza,
castle-cum, croughedrx were run: identical), seeds 1+2, d0-4, solo + field, off -> on:
 off road s 617 -> 347, inversions 86 -> 20, rolls 48 -> 4, hits 2056 -> 1395, bill 2250 -> 979 k,
 put-backs 1407 -> 1153 (stuck 953 -> 1016), DNF 29 -> 34. Wet: corsica rain off 51.5 -> 8.3 s,
 estonia rain 43.8 -> 0.5, fafe rain 31 -> 1.5; snow (turini, level-data wedges, see step 3) unchanged.
 WORSE or to watch: turini dry DNF 9 -> 14 (slower round the wedges, 600 s cap; stage not a measure);
 field contacts up on stages (bunched fields, slower low difficulties: corsica 15 -> 99 contacts per
 field, fafe 23 -> 51, sardinia 14 -> 70); dakar-3 d0 189 -> 219 s, fafe d0 123 -> 149 s (above).
Checks: tsc 0, lint 0, verify OK, thumbcheck OK, worldhash SAME and simhash SAME with the switch off,
 _fmload "" and "&aicorner=1&aiwide=1" 0 page errors at both sizes (below).

## Step 5 (worker CW, on top of ?aiwide): ?aicorner re-measured, stage field contacts, Turini wedges
1. ?AICORNER ON TOP OF ?AIWIDE (ck_suite, the 12 cases with a return leg, seeds 1+2, d0-4, solo +
 field; results-cw/suite_aiwide_vs_aiwide_aicorner.txt; staggered selection gap_aiwide_plus_aicorner.txt).
 aiwide -> aiwide + aicorner: off-road s 347 -> 350 (no gain), inversions 20 -> 20, rolls 4 -> 4, DNF
 34 -> 32 (turini), hits 1395 -> 1312, bill 979 -> 910 k (turini wedges), put-backs 1153 -> 1125.
 LAP TIME +2..8 % on the loose stages (solo mean: dakar-3 196.5 -> 212.5 s, estonia dry 108.5 -> 115.8,
 estonia rain 109.6 -> 116.9, sardinia 203.8 -> 210.5, fafe 136.2 -> 138.5 / 138.0 -> 140.1);
 corsica and shelsley identical (tarmac). Staggered d4 solo: fafe 128.4 -> 129.6 (off 3.5 -> 1.6),
 sardinia 190.6 -> 196.5, estonia 100.3 -> 106.3, dakar 182.9 -> 196.8 (off 4.3 -> 0). With the
 spacing right the stages are already clean (off road 0-4 s a run at the top), so the margin only
 spends time. NOT measurably better: ?aicorner should go. No re-fit: its off-road gain on the right
 spacing is 0.0-3 s a run at d3-d4 only (dakar, fafe), so any value that helps costs time everywhere.
2. STAGE FIELD CONTACTS. cw_gap's STAGGERED fields (what the game runs on a stage) did not get worse:
 contacts per field before -> after, 2 seeds: croatia 17 -> 20, corsica 26 -> 28, japan 14 -> 24,
 fafe 30 -> 34, sardinia 40 -> 22, estonia 8 -> 16, dakar 14 -> 10 (sum 149 -> 154), big hits (over 6 m/s
 closing) 4 -> 0. The "15 -> 99" was ck_suite's SIMULTANEOUS 2-wide field (all five leave together),
 and `contacts` counts every step a pair touches, not meetings. Corsica d0-4 field seed 1 (CKCONT=1
 log, results-cw/contacts_corsica_simultaneous.txt): 185 touching steps = 37 meetings; 18 side by side
 (under 4 m apart along the road), relative speed at first touch under 5 km/h 11, 5-10 km/h 18, over
 10 km/h 8; 29 after the first 30 s. Mechanism: with every car now on the road and within a few %
 of one another the pack stays together; a car held by the one ahead (capBinds) steps out 2-4 m
 (dodge) to pass on a 6-7 m road and the two rub side by side at a closing speed of 1-15 km/h; the
 passing code goes round when the road has room (followAhead), and a stage road does not have much.
 Circuits show the same order (3-lap field contacts per car: castle-cum 64, monza 99, croughedrx 34).
 What fell: damaging hits 195 -> 37 (corsica 61 -> 12, fafe 8 -> 2, sardinia 20 -> 6, estonia 106 -> 17),
 big contacts 38 -> 4. Owner rule (12-13): some contact is realistic. NO CHANGE: a rule that held cars
 back would cost time and the harm is not there; the foreman can ask for one.
3. TURINI WEDGES (old 'turini' level; cw_turini.mjs lists them): 7 'block' (5 x 5 m) at stage s 2247,
 3308 (1.6 m from the road's middle), 3847, 4345, 4835, 5037, 5466 (each 0.1 m from the middle, i.e.
 ON it; road 7 m wide), 1 'board' (18 x 1.2 m, x -343 y -1922, s 3803, across the road at the s 3847
 block's hairpin) and 1 'marshal' (2.4 x 2 m, s 4966, 1.8 m from the middle). They are level data
 (a corner block moved onto the hairpin's other leg: turiniclear.ts). With ?turiniprops=1 none is left
 on the road (726 solids, none in the road; propcheck clear). In the menus the plain link lists the old
 'turini'; ?turinirework=1 replaces it with turini-1 and turini-2 (both pass propcheck). Nothing edited.
Checks: only tools and docs changed; worldhash and simhash SAME on the merged head (3c8f70be).

## Step 6 (worker DG, ?ghostdodge): AI RACE EACH OTHER (owner 12-15)

Owner: the AI swerved and lifted for cars far ahead that were not slower; only a car CLOSE and CLEARLY SLOWER (or stopped) should make them pull out or lift, otherwise they race.
Cause (DD's read, confirmed): carsStep read every car to 8 m + 2.6-3.8 s of speed (45-70 m); the gap picker (gapStep) and followAhead/goRound pulled out or capped for any car on the line in that window.
RULE (ai/ghostWay.ts racedPast / inMyWay, one AI, physics only): a car ahead is in my way when stopped/stranded/crawling (as before), or within 16 m, or I am closing on it by more than 3 m/s (plus half its read braking) AND it is nearer than 8 m + closing x 2.6 s + closing^2 / (2 x 0.6 x my brake decel). Else it is out of `seen` and out of reactTo (no pull-out, no boxed/swerve cap, no lift); noteLeadThreat still sees it so the racing logic's attack passes it. The car I am attacking is never skipped.
MEASURED (tools/scratch/dg-race.mjs + dg-batch.mjs: standing start, 17 AI + 1, 3 laps, seeds 1+2, d4 and d0; the sim is NOT deterministic run to run - laps move +-2 s, contacts +-20 % between identical runs - so off = two batches (4 runs), on = one batch (2 runs)). Per run:
 - dodges of 1 m+ in 0.5 s with no car within 15 m ahead (the AI's own state.dodge, loose-object dodges excluded): snotterton d4 342 -> 227, d0 301 -> 168; castle-cum 861 -> 277, 475 -> 213; monza 718 -> 449, 721 -> 429; sillystone 825 -> 406, 822 -> 368 (what is left is mostly the racing logic's attack/cover and gap picks round clearly slower cars).
 - car-seconds held by the follow cap with no clearly slower car ahead (>3 m/s): 453 -> 282, 544 -> 406, 531 -> 240, 686 -> 302, 861 -> 363, 1287 -> 486, 711 -> 413, 973 -> 599; speed lost in them 203 -> 113 ... 347 -> 167 car-s.
 - the visible lateral step (line-relative, includes corners and cars moving over): d4 down 20-50 %, d0 about the same (352 -> 346, 552 -> 619, 643 -> 694, 1006 -> 975).
 - mean flying lap (s) off -> on: snotterton d4 42.4 -> 39.3, d0 46.1 -> 46.1; castle d4 57.8 -> 57.5, d0 66.0 -> 64.9; monza d4 98.5 -> 99.4, d0 109.8 -> 108.3; sillystone d4 115.7 -> 118.0, d0 134.2 -> 132.1.
 - overtakes (pair order flips within 40 m): 98 -> 73, 137 -> 160, 75 -> 139, 152 -> 139, 84 -> 99, 191 -> 167, 93 -> 108, 200 -> 222.
 - contact episodes: 468 -> 354, 498 -> 473, 309 -> 281, 541 -> 473, 416 -> 510, 630 -> 588, 508 -> 551, 1097 -> 852.
 First cut (near 10 m) rose contacts at monza/sillystone; 16 m near was picked from a one-seed sweep (10/16/24 m, CLEAR 2/3).
STOP CAR (dg-race STOP=1, castle-cum d4, a dead car on the straight, 3 laps): racers touching it (box 4.4 x 2.1 m) 9 episodes off, 6 on; monza 1 and 1. Weaving round a slow car (SLOW=12 and 25 m/s, a kinematic car on the line): castle-cum 115 -> 92 and 133 -> 89 episodes; monza SLOW=12, 3 seeds, 39 -> 41; monza SLOW=25, 3 seeds, 295 -> 400 (a car doing 90 km/h on the line through corners racers cannot take that fast: both ways are run into a lot; noted, not tuned).
Not measured: the highway racers (weavecheck) - the window shrinks for slow traffic there too; ck_suite below.
CK_SUITE (all 23 cases, seeds 1+2, d0-4, solo + 5-car field, PC; results-dga = off, results-dgb = ?ghostdodge): solo times identical in every case (a lone car has no car to race); totals off -> on: off-road 105 -> 101 s, inversions 9 -> 10, DNF 0 -> 0, rolls 33 -> 32, put-backs 191 -> 192 (stuck 56 -> 58), damage hits 602 -> 655, bill 462 -> 509 k. The field contacts move both ways by case (castle-cum dry 64 -> 48, monza dry 99 -> 59, monza rain 19 -> 61, fafe dry 51 -> 78); the sim is not deterministic run to run, so hits +9 % and the bill +10 % are inside what two identical runs differ by in the dg-race races (contacts +-20 %). No case newly fails.
Checks (HEAD with the switch off): worldhash SAME, simhash SAME against the clean base cc27cc40 (PC); _fmload "" "&ghostdodge=1": 0 page errors at both sizes; tsc 0, lint 0, verify: OK.
FIX after review (DG, 12-16): at SWERVE_S 1.3 s the highway weavecheck had 4 hits in 45 scenarios at d4 and d0 (240/200 km/h racer, 90 km/h pairs and walls: the window at 18 m/s closing was only about 58 m, too short to see the next pair of a staggered set); SWERVE_S 2.6 s (the old minimum read time, window about 82 m there) gives 0 and 0 (off 0 and 0); 3.8 also 0. hwracecheck (90 s, motorway, traffic 0.6, seeds 4242 and 77, off -> on): racer-traffic contact steps 266 -> 43 and 84 -> 14 at d4, 1 -> 0 and 0 -> 0 at d0; racer-racer 1 -> 6, 152 -> 120, 49 -> 0, 0 -> 14; mean speed 122 -> 146 and 124 -> 122 at d4, 117 -> 135 and 114 -> 126 at d0; stuck 8 -> 5, 8 -> 14, 23 -> 7, 27 -> 12 %. MONZA SLOW=25: three touches dumped (dg-race DUMP=25): (1) a racer sat 4-8 m behind the 25 m/s car for seconds, closing 0-3 m/s, inside the 16 m near window - ordinary following/attack (same code as off); (2) the kinematic car ran into the back of a racer (closing -15 m/s, it never yields or brakes); (3) the racer read it 'stopped' at 13 m closing 9, swerved, then rubbed along it at closing 1-3 m/s. All three are the test car (kinematic, no yielding) at near range, not the window. Re-run at 2.6 s, SLOW=25 monza seeds 1-3: touches 147 + 71 + 66 = 284 (off 295). Four-circuit table, seeds 1+2, per run, off -> on (dodges with no car / held-for-nothing car-s / lap s / overtakes / contacts): snotterton d4 342->237 / 453->328 / 42->42 / 98->102 / 468->472, d0 301->204 / 544->442 / 46->44 / 137->154 / 498->393; castle d4 861->329 / 531->222 / 58->58 / 75->89 / 309->283, d0 475->244 / 686->323 / 66->66 / 152->122 / 541->543; monza d4 718->457 / 861->409 / 98->99 / 84->127 / 416->461, d0 721->419 / 1287->443 / 110->110 / 191->169 / 630->613; sillystone d4 825->598 / 711->377 / 116->115 / 93->93 / 508->437, d0 822->412 / 973->548 / 134->133 / 200->190 / 1097->954.

## Step 7 (worker DO, ?aihandbrake): THE HANDBRAKE TURN (owner 12-15: "an essential tool in their kit")
Tools (tools/scratch/aitune/): do-hairpins.mjs (a level's corners: apex R, turn, plan speed, the steering
the radius needs against the lock), do_run.mjs (= ck_run.mjs + HAIRPIN SECTIONS: per bend, R <= 30 m and
turn > 60 deg, the time from 60 m before to 60 m after the apex, off-road s, spins, handbrake steps),
do_sweep.mjs (configs x cases, one process), do_suite.mjs (ck_suite through do_run; results echoed for
pc-run). Compare with ck_cmp.mjs. The AI ALREADY HAD a handbrake rule (driverSteps.ts, off = still that):
an R < 25 m corner, turn > 1.4 rad, one 0.25 s pull, 50-100 % of the time by skill.
1. THE BENDS (do-hairpins.mjs, rally-4x4 / rx-super, the plan's apex speed at pace 1; "turn" deg):
 turini-2 (15 bends under R 40, turn > 60): R 7.2-8.8 at s 842, 1341, 1845, 2052, 2325, 2485 (156-200 deg,
 plan 28-32 km/h), R 10.9 s 1544, R 2.6 s 3059 (257 deg, 14 km/h: under the lock-limited radius
 L / tan(lock) = 4.0 m); turini-1 (18): R 8.2-9.8 s 1482, 1687, 2012, 2190 (162-176 deg, 30-34 km/h), 12.2-13 s 316,
 1079, 2778; Killder: R 13.4-19.7 at s 439, 1290, 2130 (121-164 deg, 33-40 km/h, mu 0.56-0.62); Nitrous Nook: one,
 R 20.3 s 321 (143 deg, 40 km/h, mu 0.56); Fafe: R 13-24, 62-94 deg, none a hairpin, and R 2.7 at s 2249 (342 deg: the
 stage's end loop); Dakar-3: no corner under R 40 in 6174 m; Moanaco R 11.4-12.8 (105-161 deg, 40-43 km/h).
 The steering lock is NEVER what limits a bend in these stages (needed 0.2-0.33 rad of 0.56) except the two
 R 2.6-2.7 loops: a steer-only rule on "lock and wheelbase" finds nothing. The threshold is the plan's speed.
2. THE RULE (ai/hairpinTurn.ts, one AI, physics): a bend is a handbrake bend when it turns the car through over
 100 deg (1.75 rad) and the GRIP's speed at its apex (the plan at pace 1: sqrt(K x mu x gripG x g x R)) is under
 9.5 m/s (34 km/h), on ground the rear bites on (the plan's grip over 0.65, whole from 0.9: loose ground
 and snow keep the old rule and the slide step). Judged on the plan's own grip (wet and patches in it), not the
 driver's pace (paceK normalised out): the same bends at every difficulty. Moanaco's R 11-13 bends (11.1 m/s dry,
 10.4 wet) are NOT hairpins: with 10.5 m/s the wet circuit went 86 -> 87 s and 21 -> 35 s off road; with 9.5
 dry and wet Moanaco are identical to off.
3. THE TURN: (a) the plan takes a handbrake bend at 1.6 x its grip speed (boostHairpins in planSpeeds, scaled by the
 grip share) and the braking pass brakes for it as for any corner: a straight-line brake to the entry speed;
 (b) 0.8 s (+ 3 m) before the apex the front is turned in (the steering law's own) and the handbrake pulled at
 full lock that way, throttle and brake off; (c) the pull ends when the yaw rate reaches 1.3 x speed / R of the
 apex (physics: what the bend needs), or at 0.6 s; (d) after it the slide step's countersteer and throttle.
 SKILL: at skill 0, 25 % of the bends are slipped (a pull 1.3 x too long, or 0.6 x too short: the rotation stalls) and the
 moment moves +-25 % of the lead; at skill 1 none. Dials swept: boost 1.1-1.9, lead 0.35-1.3 s, yaw margin 1.0-2.0.
4. MEASURED (the 23-case suite on the PC, seeds 1+2, d0-4, solo + 5-car field, results do-res-* in the scratchpad;
 solo times of one case = mean of 10 runs): the ONLY cases that change are those with a bend under 9.5 m/s on grippy
 ground: corsica (tarmac stage), turini-2 (dry gravel / tarmac, mu 0.94) and, a little, turini-1 snow (field only).
 The 18 other cases (all circuits, fafe, sardinia, estonia, dakar, shelsley, nook, killder) are identical to the digit.
 case             time s  off-road s/run   hits   put-backs(stuck)  rolls  bill k
 corsica dry      151.6 > 149.2   8.1 > 6.7   12 > 13    5(1) > 5(2)    0 > 0   17.8 > 17.5
 corsica rain     162.1 > 161.0   8.3 > 8.0   18 > 22    7(5) > 9(6)    1 > 1   13.2 > 18.3
 turini-2 dry     176.7 > 172.9  10.5 > 5.5    6 > 9     3(0) > 3(0)    0 > 1   11.3 > 7.4
 totals (23)      off-road 102 > 96 s, inversions 9 > 10, DNF 0 = 0, rolls 35 > 36, hits 624 > 631, put-backs 194 > 196
 (stuck 56 > 58), bill 474 > 473 k. Solo turini-2 by difficulty d0..d4: 190.1 181.2 174.9 169.8 167.3 > 188.7
 176.6 169.6 166.3 163.6 s (-0.7 -2.5 -3.0 -2.1 -2.2 %), off road 23.8 24.2 19.2 18.3 19.8 > 19.3 13.7 8.1 7.3 6.6 s;
 d0's solo run has 4 hits, 2 put-backs and a roll (a weak driver's slip, run 1) where off has none. Corsica dry solo
 d0..d4 163.6 155.6 149.9 145.9 143.2 > 161.0 153.5 147.1 143.3 140.9. The pulled bends (R 7.2-9.6 m, plan 25-34 km/h)
 each lose 0.6-0.9 s (8-10 %) of their 120 m section and 40-90 % of their off-road time, per bend table
 (do-hp.cjs): turini-2 s 844 8.01 > 7.35 s, 1288 9.41 > 8.88, 1344 9.93 > 9.25, 1851 8.61 > 7.96, 2058 8.10 > 7.28, 2333 8.48 > 7.78,
 2494 8.26 > 7.35; corsica s 833 9.08 > 8.44, 1598 10.86 > 10.10, 1640 10.32 > 9.70, 1819 9.82 > 8.58, 1875 9.03 > 8.33.
 WORSE or to watch: corsica rain hits 18 > 22, put-backs 7 > 9, bill 13.2 > 18.3 k (field d1, d4 and solo d3 +1 put-back, off
 road d3 12.4 > 16.6 s), inversions 0 > 1; turini-2 hits 6 > 9 and one roll (all in solo d0, seed 1: 4 hits, 2 put-backs, a weak driver's
 long pull at an R 7.8 bend: the same run with the boost and no pull is clean); corsica dry put-backs 5(1) > 5(2). Field contacts
 move both ways (corsica dry field 98.8 > 80.6, corsica rain 54.8 > 65.0). Fields are not deterministic run to run.
5. FINDING (not asked for, reported): THE PULL IS NOT WHAT HELPS. The same suite with the plan boost and NO handbrake at
 all (AIHANDBRAKE=1 DOHB=0) is as good or better in every number that moved: corsica dry 151.6 > 148.3 (off road 8.1 >
 5.7), corsica rain 162.1 > 157.0 (8.3 > 4.5), turini-2 176.7 > 171.9 (10.5 > 3.2; solo d0 190.1 > 184.4), totals off road
 102 > 88 s, put-backs 194 > 193, hits 624 > 688, inversions 9 > 12. The plan's corner speed at R < 10 m is too cautious
 (R / (R + 2) x 0.88 of the grip: 22 % off at R 7): taking the bend 1.4-1.6 x faster gains time with
 no pull. With the pull the gain is a little smaller (turini-2 173.0 against 171.9) and the incidents of d0 appear. The pull
 pays only at extreme entry speeds (boost 1.9: no pull 180.6 s, pull 174.4 s on turini-2) and never beats the plain boost at
 its best (1.6: 173.6). That is the ASK for the foreman: ship the pull as built (the owner asked for it; measurably better
 than off), or the same plan change without it (better still, and not a handbrake).
Pictures taken at 6bdf2ed0; checks at f2a897cf (src unchanged since). Checks (switch off): tsc 0, lint 0, verify OK; worldhash 12fe7d37... SAME, simhash d91abcde... SAME (reference
 fdcd0674 on the PC first); _fmload "" "&aihandbrake=1": 0 page errors at both sizes.
Pictures: 3 frames of an AI handbrake turn on a Col de Turnip 2 hairpin (tools/scratch/do-hairpinshot.mjs).

## Step 8 (worker FD, ?wideline): WIDE LINES AND LATER BRAKING (owner 12-19)
Tools: tools/scratch/fd-corners.mjs (the per-corner table: width use, line R, the plan's drop and braking, the driven lap's brake start and peak, the car's full-brake decel), fd-pdiff.mjs / fd-cmp.mjs (where the plan time differs, off vs on), fd-braketest.mjs (real braking by ground), fd-minimax.mjs (the best peak radius a window allows), fd-polebrake.mjs, fd-patch.mjs (Part C), fd-batch / fd-proof / fd-job3 (the PC runs), fd-shot.mjs / fd-dump.mjs (the line on a corner, off and on).

### Why the line does not use the width
- It does (Sillystone d4, hatch-rwd, 13 corners): the line swings 60 % of the road width on average, inside clearance at the apex 0.6-1.6 m (the limit is 1.6 m); the tight corner at the start straight's end sits at off 4.5-5.0 m of the 4.9 m it may use. What is short is the RADIUS: the line's R there 48 m, the road's own 54 m. The old descent is a fixed 6 x 300 steps of 0.05; the energy's slow modes (a corner's whole out-in-out shape) have eigenvalues ~1e-4 of the fast ones, so they move ~1 %.
- NOT better: the converged minimum of the squared curvature (conjugate gradients, exact) - plan lap 93.0 -> 99.0 s on Sillystone, sum of 5 circuits 326 -> 349-370 s - it spreads curvature; the smallest PEAK curvature alone - better on the circuits (-0.7 to -1.5 %), worse on stages (it raises the approach's curvature); a descent on the plan time alone - only -0.1 to -0.4 %. Kept: peak solve as the start (only where the plan times it quicker), then the plan-time descent.
- The foreman's R 110-130 m is the isolated out-in-out radius (tangent to the outer edges 60 m before the vertex). Through Sillystone's window (a right-hander 40 m on) the best peak R is ~73 m (numeric minimax), base 37-48 m, wide 61 m. Plan apex speed 81 -> 92 km/h.
- Kerbs: 0.6 m as before; the tarmac margin 1.2 m (car half width 0.9 + 0.3), was 1.6 m.

### Braking
- The car's real full-brake decel by ground (fd-braketest, hatch-rwd, 100 -> 78 km/h): race tarmac 10.3 m/s2, worn tarmac 9.1-9.7, gravel 8.35 (mu 0.62); coasting (no pedal) only 0.85-1.4 m/s2 - a lift sheds ~0.1 g, so lift-only is for tiny drops. The plan's decel (kBrake 0.70 x mu x brakeG) was 7.7 m/s2 on tarmac (0.75 of real) and 4.5 on gravel (0.54 of real). The real decel is lab decel x mu x the surface's longK (gravel 1.30): the plan now uses it (path.brakeK), and a skilled driver's kBrake is up to 0.08 higher (traits.ts WIDE_BRAKE_GAIN, skill share 0..1 over 0.3..1.0).
- Not built (not proven): lift / dab rules on the steady pedal. The steady pedal already holds the plan's fall; the plan's fall at the owner's corner is the corner-speed envelope tightening (R 238 -> 48 m over 45 m), not the braking pass, so a lighter pedal there only comes from a higher apex speed.

### Lap times (aidrivecheck, hatch-rwd, bench / d0 mobile / d4 real, s; PC)
```
level            off d0   on d0   off d4   on d4   (on = margin 1.2, brake gain 0.08)
sillystone       130.2    128.7   111.9    110.6
thruston          75.0     74.0    64.2     63.1
castle-cum        64.0     62.8    55.6     55.3 (off 0.5 s)
moanaco           91.5     89.3    80.9     79.5
ouninpohja       196.2    192.5   171.2    169.0 (off 7.3 -> 6.4 s)
(job 1, gain 0.16: brands-snatch 89.0/78.6 -> 87.4/76.9, shelsley-squalls 37.1/32.4 -> 36.9/32.0, corsica 177.1/157.9 -> 174.4/157.4)
```
### Field suite (aifieldsuite d2, hatch-rwd, 4 circuits x 6 seeds = 24 races, PC; chaotic: one changed step reshuffles the field)
```
variant            incidents (off/spin/hit/reset)   passes  contact s / events  resets  off-road car-s
base               46 (18/15/11/2)                  165     205 / 2207          2       191
margin 1.2, gain 0 34 (16/13/1/4)                   155     139 / 1558          4       249
margin 1.2, 0.08   37 (19/13/2/3)                   165     156 / 1562          3       247   <- default
margin 1.2, 0.16   42 (16/20/2/4)                   160     161 / 2068          4       290
margin 1.6, gain 0 48 (21/15/7/5)                   195     194 / 1833          5       299
margin 1.6, 0.08   47 (22/16/4/5)                   181     167 / 1634          5       320
```
Difficulty 4 (24 races):
```
variant            incidents (off/spin/hit/reset)   passes  contact s / events  resets  off-road car-s
base               48 (10/21/8/9)                   133     170 / 1844          9       154
margin 1.2, 0.08   66 (20/28/10/8)                  217     174 / 1855          8       270   <- default
margin 1.2, gain 0 66 (21/29/11/5)                  224     180 / 2038          5       304
margin 1.6, gain 0 68 (24/28/9/7)                   227     194 / 2270          7       316
```
Every variant has MORE off-road car-seconds and resets than the base (+30-67 %), whatever the margin: the quicker corner speeds run wider. Incidents and contact fall with margin 1.2. Read as: faster laps; at d2 fewer hits and spins, at d4 more of everything; more time off the edge at both. NOT a win: it stays behind the switch.

### The Sillystone pole car (tools/scratch/fd-polebrake.mjs, from the green, 3 seeds, PC; off -> on)
```
seed  first brake at (x,y)            speed km/h   peak decel g     held s     speed after km/h
1     (-128,52) -> (-125,48)          103 -> 104   0.66 -> 0.88     1.6 -> 1.5   75 -> 82
2     (-121,43) -> (-117,39)          108 -> 108   0.87 -> 1.13     1.3 -> 1.0   84 -> 94
3     (-124,55) -> (-122,53)          102 -> 103   0.65 -> 0.72     3.1 -> 2.7   58 -> 64
```
With no brake gain: peak 0.76 / 1.11 / 0.71 g. Later by 2-5 m, shorter, harder, sheds less: the owner's "not that aggressively" is not met. Cause: the plan's fall is the corner-speed envelope (R 238 -> 48 m over 45 m) and the brake pedal is the steady pedal's feed of that fall plus a trim on any speed over it; a higher plan decel leaves the car less slack, so it brakes later and firmer. A lighter brake needs the corner to ask for less (a real fit-the-width radius) or the plan to start its fall earlier and shallower, neither of which the solver's time objective chooses.

### Per-corner table totals, hatch-rwd d4, off -> on (fd-corners.mjs)
```
level        corners  width %    minR m   brake peak g   brake s a lap   lap s (table run)
sillystone   13       60 -> 61   52 -> 54  0.77 -> 0.86   27.3 -> 26.5    111.7 -> 110.2
thruston      7       43 -> 44   53 -> 58  0.67 -> 0.76   12.9 -> 10.0     63.9 -> 62.7
brands        11      52 -> 53   47 -> 51  0.71 -> 0.79   21.3 -> 18.0     78.3 -> 75.8
castle-cum     6      54 -> 56   39 -> 45  0.77 -> 0.86   12.6 -> 10.3     54.9 -> 54.6
moanaco        5      56 -> 58   19 -> 21  0.80 -> 0.89   10.0 -> 9.9      80.4 -> 79.4
shelsley       5      56 -> 65   52 -> 55  (line only: the table's lap is capped at 396 s)
corsica       11      49 -> 60   19 -> 18  (line only)
ouninpohja    20      49 -> 58   56 -> 59  (line only)
```

### Part C measurement (no change): the AI at a patch's edges (Thruston, hatch-rwd d2, a 60 m patch laid on the line; tools/scratch/fd-patch.mjs, second lap, +-30 m of each edge, seed 3)
```
patch  place     edge   brake s  peak pedal  peak decel m/s2  peak lat jerk m/s3  by source (s of braking, peak decel)
snow   straight  entry  0.75     0.97        6.4              29.5                plan 0.57 s / 6.4, patchPlan 0.18 s / 4.9
snow   straight  exit   0.17     0.54        5.3              31.7                patchPlan 0.12 s / 5.3, plan 0.06 s / 5.2
snow   brake     entry  1.02     1.00        6.2              21.3                patchPlan 0.27 s / 5.9, plan 0.75 s / 6.2
snow   brake     exit   1.00     0.95        7.7              75.5                plan 1.00 s / 7.7
snow   corner    entry  0.60     0.27        5.5              52.6                patchPlan 0.60 s / 5.5 ; steering 58 /s: catch 13, line 55 steps
snow   corner    exit   0.04     0.08        2.9              17.5                plan; steering catch 15, line 14
wet    straight  both   0                    0.3-1.4          10-13               -
wet    brake     both   0                    0-1.1            8-12                -
wet    corner    entry  0.67     0.46        8.1              62.3                plan 0.67 s / 8.1 ; steering catch 19, line 44
wet    corner    exit   0        0.04        3.0              31.2                steering catch 28, line 23
```
felt grip (driverFelt) and the understeer floor (UNDER_BRAKE 0.35 exactly) never were the reason for a brake in these runs (0 s); the plan (the corner / brake plan: after the patch's own share, patchPlan, is taken out) and patchPlan itself are. The hardest events are snow at the exit of a brake-zone patch (0.95 pedal, 7.7 m/s2, jerk 75) and snow / wet at a corner's entry (steering 58 /s, 40-100 steps over 1.5 /s, mostly the line's own bend; the slide catch 8-28). A seed 7 repeat: snow straight entry 0.52 s / 0.96 pedal / 7.2 m/s2.

### Part B plan (no code): push, save, hold
Exists: traits (skill, pace, aggression, risk -> kBrake; aiTraits), mistakes ('late', 'throttle': driverLane / driverSlide MIST_*, only the weak err), driverSlide.ts hold / catch on SLIPPERY ground only (mu < 0.7; on wet tarmac the hold sent the cars off 3x as long, MEASURED, so it was dropped), UNDER_BRAKE 0.35 when the front slides over the plan, driftControl.ts for drift events only.
1. PUSH MOMENTS: a per-driver per-corner "push" draw (like cornerLine's habit b and the mistakes' draw; chance from skill x aggression), the corner's plan factor x (1.03-1.06) for that corner only; never with felt grip < 0.95, wet or a car within 25 m ahead. Measure offs per lap and incidents against the plain run, skill by skill.
2. MID-CORNER SAVE: when the front slip ratio (car.t.slipF / aPeakF) is 1.0-1.3 and the speed is over the plan, a proportional brake 0.1-0.25 (instead of the lift / 0.35 floor) and a throttle cut; start with tarmac only, a test of 20 s of grid starts and the patch runs above, keep only if offs fall.
3. FEATHERED HOLD: extend driverSlide's hold to tarmac for skill >= 0.8 only, hold at 0.8 x the rear peak, the throttle feathered from the slip error (driftControl's aimAngle / sustainShare reused for the target), counter-steer from the rear slip angle; the 3x offs on wet tarmac are the thing to beat: gate by a dry road and measure wet separately; drop where offs rise.
Each step behind its own switch, one measure per step (aidrivecheck laps, the field suite, the patch runs, the Sillystone start), kept only if laps are quicker without more offs.

### Round 2: ablation, WHERE, one fix (worker FD)
CORRECTION: in the first round the field-suite "variants" (margin, gain) did not reach the race processes (aifieldsuite's children did not get the debug-value preload), so those rows are repeats of the default at different commits, not variants: the d2 spread 34-48 incidents is the run-to-run spread of one config across commits. The lap batches were true variants. Now: tools/scratch/fd-fieldsuite.mjs / fd-fieldcheck.mjs pass the dials (FDX_WNOLINE, FDX_WNOBRAKE, FDX_WIDE_MARGIN, FDX_AI_K) and log every spin and well-off (WHERE_OUT).
The brake change is now off the highway: path.brakeK only on closed paths, the skill gain as traits.brakeGain applied by planBrakeOf only on a closed path.

Ablation, same 24 races a row, hatch-rwd (incidents off/spin/hit/reset; off-road car-s; contact s; passes):
```
d2   base 43 (16/17/7/3)  196  175  181     | line only 49 (19/17/6/7) 226 155 168
     brake only 34 (11/14/5/4) 159 197 169 | both 25 (11/8/2/4) 199 169 157
d4   base 52 (9/17/11/15) 157  169  144     | line only 61 (16/30/7/8) 222 169 204
     brake only 50 (18/17/12/3) 205 174 156 | both 67 (27/28/8/4) 298 165 232
```
Line only brings the extra SPINS at d4 (17 -> 30); brake only brings the extra well-off (9 -> 18); both add (27 well-off, 28 spins, off-road 157 -> 298). At d2 brake only is the best single part and line only the worst.

WHERE (d4; tools/scratch/fd-where-sum.mjs; the state 1 s before each spin / well-off):
- Most incidents are NOT in a corner's entry / apex / exit: spin 11-20 and off 7-20 "on a straight", at 0.25-0.65 of the plan speed, 1-8 m off the line = cars recovering from contact or a spin that started earlier. Only 10-17 of 41-55 are in corners.
- 30 of 41 (wall row, d4) are in the first 30 s: the start and the first corners (castle-cum c0 x12-19 against 5 on the base, thruston c0 x7-9 against 4, naffcar x7-9 against ~0).
- Corner entry spins: line only 8 against 3 on the base, at 0.99 of the plan speed, line R 52, edge margin 3.5 m, tracking error 1.8 m (base 1.2 m), front slip 0.18 (apex spins 1.21 x plan, front slip 0.46): not the 1.2 m margin (3.5 m of room), not a failure to follow (0.6 m worse): the PLAN's corner speed at the entry is too high for the front tyres at the new, higher speeds, in a pack.

Fix tried (only what the data pointed at): the barriers' room (ai/lineLimits.ts wallLimits) was taken from the reach, which the 1.2 m margin enlarged: it now comes from the plain margin (wallReach). Results (both parts on, 24 races; base d2 43 / 196 car-s, d4 52 / 157):
```
variant          d2 incidents (off/spin/hit/reset) off-road   d4 incidents                  off-road   laps real sillystone / thruston / castle-cum / moanaco
base             43 (16/17/7/3)  196                          52 (9/17/11/15)               157        111.9 / 64.2 / 55.6 / 80.9
wall (default)   23 (10/10/0/3)  184                          47 (24/17/4/2)                225        110.6 / 63.1 / 55.3 / 79.4
wall, margin 1.6 51 (15/19/4/13) 224                          56 (23/22/9/2)                220        111.0 / 63.3 / 55.1 / 80.0
wall, K_CORNER x0.94 20 (9/8/1/2) 136                         52 (17/15/12/8)               201        111.1 / 63.9 / 55.6 / 79.6
line only + wall 31 (16/10/3/2)  209                          65 (21/31/4/9)                281        111.1 / 63.4 / 55.6 / 80.0
```
d2 is now better than the base on incidents, contact and off-road (23 against 43; 184 against 196), with 1-2 % quicker laps. d4: fewer incidents (47 against 52: hits 4 against 11, resets 2 against 15) but more well-off (24 against 9) and 43 % more off-road car-s (225 against 157). Neither the 1.6 m margin nor a 6 % lower corner speed (which gives back most of the lap gain: 0 to 1.5 %) brings d4 off-road to the base's. The target "no worse than base at d2 and d4" is met at d2 and not at d4 (off-road).

The owner's brake at the Sillystone bend (pole car, 3 seeds, first brake: peak decel g / speed after km/h; brake point m before the apex about the same, 2-5 m later):
```
base        0.66 / 75   0.87 / 84   0.65 / 58
line only   0.78 / 82   1.10 / 98   0.72 / 64
brake only  0.88 / 82   1.14 / 94   0.72 / 64
both        0.88 / 82   1.14 / 94   0.72 / 64
```
Both parts make the peak harder; the brake change more. Neither makes it lighter. The line alone sheds less speed (82, 98, 64 against 75, 84, 58) with a firm, short brake. The owner's ask is not met by any row.

### Round 3: a lighter pedal, the entry circle, the first 30 s (worker FD; commit f49eb071 for the runs)
Dials (tools only, off by default; ?wideline on a closed path): WLIGHT = the braking grip the plan counts as this share of the car's real braking on the ground (x 0.9 + 0.1 x the skill share; the plain plan is 0.70, about 0.75 of real); WEASE = the trim on speed over the plan eased (0.35 x, at most +0.25 of the pedal above the pedal that holds the plan's fall); WCIRCLE = (removed again) the entry speed cut so lateral and braking demand share one grip, sqrt(lat^2 + brake^2) <= the plan's lateral allowance. Rows: r0 = the round-2 default; p1-45 / 55 / 65 = WLIGHT 0.45 / 0.55 / 0.65 with WEASE; p2 = WCIRCLE alone; both-N = both. Field: d2 24 races, d4 48 races (12 seeds a circuit).
```
d4 (48)   incidents (off/spin/hit/reset)  off-road car-s  contact s  passes
base      81 (21/35/13/12)  322  286  290
r0        106 (35/43/20/8)  401  327  372
p1-45     90 (34/41/13/2)   617  415  382
p1-55     65 (31/24/5/5)    427  320  298
p1-65     63 (22/30/8/3)    306  374  330
p2        129 (45/46/25/13) 571  309  347
both-45   90 (32/40/8/10)   514  416  352
both-55   81 (24/35/10/12)  462  349  323
both-65   74 (17/37/9/11)   363  312  333
d2 (24)   base 41 (14/16/8/3) 192 | r0 27 (13/11/1/2) 202 | p1-45 45 192 | p1-55 34 214 | p1-65 37 149 | p2 22 140 | both-45 41 311 | both-55 31 182 | both-65 31 238
laps real d4 (sillystone / thruston / castle-cum / moanaco; base 111.9 / 64.2 / 55.6 / 80.9; r0 110.6 / 63.1 / 55.3 / 79.4)
  p1-45 113.4 / 64.8 / 56.8 / 82.2 | p1-55 112.2 / 64.3 / 56.3 / 81.2 | p1-65 111.2 / 63.9 / 55.8 / 80.4 | p2 110.6 / 63.3 / 55.4 / 79.5
```
The Sillystone pole car (first brake: point / peak g / speed after km/h, seeds 1-3; the pedal feed ff holds 0.25-0.34 on all rows, the difference is the decel it makes):
```
base     (-128,52) 0.66 / 75    (-121,43) 0.87 / 84    (-124,55) 0.65 / 58
r0       (-125,48) 0.88 / 82    (-117,39) 1.14 / 94    (-122,53) 0.72 / 64
p1-45    (-134,59) 0.52 / 84    (-136,61) 0.16 / 102   (-131,64) 0.53 / 97
p1-55    (-132,56) 0.60 / 84    (-121,43) 0.69 / 97    (-128,60) 0.50 / 84
p1-65    (-130,54) 0.76 / 84    (-119,41) 0.85 / 96    (-126,58) 0.58 / 83
p2       as r0 (0.86 / 1.18 / 0.72 g)
```
Seed 2's hard events on base and r0 follow a scripted 'late' mistake (severity 0.31) of that car: the plan's lighter level removes the surprise.
READ:
- PART 1 works as asked on the owner's corner at 0.45 and 0.55 (peak 0.16-0.60 g against base 0.65-0.87, the brake starts 4-10 m earlier, the car sheds less speed because the wide line's apex is faster); 0.65 is mixed (0.76 on seed 1 against 0.66). It costs laps: 0.45 is 1-1.5 s a lap SLOWER than base, 0.55 0.1-0.6 s slower, 0.65 about base (-0.6 to +0.2 s), not the 1-2 % quicker of r0, and at d4 0.45 / 0.55 have 91 % / 33 % MORE off-road car-s than base (617 / 427 against 322). 0.65 has fewer incidents than base (63 against 81) and off-road no worse (306 against 322).
- PART 2 (the circle) is NOT shown to help: alone it has the worst d4 (129 incidents, 571 off-road) and with the pedal it is worse than the pedal alone at every level (90 / 81 / 74 against 90 / 65 / 63). Removed.
- PART 3, the first 30 s (spins plus well-offs, d4, 48 races): base 34 of its 56 (61 %); r0 56 of 78 (+22); p1-45 / 55 / 65 34 / 28 / 32 (back to base); p2 61; both 33 / 33 / 32. So the pack effect is there on base; r0 ADDS to it (+65 %), the lighter pedal takes the added ones away again. d2: base 12, r0 8, the rest 4-13: no effect.
- Against the rule "a lighter Sillystone brake AND d4 off-road no worse than base": no row gives both. The rows with a lighter brake (0.45, 0.55) have more d4 off-road; the row with no worse off-road (0.65) is not consistently lighter and its laps are base's, not quicker.

### Round 4: the pick, the braking spread by skill, push moments, every mode (worker FN; code at the commit named in ENGINE.md)
BUILT (all behind ?wideline; dials only for tools, none for the player): the round 3 pedal is the behaviour (the plan's braking grip planned as a share of the car's real braking, the trim on speed over the plan eased: ai/line.ts planBrakeOf, ai/driverPedals.ts pedalZone); the share rises with the driver's skill share (ai/traits.ts brakeShare) from LIGHT_WEAK 0.585 (the field's weakest, round 3's own weakest) to LIGHT_TOP (the best); PUSH MOMENTS (ai/pushMoment.ts: once a corner, ~45 m out, a draw from skill share x aggression, chance 0.5 at 1 x 1; the corner's plan speed x 1.025-1.05 through that corner; never wet / snow, felt grip under 0.95, a mistake running, a car within 25 m ahead); the speed plan reads whatever tyre is fitted, per surface (planGripOf is the suspension alone; profileOf multiplies the path's grip by tyreGripOn at each point), so the plan is right once the AI choose tyres (the stock tyre counts 1, so today's field is unchanged by this).
Tools (tools/scratch): fd-job9.mjs + fd-variants9.json (laps, pole car, field suite d2 24 races / d4 48 races, per-band tables), fd-job10.mjs + fd-variants10.json (field slices), fd-bands.mjs (per skill band lap and incidents, what the incidents are, per-seed spread, laps per circuit), fd-kink.mjs (the whole field at the Sillystone kink by car class), fd-modes.mjs (every start / road / mode type, off and on), fd-stale.mjs (carstats table against measured), fd-cars.mjs / fd-pole10.mjs (pole brake). Dials: WTOP (the best driver's share), WR0 (round 2's plain wide line), WPUSH (push chance; 0 off), WPUSHK (push gain), WAGG (lean the skill share on aggression).
NOISE: the base is the same code as the plain game, and its d4 incident count was 81 in round 3 and 74 here (48 races each; the foreman's merge changed nothing for it). Per seed (the 4 circuits of one seed summed) base d4 spans 1 to 13 incidents and 4 to 48 off-road car-s; d2 2 to 12 and 20 to 50. Differences of a few incidents or 10 % off-road between rows are inside that.

Rows (hatch-rwd, same set as round 3): base = ?wideline off; r0 = round 2's plain wide line; t65 / t70 / t75 / t80 = the pedal with the best driver's share 0.65 / 0.70 / 0.75 / 0.80 (the weakest 0.585 in all), push moments off; push65 = t65 with push moments; push70 = t70 with push; pushK8 = t65 with push moments of up to 8 % (not 5 %).
```
d4 (48 races)   incidents (off/spin/hit/reset)  off-road car-s  contact s  passes
base      74 (18/33/13/10)   264  287  279
r0        111 (42/43/18/8)   431  290  370
t65       60 (21/30/6/3)     301  376  330
t70       83 (35/32/8/8)     456  324  332
t75       98 (36/38/7/17)    550  298  361
t80       107 (39/46/11/11)  532  306  342
push65    61 (21/26/10/4)    334  313  300
push70    82 (30/32/5/15)    435  317  314
pushK8    83 (25/39/10/9)    360  332  303
d2 (24)         base 48 (17/18/8/5) 185 | r0 27 (13/9/1/4) 216 | t65 36 (14/14/1/7) 188 | t70 29 144 | t75 27 134 | t80 38 91 | push65 30 (11/11/3/5) 137
per seed d4 (12 seeds): incidents min / median / max, off-road car-s min / median / max
base 1 / 6 / 13, 4 / 23 / 48 | r0 1 / 9 / 19, 18 / 39 / 56 | t65 1 / 5 / 15, 6 / 22 / 50 | push65 1 / 5 / 14, 8 / 26 / 60 | push70 2 / 8 / 10, 14 / 36 / 69 | pushK8 1 / 7 / 15, 6 / 31 / 84 | t70 2 / 8 / 12, 18 / 34 / 68 | t75 3 / 8 / 15, 22 / 32 / 98 | t80 4 / 10 / 13, 10 / 48 / 95
per seed d2 (6 seeds): base 2 / 9 / 12, 20 / 31 / 50 | r0 2 / 5 / 7, 13 / 33 / 71 | t65 2 / 5 / 16, 18 / 31 / 50 | push65 2 / 5 / 8, 19 / 23 / 30 | t70 2 / 6 / 9, 12 / 27 / 34 | t75 1 / 4 / 10, 10 / 24 / 33 | t80 2 / 7 / 10, 6 / 15 / 27
laps (mean lap after the first, all cars, d4, s: thruston / castle-cum / brands-snatch / naffcar)
base 64.0 / 56.0 / 78.2 / 31.4 | r0 63.4 / 55.4 / 76.7 / 31.8 | t65 63.5 / 55.7 / 77.2 / 31.4 | push65 63.6 / 55.5 / 77.4 / 31.4 | push70 63.3 / 56.2 / 76.9 / 31.8 | pushK8 63.7 / 55.9 / 77.2 / 31.4
solo lap bench real (s: sillystone / thruston / castle-cum / moanaco): base 111.9 / 64.2 / 55.6 / 80.9 | r0 110.6 / 63.1 / 55.3 / 79.4 | t65 111.2 / 63.9 / 55.8 / 80.4 | t70 110.9 / 63.7 / 55.7 / 80.1 | t75 110.9 / 63.5 / 55.5 / 79.6 | t80 110.7 / 63.3 / 55.4 / 79.5 | push65 111.1 / 63.9 / 55.7 / 80.2
```
BY SKILL BAND (d4, terciles of the cars' skill, 96 cars a band; lap time as % of the circuit's base mean lap, change from base in brackets; incidents per car per race):
```
        low (skill < 0.76)           mid                          high (>= 0.90)
base    100.15 (0)     0.27          99.94 (0)     0.40           99.91 (0)     0.24
r0      98.97 (-1.19)  0.40          99.86 (-0.08) 0.50           99.19 (-0.72) 0.45
t65     99.52 (-0.63)  0.17          99.21 (-0.72) 0.32           99.26 (-0.65) 0.20
t70     99.60 (-0.56)  0.17          99.44 (-0.49) 0.41           99.86 (-0.05) 0.38
t75     99.62 (-0.53)  0.16          99.93 (-0.01) 0.59           99.05 (-0.86) 0.34
t80     100.20 (+0.04) 0.47          99.37 (-0.57) 0.46           99.28 (-0.63) 0.30
push65  99.44 (-0.71)  0.16          99.49 (-0.45) 0.32           99.32 (-0.59) 0.26
push70  99.58 (-0.58)  0.29          99.81 (-0.13) 0.33           99.82 (-0.09) 0.28
```
d2 bands (skill < 0.55 / 0.68): laps base 100.56 / 100.24 / 99.46; r0 -1.02 / -0.72 / -0.57; t65 +0.19 / -0.65 / -0.56; push65 -1.04 / -1.13 / -0.54 (change from base, %); incidents per car 0.40 / 0.53 / 0.31 base, push65 0.33 / 0.25 / 0.14.
WHAT THE INCIDENTS ARE (d4, 48 races; spin = slide over 70 deg, counted once a 3 s; "put back" = that car was put back on the road within 15 s):
```
base    spins 33 (3 put back) | well-off 18 (1) | hits 13 (all 6-10 m/s closing) | put-backs 10 (7 with no incident before: stuck)
r0      spins 43 (3) | well-off 42 (3) | hits 18 | put-backs 8
t65     spins 30 (1) | well-off 21 (1) | hits 6 | put-backs 3
push65  spins 26 (0) | well-off 21 (0) | hits 10 | put-backs 4
t75     spins 38 (6) | well-off 36 (4) | hits 7 | put-backs 17
t80     spins 46 (3) | well-off 39 (5) | hits 11 (4 over 10 m/s) | put-backs 11
```
Nearly every spin and well-off recovers on its own (the put-backs are 0 to 6 of 30 to 46); the hits are all moderate closing speeds (6-10 m/s) except 4 over 10 m/s in t80.
THE FIRST 30 s and the pole car at the Sillystone kink (hatch-rwd, first brake: point / peak g / speed after km/h; seeds 1-3):
```
base    (-128,52) 0.66 / 75    (-121,43) 0.87 / 84    (-124,55) 0.65 / 58
r0      (-125,48) 0.88 / 82    (-117,39) 1.14 / 94    (-122,53) 0.72 / 64
t65     (-130,54) 0.76 / 84    (-119,41) 0.85 / 96    (-126,58) 0.58 / 83     push65 the same as t65 (no push in the first corner)
t70     (-127,50) 0.82 / 85    (-119,41) 0.98 / 96    (-126,58) 0.58 / 83
t75     (-127,50) 0.86 / 85    (-119,41) 1.00 / 96    (-122,53) 0.61 / 83
t80     (-127,50) 0.89 / 85    (-119,41) 1.01 / 96    (-122,53) 0.56 / 82
```
The owner's phone test (12-20, plain game) found the kink brake "fine"; so this is a no-worse check: the pick (t65) brakes within the plain game's range (0.58-0.85 g against 0.65-0.87), a little earlier (2-5 m) on two seeds, and sheds far less speed (83-96 against 58-84 km/h after).
First 30 s (spins plus well-offs of the d4 races; of all spins and well-offs): base 32 of 51, r0 56 of 85, t65 33 of 51, t70 36 of 67, t75 47 of 74, t80 48 of 85, push65 28 of 47. (d2: 13 of 35 base, 8-10 of 20-28 for every other row.)

THE KINK BY CAR CLASS (tools/scratch/fd-kink.mjs, Sillystone, the whole field of 20 on the grid, 2 seeds a car = 40 cars; entry speed 40 m before the apex, km/h min / median / max; offs = centre over 1 m past the edge from 80 m before to 60 m after, spins = slide over 70 deg; base = ?wideline off, pick = ?wideline as built (t65 + push moments)):
```
class (car)        base: entry          offs spins     pick: entry          offs spins
hatch-rwd          87 / 97 / 107        0    4         71 / 97 / 107        1    0
lambo-awd (GT)     86 / 99 / 110        0    0         79 / 103 / 111       1    1
f2-rwd (F2)        103 / 116 / 125      2    1         112 / 122 / 131      8    3
track-rwd (F1)     96 / 117 / 136       16   4         101 / 123 / 132      12   6
```
So the plain game already has the single-seaters over the limit at that kink (the Formula Won: 16 of 40 cars off the road there), the hatch and the GT car well inside it. The pick leaves the road cars alone and moves the single-seaters faster still (median +6 km/h) with more offs for the F2 (2 -> 8) and not fewer for the F1 (16 -> 12, spins 4 -> 6). With the push moments off the single-seaters are the same (f2-rwd 112 / 121 / 131, 8 offs 4 spins; track-rwd 101 / 122 / 131, 13 offs 6 spins): the extra speed there comes from the wide line and the lighter pedal, not the pushes. Why the single-seaters run over it was NOT found here (a hypothesis only: their downforce is not in the plan's grip, line.ts R_TIGHT note: counting it dropped the F1 at Thruston to 61 put-backs).

IS src/carstats.ts STALE? (the lead of 12-20; tools/scratch/fd-stale.mjs: tools/carstats.mjs run for every car, printed only, against the stored gripG and brake100). NO: of the 208 cars, gripG and brake100 are the same to the printed digit for 197; the other 11 differ by 0.5 to 2.2 % in gripG (track-rwd 1.83 -> 1.87, effing-tt 1.00 -> 0.99, cinq-gtturbo 0.97 -> 0.98, the f1t-* cars +0.5 to +1.1 %) and by under 2.3 % in brake100, but f1t-indya 32.0 -> 27.9 m (-12.8 %); top speeds differ for hatch-rwd (269 -> 249), em3-e46 (274 -> 250), focust-st (257 -> 249), estate-4x4 (253 -> 249), which the plan does not read. The header's date is old but the table was refreshed since: the AI's plan has the right measured grip per car. Key cars: hatch-rwd 1.19 g / 37.1 m, lambo-awd 1.33 / 33.3, f2-rwd 1.78 / 25.0, track-rwd 1.83 (1.87 now) / 25.0, rally-4x4 1.33 / 33.5, muscle-rwd 1.04 / 42.6. Nothing written to src/carstats.ts.
THE TYRE (owner 12-20: the plan should be based on the tyres the AI use): FOUND: the plan's per-point grip is the ground's surface mu only (ai/line.ts lineMu, groundAt(x, y).surface.mu), never the tyre's own number for that surface. The car's stock grip (carstats gripG) is of the stock tyre (Pre-Spun, 1 everywhere), so a stock-tyre car is right. A fitted tyre was in the plan only for ?racegrip's race builds, as ONE number (planGripOf: the better of the tyre's tarmac and gravel, x the suspension), the same on every surface, and wet or gravel were not read. NOW (?wideline): planGripOf returns the suspension grip alone, and ai/line.ts profileOf multiplies the path's planned grip at every point by tyreGripOn(the fitted tyre, that point's ground) (physics/tyres.ts: the tyre's number for the surface, its wet number as the ground is wet, the wet loose rule), for ANY fitted tyre (spec.tyre), with the profile cached per tyre and grip. No double count: the carSurfMu reads in the drivers' live code (axlegrip) are the surface alone, tyreMu is separate. Checked: Sillystone, a hatch on the All-Season tyre (1.05 on tarmac): the plan's speeds are 1.024 x the stock tyre's (= sqrt 1.05) with ?wideline, 1.000 without. Today's AI field runs stock tyres, so this changes nothing for it; it is for the AI tyre choice job. Not measured in a race (no AI fits a tyre yet).

EVERY START / ROAD / MODE TYPE (tools/scratch/fd-modes.mjs; the game's own launch with the demo driver as the player, 15 AI at difficulty 4 unless said, 7200 frames = 120 s, seeds 1 and 2, ?wideline off -> on; speed = the AI cars' mean m/s over the run from the green including the standing start; backs = put-back jumps; spins; hits = new touches over 6 m/s; off = car-s off the road width; the cars counted are those in the run, stages start one car at a time). Two seeds only: a difference smaller than the round's run-to-run spread is not a result.
```
mode                  speed m/s (off -> on, seed 1 / 2)   spins off -> on   hits   off-road car-s (seed 1 / 2)
circuit dry grid      21.50 -> 21.56 / 22.07 -> 22.48      0/0 -> 3/1        0/1 -> 1/0   67 / 31 -> 21 / 42
circuit WET grid      21.23 -> 20.85 / 20.67 -> 21.03      1/3 -> 5/2        0/1 -> 2/0   28 / 42 -> 41 / 77
circuit rolling start 26.70 -> 26.12 / 25.11 -> 27.92      2/10 -> 10/2      0/1 -> 5/1   42 / 68 -> 34 / 13
stage (sweaty-lamb)   8.12 -> 7.92 / 8.12 -> 8.63 (3 cars) 0/1 -> 0/2        0/0 -> 0/0   12 / 19 -> 2 / 37
hill climb (shelsley) 3.08 -> 2.97 / 3.07 -> 2.97 (1 car)  0/0 -> 0/0        0     0 -> 0
Dakar                 17.87 -> 18.16 (seed 1, 8 cars)      2 -> 0            0     21 -> 11
Dakar + ?gateblind    10.31 -> 9.93 (seed 1, 8 cars)       5 -> 12           0     785 -> 715
highway (5 AI)        51.98 / 50.74 both off and on: IDENTICAL (put-backs, off-road, every number)
highway + traffic     48.58 / 49.98 both off and on: IDENTICAL
```
READ: the highway is untouched. Dry circuits: about as quick or a little quicker (+0.3 to +1.9 %), a few more spins in the first run (3 against 0), the second seed 1 against 0. WORSE: the WET circuit (off-road 70 -> 118 car-s over the two seeds, spins 4 -> 7: the plan's wet grip is read from the ground, the pedal and wide line were tuned dry) and the HILL CLIMB (the AI mean speed 3.3 and 3.6 % lower in the two seeds, not explained here: it is one car, so no spread; ?wideline's line / plan on that stage is not better). Not clear from two seeds: the rolling start (spins 12 -> 12 in total, one seed worse, one better), the rally stage, Dakar (the field is quicker and cleaner on seed 1) and Dakar with ?gateblind (about the same; gateblind itself is the open item of its own round).

### Round 5: why the single-seaters run over the limit at the kink, the wet, the hill climb (worker FT; ?wideline, code at the commit named in ENGINE.md)
Tools (tools/scratch): ft-kinkdiag.mjs (per AI car through the Sillystone kink, every 4th frame: speed, plan, lateral and long g, slips, tyre force over its peak, wake, flags for sliding / locked / ABS, pedal, tyre grip and temperature, gap; one car and seed a process), ft-modes.mjs (fd-modes with FDX_ dials), ft-climb.mjs (the hill climb's AI car every 10 frames), ft-plandump.mjs (node: a level's line and plan per point), ft-ratio.mjs (cars whose full pedal is over 1.8 g), ft-variants.json (base / r4 / pk / now). Dials (tools only): WNOLOCK (no lock release), WNOPEDALK (no pedal scale), WNOLINE / WR0 / WTOP as before.
1. THE KINK, MEASURED. NOT downforce, NOT the plan's grip: the plan asks about 1.1-1.2 g at the apex (84-95 km/h on R 48 m) of a car that holds 1.83 g measured and more with its downforce (Fz / weight 1.2-1.3 there), and the cars follow the plan to within 1-2 km/h until it steps down. THE SINGLE-SEATERS LOCK THEIR WHEELS: telemetry lockedF / lockedR true in the braking zone, front slip 0.22-0.27 rad, the front's lateral force a fifth of its peak (all of its grip used by the braking, none to steer with), the speed falling 0.6 g where the plan wanted 1.0 g; the car goes straight on from 0.4 m off the centre at the apex to 7.5 m (off) 40 m later. Count (Formula Won, field of 20, plain game): every car that left the road had locked wheels while braking (seed 1: 4 of 4 lockers off, 0 of 4 non-lockers; seed 2: 12 of 19 lockers off, 0 of 1), locked share of braking samples 0.34 / 0.72; hatch-rwd (ABS working in 18 of 20 cars) 0 locked samples, 0 offs. Cause of the lock: the driver's pedal law (trim 0.7 pedal per m/s over the plan, the eased cap 0.25, the 0.35 understeer brake, the turn share) was tuned on road cars where full pedal = brakeMaxDecel 1.8 g; carreal.ts gives the Formula Won 6.0 g, the Formula Too 5.0, the f1t feeders 5.5: the same pedal is 3.3 x as hard, a pedal of 0.3 is already their tyres' limit, so the 0.6-1.0 pedal the trim reaches (3.6-6 g), or 0.6 held into the turn-in, locks both axles; the cars have no ABS (carstats aids null). Tyres are cold (grip factor 0.87-0.90, 18-40 C) for every car in the first 30 s: costs the F1 too, not specific to it. TRIED and no difference: the zone feed's 30 m/s2 per-step clip (I first thought it cut the plan's fall; with brakeMaxDecel 6.0 the feed 0.14 IS the plan's 8 m/s2) and a smooth 0.3 s read of the plan's fall (feed 0.14 median both ways): taken out.
2. BUILT (?wideline): ai/brakeScale.ts: the pedal law is read in road-car units (the zone feed against min(the car's full decel, 1.8 g), the finished pedal x 1.8 / its full decel when that is more: 1 for every road car, 0.30 Formula Won, 0.36 Formula Too, 0.33 the ten f1t feeders; tool dial WNOPEDALK). Every car with a ratio below 1 (tools/scratch/ft-ratio.mjs, 211 cars): the 12 single-seaters only (track-rwd, f2-rwd, f1t-freeari, -maclaren, -sowber, -renolt, -toyoter, -rossa, -bullock, -willums, -honder, -indya); no GT, prototype or track-day car. ai/lockFeel.ts: a wheel that stops turning (telemetry lockedF / lockedR) cuts the pedal cap to 0.8 of the pedal that locked it, after the driver's own reaction time (driverFelt reactSeconds: 0.08 s the best to 0.48 s the weakest, by skill), and the cap climbs back at 1.5 / s once the wheels turn (WNOLOCK = off); a car with ABS (car.absOn) is left alone: with the release on for the hatch (ABS) its dry-grid mode run changed 21.56 -> 22.32 m/s, so its wheels do read locked in a race; with ABS cars skipped the road cars are as round 4.
3. MEASURED (PC; kink = tools/scratch/fd-kink.mjs, the whole field of 20, 2 seeds a row, offs / spins per seed, seed 1 | seed 2; rows: r4 = round 4 as it was (WNOLOCK WNOPEDALK), pk = + pedal scale, now = + lock release):
```
kink (offs/spins, seed1 | seed2)     r4            pk            now
track-rwd (F1)                       3/1 | 9/5     4/3 | 7/3     3/2 | 7/3        (plain game, FN: 16/4 over 40 cars)
f2-rwd (F2)                          3/2 | 5/1     7/2 | 1/1     7/2 | 4/1
hatch-rwd, lambo-awd                 identical in every number between r4 and now (entry km/h min/med/max, peak g, offs, spins; ABS, ratio 1)
```
F1 seed 1, locked share of braking samples (ft-kinkdiag): r4 0.20, + pedal scale 0.01; the pedal's largest value in the zone mean over the 20 cars 0.78 -> 0.22; apex speed median 88 -> 96 km/h (min 70 -> 87). Offs are inside the seed spread (F1 12 -> 11 -> 10 of 40; F2 8 -> 8 -> 11): THE LOCK IS GONE BUT THE OFFS DID NOT FALL. What the remaining offs are was not found: the cars carry 10-20 km/h over the plan at the apex (maxOverPlan 20, 16, 7 for the three that left the road; 20, 17 for cars that did not), the front is at its limit (tyre force over its peak 1.1) and the dirty air is 0.7-0.75 for two of the three.
Laps, the single-seaters (tools/scratch/fd-batch.mjs, node, laps in s; real = Real difficulty, mobile = Mobile; off-road s in brackets; sillystone / thruston / castle-cum / moanaco): Formula Won real: base 84.9 / 49.6 / 42.3 / 65.0, r4 85.2 / 48.6 / 42.0 / 63.9, now 84.3 / 48.3 / 40.9 / 61.7; mobile: base 102.5 / 57.4 / 49.0 / 72.1, now 97.4 / 56.3 / 48.1 / 70.6 (the plain game's Sillystone mobile lap has 12.3 s off-road, now 2.0). Formula Too real: base 86.2 / 49.6 / 43.2 / 65.8, r4 86.4 / 49.2 / 42.5 / 64.4, now 86.0 / 49.1 / 41.8 / 62.7. pk and now are the same lap to the digit (the lock release does nothing on a lone lap). Off-road s on the real laps (base -> now): F1 10.3 / 2.7 / 2.6 / 1.5 -> 11.5 / 2.5 / 3.1 / 2.1, F2 9.7 / 1.1 / 2.2 / 1.0 -> 11.9 / 1.3 / 3.1 / 2.5. No single-seater lap is slower than the plain game's.
Field suite d4 (fd-fieldsuite, 24 races, 6 cars the same model; incidents (off/spin/hit/reset), off-road car-s, contact s): Formula Won base 135 (62/22/46/5), 637, 243 | r4 141 (61/36/31/13), 821, 269 | now 98 (40/23/30/5), 446, 442 (nose-to-tail events 2163 -> 2295 -> 4436: the field bunches more when it brakes in the same places). Hatch d4: base 49, r4 47, pk 36, now 43 incidents (the three r4 / pk / now are the same code for a hatch, so 36-47 is the run-to-run spread of this suite).
4. EVERY MODE (tools/scratch/ft-modes.mjs, 2 seeds, hatch-rwd and the rally car as in round 4; r4 vs now; speed m/s, spins, off-road car-s):
```
dry grid         21.56 | 22.48, 3 | 1, 21 | 42        identical to the digit (now = r4)
WET grid         20.85 | 21.03, 5 | 2, 41 | 77        identical to the digit
rolling start    26.12 | 27.92, 10 | 2, 34 | 13       identical
rally stage      7.92 | 8.63 -> 7.92 | 8.58, off-road 1.6 | 36.8 -> 0.4 | 36.5   (rally-4x4 has no ABS flag: the lock release acts; a small change)
hill climb       2.98 | 3.00 (base 3.08 | 3.07, round 4 2.97 | 2.97)
Dakar            18.17 | 12.49, off-road 11.2 | 46.5 -> 11.6 | 48.6
highway (5 AI), highway + traffic    off and on IDENTICAL in every number (51.98 | 50.74, 48.58 | 49.98)
```
5. THE WET (round 4's off-road 70 -> 118 car-s): not one part. circuit-wet-grid, 4 seeds (off-road car-s per seed): base 174 (27.8 / 42.4 / 52 / 51.5), r4 214 (40.5 / 77.4 / 31 / 65; spins 6 -> 10), r4 with no wide line 221, r4 with round 2's plain braking and trim (WR0) 257, r4 with no ground braking factor (WNOBRAKE) 207: taking any one part out leaves the extra off-road, the seed to seed spread (28-82) is as large as the difference. Nothing here points at a part of round 4; only that the wet is not better than the dry for it. Not fixed; the extra is +23 % over 4 seeds.
6. THE HILL CLIMB (the -3.5 % mean speed): not the climb. fd-modes' mean speed is the distance over 120 s: the AI car finishes the 912 m in the same time (430 / 440 frames base, 430 / 430 wideline, resolution 10 frames; node plan time to the finish 22.9 s base, 23.0 s wideline) and the number is the RUN-OUT beyond the finish line, where the stop zone's bend was solved wide (R 23-57 m, base R 340-3900) and the plan brakes for it, so the car crosses the finish slower (42.1 / 40.9 m/s base, 38.5 / 38.6 wideline) and stops 2-5 m sooner. BUILT: ai/wideLine.ts pastFinish: the wide solve leaves the points between a stage's finish and its return leg on the base line; plan speed at the finish 41.2 -> 42.2 m/s (base 43.8), the rest (1.6 m/s) is round 4's lighter planned braking share on the run-out bend, left alone. Mean speed now 2.98 | 3.00.
OPEN: why the single-seaters still leave the road at the kink with no lock-up (see 3); the wet extra; the cold tyres (grip factor 0.87 at the first corner of every race, every car, not in the plan); the speed plan's lookahead and 2 m spacing on stage run-outs (centreStep).

## FIRST CORNER (?firstcorner, ai/firstcorner.ts)

What: a driver above ROOKIE takes the first real corner with care, by behaviour only (no pace is given up: a 2.5 % corner cut cost 0.2 s and bought nothing; a cold-tyre allowance took back the touch gain; both were taken out, tyre warmers come). Two values by its place on the climb (along): AWARENESS (looks 40 % further, reacts up to 35 % sooner) AMATEUR 0.2, SEMI-PRO 0.6, PRO 0.8, VETERAN 0.95, EXPERT 1; BACKING OFF (follow gap +50 %, room across +0.4 m, room beside +0.5 m with the start's extra room kept, no attack started over 0.3, no push) a hump: AMATEUR 0.3, SEMI-PRO 1 (at 0.9), PRO 0.8, VETERAN 0.35, EXPERT 0.1; aggression eases it. Both scale with the pack (cars 22 m ahead, 12 m behind, 7 m across, three is full; a clear road keeps 20 %), each driver by its own seed (x 0.8-1.2). Window: a real corner is the line's tightest radius under 150 m with the road turning 0.6 rad or more (corners within 60 m are one, a corner the grid slot stands in is not the first ahead): care in full to corner 1's exit +20 m; half through corner 2 only if a car sliding across its way or standing was seen, else none; none ever after, none past 700 m.

TRACE (mixed field RANKMIX 0.5 / 0.78 / 0.9 / 1.0 / 1.45 / 1.9 = rookie .. expert, 20 rivals, REALISH, Snotterton 100 and Brands Snatch Indy, 6 seeds each; care ran from the grid to 207-328 m past the line, inside each window): backing off mean per rank 0 / 0.18 / 0.80-0.88 / 0.64-0.68 / 0.26 / 0.08, awareness 0 / 0.12 / 0.5 / 0.7 / 0.8 / 0.9: as designed. Attacks started per car (off to on): semi-pro 3.3 to 1.2 / 2.9 to 1.0, pro 3.4 to 1.7 / 2.9 to 1.1, expert 2.8 to 3.2 / 3.1 to 3.2 (unchanged). Mean gap kept to the car ahead (m, off to on, Snotterton / Brands): semi 5.3 to 5.9 / 5.0 to 6.9, pro 5.9 to 7.7 / 6.0 to 7.3, expert 6.8 to 5.1 / 6.4 to 6.3. The room beside did not grow (min beside about -0.1 m either way: side touches remain).
Per race, off to on (Snotterton / Brands): touches 58.3 to 58.3 / 47.0 to 40.2, big hits 1.7 to 0.7 / 0.5 to 0.0, spins 2.7 to 1.5 / 0.8 to 1.3, well off 1.5 to 0.8 / 1.2 to 1.5, put-backs 2.8 to 2.2 / 2.2 to 1.2, cars stood 8.7 to 7.0 / 4.2 to 3.2, places moved at the end of lap 1 18.2 to 17.8 / 18.8 to 18.5, time lost to a clear run 8.61 to 8.32 s / 5.06 to 5.03 s. Expert-into-semi-pro touches 2.33 to 1.17 / 0.83 to 1.33. Spin, off and put-back per car, semi-pro 0.44 to 0.17 (Snotterton), expert 0.61 to 0.17. The numbers are small against the run-to-run spread (touches 33-79 a race).

ROUND 2, the Test race with the limits at 10 and the RIVALS slider full (Oulton Fosters, REAL, 20 rivals of estates, race limits 10/10/10/10, 6 seeds, seeded; tools: openingsuite.mjs with LIMITS=10,10,10,10 CARS=ordi-arrs4avant,ordi-arrs2avant,estate-4x4,volvoh-850t5r ROLLS=1 TRACE=1 TRACELIST=1 TRACEROWS=n TRACEFULL=1). NOT FIXED: no lever inside the owner's rules beat the run-to-run spread, so the behaviour is as it was (nothing in src changed).
REPRODUCED (care off): per race 19 road leavings (the car 0.5 m past the edge) from corner 1 to corner 2's exit, 6.5 spins, 4.7 big hits, 7.3 well off, 2.2 put-backs, 4.2 cars stood, 0.8 rolls. 92 % of the leavings are between corner 1's exit and corner 2's exit (17.8 of 19.3 a race), almost all after 330 m, at the entry to and in the 413-degree corner 2 (336-642 m), 11 to 39 s from the lights; the 79-degree corner 1 (153-210 m) has 1.0 a race. Per seed the count runs 9 to 25, so six seeds differ by +-10 either way.
CAUSE, by what was true in the 1.6 s before each of 113 leavings: 98 % 3 m or more off the racing line (a swerve of more than 1 m, 93 %); a car within 12 m ahead 64 %; touched in the 1.5 s 57 %; an attack of its own going on 66 %; over its speed plan by 2 m/s or more 31 % (mean 7.6 m/s over, brake pedal 0.10). Of the 136 steps (14 leavings, 3 seeds, one every 0.1 s) those cars were over the plan, 125 had the brake at 0 and 124 of those had rear slip over 0.18 rad: ai/driverPedals.ts takes the whole brake off in an oversteer catch (`over`), so a car that steps out under heavy braking into a corner at 40 m/s keeps its speed to the edge. NOT the cause: (a) too fast alone: the four estates alone at levels 10, 16 starts: 0 leavings, 0 spins, 0 rolls; the corner plan is right alone. (b) stock only measured: the same 20 ranks in STOCK cars: 9 leavings, 0.8 big hits, 4.8 spins, 0 rolls, laps 55 s against 49 s; fully upgraded cars in the same pack leave twice as often and hit six times as hard. (c) planGrip: with the plan not counting the suspension's grip, 94 against 113 (off) and 92 against 106 (on): inside the spread. Cold tyres: grip 0.94-0.95 at 15 s against 0.97 warm, 3 %.
ABLATIONS (leavings c1 to c2 exit in 6 races, care on unless said): off 113 | on 106 | on, no attacks or covers 98 | off, no attacks or covers 76 (touches 51.7, big hits 2.8, put-backs 1.7, stood 3.7) | on with attackers' extra braking plan taken away for aware drivers 89 | awareness read 3 times as far and the reaction cut by 0.9 of itself 89 | headway also by speed (0.02 s x aware per m/s) 96 | slide keeps half its brake 100 | braking plan 0.08 earlier for aware drivers 116 (with the attack change 110) | pace 3 % less in the window 101 | pace 10 % less in the window 112 (stood 9.8). The only thing that moves the count is taking the attacks off (113 to 76 with the care off): with the care ON the same removal gives 98 and doubles put-backs and cars stood, so the care's own gap, room and look settings cost what they save in this field. None of the on-state levers is better than the spread, so none was kept.
CARE ON AGAINST OFF, per race (Oulton, 6 seeds, leavings / touches / big hits / spins / well off / put-backs / stood / rolls): upgraded, slider full 17.7 vs 18.8 / 66.8 vs 63.5 / 2.2 vs 4.7 / 5.5 vs 6.5 / 5.3 vs 7.3 / 4.2 vs 2.2 / 7.2 vs 4.2 / 0.7 vs 0.8. Upgraded, slider 5 (a mixed field) 14.8 vs 14.7 / 67.5 vs 71.3 / 1.8 vs 1.3 / 6.3 vs 5.8 / 5.7 vs 3.0 / 3.0 vs 3.2 / 6.3 vs 8.3 / 0.2 vs 0. Stock cars, slider full, 10.3 vs 9.2 / 51.3 vs 60.5 / 0.8 vs 0.8 / 2.3 vs 4.8 / 4.2 vs 3.2 / 2.7 vs 2.5 / 4.0 vs 8.3 / 0.5 vs 0: with stock cars the care is a plain gain (spins and stopped cars halved), with upgraded ones it only trades big hits for put-backs.
ROLLS: every roll in these runs (5 of 5 in the 6 races with the care off) is a hard wall hit's side kick (damage.ts sideKick, roll.ts tripCheck): car speed 18-36 m/s into the armco on dirt or grass, kick 8-17 m/s, never a lift in a corner or a trip on loose ground; stock cars: none. A kick rolls a car with chance min(0.6, (kick - 7 x stability) / 10): stability stock 1.04-1.12 (kick 8: 2-7 %, 10: 22-27 %, 12: 42-47 %), at suspension 10 with ?rollsense 1.29-1.51 (kick 10: 0-10 %, 12: 14-30 %, 15: 44-60 %). So upgraded cars roll less than stock ones through a wall; a roll needs the wall hit first, and the wall hits come from the leavings. Whether the kick's threshold is too low ("possible, not easily") is the owner's: 22 % at 10 m/s for a stock car.
LE MANS (RICH, 20 rivals, limits 7/6/6/9, 3 seeds, to corner 2's exit, care off): 5.3 leavings, 2.0 spins, 0.3 big hits, no rolls a race; the owner's race has 10 spins and 15 leavings in 12-18 s, so the headless race there is calmer than the phone's; its 9 rolls are late in the lap (0.57, 0.67, 0.73 of it, grass, dirt, mud against armco), outside this opening.
OTHER TRACKS (levels 10/10/10/10, slider full, 20 rivals, 6 seeds, care on vs off, per race to corner 2's exit: leavings / touches / big hits / spins / put-backs / stood): Snotterton 8.7 vs 10.5 / 50.5 vs 55.5 / 1.8 vs 1.3 / 3.7 vs 3.2 / 2.3 vs 1.0 / 4.0 vs 5.3; Thruston 8.2 vs 8.0 / 54.0 vs 45.0 / 1.2 vs 1.8 / 2.7 vs 3.7 / 3.0 vs 1.8 / 6.2 vs 3.3; Brands Snatch Indy 4.5 vs 5.3 / 44.3 vs 51.2 / 0.5 vs 0.5 / 1.7 vs 2.5 / 0.2 vs 1.2 / 0.3 vs 3.3; Le Mans (3 seeds, RICH, 7/6/6/9) 3.3 vs 5.3 / 44.3 vs 53.3 / 0.3 vs 0.3 / 1.7 vs 2.0 / 0 vs 3.3 / 2.0 vs 8.3. Every difference is inside the spread of its seeds; the care never makes a track much worse and never clearly better, the largest gains being Brands and Le Mans' put-backs and stood cars. Oulton is the odd one: the other tracks have 4.5-10 leavings a race against Oulton's 18.
WHAT THE OWNER'S RULES LEAVE (numbers above): the leavings are a pack of 20 upgraded cars swerving round each other into a 413-degree corner; awareness and back-off knobs do not move them, a slower window does not (10 % less pace 112), the attacks are the one lever (113 to 76) and the owner's rule keeps them for experts. Options to put to the owner: (1) no attack started in the first corner window by anyone while the pack is dense (113 to about 76 with the care off; it changes the "experts squeeze through a gap" rule); (2) leave it: the field is 20 EXPERT-level estates at level 10 on a track whose second corner is a 413-degree turn, and stock fields of the same ranks leave half as often; (3) a rule on the grid or the limits (a smaller field, or race limits under 10 for 20 rivals), not on the driving. The wall-hit roll chance (22 % at a 10 m/s kick for a stock car) is a separate owner call.
GAP TEST (tried after round 2, dropped): an attack starts only into a lane with no seen car from a car length behind me to just past the car attacked (a car moving over counted 0.7 s ahead), the other side if the wanted one is taken, else wait 0.4 s and look again (the corner is kept); margin beside a car 1.5 m for the weakest skill to 0.25 m for the best; an attack under way is dropped if its lane closes before the car is 4 m behind the one attacked. Oulton, same field, 12 seeds paired (per race, mean and spread, seeds better / worse / tied against off). OFF leavings 16.9 (sd 3.0), touches 64.5, big hits 4.0, spins 7.6, put-backs 3.3, stood 7.7, passes held a lap 80, s between first and last at corner 2's exit 19.5. GAP TEST ALONE (the care's settings off): leavings 13.7 (8/3/1, -3.3 +-1.4), touches 63.2, big hits 4.0, spins 6.3, put-backs 3.4, stood 7.3, passes 74, spread 18.5. GAP TEST WITH THE CARE: leavings 16.1 (7/4/1, -0.8 +-1.2), touches 58.3 (8/4/0, -6.3 +-3.3), big hits 3.1 (8/3/1), spins 6.9, put-backs 3.5, stood 7.9, passes 74, spread 20.2. No queue formed (passes and spread unchanged inside their spread). Each candidate is better on one number at about two standard errors out of eight numbers looked at, which chance alone gives; not clearly better, so dropped (the care's own settings were therefore not taken out either). A cover onto an occupied lane was not shown: 13 % of the leavings had a cover going on, always with a car ahead and a swerve, nothing says the lane was taken. The code is not in the game; the tool rows (PERSEED) stay.
## Linked bends (n54, ?linkedbends=1, needs ?cornerpace and ?careerramp)

CAUSE (numbers, Croughed, owner 64.38 s against EXPERT 70.7): the owner's path through the 345-415 m chicane has a radius of 71 m (p10, 17 m chord; 112 m over 25 m) where the plain line has 34 / 43 m and EXPERT's driven path 34 / 38 m. Not the limits: hairpinLimits, walls and cones allow -4.9 / +5.9 there and the line used -3.1; not the descent's rounds (4 x the rounds gives a line nearer the middle). Two causes: (1) the plain line minimises squared curvature over the whole lap, not time: it spares the straights and leaves a chicane's bends at R 34-41; (2) cornerLine.ts shifts the line along the track by up to 24 m per corner (the driver's apex habit): on a line that swings 5 m across in 16 m that is a 2 m jump sideways and the car left the line by 4-6 m (nudge removed alone: EXPERT 70.9 to 68.8 s).
CHANGE: ai/linkedLine.ts moves the offsets in cosine bumps (16 down to 1 points) where the plan's own time falls (each point's metres over min(55, sqrt(11 R)), braking 7 and pull 5 m/s2 counted 40 m each side), inside the same limits (kerbs as before; no grass); blended with the plain offsets by the rank's share (SEMI-PRO 0.25, PRO 0.5, VETERAN 0.8, EXPERT 1, traits.linkShare, cornerpace.ts); one line per level, band and share (line.ts racingLine). The apex shift is scaled by (1 - share). ROOKIE and AMATEUR: no share, identical.
KINKS: the refined line costs KINK_COST (1.5) x the shortfall for every point whose radius is under 0.7 of the plain line's (linkedLine.ts), so it is never much tighter than the plain line where that costs speed (Snotterton EXPERT 38.6 s, 4.9 s off the road and one spin, to 37.3 s, 0.7 s off, no spin). VARIETY: the apex shift is kept at 0.15 of itself at full rank share (cornerLine.ts LINKED_KEEP); six EXPERT seeds alone spread across the road in bends 0.72 m (Croughed) / 0.51 m (Oulton Fosters) before, 0.06 / 0.04 m with the shift gone, 0.47 / 0.11 m with 0.15 kept (0.3 kept: 0.49 / 0.18, laps slower). HONESTY (Thruston EXPERT 58.7 to 53.0 s against the owner's best 57.5): same car state, traits.power 1, grip mods the owner's, cornerGain only in the plan; sideways g from the path p99 1.50 (owner 1.52, switch off 1.49), path 1882 m against his 1891 m, no gate missed; the gain is radius and throttle (top speed 186 against 169 km/h, corners 1, 3 and 4 carried 25 km/h faster at the same g). ?wideline alone: Croughed EXPERT 69.6, Thruston 57.8 (this switch: 65.6, 53.0).
FIELD (20 cars, slider full, REAL, limits 10/10/10/10, opening to corner 2's exit, openingsuite TRACE=1, seeds paired, ?firstcorner off unless stated): LEAVINGS per race off to on: Oulton Fosters 27.7 to 31.9 (12 seeds; apex shift fully kept 36.3; share capped at 0.6 31.8), touches 63.8 to 57.2, big hits 6.6 to 7.8, spins 9.0 to 9.3, put-backs 7.7 to 6.6; Croughed 15.5 to 33.0 (10 seeds), big hits 1.6 to 11.4, spins 5.4 to 13.9, put-backs 3.3 to 15.4; Croughed with ?firstcorner 18.5 to 37.2. Alone the line is 1 to 5.7 s a lap quicker with no more spins; in a pack it is messier at corner 1. Of the 238 Oulton leavers between 336 and 642 m (off, 12 seeds, tools/scratch/_n54leavers.mjs) 68 % were on the INSIDE of the line, 32 % outside, 3 m or more from the line in all but 3, and only 29 % were 2 m/s or more over their plan (mean excess 0.0 m/s): their place, not their speed, is what failed.

## Clear road and gap test: the four-way comparison (n54, 12-30; ?linkedbends, ?gaptest)

BUILT: ?linkedbends now keeps TWO lines per driver of SEMI-PRO and up: the pack line (what the link has: wide line, apex habit) and the quick line (ai/linkedLine.ts by rank share, ai/clearLine.ts). A clear value (0 with a car alongside, within 1.5 s ahead or 0.7 s behind; up over 1.5 s of clear road, down in 0.2 s) moves a blend 0..1 (0.4 / s up, 1 / s down) only on the straights (not in a corner window); the lateral target gets blend x (quick - pack) x lineQ, the speed plan is the pack's, the quick line's or the lower of the two, the bends are read on the quick line once the blend is over 0.5, the steering follows the quick line's heading; the apex shift keeps 1 - blend x 0.85; from the grid to corner 2's exit (firstcorner.ts openingWindow) everyone is on the pack line. ?gaptest (from keep/gaptest): an attack needs a free lane to corner 2's exit (firstcorner.ts laneFree), on its own switch, with or without the care. With the quick line never taken (dial LB_BLEND0) the opening is bit for bit the same as off.
MEASURED (tools/scratch/_n54four.mjs, _n54stats.mjs; 2-lap races of 20 cars, the opening study's field, LINK=ai; paired seeds; difference to off +- standard error): Croughed and Oulton Fosters 28 seeds each, Thruston and Snotterton 100 (not used before) 20 seeds each (101-120).
BOTH, pooled over the four (96 seeds): off the road to corner 2 +0.99 +-0.61, whole race -1.20 +-1.07, crashes -2.64 +-2.35 (put-backs -1.53 +-0.74), overtakes held -3.9 +-5.5, field lap -1.04 +-0.24 s, first five -1.55 +-0.19 s. Croughed alone: crashes -8.5 +-2.6, lap -1.8 s, overtakes -23 (13 %); Oulton: crashes -5.4 +-3.7, lap -0.9 s, overtakes -8; Thruston: crashes +5.3 +-8.1, lap -1.2 s, first five -2.2 s; Snotterton: leavings to corner 2 +3.55 +-1.0, crashes +1.6, lap 0.0. The crash gain of the first two tracks is not on the fresh ones. CLEAR alone: the pace (pooled field -0.85 +-0.23, first five -1.44 +-0.18 s), no safety gain (crashes -0.7 +-1.7; Snotterton leavings to corner 2 +2.9 +-1.1). GAP alone: nothing clear (leavings -0.4 +-0.6, crashes -2.5 +-2.1, laps -0.35 +-0.22).
OVERTAKES: of the passes that hold 3 s, 10 to 20 a race are clean (neither car had trouble within 11 s); about 80 % are places taken after the other car's own trouble; the fewer overtakes with BOTH are of that kind (Croughed 6 seeds: -31 of the second kind, +0.7 clean; Oulton -18 and +2.7).
"OFF THE ROAD" (tools/aifieldcheck.mjs): a leaving is the car's middle more than 0.5 m past the edge, counted once for each time it goes (and to 40 s); Oulton, 6 races: 31.7 leavings a race by 16.2 different cars of 20, 64 % of the cars that left left more than once; those cars lose 13.8 s to a clear run against 5.7 s for the others, 32 % lose a place or more by corner 2's exit against 17 %.
WHY, from the incident traces (EVT=1 in tools/aifieldcheck.mjs, tools/scratch/_n54why.mjs; seeds 111-120, off against both; the lines are the same at Thruston's corner 3, so it is not its exit kerb): THRUSTON, both against off per race: off-road +5.6, spins +6.3, big hits +7.0, put-backs +3.0; where: corner 3 (663-762 m) 23.7 to 30.9 incidents, the straights 8.3 to 13.1, corner 5 10.5 to 12.9, corner 6 2.6 to 5.2; 16.3 of the 52.4 off-road events were on the quick line (blend over 0.5), 4.9 just back from it (blend under 0.5, over 0.5 in the last 3 s); of the 29.4 big hits 6.4 just back from it; put-backs 13.2 of 22.3 on the quick line; the cars that crashed were EXPERT +6 and VETERAN +8.8 a race, PRO 0; a car within 10 m: 42 % of the off-road events, 73 % of the spins, all hits. Time: the 700-800 m segment is 1.42 s slower with both (1.17 s for the cars alone there). SNOTTERTON 100: the opening corner 1 is the same (24.9 to 23.9), corners 2 and 3 take +2.3 and +2.5 incidents; the 400-600 m segments are 1.0 s slower with both, in traffic only (cars alone are 0.4 to 0.5 s FASTER there). KEPT SHIFT (LB_KEEP=1, apex habit fully kept): no cure (Thruston crashes +21.5 +-10.3, Snotterton laps +0.95 s).

## ?linkedbends: the changeover (n54, 12-30)

CHANGE (ai/clearLine.ts): the blend falls from the quick line to the pack line only while the next corner is further than the braking distance (speed^2 / 12) + 40 m, and at 0.3 a second (it rose at 0.4, fell at 1); through a corner it keeps the line it entered on; the plan is the lower of the two while blending. The opening (pack line for all) now ends at corner 2's exit counted from the POLE slot for every car (firstcorner.ts openingFromPole): counted from each car's own grid place, the back of the grid got the quick line about 60 m before the exit the studies count to (Snotterton leavings to corner 2 +2.6 +-0.9 on seeds 101-120, now 0.00). The side-by-side care wins by construction: the quick line's lateral is inside latT, which driverDrive.trafficStep takes as the car's own place (myLat) before the gap care (carsStep, alongsideCar) adds its dodge and clamps to the road's edge. Simhash with the switch off: identical to the base.
MEASURED (LINK=ai, 2 laps, 20 cars, ?linkedbends alone, gaptest off; paired seeds on one machine; difference to off, mean +- standard error, seeds better / worse), seeds not used to choose the change: Thruston 10 (121-130): leavings to corner 2 -0.10 +-0.18, whole race +0.4 +-2.8, crashes -1.0 +-7.4, overtakes +2.4, field lap -1.60 +-0.52 s, first five -2.50 +-0.20 s. Snotterton 100, 10 seeds: 0.00, -1.5 +-1.4, +1.9 +-2.4, -3.7 +-4.0, -0.65 +-0.50, -0.18 +-0.15. Croughed 28 seeds: -0.57 +-0.23 (10/3), +1.04 +-1.30, -2.25 +-3.15 (19/9), overtakes -9.1 +-7.0, -1.66 +-0.33, -2.62 +-0.20 (28/0). Oulton Fosters 28 seeds: -0.14 +-0.14, -1.04 +-1.26, -1.54 +-2.05, +4.1 +-4.5, -0.42 +-0.21, -1.06 +-0.23. Pooled 76 seeds: leavings to corner 2 -0.28 +-0.11 (13/4), whole race -0.14 +-0.78, crashes -1.28 +-1.69 (44/30), overtakes -2.0 +-3.3, touches +3.0 +-11.3, field lap -1.06 +-0.18 s (60/16), first five -1.71 +-0.16 s (70/6).
JUST BACK FROM THE QUICK LINE (Thruston 121-130, 10 seeds; incidents with the blend under 0.5 and over 0.5 in the last 3 s, a race): the earlier fall (1 a second, anywhere) 14.1 +-1.2, this change 9.2 +-0.8; the incidents ON the quick line rise from 32.1 to 42.7; the incidents of every kind: off 112.8, earlier fall -7.4 +-7.6, this change -0.6 +-9.5; crashes: earlier fall -7.1 +-5.9, this change -1.0 +-7.4 (neither differs from off). The fall was a part of the cause of those incidents, not the cure of the crashes: the change removes a third of the just-back incidents and they come back on the quick line.
