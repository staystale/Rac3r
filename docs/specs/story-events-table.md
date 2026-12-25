# Story events: the shared events table, first event list and build plan (a PROPOSAL)

Written 12-24 by GS2 for the owner. Data and design only; no src code. Every number is a proposal.
Builds on docs/specs/story-events-next.md (section 6, the owner's answers 1-12, override its
section 5). Every id below was checked against the code (section 11 lists the commands).

## 1. The table's fields, and what already fills each

One row per FIXED event in `story/events.ts` (data only). Street races and highway runs stay
rotating offers (story/highwayrun.ts:270-290 `offerTiming`); the table does not use that clock:
championships are fixed and all open at once (owner answers 1, 3).

| Field | Holds | Filled by (exists today) |
|---|---|---|
| id | `ID_SHAPE` key, 40 chars max | story/save.ts:105 |
| name, mood | parody name and a line | streetrace.ts:49 `STREET_MOODS` is the model |
| kind | trackday, grass, hill, rally, rx, skill, drift, circuit | menu/tracks.ts:55-70 `KIND`, world/levels/category.ts:9 |
| venues, rounds | level ids in order; the same id twice = same circuit again | src/world/levels (ids checked); laplengths.ts |
| laps per round | NEW number per round | none (open point 4) |
| bracket (POOL) | a LIST of adjacent `CAR_CLASSES` bands of one type; shown by `classLabel` | carclass.ts:289, :310; streetrace.ts:232 `specReason` (one class today: the list is new) |
| rivals' spec | levels range for the rivals' cars | game/aiupgrades.ts `EventSpec`, `aiLevelsFor` (section 9) |
| licence | `driving`, or `ards` | save.ts:19 `LICENCES` |
| rep lock | the owner ladder (section 6) | `save.rep` (save.ts:77) |
| fee | pounds, once per series (half again in a re-run) | streetrace.ts:310 `takeFee`; fee size is new |
| prize | the ladder per race | `payoutOf(rep, cars)` payout.ts:79 (podium +25/10/5 %) |
| series bonus | 1.5 x the first prize, last round (answer 4) | new line beside `payoutOf`; hook `sponsorBonus` :61 |
| behaviour mix | list of (driver kind, count) | NEW data on `rampTune` careerramp.ts:27, section 3 |
| next-season state | per-event record in the save | NEW, section 4 |
| repairs | settled after each race | story/runcosts.ts (a track day: pay 0) |

Fee (owner 12-25: a low share early, a fifth and a bit more late): events.ts feeShareAt, 8 % of the
series' first-place total (rounds x ladder[0]) at rep 0 climbing to 25 % at rep 1000. Pay measured with
the real `payoutOf`: rep 0, 5 cars: £645 a win; rep 30, 12 cars: £890 (11 paid, down to £285); rep
120, 15 cars: £1,450. A 4-round series dealt at rep 30: fee about £710, wins £3,560. Start money
is £900-£3,000 (save.ts:15), so the first series suit only a cheap car.

## 2. The first event list (steps 2-4): 19 events, wider brackets, similar-spec pools

Notation: `LOCALS +2 AGGRESSIVE` = the rest LOCALS plus 2 AGGRESSIVE (kinds: section 3). BRACKET =
adjacent bands of one type. POOL (owner 12-24: similar-spec cars race each other): the bracket's
cars whose stock kW/t is within +-20 % of the bracket's median (`POOL_SPREAD`, events.ts), shown
as kept/raw cars with the kW/t range; a car with no figure stays. The grid is min(rivals, pool - 1):
the player's own model is EXCLUDED (code gap below). Checked in tools/storyeventscheck.mjs.

STEP 2, TRACK DAY
1. `trackday`: any owned car, any open venue, no field; no fee, no prize; damage billed
   (runcosts.ts); rep 0; +1 rep the first time per venue (a venue-id list in the save).

STEP 3, STARTERS (driving licence; rep per the ladder)
2. `mud-monday` MUD MONDAY AUTOGRASS: `grass-track` x3 (443 m); Hatch up to 1.4 L; pool 15/21 (46-65
   kW/t); 14 rivals; AMATEURS +2 DIRTY; rep 0.
