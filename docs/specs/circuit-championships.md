# Circuit championships: more of them, and a harder load up the ladder (a PLAN, for the owner's yes)

Nothing here is built; events.ts is untouched. Every row is checked by `node tools/scratch/circuitplan.mjs`
(pools, tracks, laps, fee and prize from the real functions; `md` prints the tables; `time` fills the
lap cache). Owner ask 12-25: nearly double the circuit championships, covering our cars and tracks;
then another load up the ladder, greyed until the rep is there: high-end or fully modified cheap cars,
aggressive and faster rivals, sometimes small grids (winning harder, coming last easier).

## 1. What there is today

7 circuit championships (CHEAP HATCH CUP, SUPERMINI SERIES, HOT HATCH TROPHY at rep 20; TIN-TOP SERIES,
BIG HATCH CHALLENGE, BADGE SPORTS CUP at 100; VAN CUP at 20). 3 to 5 rounds, grids of 10 to 15, fee
£205-£570, a win £790-£1,200, bonus £1,185-£1,800. They use 11 of the 29 road classes, 24 of the 28 UK
layouts and no world circuit. 85 of the 204 road cars sit in no bracket at all. Unused classes: City,
Hatch 1.3-1.4 Sport, 1.5-1.6 Sport, Saloon over 2.0 Sport, all four Estates, Sports up to 1.2 and
1.5-1.6, Lightweight, Supercar, Muscle, the three SUVs, Bus, Truck. Unused layouts: anglesleazy-club,
anglesleazy-coastal, knobhill-circuit, malarkey-oval.

## 2. Tier 1: the lower end, rep 20 to 300 (10 new, so 17 in all)

Checked: pool minus your own car covers the rivals (no repeat cars), rounds 3-5, laps at least 2 (3
unless a lap is over 2.5 km), every track a UK layout, no two events share half their cars and 40 % of
their tracks. Drivers are the proposed kinds of story-events-table.md section 3.

| # | Name | Rep | Cars (kept/raw) | Tracks | Rounds x laps | Race (min, bot) | Grid | Drivers | Entry | Win (1st per round / bonus) | Trophy |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | TINNED SARDINE TROPHY | 20 | Hatch City (5/5) | anglesleazy-club, snotterton-100, knobhill-circuit | 3 x 7/6/5 | 5.9-6.3 | 5 | AMATEURS +1 LOCALS | £175 | £705 / £1,060 | gold sardine tin, key attached |
| 2 | LITTLE LITRE LEAGUE | 20 | Hatch up to 1.2 L (12/18) | cadwallop-club, anglesleazy-coastal, pembreezy, malarkey | 4 x 4/4/4/5 | 4.9-5.7 | 12 | LOCALS +2 VETERANS | £285 | £850 / £1,275 | gold measuring jug |
| 3 | SCHOOL RUN SERIES | 20 | Estates 1.5-2.0 L (8/10) | croughed, sillystone-national, oultonpork-fosters | 3 x 3/4/4 | 4.7-5.4 | 8 | LOCALS +2 VETERANS +1 DIRTY | £195 | £770 / £1,155 | gold lollipop-lady sign |
| 4 | COMPANY CAR CUP | 20 | Saloon 2.0 L (9/9) | dongington-national, goodwoody, snotterton-200, anglesleazy | 4 x 3 | 4.2-5.1 | 9 | LOCALS +2 AGGRESSIVE +1 VETERANS | £265 | £790 / £1,185 | gold expenses receipt on a spike |
| 5 | CHELSEA TRACTOR CUP | 20 | SUVs (7/9) | pembreezy, blighty, anglesleazy-club | 3 x 4/4/7 | 4.8-5.1 | 7 | AMATEURS +2 DIRTY | £185 | £745 / £1,120 | gold tractor, tiny school bag |
| 6 | BEIGE BOX CHAMPIONSHIP | 20 | Hatch 1.5-1.6 L (7/7) | pembreezy x5 (one circuit) | 5 x 4 | 5.0 | 7 | AMATEURS +1 AGGRESSIVE +1 DIRTY | £310 | £745 / £1,120 | gold beige box, lid ajar |
| 7 | POCKET ROCKET CUP | 100 | Hatch 1.3-1.6 L Sport (12/14) | castle-cum, anglesleazy-national, cadwallop, snotterton-100, croughed | 5 x 4/6/4/8/4 | 5.7-7.2 | 12 | LOCALS +3 HOTHEADS | £595 | £1,225 / £1,840 | gold firework rocket in a pocket |
| 8 | DROP-TOP DERBY | 100 | Sports 1.5-2.0 L (8/12) | oultonpork-island, knobhill-circuit, thruston | 3 x 3/6/3 | 4.6-5.7 | 8 | LOCALS +2 PROS +1 HOTHEADS | £320 | £1,100 / £1,650 | gold umbrella over a folded roof |
| 9 | SIXTEEN-VALVE SCRUM | 150 | Hatch 2.0 L and over (19/30) | sillystone, snotterton, oultonpork | 3 x 2/3/3 | 5.4-6.6 | 19 | LOCALS +4 AGGRESSIVE +2 HOTHEADS | £570 | £1,800 / £2,700 | sixteen gold valves in a scrum |
| 10 | RALLY REPLICA RUMBLE | 300 | Saloon over 2.0 L Sport (7/7) | snotterton, brands-snatch, oultonpork, thruston | 4 x 4/5/4/5 | 7.4-8.3 | 7 | AGGRESSIVE +3 DIRTY +1 PROS | £1,415 | £2,700 / £4,050 | gold rally lamp pod, mud on it |

