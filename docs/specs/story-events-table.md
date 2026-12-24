# Story events: the shared events table and the first event list (a PROPOSAL, step 0)

Written 12-24 by GS2 for the owner. Data and design only; no src code. Every number is a proposal.
Builds on docs/specs/story-events-next.md (section 6, the owner's 12-24 answers, overrides its
section 5). Every id below was checked against the code (section 8 lists the command).

## 1. The table's fields, and what already fills each

One row per FIXED event in `story/events.ts` (data only). Street races and highway runs stay
rotating offers (story/highwayrun.ts:270-290 `offerTiming`: 3 slots, 4 h windows); the table does
NOT use that clock, because championships are fixed and all open at once (owner 12-24 answers 1, 3).

| Field | Holds | Filled by (exists today) |
|---|---|---|
| id | `ID_SHAPE` key, 40 chars max | story/save.ts:105 |
| name, mood | parody name and a line | streetrace.ts:49 `STREET_MOODS` is the model |
| kind | trackday, grass, hill, rally, rx, skill, drift, circuit | menu/tracks.ts:55-70 `KIND`, world/levels/category.ts:9 `CAT_OF` |
| venues, rounds | level ids in order; a round is one race; same id twice = same circuit again | src/world/levels (ids checked, section 8); lengths world/levels/laplengths.ts |
| laps per round | NEW number per round (not in code today); see open point 5 | none |
| bracket / spec limit | a `CAR_CLASSES` index, shown by `classLabel` | carclass.ts:289 `CAR_CLASSES`, :310 `classLabel`; streetrace.ts:232 `specReason` already refuses a car outside it |
| licence | `driving`, or `ards` | save.ts:19 `LICENCES` |
| rep lock | rep needed to enter | `save.rep` (save.ts:77); the owner ladder, section 6 |
| fee | pounds, once per series (per season, see 4) | streetrace.ts:310 takes a fee once (BANK line); the SIZE rule is new |
| prize base | the ladder per race | `payoutOf(rep, cars)` payout.ts:79: paid places, ladder, podium +25/10/5 % |
| series bonus | 1.5 x the first prize, last round (owner 12-24 answer 4) | one new line in `payoutOf`'s caller; payout.ts has the bonus hook `sponsorBonus` :61 |
| behaviour mix | list of (driver kind, count) | NEW data on top of `rampTune` careerramp.ts:27, see 3 |
| field size | rivals, 3..20 | streetrace.ts:26 `RIVALS_MIN/MAX`; grid.ts:230 `aiCarIds` deals the player's class |
| next-season state | per-event record in the save | NEW, see 4 |
| repair costs | settled after each race | story/runcosts.ts (ACCEPT pays pay, repairs, fines); a track day uses it with pay 0 |

Fee size proposal: one fifth of the series' first-place total (rounds x ladder[0]), rounded as
streetrace.ts:40 `MONEY_ROUND`. Per-race pay: `payoutOf(rampRep, field)`. Measured with the real
function: rep 0, 5 cars = £645 for a win (4 paid); rep 30, 12 cars = £890 (11 paid, down to £285);
rep 120, 15 cars = £1,450 (14 paid). So a 4-round rep-30 series: fee about £710, wins £3,560.
Start money is £900-£3,000 (save.ts:15), so the first series are affordable only with a cheap car.

## 2. The first event list (steps 2-4): 18 events

Notation: `LOCALS +2 AGGRESSIVE` = the rest of the grid LOCALS, plus 2 AGGRESSIVE (kinds in 3).
Bracket = a `CAR_CLASSES` label with the car count in brackets (checked with classcheck). Licence is
`driving` unless it says ARDS. Rep = proposal. Hill climbs are SOLO against the clock with ghosts
(world/levels/shelsley.ts:10), so no driver mix applies; see open point 4.

STEP 2, TRACK DAY
1. `trackday` TRACK DAY. Any owned car, any open venue, no bracket, no field. No fee, no prize.
   Damage billed (runcosts.ts, owner answer 8). Rep 0. Rep gain: +1 the first time per venue only
   (owner: "a small rep gain for doing many tracks"); kept as a venue-id list in the save.

