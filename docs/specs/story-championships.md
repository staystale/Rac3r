# Championships: what was DECIDED, what could run today, what each lacks

Read-only pass, 12-25. Sources: NOTES.md, TODO.md, docs/specs (story-events-next, story-events-table,
story-requirements, story-street-races, batch19-plan, sst, dakar, drift), code in rac3r-wt, and the output of
tools/classcheck.mjs and tools/storyeventscheck.mjs (saved beside this file: classcheck.txt,
storyeventscheck.txt; both ran clean, "ALL OK"). Counts are cars + race builds (a build = a race version
of a road car, shown with a star in members.txt). Every id in backticks was checked against the code (end).
Words: READY = cars, tracks and (where it exists) the event data are there; the CODE GAP (section 3)
still applies to every row. A GUESS is marked.

## 1. WHAT WAS DECIDED (newest wins; the line's date is the owner's)

1. SHAPE (12-24, STORY EVENTS ANSWERS, story-events-next s6 item 1): championships are FIXED events per
   car bracket and track mix (cheap hatches round one circuit, or a few tracks); many open at once, none
   compulsory; come back when you own a suitable car (item 3).
2. ROUNDS (12-08 owner answers, TODO "STORY MODE - OWNER ANSWERS 12-08"; req 147): 3-5 rounds. Circuit
   rounds 3-4 min, laps by track length (12-24 MORE EVENT ANSWERS).
3. FEE (12-24 item 2): paid ONCE for the series; prize money still paid per race. Season 2 fee half (12-24 EVENTS TABLE ANSWERS).
4. PRIZES (12-21 STORY PRIZES; 12-24 item 4): first wins about 250-500 pounds, then scaled by event type,
   difficulty and career; a steady fall down the paid places; an EVENT bonus plus a CHAMPIONSHIP bonus on
   top, 1.5 x a win at that tier on the last round; sponsors pay a championship bonus too.
5. POINTS (12-20, req 148): one system for all, RAC3R POINTS: 1 per car beaten + 1 for finishing, +2 win,
   +1 second, did not finish 0, no fastest-lap points (20 cars: 22, 20, 18 ... last 1).
6. BRACKETS (12-24 EVENTS TABLE ANSWERS, 12-22 owner on classes): similar-spec cars race each other, some
   class variation allowed but never ridiculous; slightly wider brackets, 7-20 car grids; the player may
   go a level or two above what the AI normally gets; spec limit shown on the card, a car outside it
   cannot launch (12-23 SPEC LIMITS, req 131-132).
7. RIVALS (12-24 item 1; 12-23 CAREER RAMP): driver behaviour set PER EVENT (locals / aggressive / pros /
   amateurs / mixes) on top of the difficulty; the chosen difficulty is the ceiling and rivals harden with
   the career; first ~20 races you are a little underpowered (12-24).
8. NEXT SEASON (12-24 item 6): a re-run of an accepted event pays about 50 %; rep claimed ONCE, a re-run
   gives a small rep only if you place better.
9. REP AND LICENCE LOCKS (12-24 UNLOCK LADDER, newest): 0 track days, grass, small hill climbs; 20 ARDS
   test, then road-car circuit championships (many) and CLUB rallycross; 100 bigger hill climbs; 150 local
   rallies; 300 regional rallies and proper rallycross; 400-500 higher rallycross, national rallies,
   touring; GT 500; Pikes Peak about 500+; 600-800 WRC and Dakar; 800-1000 F1, more Dakar, full WRC.
   Bigger rallycross is rep-locked, small events open (12-21 OPEN QUESTIONS CLOSED). Big majors are rep-locked
   or INVITE-ONLY, not tied to a real month (12-21).
10. TOP TIERS (12-21 STORY SPREAD; 12-24 item 7): F1, prototypes, works rally/GT give ASSIGNED SEATS: no car
    purchase, you still pay repairs; teams later offer cars slightly cheap; you may still buy an F1 car.
11. REPAIRS PER ROUND (12-22 STORY MONEY): the repair bill works in championships too, settled when you
    ACCEPT each round; between rounds you may repair or upgrade.