3. `banger-bash` BANGER BASH: `grass-track` x2; Hatch City + up to 1.2 L; pool 11/19 (42-60 kW/t:
   the spread rule drops the City cars `citrone-2cv` `fyat-126` `trabunt-601` `fyat-500f` `renolt-
   four` at 25-36 kW/t); 10 rivals; AMATEURS +1 DIRTY; rep 0.
4. `squalls-sprint` SQUALLS SPRINT: `shelsley-squalls` (912 m), `prescot-free` (1032 m); Hatch
   1.3-1.6 L; pool 12/13 (56-78); 8 rivals; LOCALS +2 AMATEURS; rep 0. Stage start, section 8.
5. `hilltop-hustle` HILLTOP HUSTLE: same hills; Sports up to 2.0 L (`smurt-roadstar` `honder-s800`
   `mxfiver-na` `silica-st205` ...); pool 6/12 (100-139): 5 rivals, a 6-car grid, the one flagged
   exception to 7-20; LOCALS +2 AGGRESSIVE; rep 0.
6. `sheep-stages` SHEEP STAGES: `stage-llanfairsheepdip`, `stage-pen-y-cowpatt`, `sweaty-lamb`
   (1.8-2.0 km); Hatch 1.5-1.6 L + Sport; pool 11/13 (63-94); 9 rivals; LOCALS +2 AMATEURS; rep 150.
7. `forest-fastlane` FOREST FAST LANE: `killder`, `stage-pen-y-cowpatt`, `sweaty-lamb`; Hatch
   1.7-2.0 L; pool 14/21 (84-122); 12 rivals; LOCALS +2 AGGRESSIVE; rep 150.
8. `club-cross-cup` CLUB CROSS CUP: `knobhill` (930 m), `slidden-hill` (1136 m), `pembreezyrx`
   (2045 m); Hatch up to 1.4 L; pool 15/21 (46-65); 14 rivals; AMATEURS +2 AGGRESSIVE; ARDS +
   rep 20 (CLUB tier: low-powered cars). RX Lites (`olsbugs-rxlite`, 210 kW/t) is the 400-500 tier.
9. FOLK RACE, a TYPE of its own (owner 12-24: replaces the old folk-friday; early cheap
   rallycross with UPGRADED ROAD CARS classed as folk race, on real club rallycross tracks):
   the class band is 68-87 kW/t, front or rear drive (the 4 builds `volvoh-240folk:folk`
   `sarb-900folk:folk` `volvoh-740folk:folk` `folks-passatt20:folk`). PROPOSED road cars, each
   below the band at stock and able to reach it (checked with `canReachBand`): `seat-ibiza`
   `honder-jass` `darcia-sandyro` `nissun-mikra13` `fjord-fiestah` `fjord-kar` `madza-free`
   `fjord-fokuss` `larder-kalina` `ashtray-j` `pugoat-306est` `darcia-loggan` `ordi-a4`
   `volvoh-240folk` `volvoh-740folk` (53-67 kW/t at stock; 19 cars with the builds). Tracks:
   a. `folk-friday` FOLK FRIDAY CROSS: `knobhill`, `croughedrx` (1255 m), `blightyrx` (1429 m);
      12 rivals; AMATEURS +1 DIRTY; ARDS + rep 20.
   b. `folk-sunday-cup` FOLK SUNDAY CUP: `slidden-hill`, `pembreezyrx`, `knobhill`; 14 rivals;
      LOCALS +2 DIRTY; rep 100. All existing tracks; no new track is asked for.
10. PARKING and DRIFT: open at rep 0 but CHALLENGING (owner 12-24): time-limited parking
    challenges (Test Centre, `testcentre`) and drift events (`ebisoo`, drift Pro builds), a set
    or required car. The owner approves EACH challenge, so step 1 lists `parking-challenges` and
    `drift-events` as COMING cards with nothing defined (no names, venues or prizes invented).