STEP 3, STARTERS (driving licence; rep per the owner ladder, section 6: 0 unless marked)
2. `mud-monday` MUD MONDAY AUTOGRASS: `grass-track` x3 (443 m); Hatch up to 1.2 L (14);
   AMATEURS +2 DIRTY.
3. `banger-bash` BANGER BASH: `grass-track` x2; Hatch up to 1.2 L City (5: `citrone-2cv`
   `fyat-126` `trabunt-601` `fyat-500f` `renolt-four`); AMATEURS +1 DIRTY. A 5-car grid, no repeat.
4. `squalls-sprint` SQUALLS SPRINT: `shelsley-squalls` (912 m), `prescot-free` (1032 m);
   Hatch 1.3-1.4 L (7). Solo timed.
5. `hilltop-hustle` HILLTOP HUSTLE: same two hills; Sports 1.5-1.6 L (4: `mxfiver-na`
   `truenoh-ae86` `toyoter-emarrtoo` `honder-crex`). Solo timed.
6. `sheep-stages` SHEEP STAGES: `stage-llanfairsheepdip`, `stage-pen-y-cowpatt`, `sweaty-lamb`
   (1.8-2.0 km); Hatch 1.5-1.6 L (6); LOCALS +2 AMATEURS; REP 150 (local rallies).
7. `forest-fastlane` FOREST FAST LANE: `killder`, `stage-pen-y-cowpatt`, `sweaty-lamb`;
   Hatch 2.0 L (12); LOCALS +2 AGGRESSIVE; REP 150.
8. `folk-friday` FOLK FRIDAY CROSS: `knobhill` (930 m), `croughedrx` (1255 m), `blightyrx`
   (1429 m); rx Folkrace (4 builds: `volvoh-240folk:folk` `sarb-900folk:folk` `volvoh-740folk:folk`
   `folks-passatt20:folk`); AMATEURS +1 DIRTY. A 4-car grid, thin. ARDS + rep 20 (CLUB tier).
9. `club-cross-cup` CLUB CROSS CUP: `knobhill`, `slidden-hill` (1136 m), `pembreezyrx` (2045 m);
   Hatch up to 1.2 L (14, low-powered); AMATEURS +2 AGGRESSIVE; ARDS + rep 20 (CLUB tier).
   (RX Lites, one-make `olsbugs-rxlite`, 210 kW/t, belongs to the 400-500 tier, not here.)
10. `car-park-cup` CAR PARK CUP: `testcentre`; a skill event (cones, parking), no field.
11. `minimart-slide` MINIMART SLIDE: `ebisoo` (706 m) x2; drift Pro (8 builds, e.g. `drift-s13`);
    judged by drift score (ai/driftScore.ts), AMATEURS for tandem partners if used.