12. ONE-OFFS BESIDE SERIES (12-25 NIGHT, TODO line 55): championships carry most rally, rallycross and
    circuit events, with some one-offs; drift is OPEN (any car may enter, cars can be levelled to fit).
    Track days, grass, hill climbs, street races, highway runs are standalone (12-24 UNLOCK LADDER).
13. SCALE (12-21 STORY SPREAD): about 120-150 races; venues are REUSED by different championships. Built
    "one by one, mostly as rules: which cars, limits" (12-13 THE ROAD AND STORY RULES, req 149).

14. RETRY AND RE-ENTRY (12-25, owner): RETRY is one race at a time (the round never happened); an ACCEPTED round is locked in for good, with no restart of the whole championship. After the last round entering again is a new entry: fee paid again at HALF, half prizes and bonus (settles C1 and C6: the bonus is halved too). LOCAL RALLIES and CLUB RALLYCROSS need the ARDS licence and no rep (settles C3); built in story/events.ts (data and lock only).

CONTRADICTIONS (both quotes; not settled):
- C1 fee repeat. 12-21 REP SCALE: "paid ONCE per event, never again unless Story is restarted" (also 12-08:
  "entry paid once ... unless Story restarts"). 12-24: "season-2 fee half" and story-events-table s4 "Season 2+:
  ladder, bonus AND fee x 0.5".
- C2 fee size, DECIDED 12-25: 8 % of the winnings at rep 0 to 25 % at rep 1000 (events.ts feeShareAt). 12-21 REP SCALE: "about a fifth of the win or less". 12-22 STORY MONEY: "entry fee about 10-15 % of
  the event's winning prize". Code: FEE_SHARE 0.2 of the whole series' first-place total (events.ts, rounds x win).
- C3 never-locked vs ladder. 12-20 (req 144): "never locked: ... local rallies ... club rallycross in cheap/shared
  cars". 12-24 ladder: "150 local rallies", "20 ARDS ... CLUB rallycross".
- C4 advanced licence. 12-08 (req 127): "keep only the driving licence and the ARDS race licence". 12-21 LICENCES: "only
  three" incl. advanced. 12-24 ladder lists the ADVANCED licence at rep 0.
- C5 seasonal majors. 12-08 (TODO line 511, req 170-171): "majors seasonal, others any time". 12-21: "NOT tied to their
  real month ... rep-locked or invite-only instead". (Requirements rows still say seasonal.)
- C6 series bonus on a re-run. story-events-next s5 q6 (recommendation, not an answer): "the series bonus once".
  story-events-table s4 (proposal): bonus x 0.5 in season 2. The owner's 12-24 answer 6 only says "prize money about 50 %".
- C7 ARDS fee. 12-24 EVENTS TABLE ANSWERS: "maybe a small hire fee (to confirm)". 12-24 MORE EVENT ANSWERS: "a licence
  fee like any event (no hire)".
- C8 season length for SST. sst.md 12-07: "A SEASON of the 5-7 rounds". 12-08: 3-5 rounds for all.
- C9 ARDS circuits: 5 (11-22, 12-20) against "maybe 3" (12-24 item 5). Newer wins (3); the table uses `brands-snatch-indy`,
  `castle-cum`, `thruston`.
- Superseded, listed so nobody uses them: the story-events-next s3 rep numbers (BTCC 300, WRC 500, GT 300) are replaced
  by the 12-24 ladder (its own line says so).

## 2. CHAMPIONSHIP BY CHAMPIONSHIP

Rep and licence = the 12-24 ladder (code rungs: eventladder.ts). DATA = already in story/events.ts (17 rows).