Mix of one track (6), short loops (1, 2, 5), long GP layouts (9, 10), grids 5 to 19. After it every UK
layout is used. Left out: Estate over 2.0 (3 cars after the spread rule), Sports up to 1.2 (2), Bus (3),
Truck (2): too thin for a field without repeats. Bus, Truck and the 2 sports would need cars or an
exemption from the spread rule (question 3).

## 3. Tier 2: up the ladder, rep 300 to 800, greyed until then (10 events)

(a) High-end cars, small grids where the class is small. (b) Fully modified cheap cars ("bangers": a
used price of £4,000 or less, ENGINE and BODY at 8-10): SHED (small hatches, maxed 68-95 kW/t), FULL-FAT
(two-litre saloons, estates and SUVs, 108-138), SLEEPER (cheap cars that have a race version: 55 kW/t
stock, 175-256 maxed). Pools for these are by MAXED kW/t, spread rule on that.

| # | Name | Rep | Cars (kept/raw) | Tracks | Rounds x laps | Race (min, bot) | Grid | Drivers | Entry | Win (1st per round / bonus) | Trophy |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | TORQUE AND TEARS TROPHY | 300 | Muscle (4/5) | malarkey-oval, dongington, sillystone-national, brands-snatch | 4 x 11/5/7/5 | 8.0-10.5 | 4 | HOTHEADS +1 DIRTY | £1,310 | £2,500 / £3,750 | gold piston with one tear |
| 2 | BIG BADGE BRAWL | 300 | Sports over 2.0 L (9/12) | oultonpork, snotterton, goodwoody, thruston | 4 x 4/4/5/5 | 7.2-8.2 | 9 | PROS +2 AGGRESSIVE +1 HOTHEADS | £1,495 | £2,850 / £4,275 | giant gold badge, boxing glove |
| 3 | SHED SERIES | 300 | Maxed cheap small cars (15/15) | croughed-club, pembreezy, castle-cum, dongington-national | 4 x 10/8/6/6 | 8.9-10.5 | 12 | AGGRESSIVE +3 DIRTY +1 PROS | £1,610 | £3,075 / £4,615 | gold garden shed with a spoiler |
| 4 | FEATHERWEIGHT FRENZY | 400 | Lightweight (4/4) | castle-cum, anglesleazy-coastal, thruston, goodwoody | 4 x 8/9/6/6 | 7.9-10.5 | 4 | HOTHEADS +1 PROS | £2,340 | £3,950 / £5,925 | gold feather on a tiny wheel |
| 5 | FULL-FAT BANGER SERIES | 400 | Maxed cheap 2.0 L cars (10/10) | cadwallop, dongington, croughed, anglesleazy, goodwoody | 5 x 7/6/7/7/6 | 9.6-12.5 | 9 | AGGRESSIVE +3 DIRTY +2 HOTHEADS | £3,795 | £5,125 / £7,690 | gold tailpipe with flames |
| 6 | SECOND MORTGAGE SERIES | 500 | Supercar (7/13) | snotterton, sillystone, oultonpork, dongington, brands-snatch | 5 x 6/5/6/7/7 | 9.9-10.9 | 7 | PROS +2 HOTHEADS +1 AGGRESSIVE | £6,085 | £7,375 / £11,065 | gold house key snapped in a car key |
| 7 | SLEEPER SQUAD | 500 | Maxed cheap race-version cars (9/10) | brands-snatch, oultonpork-island, sillystone-national, snotterton | 4 x 7/8/10/6 | 11.8-13.7 | 6 | HOTHEADS +2 PROS +1 AGGRESSIVE | £4,620 | £7,000 / £10,500 | gold pillow with a rev counter |
| 8 | RUST-BUCKET WORLD CUP | 600 | same cars, ENGINE and BODY 10 (9/10) | mugello, hockenheim, suzuka, yasmarina | 4 x 6/7/6/6 | 14.4-15.7 | 8 | PROS +3 HOTHEADS +2 AGGRESSIVE | £8,955 | £12,300 / £18,450 | gold bucket, rust patches, cup rim |
| 9 | THIRD MORTGAGE WORLD TOUR | 800 | the 7 quickest supercars (7/7) | spa, monza, suzuka, hockenheim | 4 x 6/7/7/10 | 12.1-16.5 | 7 | PROS +3 HOTHEADS | £26,700 | £30,900 / £46,350 | gold globe, bank letter stuck on |
| 10 | TUNED TO THE TEETH SERIES | 800 | Maxed road cars, no race version (9/12) | mugello, yasmarina, suzuka, spa | 4 x 8/8/7/6 | 17.6-18.5 | 8 | PROS +2 VETERANS +2 HOTHEADS | £28,340 | £32,800 / £49,200 | gold spanner baring teeth |

