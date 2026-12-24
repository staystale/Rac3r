# Story: the next events, in build order (a PLAN, nothing built; for the owner's yes)

Written 12-23 by GM4 from NOTES.md, docs/specs/story-requirements.md (row numbers "req NN"),
story-street-races.md and TODO.md CHAMPIONSHIPS. Every number below is a proposal.

## 1. What is agreed (source)

- SIZE: about 120-150 races; 98 venues and 211 cars exist; venues are reused by different
  championships (NOTES 12-21 STORY SPREAD).
- OPEN, NOT LINEAR: after the driving licence, hill climbs, street races, highway runs, grass track and
  small events open at once; real races need the ARDS licence (req 138-140; 12-20 EVENING).
- LICENCES, only three: driving (the test), optional advanced (rep bonus), ARDS (rep bonus,
  mandatory for real races) (12-21 LICENCES).
- LOCKS (12-20 EVENING, 12-21 OPEN QUESTIONS CLOSED): never locked: grass track, small hill
  climbs, local rallies, street races, highway runs, club rallycross in cheap or shared cars. Rep
  AND spec locked: national rally, WRC, Supercar rallycross, BTCC, GT, Dakar, Pikes Peak, NASCAR,
  F1. Seasonal majors are not tied to a real month; they are rep-locked or invite-only.
- TOP TIERS: F1, prototypes and works rally/GT give ASSIGNED SEATS (a team offers the drive); you
  can still buy an F1 car at a scaled-down price (12-21 STORY SPREAD; req 146).
- CHAMPIONSHIPS: F1, GT, BTCC, WRC stages, Dakar, SST, rallycross; 3-5 rounds; built one by one,
  mostly as rules (11-09; req 147, 149). ONE points system, RAC3R POINTS (12-20).
- SPEC LIMIT on every event (street races declare it, solo highway runs have none); the card shows
  it; a car outside it cannot launch (12-23 SPEC LIMITS; req 131, 132).
- MONEY: first wins about £250-£500; prizes grow with event type, difficulty and the career; a
  steady fall down the paid places; an event bonus and a championship bonus on top; entry fee
  about a fifth of the win or less, paid ONCE, re-race free while the offer lasts; replays pay half
  (12-21 STORY PRIZES, REP SCALE; 12-23 STREET RACES; req 84-89).
- PAYOUTS (12-23 LATE ANSWERS): early career all-but-last paid flat, mid top half, late top third
  top-heavy; podium bonus +25/10/5 %; a sponsor hook; "you go back and win old races".
- CAREER RAMP (12-23): the chosen difficulty is the CEILING; rivals start well below and get
  harder with the career; events vary around the curve; field labels (ROOKIES..PROS).
- REP: win +10, 2nd +8, 3rd +6, top half +4, finish +2, last -1; majors up to x3; about 1,000 is
  the end game (12-21 REP SCALE). TRACK DAY: any owned car on any track, no pressure, wear and
  damage count, a small rep gain for doing many tracks (same line).
- SPONSORS LATER (12-23): the rules are set (12-21 SPONSORS, STORY PRIZES), not needed now.

## 2. What exists in code today, and what does not

BUILT (behind ?story, ?storyhub, ?storybank, ?storymoney, ?storycosts, ?streetraces): the save and
start; the Test Centre and the driving licence; the hub (EVENTS, garage, Flogger, BARCLUNKS bank and
loans, SPUM tyres and rack, bought upgrades); HIGHWAY RUNS (3 offers, lengths by rep, day or night by
the clock, traffic styles); STREET RACES (3 offers, 3-20 rivals, fee once, ladder, spec limit, AI
by rep); the cost screen (repair bill, fines, ACCEPT or RETRY); rep and pay; the offer system
(story/highwayrun.ts, one system for both). In Test mode every venue and event type is playable.

NOT BUILT: the ARDS and advanced licences (locked rows today); track days; every other EVENTS row
(hill climbs, grass track, parking and drift, circuit racing, up the ladder are locked
placeholders); championships (rounds, RAC3R points, a season); the shared payout rule and the
career ramp (GR is planning both: story/payout.ts); entry fee outside street races; half pay on
a replay; the CAR NOT TO SPEC rule outside street races; rep and spec locks; assigned seats;
sponsors; insurance.

