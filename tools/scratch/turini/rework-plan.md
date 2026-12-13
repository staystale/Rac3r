# Col de Turnip (Turini) rework: plan for the owner's 12-13 notes

Nothing in `src/` was changed. Everything below was measured with scratch scripts
(`tools/scratch/_turinirework_*.mjs`, `tools/scratch/turini/rework/`). Pictures are in
`tools/scratch/turini/rework/`. The owner approves this before anything is built.

Rules used for the numbers: road width 7 m (half 3.5), `CUT_OFF` 1 m (a car is "off the road" when its
centre is more than 4.5 m from the nearest centre line), `CUT_MIN` 15 m, penalty = max(2, gain/5) s
(`src/game/order.ts`). The measured road is the one the game drives: `TURINI_ROAD` through
`fitClimbRoad` (1 m points), 5979 m.

## 1. The loopy, close-together sections (today's road)

"Two legs close" = two points of the road at least 40 m of road apart that are under 22 m apart
centre to centre. Seven clusters, 2.8 km of the 6 km (the other 3.2 km has no close legs):

| # | road m (today) | length | hairpins / turns inside | closest leg gap | self-crossings | cut risk (crossing from one leg to the other) |
|---|---|---|---|---|---|---|
| S1 | 1023-1409 | 386 | 4 hairpins (1066 R, 1150 L, 1249 L, 1284 L) in a spiral | **0.1 m** | **5** (the road drives over itself) | 1624 leg pairs under 16 m; 510 pairs under 9 m (no "off road" strip at all: progress jumps with no penalty); a cross costs median 42 s, up to 48 s |
| S2 | 1864-2336 | 472 | 2 (2042 L, 2220 R), two 100 m legs side by side | 6.1 m | 0 | 947 pairs, median 20 s, max 64 s |
| S3 | 2880-3477 | 597 | 2 hairpins (3083 L, ~3330 R) plus two tiny curls (radius 2.4 m, 328 and 316 degrees) at 3244 and 3391 | 2.8 m | **1** (at 3246 / 3262) | 1273 pairs, median 24 s, max 55 s |
| S4 | 3689-3948 | 259 | 1 (3820 L) | 8.2 m | 0 | 390 pairs, median 18 s |
| S5 | 4206-4441 | 234 | 1 (4319 R) | 7.9 m | 0 | 315 pairs, median 17 s |
| S6 | 4717-5117 | 401 | 2 (4805 L, 5014 R) | 5.7 m | 0 | 577 pairs, median 14 s |
| S7 | 5190-5572 | 382 | 2 (5295 L, 5440 R) | 8.5 m | 0 | 663 pairs, median 16 s |

How the cut rule bites on these: a car that goes wide in the snow and drifts onto the other leg (nearest
centre-line point flips to the other leg) "gains" the road distance between the legs (up to 230 m in S1)
minus the metres it drove, and `penaliseCut` charges 1 s per 5 m (min 2 s). With legs 6-12 m apart there
is almost no room to be "off the road" before the flip, so the penalty is easy to trigger by accident, and
on S1 and S3 a car can also skip a whole loop with no penalty at all (legs under 9 m apart: the car is
never more than 4.5 m from a centre line, so no excursion starts, but progress still jumps). That is the
unfairness the owner hit. Pictures: `before-overview.png`, close-ups `closeup-s*.png` (left panel).

S1 and S3 are the "loops" the owner means (spiral, curls, the road crossing itself). S2, S4-S7 are the
parallel switchback ladders (legs 6-9 m apart for 100-250 m): the same risk, less confusing.

## 2. The fix: open the loops out (same hairpin count, legs kept apart)

Method (all in scratch, `tools/scratch/_turinirework_build.mjs`):

1. S1 and S3 are re-laid as a chain of arcs and straights between the same two points and headings as
   today's road (annealed, `turini/rework/lay.mjs`): no crossing, legs at least 23 m apart.