Small grids (4-7 cars): 1, 4, 6, 7, 9. Every rep rung 300 to 800 has one.

DIFFICULTY in the dials that exist (realish row, rampTune at the event's rep plus the proposed kind
deltas; mean over the field): skill / pace / aggression / mistakes. Tier 1 early: 0.16-0.27 / 0.25-0.31 /
0.18-0.33 / 0.82-0.96 (ROOKIES). Rally Replica 0.34 / 0.38 / 0.63 / 0.75. Tier 2: Muscle 0.27 / 0.42 /
0.57 / 0.83; Big Badge 0.43 / 0.41 / 0.40 / 0.64; Shed 0.34 / 0.38 / 0.63 / 0.76; Full-Fat 0.34 / 0.41 /
0.66 / 0.77 (the roughest field); Featherweight 0.37 / 0.46 / 0.45 / 0.71; Sleeper 0.44 / 0.47 / 0.49 /
0.64; Second Mortgage 0.46 / 0.47 / 0.47 / 0.61; Rust-Bucket 0.45 / 0.49 / 0.55 / 0.63; World Tour 0.56 /
0.54 / 0.52 / 0.52; Tuned 0.60 / 0.52 / 0.45 / 0.48 (PROS). For scale the existing Badge Sports Cup is
0.38 / 0.37 / 0.27 / 0.68. Full table: `circuitplan.mjs md`. Faster rivals also come from upgraded AI
(aiUp steps, driven by rep and your build) and, for the maxed events, rivals built to ENGINE/BODY 8-10.

## 4. What the code can do today, and what it needs

- Fields: events.ts rows, pools, laps, fee, prize and bonus all work as they are for tier 1. Tier 2's
  supercar and muscle rows need only data (a `roadCars` list works as the folk race's does).
- Driver mixes: the `mix` is data only. The game deals one tune per field (grid.ts), so kinds
  (PROS, HOTHEADS...) do nothing until the mixes step (per-slot tunes) is built.
- Maxed bangers: levels do not change a plain cheap car's class (racingClassOf stays its road class;
  only a car with a race version changes class, and only when its spec lands inside a race band). So
  today nothing can say "maxed". Needed: an optional event spec window (EventSpec already exists in
  aiupgrades.ts, raceSpec() returns null) read by fitsEvent (player ENGINE/BODY at or above the floor),
  a pool by maxed kW/t, and rivals built to the window (aiLevelsFor). The events.ts specOf (player
  headroom) is computed but no screen or fitsEvent uses it.