## 3. The next events, in build order

Each step ends with the owner's look and sits behind ONE switch (?storyevents). Steps 1-2 are
the base; GR's payout rule and ramp land first, then every event below just uses them.

0. SHARED EVENT TABLE (story/events.ts, data only): per event its kind, venue, class and spec
   limit, licence, rep lock, fee, base prize, rounds. Fee and prize come from the one payout rule;
   the field tier comes from the career ramp; the cost screen settles every event.
1. ARDS LICENCE (the gate for everything on a circuit): one clean lap under a time set from the
   average of a normal field (x about 1.15) at a UK circuit; fee once; a rep bonus; a crash or
   reset restarts free. The advanced licence (optional) goes in the same Test Centre.
2. TRACK DAYS (cheap, uses what exists): any owned car, any open track, no fee, no prize; wear and
   damage count; a small rep for many tracks. It is where a bought car is first felt.
3. STARTER EVENTS, driving licence only, never locked, a spec limit each, 2-3 offers like street
   races: GRASS TRACK (cheap cars, mud: the grass-track level); SMALL HILL CLIMBS (3 venues, more
   queued); LOCAL RALLIES (short easy stages of the 32 rally venues, basic cars); CLUB RALLYCROSS
   (shared cheap cars, 12 venues); PARKING and DRIFT (the Test Centre, 1 drift track). Prize about
   £250-£500, hill climb a little less, rally a little more (STORY PRIZES).
4. ROAD-CAR CIRCUIT CHAMPIONSHIPS (ARDS, 27 UK-style circuits): several at once by power band, 3-5
   rounds, 10-20 cars, RAC3R points, an event bonus and a championship bonus, mid-career payouts.
   First real ladder; every needed car exists (157 road cars).
5. REP + SPEC LOCKED TIER (cars first: rally top class, touring, GT3, rallycross - owner yes):
   national rally, BTCC (touring), GT (GT3), Supercar rallycross, NASCAR and ovals (6 ovals),
   SST (5 venues), Pikes Peak and bigger hill climbs.
6. TOP: WRC stages (Turini, Ouninpohja, Sardinia, Safari, Acropolis), Dakar, prototypes and
   endurance (3 world circuits), F1 (8 venues). Assigned seats for F1, prototypes and works
   drives; late-game money up to F1-like; the end game around 1,000 rep.

UNLOCKS (proposed rep, with licence and class): track day, grass, small hill climbs, local rally,
club rallycross 0; ARDS test 20; road-car circuits 30 + ARDS + class; bigger hill climbs 100; national
rally 150; Supercar rallycross and BTCC 300; GT and NASCAR 300 + ARDS; Pikes Peak 400; WRC and
Dakar 500; F1 800 or an assigned seat.
PAY: event types multiply one base (club 1.0, hill climb 0.7, rally 1.2, road circuit 1.5, national
3, top class up to about 100 times), x difficulty, x the creep with rep. Fee about a fifth of the win.
RAMP: rep 0-100 ROOKIES, 100-300 CLUB, 300-600 NATIONAL, 600+ PROS, the chosen difficulty the ceiling.

## 4. Where sponsors hook in later (nothing to build now)

Keep three things on every event and the sponsors drop in without a redo: (a) the event KIND and
CLASS on its record (the conditional deals: dodgy dealers pay for street races, GO COMPARED for a
clean finish, MOANSTER for show); (b) the payout rule takes a list of BONUS percent lines (the
podium +25/10/5 % is the first); (c) the cost screen's damage figure (clean-finish deals). Sticker
deals (story/stickerdeals.ts) and the rep tiers (LOCAL, NATIONAL, BIG, TOP) are already data.

## 5. Open questions for the owner (each with a recommendation)

1. Championships: a FIXED calendar (3-5 rounds, one open at a time) or rotating offers? Rec: fixed
   for championships, three rotating offers for the starter events (as street races).
2. Entry fee for a championship: once for the series, or each round? Rec: once for the series,
   about a fifth of the first-place total; rounds are free.