2. The whole road is then relaxed (`turini/rework/relax.mjs`): any two points of different legs closer than
   24 m are pushed apart, the push smoothed along the road so it stays a road; the two ends are held.
   Point order and count do not change, so the rise carries by index. Then the real `fitClimbRoad` runs on it.
3. The rise is the same: 391 m total, carried along the road.

Result on the fitted road (what the game drives): self-crossings 6 -> **0**; closest leg gap 0.1 m ->
**17.9 m** centre to centre (10.9 m between road edges; target was 24, the hairpin tips stop short of it);
no pair of legs under 16 m except 3 point pairs at 5300-5382 (15.7 m; penalty 5-6 s if crossed); crossing
between legs now needs 17.9 m of rough ground, i.e. the cut rule sees a genuine cut or nothing. Length
5979 -> 6044 m (+65 m). The first 750 m do not move (under 1 m); between the sections the smoothing carries the push a little
(2-8 m mean per 250 m bin), and 4.0 of the 6.0 km sit more than 2 m from where they were, 1.35 km more than 10 m.
That is more spread than "nothing else changes": a tighter push (shorter smoothing) is possible if the owner wants
the rest left as it was.

| section | closest gap before -> after | length before -> after | road moves (mean / max) | what changes |
|---|---|---|---|---|
| S1 1023-1409 | 0.1 -> 36.6 m | 460 -> 420 m (-40) | 10.2 / 23.4 m | the 4-hairpin spiral becomes a clean zig-zag of **R, L, R, L** (arc radii 12, 22, 18, 15 m). **Hairpin 3 (1249) flips L -> R.** See note below. |
| S2 1864-2336 | 6.1 -> 17.9 m | 532 -> 539 (+7) | 8.3 / 16.8 m | the two hairpins open, legs pushed ~6 m each way |
| S3 2880-3477 | 2.8 -> 22.8 m | 489 -> 542 (+53) | 9.1 / 25.4 m | the two tiny curls removed; the two real hairpins (L at ~3090, R at ~3340) re-laid with 22 m and 29 m radii, a long 190 m return leg 23 m from the climb |
| S4 3689-3948 | 8.2 -> 19.0 m | 318 -> 333 (+15) | 5.9 / 12.0 m | hairpin opened |
| S5 4206-4441 | 7.9 -> 21.2 m | 293 -> 294 (+1) | 6.7 / 13.4 m | hairpin opened |
| S6 4717-5117 | 5.7 -> 18.0 m | 460 -> 479 (+19) | 7.1 / 14.0 m | two hairpins opened |
| S7 5190-5572 | 8.5 -> 18.3 m | 442 -> 466 (+24) | 6.6 / 17.3 m | two hairpins opened |

Note on S1 (the one real design call): today's S1 turns left three times in a row (L 185, L 126, L 118
after an R 131). Three turns the same way in a row is a corkscrew, and it cannot be drawn without the
road crossing itself or running within a few metres of the road before and after it: I tried the same
R, L, L, L sequence in the annealer with the roads around it held in place and every solution either
crossed or sat 2-3 m from another leg; the zig-zag R, L, R, L fitted with 24-34 m to spare. So the plan
flips hairpin 3 to the other hand. If the owner wants the left-left-left corkscrew kept, the road before
and after it has to be moved too (a bigger change to the route): ask.

Pictures (BEFORE left, AFTER right, red = legs under 22 m apart):
- `tools/scratch/turini/rework/overview-before-after.png` (whole map, same scale)
- `tools/scratch/turini/rework/overview-overlay.png` (old pale red under new blue)
- `tools/scratch/turini/rework/closeup-s1-1023-1409.png`, `closeup-s2-1864-2336.png`,
  `closeup-s3-2880-3477.png`, `closeup-s4-3689-3948.png`, `closeup-s5-4206-4441.png`,
  `closeup-s6-4717-5117.png`, `closeup-s7-5190-5572.png`

Numbers: `turini/rework/out/metrics.json`, `_turinirework_metrics.mjs`, `_turinirework_cutrisk.mjs`.
The new road as data: `turini/rework/road-new.mjs` (TURINI_ROAD / TURINI_RISE at 2 m, same names and
shape as `venues/turini.ts`).