- Two gaps found on the way: fitsEvent says NO for the folk race's own road cars (0 of 15 fit, at stock
  or max), and a fully maxed Fiester (476 kW/t) fits CHEAP HATCH CUP (rivals 51-69 kW/t).
- Time: laps follow lapsOf's speed model (45 m/s average by rep 800). The careful scripted bot gives
  4-6 minutes a round in tier 1 (the rule says 3-4; AI and players are faster than the bot) and 7-18
  in tier 2: the bot figure is a ceiling, not a measurement of AI pace.

## OPEN QUESTIONS (each with a recommendation)

1. Build order and size: tier 1 first (10 events, data only, no new code) and tier 2 data rows greyed
   with it, the bangers waiting for the spec-window code? Rec: yes; ship tier 1 and the four plain
   tier 2 rows (1, 2, 4, 6, 9) first.
2. Round length at the top: rep 800 rounds run 12-18 minutes at bot pace. Rec: cap a round at about 8
   minutes of real pace (fewer laps) for tier 2 and say so on the card; measure with the AI, not the bot.
3. Thin classes (Bus 3, Truck 2, Estate over 2.0 3, Sports up to 1.2 2): skip the spread rule for a class
   of 8 or fewer, so they get small-grid cups, or leave them out? Rec: leave out until cars are added.
4. Malarkey-oval (an oval) sits in TORQUE AND TEARS only; fine, or a normal circuit there? Rec: keep the
   oval, muscle cars fit it, and every other round is a circuit.

## 5. Stage 1 built (?morecircuits, ?eventlimit)

Built behind `?morecircuits=1` (needs `?storyevents`): story/circuitrows.ts holds the ten lower-end rows and the five plain ladder rows (TORQUE AND TEARS, BIG BADGE BRAWL, FEATHERWEIGHT FRENZY, SECOND MORTGAGE, THIRD MORTGAGE). Changes to the plan: THIRD MORTGAGE uses the Supercar class like SECOND MORTGAGE (the plan's "quickest 7" list is not possible with a pool from `bands`), so the same 7 supercars race both, on different tracks and reps; the folk race road-car gap named above was fixed upstream (meetsSeriesSpec). Ladder rows deal their driver mix without `?eventmix`, start you near the front when they first open (`ladder` grid kind) and take their laps from the AI lap time on each circuit (`lapSeconds`, `LADDER_ROUND_SECONDS` = 480). `?eventlimit=1`: fitsEvent refuses a car with ENGINE or BODY over `limitOf(event)` (specOf top, never under the strongest stock car of the whole bracket), card words TOO FAST FOR THIS ONE. Checks: `node tools/circuitrowscheck.mjs`, `tools/scratch/n25-circuitfield.mjs`, `tools/scratch/n25-circuits-run.mjs` (PC).

Measured with the game's AI field (tools/scratch/n25-evfield.mjs: the career ramp at the event's rep, its mix, the median pool car, middle difficulty, 3 deal seeds, laps 2-3). "vs full diff 2": the same car as a plain field at the difficulty's full dials; "vs rep 20": the same field at rep 20 with LOCALS.