STEP 4, CIRCUIT CHAMPIONSHIPS (ARDS opens at rep 20; dearer-car series rep 100; fee once)
12. `cheap-hatch-cup` CHEAP HATCH CUP: ONE circuit, `croughed-club` x4 (955 m); Hatch up to 1.2 L
    (14); AMATEURS +2 AGGRESSIVE; ARDS. (The owner's own example.)
13. `supermini-series` SUPERMINI SERIES: `cadwallop-club` (1171 m), `snotterton-100` (786 m),
    `dongington-national` (1599 m); Hatch 1.3-1.4 L (7); LOCALS +2 AGGRESSIVE; ARDS.
14. `hot-hatch-trophy` HOT HATCH TROPHY: `brands-snatch-indy` (974 m), `snotterton-200` (1600 m),
    `castle-cum` (1485 m), `thruston` (1892 m); Hatch 2.0 L (12); LOCALS +3 AGGRESSIVE +1 PROS;
    ARDS.
15. `saloon-series` TIN-TOP SERIES: `dongington`, `sillystone-national`, `cadwallop`, `croughed`,
    `pembreezy` (1.2-2.0 km); Saloon 2.0 L (9, tightest: 1.4 s 0-100 spread); LOCALS +3 DIRTY;
    rep 100.
16. `big-hatch-challenge` BIG HATCH CHALLENGE: `brands-snatch` (1959 m), `sillystone` (2946 m),
    `oultonpork` (2155 m), `anglesleazy` (1689 m); Hatch over 2.0 L (15); PROS +3 AGGRESSIVE
    +2 HOTHEADS; rep 100.
17. `badge-sports-cup` BADGE SPORTS CUP: `goodwoody`, `oultonpork-island`, `snotterton`,
    `dongington`; Sports over 2.0 L (9); PROS +2 HOTHEADS; rep 100.
18. `van-cup` VAN CUP (comic relief): `oultonpork-fosters`, `malarkey`, `blighty`,
    `anglesleazy-national`; Van (9: `transfit-custom` `transfit-van` `transfit-swb` `transfit-lwb`
    `sprintah-w906` `vee-dub-transporta` `citrone-berlingoh` `vaxhaul-vivarro` `fjord-connectt`);
    LOCALS +3 AMATEURS; ARDS.

BRACKET SIZES (tools/classcheck.mjs, measured today; a field needs cars >= grid, see below):
- Healthy (9 or more): Hatch up to 1.2 L 14, Hatch 1.7-1.9 L 9, Hatch 2.0 L 12, Hatch over 2.0 L 15,
  Saloon 2.0 L 9, Saloon over 2.0 L 8 (nearly), Saloon Sport 7, Sports over 2.0 L 9, Supercar 13,
  Van 9.
- THIN, can't make a full grid with no repeat: Hatch 1.3-1.4 L 7 (and one outlier, `ordi-aye1`,
  92 kW/t vs 56-65), Hatch 1.3-1.4 L Sport 6, Hatch 1.5-1.6 L 6, Hatch 1.5-1.6 L Sport 7, Sports
  2.0 L 6, Estate 1.5-1.6 L 5, City 5, Sports 1.5-1.6 L 4, Lightweight 4, Muscle 4, SUV 4 and 4,
  Estate 2.0 L 4, Estate over 2.0 L 4, Estate 1.7-1.9 L 1, Sports up to 1.2 L 2, all rally and rx
  classes (0-4, mostly builds). So a series there is a 4-7 car grid (events 3, 5, 8, 13), or
  one-make. No new cars are invented to pad (owner 12-22).
- A WIDE bracket: Hatch up to 1.2 L spans 8.1 s 0-100 (9.2-17.3 s): three quick twins
  (`citrone-see3`, `flabia-r5`, `hiyundai-i20c`, 75-79 kW/t) sit with 42-60 kW/t cars. Splitting
  it is the owner's call (open point 3).
- CODE GAP: `aiCarIds` (game/grid.ts:230-248) deals the whole class pool shuffled, including the
  player's own model, then repeats once the pool is used. So "no repeat" holds only while
  grid <= pool, and the player's model can appear as a rival. Excluding it is a one-line change.

## 3. Behaviour mixes

WHAT EXISTS. Every dial is already per field in `AiTune` (ai/tune.ts:16): skill, spread, risk,
aggression, defence, mistakes, pace; the difficulty row's pace, lineQ, wander, mistake, slip ride
on `tune.row` (:20). `aiTraits(diff, i, n, seed, tune)` (ai/traits.ts:59) is called ONCE PER DRIVER
(game/grid.ts:529), so each driver already differs: a persona round-robin
`PERSONAS[(i+seed) % 5]` (quick, steady, aggressive, defensive, balanced, traits.ts:32-42) plus
noise, scaled by `tune.spread`. So a mixed grid already exists in kind, but only the PERSONAS
mix (always 1 in 5 each) and one `tune` for all.

WHAT IS MISSING (exact):
1. A tune PER SLOT: grid.ts:528 reads one `shared.aiTune` (state.ts:99, menuflow.ts:342). Needs
   `shared.aiTunes?: AiTune[]` by slot i, falling back to the one tune. This is the ONLY place
   a tune is consumed in the game (grep: aiTune is read at grid.ts:528 only).