STEP 4, CIRCUIT CHAMPIONSHIPS (ARDS opens at rep 20; dearer-car series rep 100; fee once)
11. `cheap-hatch-cup` CHEAP HATCH CUP: ONE circuit, `croughed-club` x4 (955 m); Hatch up to 1.4 L;
    pool 15/21; 14 rivals; AMATEURS +2 AGGRESSIVE; ARDS. (The owner's own example.)
12. `supermini-series` SUPERMINI SERIES: `cadwallop-club` (1171 m), `snotterton-100` (786 m),
    `dongington-national` (1599 m); Hatch 1.3-1.6 L; pool 12/13; 9 rivals; LOCALS +2 AGGRESSIVE.
13. `hot-hatch-trophy` HOT HATCH TROPHY: `brands-snatch-indy` (974 m), `snotterton-200` (1600 m),
    `castle-cum` (1485 m), `thruston` (1892 m); Hatch 1.7-2.0 L; pool 14/21 (84-122); 12 rivals;
    LOCALS +3 AGGRESSIVE +1 PROS; ARDS.
14. `saloon-series` TIN-TOP SERIES: `dongington`, `sillystone-national`, `cadwallop`, `croughed`,
    `pembreezy`; Saloon 2.0 L + over 2.0 L; pool 10/17 (76-100); 9 rivals; LOCALS +3 DIRTY; rep 100.
15. `big-hatch-challenge` BIG HATCH CHALLENGE: `brands-snatch` (1959 m), `sillystone` (2946 m),
    `oultonpork` (2155 m), `anglesleazy` (1689 m); Hatch over 2.0 L; pool 11/15; 10 rivals; PROS +3
    AGGRESSIVE +2 HOTHEADS; rep 100.
16. `badge-sports-cup` BADGE SPORTS CUP: `goodwoody`, `oultonpork-island`, `snotterton`,
    `dongington`; Sports 2.0 L + over 2.0 L; pool 12/15; 10 rivals; PROS +2 HOTHEADS; rep 100.
17. `van-cup` VAN CUP (comic relief): `oultonpork-fosters`, `malarkey`, `blighty`,
    `anglesleazy-national`; Van, 9 cars (`transfit-custom` `transfit-van` `transfit-swb`
    `transfit-lwb` `sprintah-w906` `vee-dub-transporta` `citrone-berlingoh` `vaxhaul-vivarro`
    `fjord-connectt`); 8 rivals; LOCALS +3 AMATEURS; ARDS.
FUTURE (no data): a PORSCHE ONE-MAKE championship (owner 12-24), its cup cars come in a car batch.

CODE GAP: `aiCarIds` (game/grid.ts:230-248) deals ONE class (`classMates`), keeps the player's
own model in the pool, then repeats once it is used. Needs: a pool of several classes
(`shared.aiPool`) and the own model removed. One function; it is the only dealer.

## 3. Behaviour mixes

EXISTS: every dial is per field in `AiTune` (ai/tune.ts:16): skill, spread, risk, aggression,
defence, mistakes, pace; the difficulty row rides on `tune.row` (:20). `aiTraits(diff, i, n, seed,
tune)` (ai/traits.ts:59) is called ONCE PER DRIVER (game/grid.ts:529), so drivers differ already: a
persona round-robin `PERSONAS[(i+seed) % 5]` (traits.ts:32-42) plus noise scaled by `tune.spread`.
MISSING (exact):
1. A tune PER SLOT: grid.ts:528 reads one `shared.aiTune`, the ONLY consumer in the game. Needs
   `shared.aiTunes?: AiTune[]` by slot, falling back to the one tune.
2. Choosing the persona: traits.ts:139 picks it from i and seed. Needs an optional `persona` on
   `AiTune`.
3. `fieldWords` (careerramp.ts:55) takes one tune; give it the list (or read the real drivers).
4. The deal: mix list -> slot tunes, shuffled from the event key. Pure data, about 20 lines.
5. A Story launcher for a circuit round like storystreet.ts:131 (section 10, step 3).

THE KINDS: DELTAS on `rampTune(diff, rep, key)`, clamped 0..1, plus a forced persona. No new dial.
| Kind | skill | pace | aggression | risk | mistakes | defence | spread | persona |
|---|---|---|---|---|---|---|---|---|
| AMATEURS | -0.12 | -0.06 | -0.10 | -0.05 | +0.15 | 0 | +0.10 | balanced |
| LOCALS | 0 | 0 | 0 | 0 | 0 | +0.05 | 0 | mixed (today's) |
| AGGRESSIVE | -0.03 | +0.02 | +0.30 | +0.12 | +0.03 | -0.10 | 0 | aggressive |
| DIRTY | -0.05 | 0 | +0.40 | +0.05 | +0.05 | +0.25 | 0 | aggressive / defensive |
| PROS | +0.15 | +0.05 | -0.05 | +0.05 | -0.20 | 0 | -0.15 | steady |
| HOTHEADS | -0.10 | +0.08 | +0.15 | +0.20 | +0.10 | -0.10 | 0 | quick |
| VETERANS | +0.10 | 0 | -0.15 | -0.05 | -0.10 | +0.15 | -0.10 | defensive |
First guesses from how each dial reads (traits.ts:140-148); they need an aifieldcheck pass before
the owner sees them. `fieldWords` calls AMATEURS "ROOKIES", AGGRESSIVE "ROUGH", DIRTY "DIRTY"
(careerramp.ts:48-49).
STACKING: slot tune = clamp(rampTune(...) + kind delta); the ramp keeps the slope, so every kind
gets harder through the career. Measured (Realish): ramp skill 0.22 at rep 0, 0.25 at 100, 0.36 at
400, 0.58 at 1000; aggression 0.25 / 0.28 / 0.36 / 0.53. A rep-0 PROS grid (skill 0.37) is what
LOCALS reach near rep 400. A series is dealt at the rep its fee was paid (`rampRepOf`,
streetrace.ts:121), so it does not harden mid-season.

## 4. NEXT SEASON and REP-ONCE

THE RECORD (new optional save field, parsed like `street`: save.ts:277 `toStreet`, :91):
`events?: Record<eventId, { season; paid; dealt; places: number[]; best: number[]; bonus }>`
- `season` 1 on first entry, 2+ on a re-run; `paid` this season's fee taken; `dealt` the rep the
  field was dealt at; `places` this season by round (0 = skipped, scores 0); `best` the best place
  EVER per round (0 = never); `bonus` the series bonus taken this season.
- Track day: `trackdays?: string[]` (venue ids, `toIds` save.ts:385, cap 200 > 98 venues).
- "Done" = the event id goes into `save.done` (save.ts:80) when the last round is accepted.
RULES (owner answers 2, 4, 6):
- Season 1: per race `payoutOf(dealt, field).ladder[place-1]`; rep `repAt` (streetrace.ts) by place;
  `best[round]` = the place. Fee once for the series; series bonus 1.5 x ladder[0] on the last round.
- Season 2+: ladder, bonus AND fee x 0.5 (owner 12: half). Rep only if the place beats
  `best[round]`: gain = repAt(new) - repAt(best), never negative, so a round can never give more
  than a win in total: no farming. A first time round (`best` 0) gets the full table.
- A loan still takes its share (bank.ts `payFromPrize`, as streetrace.ts:337). Track days: pay 0,
  repairs billed (runcosts.ts, owner answer 8).

## 5. Step 1: the ARDS licence (field average x 1.15 at 3 UK circuits)

`LICENCES` holds `ards` (save.ts:19); storyscreens.ts:78 shows it as a locked row. Needs: (a) a
clean-lap judge (the Test Centre's pattern, save.ts:442-456); (b) a REFERENCE time per circuit =
average best lap of a normal AI field x 1.15, measured offline with tools/aifieldcheck.mjs (it
prints each car's best lap) in the GIVEN car's class, stored as generated data like laplengths.ts;
(c) the GIVEN car (owner answer 12): driven like a test drive (storyflogger.ts:250: a car you do
not own, with its own levels, `testDrive: true`), so nothing enters the garage.
THE GIVEN CAR (candidates; used-market prices, good condition, `valueOfCar`; the owner picks):
`wrz-awd` Subaroo WRZ, Saloon over 2.0 L Sport, £12,600, 138 kW/t, four-wheel drive, forgiving for a
clean lap (my pick); `bmv-em5` BMV Em5 E39, £14,700, 164 kW/t, rear drive; `nissun-skylane` Skylane
25GT-T coupe, £29,400, 142 kW/t; `porch-911-992` the Porsche (road Supercar), £189,000, 261 kW/t:
the owner wants one among the candidates; the quickest by far, so the reference time must come from
a field in the same class. All sit far above start money (£900-£3,000). The ARDS FEE is a plain
LICENCE FEE like any other event or licence (owner 12-24; amount for the owner, proposal £50),
not a hire fee; a crash or reset restarts free; damage to the given car is not billed.
THE THREE CIRCUITS: `brands-snatch-indy` (974 m, shortest), `castle-cum` (1485 m, mid), `thruston`
(1892 m, longest): all UK CIRCUIT (menu/tracks.ts:23-40). I did not inspect corner variety; the
lap measurement and the owner's drive decide. Pass = all three, one clean lap each, any order.

## 6. The unlock ladder (owner 12-24) and what each rung HAS today

"Natives" are a class's own cars; builds are race versions in the field (classMates
carclass.ts:321); classcheck's "thin" counts natives only.
- ANY REP, runs and street races: the street spec draw (streetrace.ts:225-228) picks any of
  `CAR_CLASSES` 28 % of the time: today a rep-0 offer can ask for F1 or GT3. Needs a rep ceiling.
- 0 REP: track day; grass 1 venue (`grass-track`); small hill climbs 2 (`shelsley-squalls`,
  `prescot-free`) THIN; advanced licence. Cars: City, 1.2 L, 1.3-1.4 L hatches (5 / 14 / 7).
- 20, ARDS and road circuits: 15 UK sites in 28 layouts (13 under 1.4 km): plenty of venues;
  `malarkey-oval` is an oval. CLUB RALLYCROSS (low-powered cars): 5 UK venues (`knobhill`
  `croughedrx` `pembreezyrx` `blightyrx` `slidden-hill`); cars fine (hatches up to 1.4 L 21), THIN
  on venues.
- 100: bigger hill climbs, more club tracks, dearer cars: NO spare hill climb (only `spikes-peak`,
  5153 m, which the ladder puts near 500); needs 2-4 more. Venues are not new here, cars are
  (Saloon 17, Hatch over 2.0 L 15, Sports 15, Supercar 13: healthy).
- 150, local rallies: 10 short stages (`sweaty-lamb` `killder` + 8 set stages: forest, alpine,
  snow, desert x2; 1.8-2.0 km) + the generator slot. Rally CARS thin: Rally up to 1.2 L 1+2
  builds, Rally4 / R2 0+4, Kit 1.5-1.6 L 1+3, Kit 2.0 L 1+3; road-class pools work.
- 300, regional rally + PROPER RALLYCROSS (larger cars, faster road cars: Hatch 2.0 L 12, Hatch
  over 2.0 L 15, Saloon 17, Sports 15, Super 1600 4 builds): cars healthy; venues = the 5 club ones
  + 7 stadium / big (`wobbly` `stadeprance` `birdsmess` `crossovercross` `xgayms` `nitrousnook`
  `holyjeez`) + 4 SST copies. 15 world stages (turini 2, ouninpohja, sardinia, safari, acropolis,
  fafe, panzer, condor, whaanga, corsica, mexico, japan, croatia, estonia): too few for regional
  AND national AND WRC (flag). 4WD turbo 12 builds.
- 400-500, HIGHER RALLYCROSS (actual rallycross cars: RX Supercar 11 builds, RX Lites 1; no venue
  beyond the 12), national rally, touring (BTCC 2+10 builds), GT from 500 (GT3 2+10), 6 ovals,
  Pikes Peak (`spikes-peak` only).
- 600-800: WRC (12 builds), Dakar (`dakar-1`..`dakar-6`, thin). 800-1000: F1 (11 cars; 8 venues per
  story-events-next.md, not recounted), Group C 5 + LMP1 4, 16 world circuits tagged in tracks.ts.
THIN, to pad: small and 100-rep hill climbs, rally cars below the 4WD turbo, club rallycross venues,
Dakar stages, Estates, SUVs, Lightweight, Muscle, Sports 1.5-1.6 L.

## 7. Owner answers (12-24, story-events-next.md item 12) and what is still open

Taken: ARDS car GIVEN (section 5); season-2 fee half (section 4); wider brackets (section 2);
hill climbs as stages (section 8); career feel (section 9).
Open, each with a recommendation:
3. THE POOL SPREAD: +-20 % of the bracket's median stock kW/t (`POOL_SPREAD`) leaves
   `hilltop-hustle` with 6 cars (a 6-car grid, flagged in the check). Rec: keep 20 %; widen
   the hill climb's bracket or accept six.
4. LAPS PER ROUND: about 3-4 minutes, laps by track length (confirmed); the numbers (210 s at 22
   m/s) are a placeholder until measured lap times replace them. OWNER 12-25: at least 2 laps, 3 on
   most, more late in the career, F1 and Naffcar: events.ts lapsOf climbs with the event's rep to
   480 s at 45 m/s (rep 800); at least 3 laps, 2 where a lap is over 2.5 km, 30 at most.
5. PARKING and DRIFT: COMING cards until the owner approves each challenge (nothing invented).
6. LAST-PLACE FEEL: with the brackets wider and rivals at stock to +2, how often does the stock
   player finish last? Rec: measure it (section 9) and let the owner set the target.

## 8. Hill climbs as stage events (checked in the code)

`buildWoodedClimb` (shelsley.ts:74; `prescot-free` calls it, prescot.ts:27) and `spikes-peak` set
`stage: { finish }` (shelsley.ts:122, spikes.ts:166). Test mode therefore runs them through the stage
path: `gridPos` queues later starters 9 m / 30 s apart (grid.ts:88-125) and `placeStageCar`
(grid.ts:306-350) puts a rival that started before you ALREADY DOWN THE ROAD where its own pace
would have it (`lineRun`), home when it would have finished, in the queue if it starts after. Your
slot is drawn at random (`drawGridSlot`, grid.ts:72, weighted by difficulty). Placing is by stage time
(`_stageStart` / `_stageTime`). The launcher needs: (a) the level id, `laps: 1` (setup.ts:415),
`ai: rivals`, the event pool and per-slot tunes (section 3); (b) a DETERMINISTIC `gridSlot` from the
event key and the round, since the draw is random today; (c) the place at the finish read from the
stage's order (`stepOrder`) into the costs record: `noteStoryRaceEnd` (sim.ts:498) reads only the
highway flow (`hwFlow().myPlace`). Prize, rep and the costs screen then work as normal.

## 9. Career feel: rivals' upgrades and what to measure

HOW A SPEC DRIVES THE RIVALS: `raceSpec()` (aiupgrades.ts:25) returns null, so no AI varies.
`aiLevelsFor(carId, spec, seed, index)` (:40) draws each stat the spec limits ABSOLUTELY between its
bottom and top; unlimited stats stay stock. Stock levels in a bracket are narrow (measured):
Hatch up to 1.4 L engine 2-4, body 3-4, suspension 3, drivetrain 3, quality 7-8; Hatch 1.7-2.0 L
engine 3-6, body 3-4, suspension 3-5; Saloons engine 3-6, body 3-4. An absolute spec would lift
weak cars to the strong ones' level, so the event spec should be RELATIVE: `stock + 0..k` on ENGINE
and BODY (a small new branch, for the Story event only). The player's first cars are stock or
sub-stock: the market's TIRED / FAIR / GOOD / TIDY conditions already cut QUALITY by 4..0 levels
(market.ts:28-33), so a bought car is under stock by faults, not by ENGINE.
THE DIAL: k falls with the player's finished Story races (a new count in the save): high for the
first ~20, to 0 after (the event's own cap). What values make a stock player car finish
MID-PACK is NOT to be guessed. HOW TO MEASURE (no browser, headless, one level per process):
1. `tools/lapdriver.mjs <level> <car>`: the scripted bot's lap in the stock car (it is consistent,
   not fast: it gives a ratio, not a human time).
2. `tools/aifieldcheck.mjs <level> <car> <diff> <n> <seed> <laps>`: a whole AI field, best lap per car.
   Extend it to deal the event pool and apply `aiLevelsFor` with the candidate k (the tool today
   runs one car model and stock levels).
3. Rank the bot's lap inside the field's laps for k = 0, 1, 2, 3 at rep 0, 3 levels, 2 seeds on
   `croughed-club`, `thruston`, `sillystone`. Report the rank as a number of cars (for example "7th
   of 14"), and compare with a TIRED car (QUALITY -3). The owner then picks the target; I set none.
Human feel stays a phone test.
PLAYER HEADROOM (owner 12-24, `specOf` in events.ts): per limited stat (ENGINE, BODY) the event has
a `top` and an `aiTop` = top - 2. The player may go to `top` and still fit the class; the rivals
draw stock..`aiTop`, and only `AI_TOP_CHANCE` (10 %) of them draw into the top two levels. The
derived numbers (strongest stock car + 1 = aiTop; top = aiTop + 2, cap 10): cheap hatches engine
top 6 (4) body 7 (5); hot hatch 8 (6) / 7 (5); Hatch over 2.0 L 10 (8) / 8 (6); vans 6 (4) / 6 (4).
A folk race has no such rule: its class band (68-87 kW/t) sets the road cars' upgrade.

## 10. STEP 0 BUILD PLAN (switch `?storyevents`, needs `?storymoney` and `?storycosts`, as
`streetraces` core/fixes.ts:315). One worker each; each step ends with something the owner sees.

1. DATA AND ROWS. `story/events.ts` (the table: sections 1-2 data), the switch in core/fixes.ts, a
   coverage tool `tools/storyeventscheck.mjs` (every id exists, pool >= rivals + 1, ladder sane).
   Reuses: carclass, levels, `payoutOf`, `specReason`. EVENTS group rows (storyscreens.ts:73) become
   real cards: name, venues, bracket, fee, prizes, lock reason. SEES: the real EVENTS list.
2. SAVE AND PAY. The `events` record, `payEvent` (fee once, per-race ladder, bonus, season x 0.5,
   rep-once; section 4) beside `payStreet`, with its node test (extend tools/storysavecheck.mjs).
   SEES: a card reading SEASON 2 · BEST P3 · HALF PAY from a seeded test save.
3. FIRST ROUND, CIRCUIT. Launcher for one circuit round reusing `startRace` (menu/storystreet.ts:
   123-139: fee, `menu.api.launch`, `story: { carUid, version }`), a third arm in runcosts.ts:130 for
   an event, the place from the circuit's order, and the pool + own-model exclusion in `aiCarIds`.
   SEES: play `cheap-hatch-cup` round 1 against 20 different cars; paid through the costs screen.
4. MIXES. `shared.aiTunes`, the kinds table and deal, `persona` on `AiTune`, `fieldWords` over the
   list; check with aifieldcheck (contacts for DIRTY). SEES: the card's field words, a rough rival.
5. RIVAL SPEC AND CAREER FEEL. `raceSpec()` reads the running Story event (storyrun.ts
   `storyRunNow`), the relative spec branch, the finished-races count, then the section 9
   measurement. SEES: the numbers table; the field card shows the rivals' build.
6. STAGE EVENTS. Hill climbs and local rallies (section 8): deterministic slot, place from the stage
   order. SEES: `squalls-sprint` with rivals already up the hill ahead of you.
7. ARDS. The given car (test-drive launch, storyflogger.ts:250), the 3 reference times (generated
   data), the clean-lap judge, the licence fee, `ards` into `licences`. SEES: pass the test, circuits
   open. (Steps 3-6 test with ARDS pre-granted behind the switch.)
8. THE REST OF THE LIST. Track days, club rallycross, parking and drift rows, and the series
   bonus on the last round. SEES: every step-2-to-4 event in EVENTS.

## 11. Checks run (worktree root; no browser)

Scratch scripts via `node --experimental-strip-types` on carclass.ts, world/levels, stagegen.ts, story/payout.ts,
careerramp.ts, streetrace.ts, story/market.ts, seriesspec.ts, carlevels.ts; `node tools/classcheck.mjs`;
`node tools/storyeventscheck.mjs` (ids, pools, spread, folk cars, level rule, ladder, street ceiling).
