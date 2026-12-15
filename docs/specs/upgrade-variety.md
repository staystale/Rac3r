# Upgrade variety (TODO 17) - step 1: MEASURED today, PROPOSED profiles (EST)

NO game code changed. Worker CD, branch worker/upvariety. The proposal is DATA for the owner to
decide; every number marked EST is a reasoned estimate, not an agreed value.
Base: docs/specs/upgrades.md (the ladder), NOTES "CLASSES ARE FIXED, SERIES ARE BY SPEC".
Rules kept: a car's CLASS never changes with upgrades; upgrades only change which SERIES it may
enter (BODY + ENGINE gate); spec changes only in the Story garage.
Scripts and the full per-car table: tools/scratch/upvariety/ (upgrade-variety.csv, 198 rows).

## 1. How it was measured

- Every roster car (198) by the game's own path: carlevels.ts levelsOf + levelMods +
  rallyBuildSpec, top speed and 0-100 by carmeasure.ts (what carstats.mjs uses), and a driven
  lap with the autopilot (ai/autodrive.ts, the lapdriver.mjs driver) on Thruston, 1,892 m.
  A driven lap was cheap enough for all 198 x 3 level sets, so no lap ESTIMATE is used.
- Three level sets: STOCK; PEAK (every stat max(stock, 8)); MAX (every stat 10, what today's
  rules allow on EVERY car). Same driver for all, so cars are comparable.
- Default switches: the batch-15 builds (?gtrgt3 ?huragt3 ?vantgt3 ?astrabtcc ?i30btcc ?rs200gb
  ?cinqmaxi ?corsas1600) are OFF, so those cars are measured as the road cars they are.
- CAVEAT: the autopilot lap is GRIP-limited (as tools/f1pace.mjs already notes). Power barely
  moves it: a GT-R's lap at ENGINE 6 and at 8 differs by 2 s of 80. So pace below is three
  numbers: TOP SPEED and 0-100 (power-sensitive) and the LAP (grip, mass, shift time).
- Fully upgraded = what today allows: all five stats 10 on every car (no per-car ceiling).

## 2. How similar the cars are TODAY

ENGINE: the power gain at level 10 is x1.56 (NA) or x1.92 (turbo) or x1.68 (diesel) for
everyone, set only by engine KIND (carlevels.ts TUNE_GAIN x the 1.2 headroom). 148 of 198 cars
land on just five values: x1.56 81 cars, x1.92 20, x1.68 17, x1.20 15 (racers), x1.09 15.