2. A way to pick the persona: traits.ts:139 picks it from i and seed. Needs an optional
   `persona` on `AiTune` (or a `kind` field) so a slot can be AGGRESSIVE or DEFENSIVE by design.
3. `fieldWords` (careerramp.ts:55) takes ONE tune; it needs the list of tunes to name a mixed
   grid ("LOCALS · ROUGH"), or it can read the real drivers as it does now.
4. The deal: mix list -> slot tunes: shuffle slots from the event key (the table's own
   seed, as `rampTune`'s `key`), then the kinds' counts fill them. Pure data and 20 lines.
5. A Story launcher for a circuit round like storystreet.ts:131 (which passes `aiTune`): new.

THE KINDS: each is DELTAS on the dials of `rampTune(diff, rep, key)`, clamped 0..1 (ai/tune.ts
dials) or a forced persona. No new dial.
| Kind | skill | pace | aggression | risk | mistakes | defence | spread | persona |
|---|---|---|---|---|---|---|---|---|
| AMATEURS | -0.12 | -0.06 | -0.10 | -0.05 | +0.15 | 0 | +0.10 | balanced |
| LOCALS | 0 | 0 | 0 | 0 | 0 | +0.05 | 0 | mixed (today's) |
| AGGRESSIVE | -0.03 | +0.02 | +0.30 | +0.12 | +0.03 | -0.10 | 0 | aggressive |
| DIRTY | -0.05 | 0 | +0.40 | +0.05 | +0.05 | +0.25 | 0 | aggressive / defensive |
| PROS | +0.15 | +0.05 | -0.05 | +0.05 | -0.20 | 0 | -0.15 | steady |
| HOTHEADS | -0.10 | +0.08 | +0.15 | +0.20 | +0.10 | -0.10 | 0 | quick |
| VETERANS | +0.10 | 0 | -0.15 | -0.05 | -0.10 | +0.15 | -0.10 | defensive |
(mistakes is the dial's 0..1, shown as x0..x2 in the panel: tune.ts:91.) These deltas are a first
guess from how each dial reads (traits.ts:140-148); they need the aifieldcheck pass before the
owner sees them. The words (`fieldWords`) would call AMATEURS "ROOKIES", AGGRESSIVE "ROUGH",
DIRTY "DIRTY" (careerramp.ts:48 tables), which matches the owner's labels.

HOW A MIX STACKS ON THE CAREER RAMP: slot tune = clamp(rampTune(diff, rep, key) + kind delta).
The ramp still supplies the slope, so every kind gets harder through the career. Measured at the
"Realish" difficulty (diff 2): ramp skill 0.22 at rep 0, 0.25 at 100, 0.36 at 400, 0.58 at 1000;
aggression 0.25 / 0.28 / 0.36 / 0.53. So a rep-0 PROS grid (+0.15 skill) is skill 0.37, which
LOCALS only reach near rep 400: PROS are still a step up, not "season-end rivals on day one".
A fixed series is dealt at the rep its fee was paid (the `dealt` pattern, streetrace.ts:121
`rampRepOf`), so it does not get harder mid-season.

## 4. NEXT SEASON and REP-ONCE

THE RECORD (a new optional save field, parsed like `street`: save.ts:277 `toStreet`, 91; ids keep
`ID_SHAPE`; a 20-event list is a few hundred bytes, under CODE_MAX 120000):
`events?: Record<eventId, { season: number; paid: boolean; dealt: number; places: number[];
best: number[]; bonus: boolean }>`
- `season`: 1 on first entry, 2+ after a re-run; `paid`: this season's fee taken; `dealt`: the rep
  the field was dealt at; `places`: this season, by round (0 = not raced; a skipped round scores 0);
  `best`: the best place EVER per round (0 = never) - the one thing rep-once needs; `bonus`: the
  series bonus taken this season.
- Track day: `trackdays?: string[]` of venue ids (toIds, save.ts:385, cap 200 > 98 venues).
- "Done" = `save.done` (save.ts:80) gets the event id when the series' last round is accepted.

THE RULES (owner answer 6), in terms of `payoutOf` and `repAt`:
- Season 1: prize = `payoutOf(dealt, field).ladder[place-1]` per race; rep = `repAt` (streetrace.ts:
  repAt: win 10 .. last -1, x1..1.5 by hardness) for the place, and `best[round]` = the place.
- Season 2+ (a re-run): the ladder x 0.5 (prize AND series bonus, rounded as payout.ts:73
  `roundPounds`). Rep gain only when the place beats `best[round]`: gain = repAt(new) - repAt(best),
  never negative. So the total rep a round can ever give is that of a win: no farming. (A round
  with `best` = 0 is a first time: the full table.)
- Fee in a re-run: see open point 2. A loan still takes its share of any win (bank.ts payFromPrize,
  as streetrace.ts:337).
- Track days: pay 0, and runcosts.ts:130-150 still bills repairs (owner 8).

## 5. Step 1: the ARDS licence (field average x 1.15 at 3 UK circuits)

`LICENCES` already holds `ards` (save.ts:19) and `story/storyscreens.ts:78` shows it as a locked
row. The test needs: (a) a clean-lap judge: one lap with no reset or crash (the Test Centre's
judge pattern, story/save.ts:442-456 `DRIVING_TEST_ID`); (b) a REFERENCE time per circuit =
average best lap of a normal AI field x 1.15, measured OFFLINE with tools/aifieldcheck.mjs
(it prints each car's best lap) and stored as data like laplengths.ts (GENERATED); (c) a fixed
test car, since the player's own car would change the time (open point 1). Nothing in the code
today measures a "normal field" lap: that is the new number.

THE THREE CIRCUITS (proposal): `brands-snatch-indy` (974 m, the shortest, easiest to learn),
`castle-cum` (1485 m, mid, flowing), `thruston` (1892 m, the longest of the three). All are tagged
UK CIRCUIT (menu/tracks.ts:23-40), all need only the ordinary road, and none is needed twice in
the ladder before the licence (they also run in `hot-hatch-trophy`). I did not inspect their
layouts for corner variety; that is for the lap-time measurement and the owner's drive. Fee once,
rep bonus (owner 12-21 LICENCES), a crash or reset restarts free (story-events-next.md section 3).

## 6. The owner's unlock ladder (12-24) and what each rung HAS today

Counts from LEVELS, menu/tracks.ts KIND and carclass (checked, section 8). "Natives" are the class's
own cars; builds are race versions that join the field (classMates, carclass.ts:321), so a field is
natives + builds. tools/classcheck.mjs prints "thin" on natives only.
- ANY REP, highway runs + street races: street spec is drawn at streetrace.ts:225-228 from your
  owned classes (60 %), OPEN (12 %) or ANY class in `CAR_CLASSES`: today a rep-0 offer can ask for
  F1 or GT3. The ladder (GT, F1 late) needs a rep ceiling on that draw: a gap, not built.
- 0 REP: track day (any venue); grass track 1 venue (`grass-track`); small hill climbs 2 (`shelsley-
  squalls`, `prescot-free`) THIN; advanced licence (the Test Centre, optional). Cars: city, 1.2 L,
  1.3-1.4 L hatches (14 / 5 / 7).
- 20 REP, ARDS + road circuits: 15 UK sites in 28 layouts (13 under 1.4 km), so venues are plenty;
  `malarkey-oval` is an oval. Cars: see the bracket sizes in section 2. CLUB RALLYCROSS (owner:
  really low-powered cars): 5 UK venues (`knobhill` `croughedrx` `pembreezyrx` `blightyrx`
  `slidden-hill`); brackets Hatch up to 1.2 L 14, City 5, Folkrace 4 builds (`volvoh-240folk`..): OK
  on cars, THIN on venues (5, all short or grass).
- 100 REP, bigger hill climbs, more club tracks, dearer cars: hill climbs have NO spare: the only
  other is `spikes-peak` (5153 m), which the ladder puts at about 500. Need 2-4 more climbs.
  Club tracks: all 15 sites already in use by 20; the 100 rung adds cars (Saloon, Hatch over 2.0 L,
  Sports over 2.0 L, Supercar 13: healthy), not venues.
- 150 REP, local rallies: 10 short stages (`sweaty-lamb` `killder` + 8 set stages: 2 forest, 2
  alpine, 2 snow, 2 desert; 1.8-2.0 km each) plus the generator slot. Rally CARS are thin: Rally
  up to 1.2 L 1+2 builds, Rally4 / R2 0+4, Kit 1.5-1.6 L 1+3, Kit 2.0 L 1+3. Road-class fields work.
- 300 REP, regional rally + PROPER RALLYCROSS (larger cars, faster road cars: Hatch 2.0 L 12, Hatch
  over 2.0 L 15, Saloon 2.0 L 9, Sports over 2.0 L 9, Super 1600 4 builds): cars healthy; venues:
  the 5 club ones plus 7 stadium or big ones (`wobbly` `stadeprance` `birdsmess` `crossovercross`
  `xgayms` `nitrousnook` `holyjeez`) + 4 SST copies: enough. Rally: 15 world stages (turini 2,
  ouninpohja, sardinia, safari, acropolis, fafe, panzer, condor, whaanga, corsica, mexico, japan,
  croatia, estonia): too few for regional AND national AND WRC, flag. 4WD turbo 12 builds.
- 400-500, HIGHER RALLYCROSS (actual rallycross cars: RX Supercar 11 builds, RX Lites 1: cars OK, one
  class, no spare venue beyond the 12), national rally, touring, GT, Pikes Peak: BTCC 2+10 builds, GT3 2+10, 6 ovals,
  `spikes-peak` 1; one Pikes venue only.
- 600-800 WRC (12 builds) and Dakar (6 stages `dakar-1`..`dakar-6`): thin on Dakar stages.
- 800-1000 F1 (11 cars; 8 venues per story-events-next.md, not re-counted), Group C 5 + LMP1 4,
  16 world circuits tagged in menu/tracks.ts. Enough cars; venues are not the limit here.
THIN RUNGS to pad (owner expects padding): small hill climbs (2), 100-rep hill climbs (0), rally
cars below the 4WD turbo, rallycross cars at the club rung, Dakar stages, the 1.3-1.4 / 1.5-1.6 L
road brackets (6-7 cars), Estates, SUVs, Sports 1.5-1.6 L (4).

## 7. Open points for the owner (each with a recommendation)

1. THE ARDS TEST CAR: a fixed hired road hatch (same car for every player), or your own car?
   Rec: a hired Hatch 1.5-1.6 L (`kiya-seed`), so the 1.15 x field time means the same for all.
2. SEASON 2 FEE: the same fee again, half, or none? Rec: half, with the prize (so a re-run's
   profit ratio is the same, and a lost series costs less).
3. THE WIDE and THIN BRACKETS: split Hatch up to 1.2 L into "cheap" (< 60 kW/t) and the three
   quick twins? Merge thin bands into a mixed "Sports 2.0 L + over" cup? Rec: keep strict classes
   (owner rule), accept 4-7 car grids for thin ones, and the quick twins stay in the class
   (they race slow at stock; the pace spread is flagged on the card).
4. HILL CLIMBS: solo against ghosts; what is placing and pay? Rec: place by time against a ghost
   field dealt by the same behaviour kinds (LOCALS = their pace), so `payoutOf` and rep work
   unchanged. I did not check what the ghosts are today beyond shelsley.ts:10.
5. LAPS PER ROUND: no number exists. Rec: the table sets it so a round is about one short
   race on the longest lap (more laps on the short 650-950 m circuits); the owner picks from
   a phone test (no target set by me).

## 8. Checks run (worktree root; no PC job)

- Scratch scripts via `node --experimental-strip-types` importing carclass.ts, world/levels/index.ts +
  category.ts + laplengths.ts, stagegen.ts SET_STAGES, story/payout.ts, careerramp.ts, streetrace.ts;
  plus `node tools/classcheck.mjs`. Every id in sections 2, 5 and 6 was run through an id-check script.