3. May you skip a round? Rec: yes, it scores 0; the game stays open, not linear.
4. Championship bonus size? Rec: 1.5 times the win at that tier, paid on the last round.
5. ARDS: the time (field average x 1.15) and the 5 UK test circuits - confirm? Rec: yes.
6. Replays of a championship round: half pay like other events? Rec: yes; the series bonus once.
7. Assigned seats at the top: what does the team pay for - the car, repairs, or both? Rec: team
   supplies the car and covers repairs; you keep your own cars; rep is at stake.
8. Track day: free of damage cost? Rec: damage still billed (it teaches), no fee, no prize.
9. Build the starter events (step 3) before the missing car batches? Rec: yes; steps 1-4 need no
   new cars; the batches land for step 5.
10. The unlock rep numbers and the ramp bands above: use as a start, tune from the phone test?
    Rec: yes.

## 6. OWNER ANSWERS 12-24 (these override the recommendations above)

1. CHAMPIONSHIPS ARE FIXED EVENTS: e.g. amateurs in cheap hatches around one UK circuit, or a
   championship of that around a few tracks; the same again for other car brackets with a
   different mix of tracks and track lengths. DRIVER BEHAVIOUR is set PER EVENT by what the event
   is meant to be (locals, aggressive, pros, amateurs, or mixes across the grid) - on top of the
   story difficulty, and still a gradient through the career so things slowly get harder.
2. ENTRY FEE once for the series; prize money still paid per race.
3. MANY EVENTS OPEN AT ONCE, none compulsory; if you don't own a suitable car, come back later
   when you can afford one.
4. CHAMPIONSHIP BONUS yes (1.5 x a win at that tier, on the last round); sponsors pay a
   championship bonus too.
5. ARDS: field average x 1.15 OK; maybe 3 test circuits rather than 5.
6. NEXT SEASON (a re-run of an event you already raced and accepted): prize money about 50 %;
   rep from an event is claimed ONCE - on a re-run only a small rep gain, and only if you place
   better than before.
7. TEAM SEATS: you don't buy the car, but you still pay repairs. After championships/events teams
   offer their cars slightly cheap as DIRECT OFFERS to you; other teams' cars also show up on
   the Flogger and other selling platforms (more platforms to build).
8. TRACK DAYS bill damage; no fee, no prize.
9. Starter events before the missing car batches: OK.
10. Unlock rep numbers: re-asked in plain words.
11. UNLOCK LADDER (owner 12-24, replaces the rep numbers in section 3): ANY REP highway runs and
    street races (street races scale with rep - late on GT/F1/expensive cars you must own).
    0 rep track days, grass track, small hill climbs, ADVANCED licence. 20 rep the ARDS licence
    test; ARDS opens road-car circuit championships (many) and CLUB rallycross (really low-powered cars on some rallycross tracks; 300 = larger and faster road cars; 400-500 = actual rallycross cars).
    100 bigger hill climbs, more club tracks and cars (championships asking for cars you could not
    afford on day one). 150 local rallies. 300 proper rallies and rallycross. 400-500 higher
    rallycross, national rallies, touring cars; GT from 500; Pikes Peak around 500 or a bit after.
    600-800 WRC and Dakar. 800-1000 F1, more Dakar, full WRC championships, high-end track races
    in seriously tuned road cars. Pad out hill climbs, tracks and maybe cars for the progression.
12. EVENTS TABLE ANSWERS (owner 12-24, on docs/specs/story-events-table.md section 7):
    ARDS TEST CAR: not your own car - you are GIVEN a sporty car above what you can afford,
    mid-to-high range, one you won't drive for a while (a fast parody saloon/coupe); maybe a small
    hire fee on the day or per track (to confirm). SEASON 2 FEE: half. BRACKETS: slightly wider car
    brackets, ideally 7-20 car grids, especially early (more cars = less likely to come last).
    HILL CLIMBS work like rally events: rivals' cars appear on the hill ahead of you if they
    started ahead (as Test mode hill climbs and rallies do now), placed by time against that field,
    so prizes and rep work as normal. CAREER FEEL: for about the first 20 races you are a little
    underpowered - your first cars are stock or sub-stock, the rivals stock or with some upgrades
    (game/aiupgrades.ts within the event's spec) - so you feel the progression as you upgrade.