### 2a. Road-car circuit brackets (ARDS, rep 20; dearer ones rep 100)
All seven are DATA and READY on cars and tracks. Pool = cars kept/raw after the 20 % kW/t spread rule.
| Event id | Class bracket | Pool | Rounds (venues) | Rep |
|---|---|---|---|---|
| `cheap-hatch-cup` | Hatch up to 1.4 L | 15/21 | 4 x `croughed-club` | 20 |
| `supermini-series` | Hatch 1.3-1.6 L | 12/13 | `cadwallop-club` `snotterton-100` `dongington-national` | 20 |
| `hot-hatch-trophy` | Hatch 1.7-2.0 L | 14/21 | `brands-snatch-indy` `snotterton-200` `castle-cum` `thruston` | 20 |
| `saloon-series` | Saloon 2.0 L, over 2.0 L | 10/17 | `dongington` `sillystone-national` `cadwallop` `croughed` `pembreezy` | 100 |
| `big-hatch-challenge` | Hatch over 2.0 L | 11/15 | `brands-snatch` `sillystone` `oultonpork` `anglesleazy` | 100 |
| `badge-sports-cup` | Sports 2.0 L, over 2.0 L | 12/15 | `goodwoody` `oultonpork-island` `snotterton` `dongington` | 100 |
| `van-cup` | Van | 9/9 | `oultonpork-fosters` `malarkey` `blighty` `anglesleazy-national` | 20 |
Status: READY (data, cars, tracks). Lacks only the code in section 3 (laps per round are a placeholder, events.ts ROUND_SECONDS).
More brackets that would run with cars and venues that exist but have NO data row yet: Hatch 1.3-1.4 L Sport (6),
Hatch 1.5-1.6 L Sport (7), Saloon over 2.0 L Sport (7), Estates 1.5-1.6 L (5) / 2.0 L (4) / over 2.0 L (4), Sports 1.5-1.6 L (4),
Lightweight (4), Muscle (4), SUV (4 + 4), Supercar (13, class rung 100). Thin (4-6 cars) means one-make-like fields: NEEDS CARS to pad.
UK circuit venues free for more rounds: `knobhill-circuit` `brands-snatch` `anglesleazy-coastal` `anglesleazy-club` `malarkey-oval` `oultonpork-fosters`.
Venue count: 27 circuits in menu, none lacking.

### 2b. Club rallycross and Folk race (ARDS, rep 20; folk-sunday rep 100)
| Event id | Cars | Venues | Status |
|---|---|---|---|
| `club-cross-cup` | Hatch up to 1.4 L, pool 15/21 | `knobhill` `slidden-hill` `pembreezyrx` | READY (data) |
| `folk-friday` | Folkrace 4 builds + 15 road cars (19) | `knobhill` `croughedrx` `blightyrx` | READY (data) |
| `folk-sunday-cup` | same 19 | `slidden-hill` `pembreezyrx` `knobhill` | READY (data) |
Lacks: only 5 club venues, so 3-round series repeat tracks (`knobhill` twice). Folkrace is native 0, builds 4 (thin; padded by road cars).

### 2c. Rallycross beyond club (rep 300 regional, 400-500 higher; REP-LOCKED)
| Series | Class today | Venues | Data | Status |
|---|---|---|---|---|
| Regional rallycross (road cars) | Hatch 2.0 L 12, Hatch over 2.0 L 15, Saloon 17, Sports 15 | 5 club + `wobbly` `stadeprance` `birdsmess` `crossovercross` `xgayms` `nitrousnook` `holyjeez` | none | READY on cars and tracks; NEEDS CODE (table row only) |
| Super 1600 cup | Super 1600: 4 builds (`citrone-c2s16:s1600` `larder-kalina:s1600` `fyat-puntos16:s1600` `coarsa-c:s1600`) | club + stadiums | none | NEEDS CARS (4; batch19 chunk 8 plans 10) |
| RX Supercar championship | RX Supercar 1 + 11 builds = 12 | same 12 venues (the 4 SST copies are other ids) | none | READY on cars and tracks |
| RX Lites cup | `olsbugs-rxlite` only (1) | 12 | none | NEEDS CARS (1; owner 12-22: add similar cars from other classes) |
| HEAD-TO-HEADBUTT (ROC 1v1 heats, TODO 3c item 5) | RX Supercar | stadiums | none | NEEDS CODE (heats and bracket game mode, "to agree with the owner first") |
Note: the 12 rx venues are shared with SST (copies) and local stadium levels, so rallycross rounds above 5 club + 7 stadium reuse tracks.