Honest limit: the hairpin tips of the ladders (S2, S4-S7) are only opened, not made wide: the tightest
radius on the road went from 2.4 m (the S3 curls) to 4.7 m (measured on 6 m chords). Wider ones (12 m+) would
move the road much further. Ask if you want that.

## 3. Grade

Dial values on the NEW road (game ground read along the centre line, `_turinirework_grade.mjs`; the
hairpins stay flat, so max readings are the ramps between them):

| dial | rise m | mean % | median / p90 / p99 / max % (10 m windows) | m over 10 % | over 15 % | over 20 % |
|---|---|---|---|---|---|---|
| 1 (today) old road | 391 | 6.5 | 0.0 / 27 / 60 / 73 | 1560 | 1205 | 885 |
| 0.4 old road (owner's last drive) | 157 | 2.6 | 0.0 / 10.9 / 24 / 29 | 635 | 270 | 135 |
| 0.4 new road | 157 | 2.6 | 0.5 / 10.1 / 19 / 24 | 560 | 190 | 50 |
| 0.35 new road | 137 | 2.3 | 0.4 / 8.8 / 16.8 / 20.7 | 405 | 110 | 20 |
| **0.3 new road** | 117 | 1.9 | 0.3 / 7.6 / 14.4 / 17.8 | 255 | 50 | 0 |

Opening the hairpins already takes the steepest ramps from 29 % (old, 0.4) to 24 % (new, 0.4).

Climb harness (AA's `_turiniclimb.mjs` copy, real physics, full throttle, 7 steepest stretches of the
new road, standing / rolling 40 km/h; winter weather, table: time s / exit km/h, STOP/T-O/OFF at metres).
The steepest ramp (710-880 m) with the 4WD Subaroo WRZ (the AI's car and the owner's rallycross class):

| setting | WRZ standing | WRZ rolling | Delta Integrale | Quattro S1 | WRZ studded |
|---|---|---|---|---|---|
| old road, dial 0.4 (AA) | STOP at 70 m | STOP at 73 m | STOP | STOP | OK 23.7 s |
| new road, dial 0.4 | timed out at 166 m | timed out at 157 m | STOP at 61 | OK 44 s | OK 23.8 s |
| new road, dial 0.35 | OK 44 s / 25 km/h | OK 43 s | STOP at 80 | OK 38 s | OK 23.7 s |
| new road, dial 0.3 | OK 36.5 s / 27 km/h | OK 34 s | timed out at 154 | OK 34 s | OK 23.6 s |

Full tables (4 surfaces x 6 cars x 7 stretches): `turini/rework/out/climb-new-g0.4.txt`, `-g0.35.txt`,
`-g0.3.txt` (old road 0.4: AA's `turini/climb-g0.4.txt`). The RWD Escourt and the FWD kit car fail on
winter at every setting (they did at 0.4 before as well): still hard, as the owner asked.

**AI field test** (AA's `_turiniai.mjs` copy: 5 AI WRZ, 4WD, winter snow, difficulty 2, 420 s of stepped time; road m reached
at 420 s, car 1..5; cars 4 and 5 start behind the others, so they are always lower; the run ran on the second PC):

| run | car 1 | car 2 | car 3 | car 4 | car 5 | who is stuck |
|---|---|---|---|---|---|---|
| OLD road, dial 0.4, default props (AA, what the owner drove) | 4268 | 1014 | 1338 | 883 | 787 | 4 of 5 under 1.4 km |
| OLD road, dial 0.4, boards and crowds not solid (control) | 3732 | 2187 | 687 | 721 | 742 | cars 3, 4, 5 stuck at 690-810 m on the steep ramp (the 710-880 m stretch) |
| NEW road, dial 0.4, `?turiniprops=1` | 5063 | 4311 | 3779 | 2030 | 2175 | none: all five moving at 420 s |
| NEW road, dial 0.35, boards and crowds not solid | 5295 | 4774 | 3848 | 3025 | 2628 | none |
| **NEW road, dial 0.3, `?turiniprops=1`** | 5078 | 4789 | 4108 | 3109 | 2508 | none (car 3 was 13 m off the road at 4108 when the run ended) |
| NEW road, dial 0.3, boards and crowds not solid | 5390 | 4676 | 3889 | 3026 | 2485 | none |
| NEW road, dial 0.3, default props (board 3854 on the road) | 3853 | 4801 | 3852 | 3089 | 2553 | cars 1 and 3 stop at the 3850 hairpin (board across it) |
| NEW road, dial 0.05, default props | 3853 | 3853 | 3854 | 3131 | 2842 | cars 1, 2, 3 stop there too with almost no climb: a prop problem, not a grade one (section 5) |

Time series (road m at 90 / 180 / 270 / 360 / 420 s, car 1): old 0.4 no-solids 1679 / 2239 / 2377 / 3251 / 3732; new 0.3 tp1
1964 / 2863 / 3984 / 4426 / 5078. Raw output: `turini/rework/out/ai*.txt`.

**Proposal: dial 0.3** (total rise 117 m instead of 391 m, mean 1.9 %). On the new road the AI no longer sits on the steep
ramps; the rallycross-class 4WD cars on normal winter tyres climb the steepest ramp (710-880 m) in 36 s; the Delta and the
rear-wheel and front-wheel cars still struggle on ice and in snow (still hard); 0.35 also works but the Delta and the
steepest ramp are on the edge there. Note that the road change by itself helps: at 0.4 the new road already takes the AI past
the old ramp. If the owner would rather keep more climb, 0.35 is the other candidate.

Not measured: the stage time or finish (the AI runs stop at 420 s; the leaders were at 5.1-5.4 km of 6.04 km and still
climbing). Nothing numeric was set as a pass target: this is for the phone test to judge.

## 4. Split into stages

How the game does several parts: only the Dakar has parts (`dakar-1..3`, three seeds, three entries in
`LEVELS` from `DAKAR_STAGES`, each its own thumbnail and lap length). Turini has one road, so the split is
one builder with a window.

Split points on the NEW road, chosen where the road is straight (bend per 60 m) and the nearest other leg is
over 24 m away (`_turinirework_split.mjs`):

- **2 stages (recommended):** cut at **2997 m**. Stage 1: 0-2997 m (2.99 km, rise 186 m full / 56 m at 0.3);
  stage 2: 2997-6044 m (3.05 km, rise 206 / 62). The cut sits on the 72 m straight at the foot of S3's
  re-laid hairpins (1 degree of bend over 60 m), so a stop zone of 60 m after the finish stays on the road, and
  the stage 2 run-up behind the start can follow the real road. The two halves are about as long as the other
  rally stages (Ouninpohja 4.0, Safari 3.9, Sardinia 4.1 km, Acropolis 2.3 km).
- 3 stages (alternative): cuts at 1910 m and 4235 m: 1.91 / 2.33 / 1.81 km (rise 122 / 160 / 110 m full).
  Cut 1 is 14 degrees of bend, cut 2 is 26 degrees (a gentle bend, still fine for a run-up).

Picture: `turini/rework/split-points.png` (red ring 2 stages, blue rings the 3-stage alternative). The 2-stage cut leaves 65 m of straight after the
line, so the 60 m stop zone ends 5 m before the hairpin; moving the cut 20-30 m back is free if a longer stop zone is wanted.

Start and finish areas: stage 1 keeps today's start (village, run-up straight) and finishes at the cut with the
finish line, board, stop zone and the stage-end dressing that `wrcStageDressing` already builds for a finish;
stage 2 starts at the cut with the start line and start dressing and finishes at the col as today (the finish
stage crowd, rock cut and stop zone). No village in stage 2.

Menu: two cards, ids `turini-1` and `turini-2`, names in the Dakar style, e.g. "Col de Turnip 1: Moo-linet" and
"Col de Turnip 2: Hairpin Hullabaloo" (the owner's register decides), label "RALLY STAGE - MONTE 1/2",
category rally, lap lengths 2997 and 3047 (generated by `tools/laplengths.mjs`). The old `turini` id is retired
(saved bests under it stop showing: ask whether to keep it as the whole 6 km stage; keeping it is one more
`LEVELS` entry on the same builder).

Code needed (names follow the Dakar's):
- `src/world/levels/turini.ts`: `TURINI_STAGES = [{id, name, fromM, toM, seed}]`; `buildTurini(stage)` slices
  the road (and the rises, flattened on the whole road first, taken relative to the stage start) between
  fromM-run-up and toM; run-up from the real road (not `straightOn`) when fromM > 0; village and start dressing
  only on stage 1; per-stage dressing seed. `TURINI_KM_M` becomes per stage.
- `src/world/levels/index.ts`: register from a loop over `TURINI_STAGES` (like `DAKAR_STAGES`).
- `src/menu/tracks.ts` (labels), `src/world/levels/category.ts` (rally), `src/world/clock.ts` (alpine climate),
  `src/world/levels/laplengths.ts` (generated), `assets/thumbs/turini-1|2.png/.webp` + `assets/thumbs/index.json`
  (`tools/thumbs.mjs`), `src/testlist.ts` entries, `tools/stagecheck.mjs` default stages, the `?turinigrade`
  and `?turiniprops` comments in `src/core/fixes.ts`.
- The grade: bake the agreed dial into the rise (`TURINI_GRADE`), keep `?turinigrade` as a test override only.

## 5. Props (the owner's note e)

`_turinirework_props.mjs` checks the whole footprint of every solid (the level's own boxes: a crowd is 14 x 4 m, a
sponsor board 18 x 1.2 m, a block 5 x 5 m, a marshal 2.4 x 2) and every other prop or loose object, against the road
centre line: "edge gap" = nearest distance to a centre line minus the 3.5 m half width (negative = overlapping the road).
The 36 tyre stacks of the wall at the end of the stop zone are excluded (on purpose). Light dressing (cones, tape posts, flags,
chevrons, stones) is meant to stand at the edge: counts only.

| | on the road (gap < 0) | within 1 m of the edge | within 1-2.5 m |
|---|---|---|---|
| today, default | 84 (block 7, board 1, marshal 3, crowd 13, stone 4, cone 13, chevron 6, flag 1, tyre stacks 36) | 532 | 1042 |
| today, `?turiniprops=1` | 56 (marshal 3, crowd 9, stone 4, cone 2, chevron 2, tyre stacks 36) | 535 | 1043 |
| NEW road, default | 56 (block 1, board 1, crowd 15, stone 3, tyre stacks 36) | 448 | 1167 |
| NEW road, `?turiniprops=1` | 54 (crowd 15, stone 3, tyre stacks 36) | 447 | 1169 |

Solid pieces on the road or within 1 m of its edge, by road m (edge gap in m):

- today, `?turiniprops=1`: crowd 1255 (-3.0), 1754 (0.25), 2031 (-3.5), 2194 (-3.4), 3052 (-3.3), 3308 (-2.8), 4245 (-2.1),
  4293 (-3.3), 4781 (-3.3), 5413 (-3.5); boards 1257 (0.57), 1522 (0.83); marshals 2123 (0.04), 2237 (-0.07), 3832 (0.03),
  5079 (-0.2), 5457 (-0.06).
- today, default: the same plus blocks 1255 (1.0), 2245 (-3.3), 3308 (-1.9), 3851 (-3.4), 4345 (-3.4), 4837 (-2.9), 5037 (-3.4),
  5469 (-3.3), board 3809 (-3.3, across the hairpin), crowds 1029, 1134, 1267, 3799, 5036, 5269, marshal 4967 (-1.7).
- NEW road, `?turiniprops=1`: crowd 1502 (0.03), 1725 (1.0), 1986 (-3.3), 2032 (-2.6), 2174 (-3.4), 2186 (-3.3), 2762 (-0.7),
  3824 (-3.2), 3833 (-2.8), 4274 (0.6), 4330 (-3.5), 4334 (-3.4), 4825 (-3.4), 4838 (-3.3), 5037 (-3.3), 5045 (-2.9), 5307 (-3.3),
  5471 (-3.5); board 2816 (0.84); block 5461 (1.0).
- NEW road, default adds: board 3854 (-1.5), blocks 4314 (0.24), 5027 (-0.8), crowds 1999, 4326, 5039, 5309.

Why: a "crowd" is a straight 14 m box laid along the bend. At a hairpin the box's ends reach the other leg (a -3.4 m edge
gap is a box end on the other leg's centre line); `?turiniprops` only keeps the box's reach clear of the nearest leg
(`turiniclear.ts`). The AI field test showed it matters (section 3): on the new road with the default props three AI cars
stop dead at road m 3835-3853, the hairpin where board 3854 lies across the road, and they stay stuck at dial 0.05 (almost no
climb), so it is the board, not the grade. A wider hairpin leaves a straight box on a curve, so the new road needs this fix
to land with it.

Fix for the build: `offTheRoad` (and the placer in `turinidress.ts`) tests the whole footprint (corners and edge middles, as
`_turinirework_props.mjs` does) against every leg, moves the piece along the outside of the bend and shortens a crowd where
the bend is too tight, drops it when there is no room; `?turiniprops=1` becomes the only behaviour; the CI propcheck gets the
same footprint test (any piece with a footprint point under 1 m from the road edge fails).

## 6. Files for the build

- `tools/turinireshape.mjs` (new; the scratch `relax.mjs`, `lay.mjs`, `assemble.mjs` made production) and a
  final step in `tools/turinitrace.mjs` so `src/world/levels/venues/turini.ts` is regenerated, not hand
  edited. The two laid chains' parameters go in the script (S1: A 985 m, B 1445 m, R126 L176 R174 L105, radii
  12 22 18 15, straights 79 62 59 39 4; S3: A 2990, B 3480, L197 R200, radii 22 29, straights 72 190 103).
- `src/world/levels/venues/turini.ts` (regenerated), `src/world/levels/turini.ts` (stage window, grade
  constant, per-stage dressing), `src/world/levels/turiniclear.ts` and `turinidress.ts` (footprint test),
  `src/world/levels/index.ts`, `src/menu/tracks.ts`, `src/world/levels/category.ts`, `src/world/clock.ts`,
  `src/world/levels/laplengths.ts` (generated), thumbnails, `src/testlist.ts`, `src/core/fixes.ts` comments,
  `tools/stagecheck.mjs`.
- Docs the project rules require: `NOTES.md`, `TODO.md`, `ENGINE.md`.

## 7. Bugs found (reported, not fixed)

1. Today's Turini road crosses itself on the flat 6 times (S1 x5, S3 x1) with nothing marking a crossing.
2. Crowd boxes straddle hairpin legs (9 on today's road with `?turiniprops=1`, 14 on the new road) and are solid.
3. Legs under 9 m apart let a car skip a loop with no penalty (progress jumps while the car is never "off
   the road"): S1 510 leg pairs, S2 165, S3 206, S6 101.
4. In the AI field test two of the five AI cars sit at road distance about 8300 (the wrapped run-up behind
   the line) for the first 30-50 s of the run (also on AA's runs); looks like a grid placement, not checked.

Scripts: `_turinirework_geo.mjs` (legs, sections), `_turinirework_signs.mjs` (hairpins), `_turinirework_lay.mjs`
(annealed arcs), `_turinirework_build.mjs` (assemble), `_turinirework_metrics.mjs`, `_turinirework_cutrisk.mjs`,
`_turinirework_pics.mjs`, `_turinirework_grade.mjs`, `_turinirework_climb.mjs`, `_turinirework_ai.mjs`,
`_turinirework_props.mjs`, `_turinirework_split.mjs`. A reshaped road runs through the real game code with
`TURINI_ROAD_FILE=<abs path of road-new.mjs> node --import ./tools/scratch/turini/rework/register.mjs ...`.