| Event | Rep | Venue | AI lap s | Laps | Round min | vs full diff 2 | vs rep 20 | Contacts/car (ladder / rep 20) | Incidents (ladder / rep 20) |
|---|---|---|---|---|---|---|---|---|---|
| TORQUE AND TEARS TROPHY | 300 | malarkey-oval | 39.5 | 12 | 7.9 | 21% slower | 9% quicker | 64 / 32 | 1.7 / 1.7 |
| TORQUE AND TEARS TROPHY | 300 | dongington | 111.8 | 4 | 7.5 | 20% slower | 10% quicker | 85 / 54 | 6.7 / 6.7 |
| TORQUE AND TEARS TROPHY | 300 | sillystone-national | 63.6 | 8 | 8.5 | 17% slower | 8% quicker | 25 / 24 | 0.7 / 1.0 |
| TORQUE AND TEARS TROPHY | 300 | brands-snatch | 105.8 | 5 | 8.8 | 19% slower | 11% quicker | 29 / 30 | 4.7 / 6.0 |
| BIG BADGE BRAWL | 300 | oultonpork | 103.6 | 5 | 8.6 | 15% slower | 8% quicker | 111 / 139 | 12.7 / 13.0 |
| BIG BADGE BRAWL | 300 | snotterton | 116.6 | 4 | 7.8 | 15% slower | 8% quicker | 140 / 117 | 9.3 / 11.0 |
| BIG BADGE BRAWL | 300 | goodwoody | 74.5 | 6 | 7.5 | 15% slower | 8% quicker | 87 / 94 | 14.7 / 10.7 |
| BIG BADGE BRAWL | 300 | thruston | 79.5 | 6 | 7.9 | 18% slower | 9% quicker | 87 / 106 | 8.0 / 18.0 |
| FEATHERWEIGHT FRENZY | 400 | castle-cum | 62.0 | 8 | 8.3 | 15% slower | 11% quicker | 51 / 10 | 2.0 / 0.0 |
| FEATHERWEIGHT FRENZY | 400 | anglesleazy-coastal | 67.1 | 7 | 7.8 | 15% slower | 12% quicker | 48 / 58 | 4.0 / 2.3 |
| FEATHERWEIGHT FRENZY | 400 | thruston | 73.6 | 7 | 8.6 | 16% slower | 12% quicker | 58 / 71 | 0.7 / 2.7 |
| FEATHERWEIGHT FRENZY | 400 | goodwoody | 68.1 | 7 | 7.9 | 15% slower | 13% quicker | 24 / 43 | 1.7 / 3.3 |
| SECOND MORTGAGE SERIES | 500 | snotterton | 101.6 | 5 | 8.5 | 10% slower | 13% quicker | 92 / 146 | 3.3 / 7.0 |
| SECOND MORTGAGE SERIES | 500 | sillystone | 120.7 | 4 | 8.0 | 11% slower | 12% quicker | 109 / 85 | 2.0 / 8.0 |
| SECOND MORTGAGE SERIES | 500 | oultonpork | 90.3 | 5 | 7.5 | 10% slower | 12% quicker | 137 / 138 | 2.3 / 11.0 |
| SECOND MORTGAGE SERIES | 500 | dongington | 86.5 | 6 | 8.7 | 10% slower | 12% quicker | 93 / 121 | 3.0 / 5.0 |
| SECOND MORTGAGE SERIES | 500 | brands-snatch | 82.7 | 6 | 8.3 | 10% slower | 13% quicker | 93 / 106 | 3.7 / 5.3 |
| THIRD MORTGAGE WORLD TOUR | 800 | spa | 123.1 | 4 | 8.2 | 4% slower | 17% quicker | 56 / 121 | 1.3 / 6.7 |
| THIRD MORTGAGE WORLD TOUR | 800 | monza | 94.2 | 5 | 7.8 | 3% slower | 16% quicker | 66 / 89 | 1.0 / 2.7 |
| THIRD MORTGAGE WORLD TOUR | 800 | suzuka | 109.9 | 4 | 7.3 | 4% slower | 19% quicker | 101 / 127 | 4.3 / 9.0 |
| THIRD MORTGAGE WORLD TOUR | 800 | hockenheim | 90.8 | 5 | 7.6 | 3% slower | 18% quicker | 71 / 72 | 1.7 / 2.7 |

Read: every ladder round is 7.3-8.8 minutes at the AI's pace. The fields are clearly quicker than a rep 20 one by lap time (8-19 %), the gap to full middle difficulty narrowing from 15-21 % at rep 300 to 3-4 % at rep 800, as the ramp says. Contact and incident counts do NOT clearly rise with the rough mixes (noisy, 3 seeds): the aggressive part shows in speed more than in bumping. One proposal if the owner wants it rougher: raise the AGGRESSIVE and HOTHEADS aggression offsets in story/eventmix.ts KIND_DIALS (a table he picks); not changed here.