### 2d. Rally: local, regional, national, Group B, WRC
| Series | Rep | Class and count | Venues | Data | Status |
|---|---|---|---|---|---|
| Local rally, road cars | 150 | Hatch 1.5-2.0 L (events `sheep-stages` pool 11/13, `forest-fastlane` 14/21) | `stage-llanfairsheepdip` `stage-pen-y-cowpatt` `sweaty-lamb` `killder` | 2 rows | READY (data) |
| Local rally, rally cars | 150 | Rally up to 1.2 L 3 (`mikra-r1` + 2 builds), Rally4/R2 4 builds, Kit 1.5-1.6 L 4, Kit 2.0 L 4 | the 10 short stages (+ `stage-col-de-fromage` `stage-mont-brakefade` `stage-ikeaflatpack` `stage-brrrmeatballen` `stage-sahara-sandpants` `stage-wadi-dusty-bin`) | none | NEEDS CARS (every class under 5; batch19 chunks 5-6 in flight: cars-a, 12-25) |
| Regional / national rally | 300 / 400-500 | 4WD turbo 12 builds (R5), Group B 5 (`rally-4x4` + 4 builds) | the 8 set stages, `sweaty-lamb`, `killder` + shared world stages | none | 4WD turbo READY on cars, tracks short (see below); Group B NEEDS CARS (5) |
| WRC | 600-800 (full 800-1000) | WRC 12 builds (native 0) | `turini-1` `turini-2` `ouninpohja` `sardinia` `safari` `acropolis` `fafe` `panzer` `condor` `whaanga` `corsica` `mexico` `japan` `croatia` `estonia` | none | READY on cars and tracks (rep-locked, assigned works seat) |
Gap: story-events-table s6 flags 15 world stages as "too few for regional AND national AND WRC": the three tiers would share stages.
Short-stage count for local rally: 10 plus the generator slot; stage lengths 1.8-2.0 km (laplengths.ts).

### 2e. Touring, GT, one-make, Porsche
| Series | Rep | Class and count | Venues | Status |
|---|---|---|---|---|
| BTCC / touring | 400-500 | BTCC 2 + 10 builds = 12 (`civvic-btcc` `toyoter-corolla` + builds) | UK circuits: `brands-snatch` `dongington` `thruston` `oultonpork` `croughed` `snotterton` `knobhill-circuit` `sillystone-national` (GUESS: the real-venue match of the parody names, TODO 3c item 1) | READY on cars and tracks, no data row |
| GT (GT3) | 500 + ARDS | GT3 2 + 10 builds = 12 (`porch-gt3r` `bmv-m4gt3` + builds) | `nordschlep` `lemans` `spa` `bathurst` `dieatona-road` (the five of TODO 3c item 1) + UK circuits | READY, no data row |
| One-make cup (Clio Cup) | 150 (class rung) | `cleo-cup` only (1: 19 identical rivals) | any UK circuit | NEEDS CARS (1; batch19 3.x plans +9; owner 12-22: mixed makes plus one-make cups Clio, Yaris, Ka) |
| PORSCHE one-make cup | not set | no cup car; roads `porch-911-992`, race `porch-gt3r` `porch-962c` exist | UK or GT circuits | NEEDS CARS (cup cars in the touring one-make chunk, owner 12-24: "later") |

### 2f. Top single-seater and prototypes (rep 800+, assigned seats)
| Series | Class and count | Venues | Status |
|---|---|---|---|
| F1 | F1 11 (`track-rwd` + 10 f1t- cars) | default on: `sillystone` `moanaco` `spa` `monza` `suzuka` `yasmarina` `hockenheim` `mugello` (8). Behind a switch, off by default: `albertpark` `interlagos` `imola` `zandvoort` `montreal` `redbullring` (src/core/fixes.ts) | READY on cars and tracks (8 venues) |
| F2 ladder | F2 1 (`f2-rwd`: 19 identical rivals) | the F1 venues | NEEDS CARS (1; owner 12-22: only F2 and F1, no F3/F4) |
| Prototypes / endurance | Group C 5 + LMP1 4 = 9 | `lemans` `nordschlep` `spa` `bathurst` `suzuka` `monza` `dieatona-road` (GUESS which fit) | NEEDS CARS to pad (2 classes of 5 and 4; a mixed 9-car field may do); otherwise READY |

