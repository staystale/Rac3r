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
C ?airecover (ai/recover.ts): steer eased past 1.3 x front peak slip, throttle x 1/slip^2, reverse
 after 1 s off the road. NOT handed over (no testlist entry): totals vs A: off-road s 574 -> 533,
 inversions 80 = 80, rolls 71 -> 59, bill 2158 -> 2021 k, hits 2367 -> 2399, put-backs 1446 -> 1543
 (stuck 983 -> 1117), DNF 29 -> 31. WORSE: turini dry (DNF 9 -> 11, stuck 430 -> 528), shelsley
 rain (off 6.5 -> 9.5, stuck 9 -> 20), corsica dry (off 20 -> 26), nitrousnook (hits 26 -> 48, bill
 6 -> 23 k), estonia rain (inversions 8 -> 10). Ablation, 4 cases, vs A: steer + throttle off 87 ->
 78 s, bill 463 -> 408 k; reverse alone neutral; a target-speed cap off the road (gap closed in
 30 / 60 m at 0.7 x ground grip) estonia -2.4 s, corsica rain off -3 s but shelsley +8 s: dropped.
 Naffcar's 20 rolls are unchanged by all of it (the roll comes at the first kerb / grass contact).
Checks: tsc 0, lint 0, verify OK, thumbcheck OK (102 levels), worldhash and simhash SAME with both
 switches off, _fmload "" and "&aicorner=1&airecover=1": 0 page errors at both sizes.