Gain at all-10 over stock, all 198 (min / p10 / median / p90 / max):
- power: +9 / +20 / +56 / +109 / +1067 % (the +1067 is the Fiester's RX engine swap)
- lap time: 0.6 s slower to 18 % quicker; median 5.4 %, p10 0.9 %, p90 8.1 %
- top speed: median +18.5 %, p10 +3 %, p90 +28 % (rally-box road versions lose top: -30 % worst)
- 0-100: median 71 % quicker, p10 0 %, p90 118 %

Road cars only (157, the 41 purpose-built racers left out):
- power gain: p10 56, median 56, p75 92, p90 122 % (the middle half is ONE value)
- the squash: fastest/slowest at p10/p90 of 0-100: stock 4.05, fully upgraded 2.96, i.e.
  upgrading makes cars MORE alike. Top speed p90/p10: stock 1.82, upgraded 2.02. Lap 1.29 -> 1.25.
- inside one class the all-10 lap gain differs by 0.3-4.6 points (median 2.1; only "Hatch up
  to 1.2 L" at 12, because the Fiester has the swap). Bus 10-12 %, supercars 1-4 %, F1 0-1 %.
- a gain per level that is just "the same total spread over however many levels are left":
  ENGINE steps are 6-10 % a level on 124 cars, up to +42 % on cars that start at 7-8.
- every car can reach every series by gate (ceiling 10), so BODY/ENGINE gates stop nothing:
  a 126 can be fitted to the BODY 8 / ENGINE 8 GT3 gate.
Result: the potential is the same for a Seven and a 2CV, the gain is the same for a GT-R and a
Corsa; only the starting level differs.

## 3. The proposal (EST): a profile per car, from a few archetypes

A profile is 7 numbers (all per car; an archetype supplies them, a per-car override changes any):

| field | meaning | today |
|---|---|---|
| eng | highest ENGINE level the car can be fitted to (the POTENTIAL) | 10 |
| pwr | power x at that level over stock (equal steps between) | 1.56 / 1.92 |
| body | highest BODY level | 10 |
| strip | share of its mass the shell loses by that level | 1.5 %/level |
| susp | highest SUSPENSION level | 10 |
| share | share of the ladder's grip gain the car gets | 0.50 |
| dt | highest DRIVETRAIN level | 10 |

- GAIN PER LEVEL then falls out: step = pwr ^ (1 / (eng - stock)) - 1. A car with few levels to
  climb takes big steps (upgrades FAST); a car with many takes small ones.
- QUALITY stays 1-10 on every car (it gates no series and adds no pace).
- The ladder's other mods (shift time, inertia, damage by BODY level, damping) stay the game's.
- BUILD CARS (30: the 26 road versions of rally / RX / folk cars, plus Saxo VTR, Cleo RS 200,
  Fiester, Civvic Type Arr): their ceilings are RAISED to their race build's levels and their
  power keeps the game's own path to the build (rallyAnchor), then climbs on by the archetype.
  So the Fiesta, Polo and Seicento still become their RX / rally cars, by design (owner 12-01).
  The Fiester's RX engine swap (x8.3 at level 9) is left exactly as the game has it.
- PURPOSE-BUILT RACERS (R6-R9, 41 cars): fully upgradable, start near the ceiling, so little room.

| code | cars (n) | ENG ceil | pwr x | BODY | strip | SUSP | share | DT | reasoning (EST) |
|---|---|---|---|---|---|---|---|---|---|
| ICON | 11 | 10 | 2.10 | 10 | 11 % | 10 | .65 | 10 | tuner icon turbo/AWD: GT-R, Supra |
| | | | (GT-R, Supra 2.20) | | | | | | Evo, WRZ, Golf GTI, Type R, RS4/RS2 |
| HOTT | 22 | 10 | 1.80 | 9 | 10 % | 9 | .60 | 9 | hot turbo hatch/saloon: remap, |
| | | | | | | | | | turbo, internals; FWD limits box |
| HOTN | 17 | 9 | 1.45 | 8 | 9 % | 9 | .60 | 8 | cult NA: 205 (10, x1.55), AE86, CRX |
| LITE | 6 | 9 | 1.42 | 8 | 6 % | 10 | .65 | 8 | Seven, Atom, MX-5: already stripped, |
| | | | | | | | | | best chassis headroom |
| SPORT | 17 | 9 | 1.38 | 8 | 9 % | 8 | .55 | 8 | 350Z, M3, 190E: NA gains, mid chassis |
| SUPER | 7 | 9 | 1.32 | 8 | 7 % | 9 | .50 | 9 | road supercars near their per-litre |
| | | | | | | | | | limit; heavy; big chassis headroom |
| MUSCLE | 4 | 8 | 1.40 | 6 | 8 % | 7 | .40 | 7 | big cheap V8 power, live-axle chassis |
| SALN | 9 | 7 | 1.30 | 7 | 9 % | 7 | .50 | 7 | ordinary 2.0 NA saloon: cam + map |
| EVERYD | 3 | 7 | 1.38 | 6 | 8 % | 6 | .45 | 6 | diesel car: a remap gives a lot |
| EVERY | 26 | 6 | 1.22 | 6 | 8 % | 6 | .45 | 6 | supermini/crossover: mild tune |
| SUV | 8 | 6 | 1.30 | 7 | 6 % | 7 | .40 | 7 | 4x4: remap, cage, lift; heavy, tall |
| VAN | 9 | 6 | 1.30 | 6 | 4 % | 5 | .35 | 5 | diesel remap only; load chassis |
| HEAVY | 11 | 6 | 1.25 | 7 | 2 % | 4 | .30 | 5 | bus/truck/tractor: x1.3 remap, tough |
| OLD | 7 | 5 | 1.18 | 5 | 5 % | 5 | .35 | 5 | 2CV, 126, Trabant, 500, Uno, Panda, R4 |
| R9 R8 | 15 14 | 10 | 1.09 1.20 | 10 | 2-3 % | 10 | .50 | 10 | racers at stock 9 / 8: gentle |
| R7 R6 | 10 2 | 10 | 1.30 1.40 | 10 | 4-5 % | 10 | .50 | 10 | swap headroom; more at 7 / 6 |

Per-car overrides (EST): Golf GTI and Civic Type R pwr 1.95 (FWD-limited icons); 205 GTI
eng 10, pwr 1.55 (the NA cult car); Pugoat 106 eng 7, pwr 1.35 (Rallye parts); Lotuss Eleven pwr
1.70 (turbo); Teslur Model Why eng 8, pwr 1.25, BODY 7 (software only, heavy); MacLaren 720S
(stock 9) the racer step; Smurt Roadstar eng 8, pwr 1.6; Mikra R1 pwr 1.35. Full list:
tools/scratch/upvariety/profiles.mjs (ARCH, ASSIGN, OVER: every one of the 198 cars is assigned).
Ceilings that result: ENGINE 5: 7 cars, 6: 51, 7: 14, 8: 7, 9: 43, 10: 76. BODY 5: 7, 6: 38,
7: 31, 8: 47, 9: 23, 10: 52. Power x at the ceiling takes 41 distinct values (was 5 for 148 cars).

## 4. What it would do

Gain at the ceiling over stock, the 157 non-racer cars (today -> proposed):
- power: p10 +56 -> +22, median +56 -> +38, p75 +92 -> +80, p90 +122 -> +110 %
- 0-100 quicker by: median 81 -> 48 %, p90 120 -> 107 %
- top speed: median +20 -> +12 %, p90 +28 -> +27 %; lap: median 6.0 -> 4.0 %
- fully upgraded 0-100, p90/p10: 2.96 today, 4.11 proposed (stock 4.05): the spread SURVIVES
  upgrading. Top speed p90/p10 2.02 -> 2.18; lap 1.25 -> 1.30 (stock 1.29).
Median gain at the ceiling by archetype (power %, top speed %, 0-100 %; today power was +56):

| code | power | top | 0-100 | | code | power | top | 0-100 |
|---|---|---|---|---|---|---|---|---|
| ICON | +110 | +30 | 66 | | EVERY | +22 | +9 | 38 |
| HOTT | +80 | +24 | 85 | | SALN | +30 | +12 | 47 |
| HOTN | +55 | +15 | 63 | | VAN | +30 | +12 | 36 |
| SPORT | +38 | +14 | 58 | | HEAVY | +25 | +9 | 56 |
| LITE | +42 | +15 | 24 | | OLD | +18 | +7 | 40 |
| SUPER | +32 | +11 | 30 | | racers | +9..30 | +3..9 | 0..9 |

Inside a class the all-10 pace spread mostly stays as wide as today or wider where it should
(Hatch over 2.0: top-gain range 53 -> 48 points, Sports over 2.0 44 -> 51, Supercar 21 -> 27),
and narrows in the classes that are all one kind (Van lap range 1.9 -> 0.6, Saloon 2.0 L 1.4 ->
0.6, 4x4 1.0 -> 0.3): a van is a van. Per-class table: run analyze.mjs.

10 example cars, stock -> today's all-10 -> proposed ceiling. Top km/h | 0-100 s | lap s (Thruston).
ENG/BODY/SUSP/DT = the proposed ceilings; stock levels in brackets.

| car (stock) | ceil EBSD | power x | top | 0-100 | lap |
|---|---|---|---|---|---|
| Fyat 126 OLD (3333) | 5/5/5/5 | 1.56 -> 1.18 | 111/134/120 | 36.4/15.7/26.0 | 118.2/107.3/113.9 |
| Seat Ibeefa EVERY (3333) | 6/6/6/6 | 1.56 -> 1.22 | 176/215/194 | 12.5/6.7/9.2 | 101.1/94.2/97.2 |
| Transfit VAN (3333) | 6/6/5/5 | 1.68>1.30 | 148/181/164 | 14.8/7.6/10.6 | 109.6/103.2/106.4 |
| Shovelle MUSCLE (6333) | 8/6/7/7 | 1.56 -> 1.40 | 242/280/270 | 6.0/5.1/5.2 | 85.5/83.8/84.3 |
| Seven LITE (7455) | 9/8/10/8 | 1.56 -> 1.42 | 224/231/252 | 4.2/3.6/3.4 | 83.1/81.3/81.2 |
| 205 GTEye HOTN (5444) | 10/9/9/8 | 1.56 -> 1.55 | 212/250/250 | 7.2/5.1/5.0 | 96.0/92.8/92.8 |
| Gulf GTEye ICON (5344) | 10/10/10/10 | 1.92 -> 1.95 | 238/302/304 | 6.6/4.6/4.4 | 87.9/84.1/83.9 |
| WRZ ICON (6344) | 10x4 | 1.92 -> 2.10 | 254/324/334 | 5.6/2.6/2.5 | 86.2/81.5/81.2 |
| Soopra ICON (7344) | 10x4 | 1.92 -> 2.20 | 249/359/377 | 5.3/5.8/5.6 | 88.3/86.4/86.2 |
| GT-Arr ICON (7455) | 10x4 | 1.92 -> 2.20 | 315/390/409 | 3.6/2.3/2.2 | 82.0/79.0/78.6 |

(Skool Bus HEAVY: 101/130/113 km/h, 57.7/24.0/36.9 s, 131/119/126 s. Formula Won: 349/359/359 km/h,
the same lap: racers hardly move either way.) The Soopra's 0-100 gets WORSE: its 1000 hp spins
the tyres on a launch; that is the game's traction, not the profile. Laps move little for all:
the grip share and the shed weight are what the autopilot's lap sees.

## 5. Which cars reach which SERIES (BODY + ENGINE gate)

Gates, from the members of each series (carclass.ts, buildClassAt): Folkrace E4 B5; R1 club
E5 B5; Rally4/R2 E6 B6; Kit car 1.5-1.6 L and Super 1600 E6-7 B7; Kit car 2.0, 4WD turbo (R5)
E7 B7; BTCC E7 B8; Group B E7-8 B8; GT3 and RX Supercar E8 B8 (Pro drift E8 B6 not measured).
Six tiers by (ENGINE, BODY). Reach = the car's ceiling meets the gate. "up" = stock is at or
under the gate (reached by upgrading); "down" = stock is over it (the car would be downgraded).
"above / in / below" = kW/t at the gate spec (SUSP and DT at their ceilings, mass as stripped)
against the series' own cars at their race levels, the fastest and slowest of them.
157 non-racer cars. TODAY every car reaches every tier (ceiling 10), 157 each.

| series tier | natives kW/t | proposed: up (down) | above / in / below |
|---|---|---|---|
| Folkrace E4 B5 | 73-86 | 99 (58) | 25 / 25 / 49 |
| R1 club E5 B5 | 91-117 | 123 (34) | 24 / 35 / 64 |
| Rally4 R2 E6 B6 | 136-156 | 129 (21) | 20 / 20 / 89 |
| Kit, S1600, R5 E7 B7 | 140-230 | 90 (2) | 12 / 49 / 29 |
| BTCC, Group B E7 B8 | 204-321 | 79 (2) | 1 / 20 / 58 |
| GT3, RX Supercar E8 B8 | 317-349 | 79 (1) | 5 / 4 / 70 |

Reach by archetype ("up" cars that are not below the slowest native, tier T3 .. T6):
- ICON: R2 6 (6 not below); Kit/R5 11 (11 in); BTCC/GrpB 11 (2 in); GT3/RX 11 (0 in at E8)
- HOTT: R2 19 (14); Kit/R5 22 (17); BTCC/GrpB 21 (5); GT3/RX 21 (3)
- HOTN: Kit/R5 17 (12); BTCC 17 (2); GT3/RX 16 (0). SPORT: Kit/R5 17 (9); BTCC 17 (3); GT3 0
- LITE: Kit/R5 5 (4); BTCC 5 (3); GT3/RX 6 (4 above the natives: Seven, Atom, Eleven, Monno)
- SUPER: Kit/R5 6 (6); BTCC 6 (5); GT3/RX 6 (1 above: the Hurrikan)
- EVERY (26, BUILD ones aside): R2 26 (3), R1 26 (4), Kit/R5 and up: only the BUILD cars
- SALN: R2 9 (0 not below), Kit/R5 9 (0); never BTCC. VAN, SUV, HEAVY, OLD, MUSCLE: R2 or lower
  (MUSCLE R2 4 above the natives by sheer power; VAN/HEAVY/OLD never past R1 / R2)
So a cheap car stays in the low series (the 126 and 2CV: Folkrace and R1 club only); only
turbo and tuner-reputation cars, supercars and light sports cars reach BTCC / GT3 / RX at all.

Giant-killers at the gate spec, TOP km/h / 0-100 s, against the series' own cars (EST profile):
- Gulf GTEye at the Kit/R5 gate (E7 B7): 264 / 4.7; natives 164-224 km/h, 3.1-6.0 s.
- Lanced Evo VI at the BTCC gate (E7 B8): 275 / 3.6; the BTCC cars 249 / 4.7-4.8, Group B 164-234.
- Nissun GT-Arr at the GT3 gate (E8 B8): 344 / 2.6; the GT3 cars 280-286 / 3.0-3.5, RX 196-224.
- Subaroo WRZ at E8 B8: 293 / 3.3. Seven (LITE) at E8 B8: 238 / 3.3. Today's rules give the same
  cars the same or higher numbers (GT-Arr 368 / 2.5): the tuners were never the problem.
- CHEAP CAR STAYS SLOW: Fyat 126 tops out at 120 km/h and 26 s to 100 even fully upgraded; the
  Ibeefa and Transfit cannot be fitted to a Kit / R5 gate (ceiling ENGINE 6); today they can.
By kW/t alone the GT-Arr at E8 is 286 against the GT3 cars' 317-349: ENGINE 8 is a LEVEL, not a
pace, so a heavy icon fits the GT3 gate yet lags on power to weight and leads on top speed.

## 6. Unsure, for the owner

1. The autopilot lap barely feels power (grip-limited). Top speed, 0-100 and kW/t carry the
   engine story; a circuit with long straights would show more (not run: 198 cars x levels).
2. WEIGHT: I gave light sports cars a SMALL shed (6 %, already stripped) and heavy saloons more
   kg to lose (9-12 %). If the owner means the opposite (light cars gain most), flip strip.
3. The gate compares LEVEL numbers, not pace (see the GT-Arr). If a series should also stop a
   car that is too strong, it needs a power-to-weight or pace cap besides BODY/ENGINE.
4. BUILD cars (30) reach their race series by design; that includes cheap cars (Polo RX, Corsa
   S1600, Seicento kit). The eight batch-15 builds are off by default; when their switches are
   on the same rule must lift their ceilings (the Ashtray BTCC needs BODY 8, ENGINE 7, but its
   EVERY profile says 6). profFor in model.mjs does that for the 30 build cars only.
5. Suspension / drivetrain ceilings and the grip share are estimates; grip changes the lap more
   than power does, so they matter most for feel. Prices (STEP x car value) already scale; a car
   with a high ceiling will cost far more to fit fully, which fits "tuner cars are dear".
6. 41 purpose-built racers move 0-9 %: if the owner wants them upgradable for fun, R6-R9's
   pwr and strip are the only knobs.
7. Everything here is EST; nothing runs in the game. Next step needs the owner's yes on the
   archetypes, then carlevels.ts takes per-car (eng, pwr, ...) instead of TUNE_GAIN.

## 7. BUILD LOG: step 2 built behind ?upvariety (worker CU, branch worker/upvar2)

Owner 12-15: every car takes ALL 10 levels of every upgrade and improves at each, within its OWN
limit (level 10 = that car fully built to its own real potential); a car's class never changes.
Off = exactly as before (worldhash b52a80c3 and simhash f92a864b SAME).

DESIGN
- src/upgradeprofiles.ts (data, CD's archetypes + overrides, the EST reasoning in comments): per
  car `power` (x at ENGINE 10 over stock), `strip` (share of mass shed by BODY 10), `grip` (share of
  the ladder's SUSPENSION gain; today 0.5), `drivetrain` (share of the DRIVETRAIN ladder's gain;
  today 1). CD's ceilings are gone: every car keeps 1-10 on every stat. 211 cars (the 13 switch cars
  assigned too); a car with no profile keeps today's levels.
- src/upgradevariety.ts (the step rule): from where a car STARTS climbing (its stock level; for a
  road version with a race build, its race level on that stat) to 10 the profile's total is spread
  in equal steps: power in equal ratios (total = max(profile, MIN_POWER_STEP 3 % a level)), weight
  in equal shares of `strip`, grip and gear change as the profile's share of the game's own ladder
  past the start. Up to the start the game's path stands: below stock the car is worn as before, a
  build is exactly its race build at its race levels (power by the rally anchor, rally mass floor),
  the Fiester's RX engine swap is the game's own power path. The levels reach the upgrade screen
  through levelMods (statrows.ts is unchanged: no new UI).
- src/seriesspec.ts + carclass.ts buildClassAt: with ?upvariety a build is in its series when it is
  upgraded (ENGINE or BODY over stock), its kW/t at its ACTUAL spec (levelMods power and mass) is in
  the band of the series' own cars at their race spec (natives' roster rows, builds' race rows;
  3 % slack; or its levels reach its own race build's ENGINE and BODY), and its drive (rallyBuildSpec:
  the 4WD conversion at the race DRIVETRAIN level) is one the series has. seriesReachOf(carId) =
  which series some levels could fit (best spec reaches the band's bottom, least upgrade is not
  over its top, a drive the series has).

MEASURED (tools/scratch/upvariety/cu-spread.mjs, cu-analyze.mjs, cu-lap.mjs, cu-reach.mjs; 198 cars)
- 157 non-racers, all-10 over stock, p10 / median / p90, today -> new: power +56/+56/+122 -> +23/+38/
  +110 %; top speed -3/+20/+28 -> -4/+12/+28 %; 0-100 quicker by 15/44/55 -> 18/32/51 %. Racers
  (R6-R9): unchanged in the middle (power 9/20/30). Fastest/slowest 0-100 p90/p10: stock 2.96,
  today's all-10 2.86 (upgrading squashed the field), new 3.76. Top speed p90/p10: 1.82 / 2.02 / 2.14.
- Median all-10 power by archetype: ICON +110, HOTT +80, HOTN +55, MUSCLE +40, SPORT +38, LITE +42,
  SALN +30, SUPER +32, VAN/SUV +30, HEAVY +25, EVERY +23, OLD +23 (OLD is lifted from CD's 18 by the
  3 % a level floor: a stock-3 car has 7 levels to climb).
- Zero steps: none from the profiles. 15 cars have one step at their race build's BODY or ENGINE
  level where the game's own race row is as heavy or as strong as the road car (Folkrace 240/740
  ENGINE 4, Pollo 6R BODY 8, Sixcento kit BODY 5 ...): that is the game's race path kept exactly.