### 2g. Off-road: SST, Dakar, trucks
| Series | Class today | Venues | Status |
|---|---|---|---|
| SST | Super truck 2 (`stadyum-sst1` `stadyum-sst2`), Trophy 3, Monster 3 | `sst-lalively` `sst-nitrousnook` `sst-wobbly` `sst-birdsmess` `sst-brands-indy` (5, ramps built) | NEEDS CARS (2 trucks = a one-make field; sst.md wants a couple of trucks with different specs); NEEDS CODE (a points season) |
| Dakar | no Dakar class; Trophy 3 + 4x4 4 are the near ones (batch19 asks "are Dakar T1 cars one class") | `dakar-1` `dakar-2` `dakar-3` `dakar-4` `dakar-5` `dakar-6` (5.3-6.7 km stages, built) | NEEDS CARS (class undefined) |
Dakar also needs the seat and "stage" ruling (stages are one run each; code treats each as a one-lap point to point).

### 2h. Ovals, stock car, grass, hill climb, drift
| Series | Class today | Venues | Status |
|---|---|---|---|
| Naffcar / NASCAR | Naffcar 4 (`naffcar` `naffcar-chevvy` `naffcar-fjord` `naffcar-toyoter`) | `naffcar` (1.0 km) `dieatona` (2.0 km) `dieatona-road` `stock-car` `oldwobbly` | NEEDS CARS (4; chunk 13 plans +6) |
| Stock car / old wobbly | no car class defined for it (GUESS: cheap saloons) | `stock-car` `oldwobbly` | not found in the notes what runs there: ask |
| Grass track | Hatch up to 1.4 L (data `mud-monday`, `banger-bash`) | only `grass-track` (443 m) | READY on cars (data); NEEDS TRACKS to pad (1 venue: a 3-round series is the same track x3) |
| Small hill climbs | Hatch/Sports bands (data `squalls-sprint`, `hilltop-hustle`) | `shelsley-squalls` `prescot-free` | data READY; NEEDS TRACKS (2 venues; owner 12-24 "pad hill climbs"; climbs worker in flight) |
| Bigger hill climbs / Pikes Peak | Hill climb Unlimited 2 (`bmv-e36peak` `folks-idr`) | `spikes-peak` (5153 m) only | NEEDS TRACKS (no spare climb for rep 100) and NEEDS CARS (2; chunk 11 plans +8); Pikes is a one-off, not a series |
| Drift | Drift Pro 8 builds (`drift-s13:drift` `sylvya-s15:drift` `madza-rx7:drift` `toyoter-chasah:drift` `nissun-skylane:drift` `toyoter-soopra:drift` `nissun-350zed:drift` `em3-e46:drift`); open to any car (12-25) | `ebisoo` (706 m) only | NEEDS TRACKS (1 venue; drift worker in flight); data is a COMING card `drift-events` (owner approves each challenge); qualifying and tandem battles exist in Test (drift.md s13) |
| Parking | Test Centre `testcentre` | 1 | COMING card `parking-challenges`, owner approves each |
| Track day | any owned car | any open venue | data `trackday`, no field, needs code only |

## 3. THE CODE GAP common to every series (facts, no design)
Nothing starts from the events table: story/events.ts header "Nothing starts from here yet"; menu/storyevents.ts:3-4 "Nothing starts from here yet (the launcher is the next step)".
- STANDINGS IN THE SAVE: none. StorySave (src/story/save.ts:95-110) holds done (:97, event ids and Test Centre missions), street (:110, street offers done and paid), hw (:108). No season, round, points or best-place field. Proposed, not built: an events record per event with season, paid, dealt, places, best, bonus (story-events-table s4); parsers follow toStreet (save.ts:310), toIds, with caps.
- ROUND TO ROUND: no multi-round runner. A Story launch is one highway or street run: StoryLaunch holds a HighwayVersion (src/story/storyrun.ts:27); startRace in menu/storystreet.ts:118-139 takes the fee and calls menu.api.launch; endStoryRunAs (storyrun.ts:137) and noteStoryRaceEnd (src/game/sim.ts:503) read the place from the highway flow only (hwFlow().myPlace); a circuit round has no reader of the place.
- POINTS: the RAC3R POINTS rule is written down (req 148) but there is no code for it. Drift keeps its own points (src/game/driftqual.ts, driftdeal.ts), not shared.
- SEASON END: not built. The data for the bonus is there: eventMoney (story/events.ts:268), payoutOf (story/payout.ts:82), the 1.5 x constant BONUS_TIMES in events.ts, done to mark the event finished.
- REUSABLE: payoutOf; eventMoney, lapsOf (:250), fitsEvent (:200), lockReasonOf (:284), specOf (:316), poolOf; ladder rungs and class rungs (story/eventladder.ts); takeFee (streetrace.ts:344) and payStreet (:365) as the model for fee-once and a place pay; repAt (streetrace.ts:180); settlement and acceptance of a run's bill (story/runcosts.ts:109, :151, endOf :32); rampTune and fieldWords (story/careerramp.ts:27, :66); the stage path for hill climbs and rallies (grid.ts gridPos and placeStageCar, order.ts stepOrder:278).
- FIELD DEAL: aiCarIds (src/game/grid.ts:230) deals ONE class and keeps the player's own model; a series pool of several classes and the own model removed is not there. ONE tune for the whole field (grid.ts:528, shared.aiTune), so per-event driver mixes (locals / aggressive / pros) do not exist per slot yet. raceSpec() in game/aiupgrades.ts:28 returns null: no AI upgrade spread in Story.
- LICENCES: the ARDS licence is a locked row; no test, no given car, no reference times (story-events-table s5).
- ASSIGNED SEATS, sponsors, insurance, direct team offers: not built (story-events-next s2).
- FIXED-HEAT FORMATS (rallycross heats, head-to-head brackets): not built outside the drift tandem battles.

## 4. THE TOP 10 GAPS (what unlocks the most; counts are championships/series above)
1. The CODE GAP in section 3 (standings, round runner, points, season end): unlocks all 2a-2h rows at once (every series below; 17 events are already data rows).
2. A bigger Rally/R2/Kit/Group B pool (7 classes, all under 5; cars-a is on R1 and Rally4): unlocks local rally cars, regional rally, Group B (3 series).
3. More club rallycross tracks (only 5 real club venues): every folk, club and Super 1600 round repeats tracks (4 series).
4. More hill climbs (2 small + 1 Pikes): small and 100-rep hill-climb championships cannot have 3 distinct rounds (3 series; climbs worker in flight).
5. More drift tracks (1): a drift championship and tandem series (1-2 series; drift worker in flight).
6. Touring one-make cars (`cleo-cup` alone) plus Porsche cup cars: Clio, Yaris, Ka and Porsche one-make cups (3-4 series).
7. Naffcar to 10 cars: oval and stock-car series on 5 oval venues (2-3 series).
8. Two more SST trucks (2 today, one-make field): SST (1 series, 5 venues done).
9. Dakar class and cars (no class; trophy trucks 3, 4x4 4): Dakar (1 series, 6 stages done).
10. Super 1600 (4), RX Lites (1), F2 (1), Hill climb Unlimited (2): one series each, all one-make or very thin fields.
Not a gap: BTCC, GT3, WRC, RX Supercar, F1, road brackets all have 11-15 cars and 8-27 venues.

## 5. NOT FOUND / NOT CHECKED
- No note says what cars race `stock-car` and `oldwobbly` (demolition derby is "later", TODO 3c item 6).
- No agreed rounds count for the top tiers beyond "3-5" (TODO line 511); no agreed points scale beyond req 148.
- Which world stages belong to regional, national and WRC is not decided (a flag only).
- Fee for a given series: decided 12-25, see C2.
- Rep/licence for the Folk, one-make, oval and truck series are PROPOSALS in eventladder.ts (its own comment), not owner numbers.
- I did not run the game, measure fields, or read the in-flight workers' branches (cars-a, cars-b, climbs, drift, offroad).
- Id check (idcheck.mjs): every backticked id exists; the six switch-gated F1 circuits are not in the default level list but their ids are set in src/world/levels/*-venue.ts.