- Examples, top km/h | 0-100 s | lap s (Thruston), stock / today all-10 / new all-10:
  Fyat 126 111 36.4 118.2 / 134 15.7 107.3 / 122 24.2 112.0; Seat Ibeefa 176 12.5 101.1 / 215 6.7 94.2
  / 195 9.0 97.0; Transfit 148 14.8 109.6 / 181 7.6 103.2 / 164 10.2 106.0; Shovelle 242 6.0 85.5 /
  280 5.1 83.8 / 270 5.0 83.4; Seven 224 4.2 83.1 / 231 3.6 81.3 / 252 3.4 81.2; 205 GTEye 212 7.2 96.0
  / 250 5.1 92.8 / 250 5.0 92.7; Gulf GTEye 238 6.6 87.9 / 302 4.6 84.1 / 304 4.4 83.9; WRZ 254 5.6
  86.2 / 324 2.6 81.5 / 334 2.5 81.2; Soopra 249 5.3 88.3 / 359 5.8 86.4 / 377 5.6 86.2; GT-Arr 315 3.6
  82.0 / 390 2.3 79.0 / 409 2.2 78.6; Skool Bus 101 57.7 131.3 / 130 24.0 119.4 / 113 36.6 124.9.
- SERIES REACH (all roster switches on, 164 non-racer cars; today every car can be fitted for every
  series, 164 each): bands in kW/t of the series' own cars: Rally 1.2 L 91-117, Rally4/R2 131-156,
  Kit 1.6 150-165, Kit 2.0 209-217, 4WD turbo 210-230 (AWD), Group B 221-337, RX Supercar 317-349,
  Super 1600 140-168, Folkrace 68-87, Pro drift 215-364, GT3 308-341, BTCC 204. Cars that can be
  fitted, today -> spec: Rally 1.2 L 164 -> 41, Rally4 164 -> 34, Kit 1.6 164 -> 27, Kit 2.0 164 ->
  12, 4WD turbo 164 -> 17, Group B 164 -> 43, RX Supercar 164 -> 13, S1600 164 -> 32, Folkrace 164 ->
  47, Pro drift 164 -> 25, GT3 164 -> 13, BTCC 164 -> 11. A fully built 126 (39 kW/t) reaches none; GT3
  is reached by 13 cars (Hurrikan, Vantage, AMG GT, GT-Arr, Soopra, 350Z, Seven, Eleven, Hatch RWD, the
  drift Silvia S13/S15, RX-7, Skyline and the Cinq T2), none an old or everyday car. Each of the 45
  builds in its series at its race levels and out of it at stock, with and without the switch
  (0 mismatches); at all-10 most builds are OVER their series' band and so out of it, as the level
  gate had it (all-10 BODY is over the series' BODY).

TYPE RULE (added after review): a series also takes only the BODY TYPES its builds have plus the
real series' allowances, as data in src/seriestypes.ts (EST): GT3 Sports + Supercar; BTCC Saloon +
Hatch; R1 / S1600 / 4WD turbo Hatch; Rally4/R2 and Kit 1.6 Hatch + Saloon; Kit 2.0 Hatch + Saloon +
Sports; Group B Hatch + Sports; RX Supercar Hatch + Saloon; Folkrace Hatch + Saloon + Estate; Pro
drift Sports + Saloon. The car's type is its road class's (carclass.ts), never changed by upgrades.
Cars that can be fitted, spec gate -> with the type rule: Rally 1.2 L 41 -> 25, Rally4 34 -> 31, Kit
1.6 27 -> 24, Kit 2.0 12 -> 11, 4WD turbo 17 -> 9, Group B 43 -> 23, RX Supercar 13 -> 7, S1600 32 ->
27, Folkrace 47 -> 35, Pro drift 25 -> 11, GT3 13 -> 9 (left: Hatch RWD, Seven, Eleven, Cinq T2),
BTCC 11 -> 9 (left: Kit 2.0 Coupay, V70 R). Tool: tools/scratch/upvariety/cu-reachdiff.mjs.
FLAT STEPS: tools/scratch/upvariety/cu-flat.mjs (they are the game's own race-build jumps; with the
switch off the same steps are there and every BODY level above the race level adds no weight loss).
