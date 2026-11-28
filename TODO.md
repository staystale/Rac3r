# RAC3R - open work

Only what still needs looking at: what is on the phone now, what is being built, what is open.
Finished work (passed, defaulted, dropped, superseded, with its measured numbers and the owner's
verdicts) is in `TODO-DONE.md` and git; the owner's rules, decisions and lessons are in `NOTES.md`.

## 1. UNDER TEST (on the phone now)

The live list is `src/core/fixes.ts` FIX (a switch there = under test) and `src/testlist.ts`. Each
build's full record (what was built, every number) is in `TODO-DONE.md` under its round.

The 11-11 round (14 entries, 11 switches) passed 11-12, and the performance round (carcache,
carcull, the texture warm-up) and the stadium crossovers passed 11-12 ("mostly pass"), their
records in `TODO-DONE.md` (PASSED 11-12). ?underskin (the damage look), ?carparts (steps 1-6:
each car's own crash parts) and ?carshade (every closed car shaded) PASSED 11-17, the default
(TODO-DONE, PASSED 11-17, THE PASS BATCH 4). ?dmgmore (the rolled cars, dragging) PASSED 11-17, the default (TODO-DONE, PASSED 11-17, MORE DAMAGE).
?dmgmore2, ?marktrack, ?scanyah (the tractor) and ?tipping PASSED 11-17, the default (TODO-DONE). On the phone
now: nothing until the Scanyah trailer (?trailer) lands.
?resetclean (bugs 1 + 2, the reset) and ?lamps (bug 5, the headlights) PASSED 11-21, the
default (TODO-DONE, PASSED 11-21, RESET CLEAN AND LAMPS).
?trailer, ?boxhold and ?gridlen PASSED 11-21, the default (TODO-DONE, PASSED 11-21, THE
TRAILER, BOXHOLD, GRIDLEN).
?fpshud, ?marksage (tyre marks on big levels), ?blighty and ?flagfix PASSED 11-21, the default (TODO-DONE,
PASSED 11-21, FPS ROW, MARKS, BLIGHTY, THE FLAG).
(Their records: TODO-DONE, PASSED 11-17, THE TRACTOR AND THE TWO-WHEEL STATE; and MORE DAMAGE 2 AND
MARK TRACK.)
?pitlanes, ?aispeed, ?aiexit, ?aipedals and Spikes Peak (?spikespeak, ?spikeshort, ?spikemarks,
?spikestones, ?spikerocks, ?spikescree, ?spikeshadow, ?spikehaze) PASSED 11-29, the default (TODO-DONE,
PASSED 11-29).
?beached, ?nitrousnook, ?nnarmco, ?limiters, ?cooldown, ?pitmouth, ?crossovercross (the racing; its
tunnel look passed later, ?tunnelskew), ?reachskip and ?driftbrake PASSED 11-29, the default
(TODO-DONE, PASSED 11-29 (second batch)).
?resetdriven, ?resetfollow, ?fuel, ?fuelstart and car batch 2's last seven (?novice, ?gulfmk2,
?escourt, ?silica, ?sierrah, ?pugoat205, ?cinq) PASSED 11-29, the default (TODO-DONE, PASSED
11-29 (fourth batch)).
?nanguard (the highway freeze) PASSED 11-29, the default (TODO-DONE, PASSED 11-29 (fifth
batch)).
?drycoats (dry days stay dry), ?hillgrade and ?hillflat (the climbing highway, its ground flat
across), ?flowtraffic and ?wallmoves (the highway racers' flow and their FLASH at a traffic wall)
PASSED 11-29, the default (TODO-DONE, PASSED 11-29 (sixth batch)).
?looseline (the loose-ground line by skill, replacing ?pbzline) and ?shelsley (Shelsley Squalls)
PASSED 11-29, the default (TODO-DONE, PASSED 11-29 (seventh batch)).
?tunnelskew (every tunnel portal cut to its crossing) PASSED 11-29, the default (TODO-DONE, PASSED
11-29 (eighth batch)).
?debrisgrid, ?venuegrid, ?prescot, ?shelsleywoods, ?stonesolid and Spikes Peak's drops (?spikedrops,
?dropblend, ?dropdepth, ?droplip, ?dropstreaks, ?dropposts) PASSED 11-28, the default (TODO-DONE,
PASSED 11-28, DEBRIS GRID ...). ?understeer and ?pitentry passed too (Worker A defaults them).

## 2. BEING BUILT

- THE COOL-DOWN LAP, PLAIN (owner 11-30: "AI on the celebration lap do some strange things. They
  should just follow their normal behaviour, just slower"): ?cooldownplain - a finished AI car is
  its normal driver under a speed cap easing to ~72 km/h, not held to a 0.35 throttle.
  MEASURED: (tools/scratch/_cooltrace.mjs: the real game, 6 AI, 1 lap, the player slow; per car
  after its flag) Knobhill RX: two pairs ran within 6 m of each other 26-27 s of 90 -> 0, the
  held throttle crawling out of the slow corners at 28-34 km/h with the plan at 86-113 -> gone,
  under 40 km/h 7.5-12.8 -> 6.8-8.3 s a car, one car 1.6 m over an edge at 30 km/h; Thruston and
  Brands Snatch alike before and after (68-69 -> 70 km/h, no bunching, off 0-0.8 s), the brake
  on longer (Thruston 2-3 -> 5-6 s: it brakes to the easing cap where it coasted). A rally stage
  takes a finished car off the road 3 s after the flag, so it has no cool-down to change.
- AI PIT TIMING AS THE JOKER'S (owner 11-30: "AI cars queue into the pit lane and all of them go
  in after the first lap ... They should take it the same way the Joker lane is taken, where it's
  done tactically / randomly a bit, rather than all together"; the start fuel following the plan
  approved): ?pittiming - each AI's stop lap drawn with the joker's spread (ai/driverJoker.ts
  spreadLap, the joker's own plan unchanged) over lap 1 to the last but one, at the grid; a lap
  early on the joker's tactics (jokerThreats: stuck behind a car, or a rival close behind that has
  stopped); its start fuel in a fuel race to that lap and the last chance's 2.3 laps, half a lap
  short of the race (game/fuel.ts fillForRace); wear, damage and the 2.3-lap fuel safety as they
  were; your fuel unchanged. CAUSE: the compulsory stop drawn from lap 2 to the last but one (a 3-lap
  race: all lap 2), and in a fuel race every car started on half the race's fuel and a lap, so the
  2.3-lap last chance fell on one lap for all (4 laps: lap 1). MEASURED (the real game, the PC,
  4 seeded 20-AI runs a setting, ?pitstuck alone / + ?pitpick / + ?pittiming): 3 laps - stops by lap all
  lap 2 / all lap 2 / lap 1 43, lap 2 35; missed 13 / 5 / 1; longest queue 17 / 16 / 11 cars (mean 13.3 /
  12.5 / 9.3); held still on the lane 516 / 142 / 60 car-s; contacts entry / lane / exit 18/99/17,
  36/127/36, 69/19/34. 5 laps (a fuel race) - all but 12 on lap 2 / all lap 2 / laps 1-4 20, 22, 33, 4;
  missed 0; longest queue 13 / 12 / 9 (mean 10.5 / 10.5 / 6.8); held still 251 / 112 / 16 car-s; contacts
  57/138/20, 23/41/33, 46/21/76. No car ran dry. Seen: more contacts at the entry (3 laps) and exit (5
  laps) with stops on lap 1, the field packed; 2 cars pitted on their first pass. Off: simhash SAME.
- THE RWD CLIMBS (owner 11-30, the diagnosis's fixes 1-3, each its own switch; fix 4 dropped, the
  run-up later only if still needed; Shelsley and Spikes Peak left as they are). ?gravelwear (worn
  sand on a gravel bed is a thin layer: grip half way to gravel, gravel's plough), ?gravelspin (a
  spinning tyre on gravel / dirt keeps 0.9 of its peak, not 0.70); ?climbwatch (the AI stuck
  watches count 0.3 m of climb as getting on) built in 3a88d763 and dropped. MEASURED (seeded; tools/scratch/_hillpull.mjs WORN=0.4,
  m in 6 s from still, 8 seeds; aifieldcheck and tools/scratch/_aifieldgame.mjs - the game's own
  watches - Sweaty Lamb, 6 AI, 3 laps, 4 seeds): _hillpull Escourt at 1070 m off 0.8 / gravelwear
  7.0 / gravelspin 2.1 / both 11.7 m, the 205 at 822 m 2.1 / 14.1 / 2.9 / 20.3; aifieldcheck put-backs
  Escourt 2280 / 368 / 1317 / both 9, Volvoh 240 2421 / 44 / 1179 / 7; the game's watches Escourt
  849 / 32 / 564 / 14, ?climbwatch alone 892 (Volvoh 910 -> 1045): ?climbwatch no better, DROPPED.
  SIDE EFFECT (a question for the owner): the worn patches brake longer than deep sand did (80 km/h
  stop, Escourt 49 -> 57 m), and the AI runs well off more often - WRZ 27 -> 48 (gravelwear), the
  037 93 -> 155 / 131 (gravelwear / gravelspin), the same 72 laps. Player feel: see the round.
- THE PIT BOX CHOSEN ON ENTERING THE LANE (owner 11-30: "Maybe just assign a car a different spot if
  there's a car in a box next to it. Not a fixed pit stop location: it's generated upon entering the
  pit and decides where to pit you based on what's free"; "smoothly rather than exactly"; plan A
  approved "Okay A now, B later"): ?pitpick - no fixed box: on entering the lane every car (the AI
  at the turn in, you on the lane) takes the free box FURTHEST along it with both neighbours free
  (then one, then any) and holds it until it leaves the lane, a put-back or a restart
  (world/pitpick.ts); your box is marked only from then on (orange, the arrows, the minimap dot),
  your easy 30 % share kept; the AI is stopped NEAR ENOUGH (0.6 of what of its footprint fits in the
  box, ai/driverPitPick.ts), braking for its box within 0.9 m of its middle across, and one rolling
  past its box takes the next free one on; a car pulling out also waits for one coming to a box
  beyond it (the laneComing safety net). CAUSE (11-30, _pitaicheck MISSTRACE, 20 AI, 3 laps, ?pitstuck,
  Sillystone x 2 seeds, Brands, Moanaco): 9 failed stops in 80 - 5 a car pulling out of the box
  before yours across your turn in, 1 your box half taken, 1 crossing too far behind a car turning
  into the next box (Moanaco's boxes 4 m apart), 1 a STAYED put-back held short, 1 a crash.
  MEASURED (round258, the same 4 seeded runs, off -> on): the real game (the PC, _pitaicheck MISSTRACE)
  stops made 67 -> 75 of 80, boxes missed 10 -> 2 (Sillystone 19 -> 20 and 16 -> 19, Brands 16 -> 18,
  Moanaco 16 -> 18); node (_pitainode PITPICK=1 GAMESTUCK=1) 66 -> 73 of 80. Left with it on: two STAYED
  put-backs held short in Brands' lane, crash put-backs, 2 boxes missed. Your box (_pitpickshots): none
  marked before the lane, given and marked as you enter it (the furthest free, box 20 alone on the lane).
  Off: simhash SAME, the real game's Brands pit race identical to round258.
- CAR BATCH 3, RALLY (owner-approved 11-29; the class plan's tables, scratch research marked
  sourced / estimate): eleven rally cars, each behind its own switch (newcars4.ts, painters in
  render/newcarlooks6.ts), no traffic share, the interim subclasses until ?classes2. HALF 2 BUILT:
  ?pumah (Ford Puma S1600), ?meggarn (Renault Megane Maxi), ?coupay (Hyundai Coupe Kit), ?flabia
  (Skoda Fabia R5), ?delta (Lancia Delta HF Integrale Evo, Group A), ?lunchia037 (Lancia 037 Evo
  2). MEASURED (tools/carstats.mjs; finals DERIVED to a published or the class's top where none):
  Puma 199 km/h, 0-100 6.3 s; Megane 240, 4.7 (published 240); Coupe 212, 5.0; Fabia 199, 3.9
  (~200); Delta 229, 3.6 (its sourced ratios); 037 177, 3.8 (~175, lanciarally037.com's ratios).
  partcheck, tyrecheck all OK; newcar.mjs --no-browser (aifieldcheck Thruston and Sweaty Lamb, 6
  AI, 3 laps): no put-backs, 0-3 incidents. HALF 1 BUILT: ?sixcento (Fiat Seicento Kit Car), ?sharade
  (Daihatsu Charade GTti, Group A; its rally power not found: 90 kW EST), ?adumb (Opel Adam R2),
  ?pugoat208 (Peugeot 208 Rally4), ?swiff (Suzuki Swift S1600); no gear ratios found for any - the
  class's typical sets and finals DERIVED to its top: Seicento 174 km/h, 0-100 7.8 s; Charade 179,
  8.0; Adam 188, 6.5; 208 189, 5.8; Swift 194, 6.2. CLASSES (?classes2, src/carclass.ts, each car in
  only while its switch is on): Rally up to 1.2 L (Mikra, Seicento, Charade), Kit car 1.5-1.6 L
  (Saxo, Puma, Swift), Kit car 2.0 L (306 Maxi, Megane, Coupe), a new Rally4 / R2 (Adam, 208), a new
  4WD turbo (Fabia, Delta), Group B (Kwattro, 037); classcheck and classcheck --grid clean, on (78
  cars) and off (67).
- AI ON A PIT STOP PUT BACK (owner 11-29: "Ai stopping for pit stops seem to reset where they stop n
  it seems like they are stuck"; keep the stuck checks for a real crash in the lane): ?pitstuck -
  on its visit to the pit lane (driving the lane's branch and on the lane itself, turn-in to the
  lane's end: game/aistuck.ts onPlannedStop) the BEACHED and NO PROGRESS watches do not run and no
  box time carries out; STAYED still does, but a car waiting close behind another car on its visit
  counts as queued (pitQueued; not two cars nose to nose). CAUSE (node with the game's own
  watches, tools/scratch/_pitainode.mjs GAMESTUCK=1; the real game, _pitaicheck PITTRACE=1):
  crossing into its box at 10-14 km/h (under CRAWL_MS, off the lap's road) a car's BEACHED watch
  ran out 2-17 m short of its box - put back before the pit entrance, the stop missed, again next
  lap. MEASURED, the real game (5 AI, 4 laps, seed 1), off -> on: Sillystone stops 1 -> 5 of 5,
  put-backs from the pit lane 9 -> 0; Moanaco 4 -> 5 of 5, 4 -> 0 (one STAYED behind a car turning
  into its box before the queue rule); Sillystone in rain 5 of 5, 0; Brands the same either way.
  20 AI at Sillystone (3 laps): 16 of 20 stop, no stuck-watch put-backs on the lane (one crash
  put-back; three stops missed held up behind cars in the full lane - its driving, not the
  watches). Node (Moanaco / Sillystone / Dieatona / Snotterton x 2 seeds, 5 AI, 3 laps): stops
  11 -> 37 of 40, put-backs from the pit lane 25 -> 0. Forced in the lane (Brands, Sillystone):
  wedged -> STAYED 6.0 s, turned round -> STAYED 6.0 s, off the lane -> BEACHED 4.0 s - still put
  back. Off: simhash SAME, the real game's Brands pit race the same line for line as the base.
- RESETS ONLY ONTO ROAD DRIVEN (?resetdriven, ?resetfollow and its Monaco fix): PASSED 11-29 (owner
  on round234: "Reset and all fuel pass / Car batch 2 pass"), the default (TODO-DONE, PASSED 11-29
  (fourth batch)).
- THE FUEL GAUGE, OPTION B: PASSED 11-29 (TODO-DONE).
- DRY DAYS STAY DRY (?drycoats) and THE CLIMBING HIGHWAY'S STUTTER (?hillflat): PASSED 11-29
  (owner on round242: "Stutter wasn't seen either / Dry pass too"), the default (TODO-DONE,
  PASSED 11-29 (sixth batch)); ?hillgrade, the climbing highway itself, PASSED with them (owner:
  "Yes all").
- THE HIGHWAY FREEZE (?nanguard): PASSED 11-29 (owner on round237: "Ok freeze fix works"), the
  default (TODO-DONE, PASSED 11-29 (fifth batch)).
- HIGHWAY RACERS FLOW THROUGH THE TRAFFIC (?flowtraffic) and THE TRAFFIC WALL'S STEP 1, FLASH
  (?wallmoves): PASSED 11-29 (owner: "Okay racers flashing pass"; "Yes all"), the default
  (TODO-DONE, PASSED 11-29 (sixth batch)). The wall moves' next steps (the hard shoulder,
  squeeze, nudge) each get a new switch of their own (Worker C); ?wallmoves is gone.
- THE LOOSE-GROUND LINE (?looseline, replacing ?pbzline): PASSED 11-29, the default (TODO-DONE,
  PASSED 11-29 (seventh batch)).
- CAR CLASSES BY TYPE AND ENGINE BAND (?classes2; owner 11-29 on the plan: "plan 2 sounds much
  better now"): BUILT, to test. src/carclass.ts CAR_CLASSES: a class = family + TYPE + BAND (two
  fields); bands up to 1.2 L | 1.3-1.4 | 1.5-1.6 | 1.7-1.9 | 2.0 | over 2.0, a Sport tier where one
  size holds two kinds of car; turbos / electric by pace; strict types (trucks with trucks). VS AI
  (AI cars = CLASS) deals only from your class, a one-car class a one-make field (game/grid.ts
  aiCarIds); the garage's CLASS line and TYPE filter use it. The Subaroo WRZ is a road saloon
  there (owner: its rally spec comes by upgrades); tyres, fuel and pits still read the roster cls.
  MEASURED (tools/classcheck.mjs --grid): 45 classes, every car in exactly one; 67 cars x 19 AI
  dealt, 0 outside the class (switch off: 715 of 1273); 43 classes under 4 cars, 32 one-make. Off
  SAME. ON PASS: the rows' sub and CLASSES' subs go, the table is the one class system.
  NEXT (owner's order): pad the thin classes - batch 3 RALLY, 4 RALLYCROSS, 5 BEGINNERS (the
  candidates and parody names: the approved plan, with the foreman); NO REPEATS: the 205
  T16 and the Escort RS Cosworth dropped; Hoonigan's pink 911 its own car for a later batch.
  BATCH 4 RALLYCROSS BUILT (Worker F, 11-29), each behind its own switch (newcars5.ts,
  render/rxcarlooks.ts; the specs: research-batch4.md in the cars folder): the Ordi Ess1 RX
  Kwattro (?s1rx), Citrone DeeEss3 RX (?ds3rx), Volvoh See30 RX (?c30rx) - RX / Supercar with the
  Fiester RX; the Citrone See2 (?c2s16), Larder Kalina (?kalina), Fyat Puntoh (?puntos16) - RX /
  Super 1600; the Olsbugs RX Lite (?rxlite) - RX Lites, one-make; the Volvoh 240 (?folk240), Sarb
  900 (?folk900), Volvoh 740 (?folk740) Folkrace - the beginner RX. On the phone next.
  BATCH 5 BEGINNERS BUILT (Worker F, 11-29), each behind its own switch and in the traffic at its
  real UK share (newcars6.ts, render/beginnerlooks.ts; the specs: research-batch5.md): the
  Citrone Too-See-Vee (?twocv), Fyat 126 (?fyat126), Trabunt 601 (?trabunt) - Hatch up to 1.2 L
  City, a new tier; the Fjord Kar (?kar), Honder Jass (?jass), Darcia Sandyro (?sandyro) - Hatch
  1.3-1.4 L; the Kiya Seed (?kiyaseed), Madza Free (?madzafree) - Hatch 1.5-1.6 L; the Suzooki
  Capuchino (?capuchino), Honder Beet (?beet), Dyehatsu Copenn (?copenn) - Sports up to 1.2 L,
  new (the kei roadsters); the Suzooki Jimminy (?jimminy) - OFF-ROAD / 4x4. On the phone next.
- THE HIGHWAY RACERS' NEAR-SIDE OPTIONS (owner 11-29: "hard shoulder as option if the road is
  blocked / slip roads or off road slightly even"; 11-30: "but only really do so if the road ahead
  is full of traffic", every road type): ?wallshoulder (ai/sideRoom.ts, ai/wallShoulder.ts) - the
  hard shoulder, a slip road running beside, the verge (one side's wheels on the grass) in the gap
  picker's room ONLY WITH THE ROAD FULL (v3: every line across the usual room has a traffic car
  beside me or ahead within my reading 2 m/s slower; an oncoming one counts) or already on it;
  priced 100 x (1.5 - risk) on tarmac, 200 x (1.5 - risk) x (1.5 - skill) on grass; from the lane
  beside it, clear 60 m ahead, a car moving over never undertaken, a standing car where it ends;
  not in a start. BUILT, on the owner's link to judge.
  MEASURED (tools/scratch/_flowcheck.mjs, 5 AI, traffic 1.5, 120 s, 16 seeds a side, seeded; the
  PC and the laptop give the same numbers): racers km/h (se) / racer-traffic touches a run / an
  option picked, % of racers' driving (the most one racer):
    motorway  off 113.7 (3.3) / 13.6;  v2 109.8 (1.5) / 16.6 / 1.7 % (14 %);  v3 113.0 (3.0) / 13.7 /
              0.2 % (3 %)
    dual      off 104.3 (3.4) / 16.9;  v2  98.0 (2.1) / 21.0 / 2.1 % (12 %);  v3 102.7 (2.0) / 15.9 /
              1.0 % (7 %)
    single    off 111.3 (2.4) /  8.3;  v2 111.8 (3.6) /  9.7 / 1.0 % (11 %);  v3 111.8 (3.3) / 10.0 /
              0.9 % (16 %)
  v2's dual 12 -> 29.5 touches was 4 seeds' noise (16: 16.9 -> 21.0). Off the tarmac anyway (the
  road's own frame, the switch off): dual 5.3 %, single 15.5 % of racers' driving (one racer 43 %)
  - going wide round crawling cars and the twisty road's line, not the options. Switch off SAME
  (simhash highway runs); on: every circuit, stage, crash and cones run SAME.
- THE OWNER'S LIST OF 11-21 ("digest and fit into the todo ... discuss anything needed before
  actioning"; each item gets a brief plan / the cause before any build, behind its own switch):
  BUGS
  1. RESET STUCK: after a reset the car sometimes cannot pull away - not the slippery-ground case
     (that is fine) - find it.
  2. RESET ROLLED: a reset sometimes leaves the car upside down, or keeps its momentum, after a crash.
     PASSED 11-21 (?resetclean), the default (TODO-DONE, PASSED 11-21, RESET CLEAN AND LAMPS).
  3. NO CHEQUERED FLAG at the finish (seen at Angle Sleezy); every AI race must have a finish.
     PASSED 11-21 (?flagfix), the default (TODO-DONE, PASSED 11-21, ... THE FLAG).
  4. TYRE MARKS CUT OFF in straight lines on one surface (Snoozuka, a couple of turns before the
     tunnel; other tracks too) - a ground-tile edge?
     PASSED 11-21 (?marksage), the default (TODO-DONE, PASSED 11-21, ... THE FLAG).
  5. HEADLIGHT GLOW drawn behind the lamp, on the car's own body: each car's lamps light only what
     a real one would, with their own shape and reach.
     PASSED 11-21 (?lamps), the default (TODO-DONE, PASSED 11-21, RESET CLEAN AND LAMPS).
  6. PEMBREEZY AI: odd behaviour - put back whatever the earlier "fix" changed so it drives like
     every other level; check the line for kinks, queuing, braking on straights (suspect: the
     brake-and-steer-to-avoid rule, to tune with the rest of the AI).
  AI (one phase, the AI rework / tune - 3e's case with it; ?pbzline's place taken by ?looseline,
  PASSED 11-29)
  7. THE AI WAITS behind traffic and the police dodge traffic better than racers - find the bug
     (fixes went in before); explain to the owner how the AI looks ahead; make it aware of other
     racers, traffic, police and angry (aggro) cars.
  8. TRAFFIC DODGES RACERS too, gently, by its drivers' skill.
  9. TUNE THE AI with the skill sliders across a range of levels: few crashes (not none), faster
     laps, real racing (rubbing, overtakes, the field moving - not a parade), first corners not
     chaos; fast cars in big packs on tight first corners crash too much now. OWNER 11-21: first-
     corner contact is OK but like real racing, not a pile-up every time; cars behind a crash weave
     and avoid it well and only sometimes add to it.
     THE OWNER'S TESTS FOR THE TUNE (11-21: "it should be possible to test and prove"), measured
     before / after on many levels, seeded, on the PC: (a) FASTER lap times; (b) crashes - mostly
     small, now and then a big one, not a pile-up every race; (c) NO random braking halfway down a
     straight (a per-car brake / lift trace on straights: zero without a real reason); (d) cars do
     not want to touch but are happy to run close (contacts down, close-running time up).
     OWNER 11-21: "we ideally want to TUNE our racer AI not change it - but do what's needed, discuss
     first as always": the sliders / numbers first; a code change only where a bug needs it, planned first.
     THE TUNE PLAN, owner yes 11-21 (?aitune, Worker A): K_BRAKE up on tarmac AND loose ("let the ai
     drivers correct" - no slow loose driving, no odd surface changes); the pedal feed-forward if
     dabbing stays; followers copy the leader's braking but still race; pile-ups by better dodging
     (faster reactions / prediction), NOT lower aggression; close-running clearance; the "why held"
     trace on the highway AND circuits. ONE BASE AI, highway-only tweaks only where essential.
     PASSED 11-22, the default (TODO-DONE, PASSED 11-22, THE AI TUNE): shared hazard awareness, the
     soft return, the steady brake pedal, the gap picker on the highway; ?aitune and ?gapcommit
     dropped; the reverse only when truly stuck - and out with room, sooner (REVERSE OUT WITH
     ROOM passed 11-22, TODO-DONE). Contact costs by kind (?contactcost) dropped 11-22;
     the slider sweep not run (owner 11-22: "I can test, no need for heavy tests atm"). GO ROUND
     EARLIER AND WIDER PASSED 11-22, the default (TODO-DONE, PASSED 11-22, GO ROUND EARLIER AND
     WIDER).
  10. ROLLING STARTS: after the GREEN the cars still move a bit uniform, as a block - each should
     race its own line from the green (owner 11-21: b). PASSED 11-21, the default (TODO-DONE,
     PASSED 11-21, THE ROLLING GREEN AND THE HIGHWAY FAN): each AI's own reaction at the green, a
     few jumping it, the start phase from the release; the highway start's slide to one lane fixed.
  11. AI HANDBRAKE use; drifting later (drift modes / tracks / events).
  FEATURES
  12. FLASHING: PASSED 11-21 (?lampflash), the default (TODO-DONE, PASSED 11-21, TRAILHEAL,
     CABGLASS, LAMPFLASH).
  13. FPS counter as a HUD-list toggle.
     PASSED 11-21 (?fpshud), the default (TODO-DONE, PASSED 11-21, ... THE FLAG).
  14. CAMERA SHAKE in crashes: it already exists (owner 11-21: "there is but it's ok let's leave it
     for now"; it may have changed since the camera keeps the player's car clear of the HUD). Parked.
  15. HIGHWAY: a city theme, Stockholm - PASSED 11-22 (?stockholm, ?keepright), the default
     (TODO-DONE, PASSED 11-22, GETAWAY STOCKHOLM, KEEP RIGHT, POLICE BY SCENERY).

- THE 11-16 QUEUE (every item owner-approved after a brief plan; details in each worker's TODO
  entry as it lands):
  - THE SCANYAH TRAILER (Worker A's joint, finished by Worker C), ?boxhold and ?gridlen PASSED
    11-21, the default (TODO-DONE, PASSED 11-21, THE TRAILER, BOXHOLD, GRIDLEN). Later trailer types:
    a flatbed with visible cargo first (owner: "I don't mind").
  - WORKER B (paused): damage items 4 and 3 passed 11-17, the default. Blighty Park
    RX and the Outer circuit: finished by Worker C 11-21 behind ?blighty=1 (3b below).
  - PIT STOPS (item 16 below): steps 1-2 PASSED 11-22, the default (TODO-DONE); step 3, FUEL,
    PASSED 11-29, the default (TODO-DONE). ?looseline (replacing ?pbzline) and ?driftbrake PASSED
    11-29. ?siren for the sound pass.

- SPEED, NEXT (owner 11-14 on PERFPASS: "Still seems to drop slightly at times / starting levels
  seems to drop / be slow"; "Pass, fix drops next"). From the phone reports (11-14, ?report=1):
  - LEVEL STARTS: the first ~5 s hold several 150-370 ms frames (Spa 25 of them): the ground and
    pictures made while driving. The LOADING SCREEN (below) does that work before the start.
  - THE FLY-IN (foreman, laptop CPU x4, tools/scratch/_flyprof.mjs, Spa): most of a fly-in frame
    is drawing every prop and loose object one by one (zoomed out: Spa's 8 000 trees and 3 329
    cones each frame; drawProps 1.76 s, drawCones 1.03 s of 4.55 s drawing), not the whole-level
    picture. See SMOOTH FLY-IN.
  - IN RACE: 0.3-0.6 % slow frames, nearly all ZOOMED OUT while new ground tiles go to the GPU.
    Measure first, then spread the uploads over frames (or paint ahead), behind its own switch.
    READ FROM THE REPORTS (foreman, 11-14 14:00-18:00, the owner's phone, 118 674 in-race frames
    after each run's first 600, the fly-ins and the phone's sleeps left out): 473 slow (0.40 %),
    329 of them 26-35 ms (one refresh missed); 72 over 50 ms (one in ~1 650 frames, ~27 s): our
    JS 32, GPU uploads 13, tiles 3, none of those 24. The one real cluster: YAS MARINA (night,
    heavy rain) - six frames of 81-299 ms DRAW (sim 5-15 ms, 2-3 uploads); Le Manky two of 39 ms
    draw. Next: what that Yas Marina draw is (night + rain + zoom), before any change.
  - MENU TAPS: the track lists' lengths and the rally stages' thumbnails PASSED 11-14 (TODO-DONE).

- THE LOADING SCREEN, THE RESTART FIX, THE SMOOTH FLY-IN and THE NIGHT FLY-IN: PASSED 11-14
  (TODO-DONE). Next on it: a LOADING BAR AT THE FIRST PAGE LOAD (owner 11-14: "There's no loading
  bar when the game first loads"): the same panel and bar from the page's first paint (index.html,
  before the code runs), filling as the code, fonts and menu thumbnails load, the blue flash, then
  the menu; behind its own switch.
- BOOT BAR (owner 11-14: "There's no loading bar when the game first loads"): PASSED 11-15 with
  the logo, the default (TODO-DONE).
- LOGO FADE (owner 11-15: no "cheap version of the logo first"): PASSED 11-15, the default
  (TODO-DONE). The test tools (navigator.webdriver) get no boot bar: they click to start at once.

- PASSED 11-15, now the default (TODO-DONE): the forest stage's build leak (and Croughed RX's
  bales), WANTED LEVEL LOST, the weather's notices on MOBILE only, the menu race's NaN, the RX
  walkthrough line. FROM IT (owner 11-15: "Seems ok yes"): the AI's wide-window read with a negative
  clock and a recovery that does not clear a NaN tyre wear - BUILT as plain guards, passed 11-15 with stopped-car avoidance
  (3a2 item 10 below).
- THE JOKER LINE ON ITS OWN ROW: PASSED 11-15, the default (TODO-DONE).
- THE AI EXTRAS (owner passed the list 11-15 morning; JOB 2, one switch each):
  2a. THE AI'S OWN PUT-BACKS BY YOUR RESET'S RULES (bug 4 Q8): BUILT behind the AI crash put-back rule (passed 11-15, the default)
  (FIX.aireset, game/ai.ts; testlist 'aireset'): a rolled AI once still and a too-injured one after
  its pause are put back as the stuck put-back is - from where it last was on the road but never
  ahead of where it is, the next spot 6 m further back while a racer is on it; on the endless road
  the hard-shoulder spot stepped back until clear of every car (you, racers, traffic). MEASURED
  (tools/scratch/_aiputback.mjs, the real game: an AI 30 m back down the run-off from its last spot
  on the road, its injury pause ended; then with that put-back's spot taken by another AI): off -
  put back 24-25.5 m AHEAD of where it was on Thruston, Knobhill RX and a forest stage, onto the
  other AI on Knobhill RX and the stage; on - 4.5-5.9 m behind, and 10.5-11.6 m behind with the spot
  taken, on no car. The endless road (twisty): a racer on the spot - on no car either way (the old
  spot already steps past racers; the traffic is the new part). In the field (tools/scratch/
  _stuckai.mjs, 180 s, seeds 1 and 2, Thruston / Brands / Knobhill RX / a stage / the twisty and
  the motorway): roll and injury put-backs 15 off, 16 on; ahead 0 / 0; onto a car 2 (the twisty)
  / 0; the stuck put-backs as before (98 / 93).
- THE GROUND AT THE ZOOM'S DENSITY + THE PC LOADING DRAW-IN, and THE HIGHWAY OFF-ROAD JERK:
  PASSED 11-15, the default (TODO-DONE).
- THE FRAME-DROP HUNT, PREP: ?gpustat=1 PASSED 11-16, the default with every ?report=1
  (TODO-DONE). The phone's numbers decide what next; nothing is changed yet.

## 3. OPEN, IN THE OWNER'S ORDER

THE ROAD TO THE FINISHED PRODUCT (owner 11-22: "that's about right"): 1 ghost + accolades (PASSED
11-22: TODO-DONE, PASSED 11-22, GHOST CARS AND ACCOLADES), the stage fixes, SPIKES PEAK; 2 PIT STOPS; 3 LOADING + PERFORMANCE (a steady 60 fps: the catch-up spike PASSED 11-22, TODO-DONE; the wins 2-6 to
measure); 4 the new
rallycross tracks + Old Wobbly; 4b 40 MORE CARS (owner 11-22: "before sound and story so it's padded
out and ready", in batches of 10; NO REPEATED CARS - a race / rally / RX / Dakar version is the road car
UPGRADED to that spec, not a second car; the EXISTING PAIRS - Saxo VTR / Saxo Max, Clio RS 200 / Clio Cup,
Fiesta / Fiesta RX and any others - MERGE into one car with upgrade paths when the upgrade system comes); 5 SOUND + SETTINGS (G); 6 UPGRADES + GARAGE + STORY (H, the plan
discussed with the owner first, any time); 7 the CHAMPIONSHIPS (3c). Then MULTIPLAYER (I).
Foreman's rough estimate 11-22: 6-8 weeks at the current pace.

- PARKING CONTROLLER (B, LATER - owner 11-30 "Okay A now, B later"; plan it with the owner before
  building): its own module (beside the pit stop and the drive-out, sharing ai/revRoom.ts's room
  read) - a target position AND heading with a tolerance, short forward and reverse arcs (a 2-3 move
  reverse-in), crawl control (~1-2 m/s), a read of the room round the spot (props, walls, cars - today
  the AI only reads along the road ahead), give up and retry. For: AI cars in car parks (looks),
  parking examples, then harder parking scenarios; the PARKING exercises and PARK-ON-THE-TRAILER
  events (docs/specs/levels-events.md). Today's low-speed control: forwards along a path only; the
  only reverse is the stuck drive-out (ai/driveOut.ts: 1-3 s back, the wheel turned, 3 tries).

### 3a. The owner's list (11-10: "Add this to the todo and work thru it logically"), round 5

ROUND 5, LOADING AND SPEED:
13. The first load is long, and a circuit loads slower than "I'm able to drive faster than circuits
    even load in an f1" - fix.
14. If a wait cannot be avoided: a loading bar of our cars driving right to left into a traffic jam
    / a wall, crashing and stacking.
15. A performance pass once the list is recorded and its simple parts fixed.
    Owner 11-10: "loading is only if we need it hopefully our performance pass will solve this and
    frame rate dropping below 60 on some tracks with large grids" - so the performance pass FIRST
    (the load times and the big-grid frame rate), the loading bar (14) only if a wait is left.

### 3a2. The owner's list of 11-13 (bugs first, then tracks: "Do all tracks first", then cars)

GO 11-14 (owner: "yes ok to all", "bugs first"): the BUGS (1-10) now, in order, each behind its
own switch; EVERY FIX CHECKED GAME WIDE (owner: "F1 bug jsut f1 cars or all cars make sure fixes
like this get checked game wide / Same for the next"): a car fix on every car, a reset or HUD fix
in every mode (circuit, RX, stage, highway). ITCH.IO: only when ALL these bugs are fixed and
passed, with solid features only (owner: "Only after all bugs").

BUGS (each behind its own switch, measured, then a test link):
1-2. FRONT TYRES and the ROLLED CAR'S SIDE: PASSED 11-14 (TODO-DONE).
1b. BUG 1 CONTINUED, THE FRONT TYRE SMOKE: PASSED 11-15, the default (TODO-DONE).
3. THE HUD COVERS THE PLAYER'S CAR: PASSED 11-15, the default (TODO-DONE).
4. RESETS NEVER AHEAD, NEVER ONTO A CAR, THE POLICE LEFT: PASSED 11-15, the default (TODO-DONE).
5. WRONG WAY ON HIGHWAYS too quick: PASSED 11-15, the default (TODO-DONE).
6. A HIGHWAY RACE WON BY PULLING AWAY while OFF THE ROAD: PASSED 11-15, the default (TODO-DONE).
7-8. ROLLING STARTS HOLD A SPEED and STUCK AI AND TRAFFIC: PASSED 11-15 (TODO-DONE).
9. AI SLOW ON SLIPPERY SURFACES, and the PACE dial: PASSED 11-15, the default (TODO-DONE), the
   live pause-menu dials removed; the AI DRIVERS presets settled (skill +0.10, risk / aggression /
   PACE +0.03 on every difficulty; values and numbers in TODO-DONE). LEFT AS BUILT (no owner
   decision): the MISTAKES THAT SPIN (ai/driverSlide.ts spinChance, spinSteer) - inert in
   practice, 0 spins in 160 runs (the most a car turned from one was 0.66 rad; a spin is 1.22).
10. HIGHWAY AI AND ONCOMING TRAFFIC, and two racers put back onto one spot: PASSED 11-15, the
    default (TODO-DONE).
    STOPPED-CAR AVOIDANCE + THE TWO GUARDS (with the start fix): PASSED 11-15 ("Much better", "Yes"),
    the default (TODO-DONE).
    ROLLING STARTS ON THE SINGLE LANE (owner 11-15: "Rolling start on single lane roads tho seem to
    suffer from the start issue ... It's bad"; "they weave out of oncoming traffic and brake because
    someone weaved and then it gets worse and they don't dodge well enough"): BUILT behind
    the rolling-start fix (passed 11-15, the default) (FIX.rollfix; ai/driverDrive.ts plannedLat, ai/driverTraffic.ts; testlist
    'rollfix'). TRACED (tools/scratch/_rollstop.mjs, a per-car trace at the twisty road's green):
    the racers read the cars from where they MEANT to be across the road before the oncoming car's
    keep-to-your-side clamp, so an oncoming car in its own lane was "in the way" and FOLLOWED - its
    speed, coming at them, made their target -3 to -20 m/s: the field braked to a stop at the green,
    then the stopped-car brake judged the stopped cars and the chain went on. The same start before
    stopped-car avoidance (round57, pre57 worktree): twisty 54 / 55 km/h in the 10 s after the
    green, spread 224 / 252 m; Deaf Valley 58 / 59 km/h, 219 / 243 m - as bad: it was the
    oncoming-car read, not the new brake. FIX: where I mean to be is kept to my side while an
    oncoming car keeps me there; an oncoming car beyond my side's limit is passed, not followed;
    the gap picker's room and the brake's plan never into the other way's lane then; and the
    stopped-car brake: no car counts as stopped through a rolling start's formation and 2 s past
    its green, and "much slower" is under half my own speed (no 5 m/s floor). MEASURED
    (_rollstop, seeds 1 / 2, off / on; 10 s after the green: the car-s judging a stopped car, the
    racers' mean km/h, the field's spread / largest gap; to 60 s: brake events, chained, touches):
    - twisty: judging 10.3 / 10.5 -> 0.0 / 0.3; 54 / 55 -> 95 / 102 km/h; spread 225 / 253 ->
      75 / 189 m (largest gap 210 / 234 -> 36 / 146); brake events 6 / 53 -> 14 / 8, chained 0 /
      1 -> 0 / 0; touches 5 / 8 -> 6 / 1.
    - Deaf Valley (single lane): 8.9 / 5.3 -> 1.0 / 0.5; 58 / 60 -> 90 / 91 km/h; spread 219 /
      249 -> 120 / 173 m; brake events 11 / 21 -> 3 / 11, chained 2 / 0 -> 0 / 1; touches 5 / 3
      -> 4 / 5.
    - dual, motorway, Deaf Valley dual, Naffcar, Dieatona: the start the same (10 s spread and
      speed equal); judging to 60 s dual 1.3 / 34.9 -> 1.2 / 43.5 car-s, motorway 24.4 / 13.2 ->
      11.7 / 11.2, Deaf Valley dual 0 / 17.5 -> 0 / 1.3, Naffcar 13.0 / 30.3 -> 12.5 / 15.6.
    - Stock Car: 106 / 41 brake events (48 / 23 chained) off, 115 / 38 (55 / 21) on, touches
      68 / 44 -> 71 / 43 - unchanged by this; before stopped-car avoidance 69 / 54 touches, the
      same 72 / 74 km/h. Its pile of touches is the oval's own (19 cars in a short bowl).
    STANDING GRIDS AND RUN-INS (the "much slower" change reaches circuits too): _gridstart Brands
    and Knobhill RX seeds 1, 2: 100 m / 250 m times and spreads identical off / on, touches in 30
    s 55 / 33 -> 60 / 32 (Brands), 30 / 52 -> 36 / 53 (Knobhill). _pileups 240 s seeds 1-3:
    Brands touches 291 -> 257, per incident 2.75 -> 3.29, per 10 km 3.55 -> 2.61, into a stopped
    racer 23 -> 34, at 15 km/h+ 77 -> 77, lap 86.5 -> 86.7 s; Knobhill 354 -> 348, 3.37 -> 2.88,
    4.83 -> 5.64, 53 -> 60, 107 -> 109, lap 57.5 -> 58.0 s (these swing 10-20 % by seed).
11. MINIMAP (fuel stations, slip roads, police): PASSED 11-15, the default (TODO-DONE).
12. CHEVRON BOARDS by the real-life rule: PASSED 11-15, the default (TODO-DONE).
13. BARRELS (crash cushions): PASSED 11-15, the default (TODO-DONE).
14. PARKED POLICE wake when passed with a star; speeding past one gives a star: PASSED 11-15, the default
    (TODO-DONE). OWNER 11-15: the wake counts for ANY driver with heat ("Everyone breaking the law"); 60 m
    witness OK; no cap or spread needed ("police already bother whoever is nearest").
15. TRAFFIC LEAVES BY THE SLIPS, STOPS FOR FUEL, JOINS FROM THE ON-RAMPS: PASSED 11-16 with the rates
    raised to a measured 2 in 12 / 5 in 40, the default (TODO-DONE).
15b. FUEL MISSES CARRIED ON: PASSED 11-16, the default (TODO-DONE).

RACE TRACKS:
16. PIT STOPS - steps 1-2 PASSED 11-22, the default (TODO-DONE, PASSED 11-22, PIT STOPS): the pit
    lanes, your stop, the AI's stops, the signposting, your box's colours, fresh tyres at 50 C.
    Step 3 FUEL (?fuel, the owner's plan of 11-22: real rates, REFUEL NONE / TO THE END / FULL, the
    gauge, a dry reset's splash and penalty) PASSED 11-29 with ?fuelstart, the default (TODO-DONE,
    PASSED 11-29 (fourth batch)). OPEN: the Nordschleife's GP circuit and pits, later.
    - ?pitlanes PASSED 11-29, the default (TODO-DONE, PASSED 11-29).
    - DECIDED 11-23 (the owner: "make fuel and pit stops on any track with pit stops available";
      the start amount left to us, the foreman's call): fuel is ON wherever pit stops are; a race of
      3 laps or fewer starts with the race's fuel and the 1-lap margin; a race over 3 laps starts
      with HALF the race's fuel and the margin (as far as the tank holds) - always one stop; the AI
      the same (?fuelstart; PASSED 11-29, the default).
    - ?pitmouth (every pit lane's mouths joined to its road; a layout none of whose pit lanes
      meets its road has no pit stops - Cadwallop Club, Snotterton 100, Anglesleazy Club) and
      ?cooldown (the AI's cool-down lap) PASSED 11-29, the default (TODO-DONE, PASSED 11-29
      (second batch)).
    The answers (kept for step 3 and later):
    - ON in F1 / GT / endurance-type real races of MORE THAN 3 LAPS on proper circuits over ~2 km; off
      for sprints, rallycross, stock cars, stages, the highway; test mode: a PIT STOPS on/off option.
    - COMPULSORY only where the real rules make it so (F1 dry: two compounds); extra stops always allowed.
    - Pit lanes: the 20 venues with one mapped; ADD Le Manky and the Nordschleife from the map data.
    - The stop: the driver stops in the box THEMSELVES (no auto-steer; 30 %+ in the box opens the picture
      menu: repairs, tyres same again / wets / slicks / the car's own choices); its time = the player's
      own taps + ~0.5 s, then the race start's GO reused. No pit crew.
    - Fuel: every car carries fuel (its weight counts), topped up per race automatically, refuelling only
      where a race needs it; charged in career / story later.
    - Pit lane: automatic limiter, no penalty. AI: the same rules, a short skill-based delay for the menu.
    - Cost: free in test mode, charged later.
    - THE MENU (owner 11-22, with the owner's icons and mock-up in Desktop/G/owner-art/pitstop, NOT in the
      repo): our normal menu style (no mock-up banner), only the title PIT STOP a bit bigger; one row each
      TYRES / REFUEL / REPAIR with the owner's icons cut out with their glow at our pixel size ("let's try it
      and see"), a bar and value each (wear %, fuel %, damage %); then CONFIRM & GO (the GO) and CANCEL (leave
      with nothing done). TYRES keeps the agreed choice (same again / wets / slicks / the car's own) - the
      mock-up's single REPLACE is wrong. REFUEL only where a race needs refuelling (fuel on the HUD maybe
      later, if it fits nicely). REPAIR all or nothing. Prices: FREE in test mode, $ in Story.
    - THE STOP'S TIME (owner 11-22): the taps + ~0.5 s PLUS the work - repairs and refuelling OVERLAP
      (the longest counts, not the sum); worse damage takes longer to repair; fuel by the litre.
    - THE PLAN'S ANSWERS (owner 11-22): pit-lane limit 60 km/h (the limiter light only); the compulsory stop
      = ONE STOP FOR FRESH TYRES (more tyre types, F1 compounds, later), +30 s at the finish if missed; the
      race runs on while you are in the menu, the AI the same; your box = your grid slot's, in the pit lane;
      fuel after the first build. THE NORDSCHLEIFE: no pit stops now, LATER the GP circuit and its real pits.
      Le Manky's 24-hour pit lane traced (worker/pitstops 5254c8a3, scenery, behind ?pitstops).
    - FUEL ON THE HUD (owner 11-22, with step 3): portrait - on the right, under the HUD stack (below the
      FPS panel); landscape - on the left, under the minimap (the owner's circled screenshots).
    - NO RESET IN THE PIT LANE (owner 11-22): a reset in the pit lane puts you back on the track at the
      pit lane's entrance.
    - WALKTHROUGH (owner 11-15: "Make sure it's all explained in the walk thru the first time an event of
      that type ect starts"): the event rules walkthrough (guide.ts RULES) gets pit-stop cards shown the first
      time a race WITH pit stops starts: the pit lane and limiter, stopping in your box, the menu, compulsory
      stops where they apply, fuel.
17. LITTER / JUNK on race tracks: very light (props we have). To discuss.
18. F1 vs WORLD CIRCUITS in the menu: PASSED 11-16, the default (TODO-DONE, PASSED 11-16, THE PASS
    BATCH 3).
19. LOW RANGE: PASSED 11-17, the default (TODO-DONE, PASSED 11-17, LOW RANGE).

TRACKS (after the RX queue in 3b): DRIFT tracks (none yet; the drift cars exist), PIKES PEAK, other
hill climbs and time attacks.

CARS (after the tracks; FIRST: every car's updated pictures, its rolls and its damage, checked;
"Don't build new cars until that's settled"). A few of each type, real-life copies with parody
names: lorries and artics with CARGO a separate option (flatbed, box, haulage, military, fuel,
milk: fuel and milk spill), a car transporter (loaded and empty), vans, 4x4 trucks, trophy trucks,
Dakar support trucks, a monster truck, Land Rovers, Range Rovers, touring cars, more rally / RX /
Group B, the Toyota TS010 and the Rebellion (Le Mans prototypes), a Porsche 911 GT3 R, a Caterham,
Clio Cup, Saxo Max; buses (school bus, bus, double decker) and everyday cars (Focus, Ibiza, a
"Freeari", Mercedes, Audi, electric: Tesla, BYD and worse) as TRAFFIC and drivable. The Pikes Peak
cars: the Hoonigan pink Porsche, the BMW E36.
CAR TOOLS (owner: "tools first"): BUILT 11-15 - tools/newcar.mjs <id> (every check for one car on
one sheet, shots/newcar/<id>/) and tools/newcarstart.mjs (a new car's starting row from the nearest
car, the real numbers filled in); NOTES "Tools worth knowing". The real cars' published top speed
and 0-100 are in tools/lib/realfigures.mjs (EST where marked; none for the builds and classes).
FOUND while building them (nothing changed): src/carstats.ts, the garage's measured numbers, is
out of date for the Formula Won (saved 347 km/h, 2.8 s, 32.3 m, 1.83 g; measured now 349, 2.9,
34.0, 1.87 - re-run tools/carstats.mjs); tools/tyrecheck.mjs's full run fails 5 of its claims on
the base (the burnout and drift times of the hatch-rwd, the muscle car, the F1 and the Naffcar: the
tyres heat faster than its limits; it is not in CI) - its --car mode shows those times unjudged.

THE 10 NEW CARS (owner-approved names 11-16; one switch and one hand-back each; src/newcars.ts):
1-7 PASSED 11-16, the default with the launches (owner: "all pass apart from my earlier comments"):
   the Porch 911 GT3 Arr, the Caterpillar Seven, the Fjord Transfit, the Fjord Effing-150 Trophy
   Truck, the Honder Civvic Type Arr BTCC, the Lend Rover Defunder 110, the Fjord Focust ST - their
   records in TODO-DONE (PASSED 11-16, THE NEW CARS 1-7 AND THE LAUNCHES). The Mini that never
   spins at a launch: left for now (owner).
   THE FOCUST AS A HATCH and THE SHORT-LAP CREDIT / ROLLGUARD: PASSED 11-16, the default
   (TODO-DONE, PASSED 11-16, THE PASS BATCH).
   OPEN, one switch and one hand-back each:
8 / 8b. THE CLEO CUP (now the Clio III Cup) AND THE CLEO RS 200, THE TRANSFITS LWB AND SWB, the
   Saxo Max, the Strange Rover and the Saxo VTR: PASSED 11-16, the default (TODO-DONE, PASSED
   11-16, THE PASS BATCH).
9 / 10. THE TS010 (reshaped) AND THE ROUTEMONSTER (its wheels, glass, mirrors), and cars 13 / 14,
   THE TESLA and THE M4 GT3: PASSED 11-16, the default (TODO-DONE, PASSED 11-16, THE PASS BATCH 2).
   The two-wheel tipping state (?tipping) and the Scanyah tractor (?scanyah): PASSED 11-17, the
   default (TODO-DONE, PASSED 11-17, THE TRACTOR AND THE TWO-WHEEL STATE). Every car's own crash
   parts (?carparts) and the shading (?carshade): PASSED 11-17 (TODO-DONE, THE PASS BATCH 4).

### 3b. Tracks (the venue helper builds, the foreman reviews, the owner passes; one switch each)

- THE ROC STADIUMS ARE ENOUGH (owner 11-12: "I think that's enough stadiums haha unless the track
  is really special - we have enough for a short championship or two"): Wobbly, Stade de Prance and
  The Bird's Mess built; ACCORDION STADIUM (Sydney 2025) and DUSSELDORK ARENA (2010-11) not built
  unless their track is really special.
- X GAYMS RALLYCROSS, the course L.A. LIVELY: PASSED 11-13, the default (TODO-DONE).
- NEW RALLYCROSS TRACKS (owner 11-10: "keep the originals" - the old stages stay as they are; "Side by
  side ace make them all or at least 4+"). QUEUED for the worker after the performance audit. Owner
  11-13: the REAL ONES FIRST - Holjes, Croft's RX layout, Pembrey, Blyton - then a NITRO-STYLE one
  OUTDOORS (not a stadium: a gap jump over the track, a crossover bridge, banked dirt turns), then
  the HEAD-TO-HEAD SWAP-OVER (two parallel lanes crossing on a bridge, mixed tarmac and gravel).
  NAMES (owner 11-13: "Ok yea names work"): Holjes = HOLY JEEZ (PASSED), Croft RX = CROUGHED RX (PASSED; its own
  full-size level of the Croughed venue; the half-size circuit unchanged), Pembrey = PEMBREEZY, Blyton
  Park = BLIGHTY PARK, the Nitro-style one (after Glen Helen) = GLEN HELLISH, the swap-over = SWAPSIES. Real (traced, real tarmac / gravel
  split, real jumps, real joker), at FULL SIZE as the other short courses (NOTES: track scale), not
  stiff or boring, with the props pass and the barrier check in the first hand-over (NOTES: every
  new track). One switch each. PEMBREEZY ALSO AS A ROAD CIRCUIT (owner 11-13: "Pembreezy for an all
  tarmac race track too"): the Pembrey circuit, all tarmac, at share 0.5 like the other circuits,
  from the same map download as its RX lap. SHARE THE BUILD (owner 11-13: "use the same track where
  possible to save reloading / rebuilding"): a venue's layouts at the SAME scale share one build
  (world/venue.ts venueBuild), and each level, once built, is kept for the session; a short course
  at full size (share 1) beside a half-size circuit is its own build of the same map data.
  HOLY JEEZ PASSED 11-14: TODO-DONE.
  HOLY JEEZ FIRS PASSED 11-15: TODO-DONE.
  CROUGHED RX PASSED 11-15 WITHOUT A JOKER (owner: "no joker if it's not there in real life"):
  TODO-DONE.
  PEMBREEZY (the circuit and Pembreezy RX) PASSED 11-16 with its fences tidied: TODO-DONE. OPEN
  (owner 11-16: the tyre walls "fine as they are").
  BLIGHTY PARK (the RX and the Outer circuit) PASSED 11-21, the default (TODO-DONE).
  THE RX's PUT-BACKS (owner 11-16: "investigate", ~32 a 20-AI race, half at lap 1200-1300 m): FOUND
  (tools/scratch/_pbzoff.mjs - the racing AI alone, rx-super, difficulty 2, seeds 1-5 x 5 laps, every
  excursion past the edge + 1 m off the joker lane; a per-step trace of the driver's target speed,
  pedals and held drift): off the road 42.1 s in 25 laps, 25 excursions, all on the outside of three
  places in the gravel section, 13 of them within 1.5 m of a bale or tyre stack (Croughed RX 0-3.7 s,
  0-2; Holy Jeez 8.5 s, 2; Knobhill 10.4 s, 10 - the same tool and car):
  - lap 1200-1230 m, the left-hander after the gravel hairpin, toward the joker's mouth (out 1.3-14 m,
    the Armco and bales between the lap and the joker lane): the HELD DRIFT on loose ground starts on
    the approach (1170 m) and holds the throttle (0.3-0.8) with no brake through it (ai/driverPedals.ts
    pedals: no brake while drifting), so the car reaches the apex at 72-77 km/h against its 50 km/h
    plan and runs wide; or, drifting at the apex at the plan's speed, the drift's throttle carries it
    out.
  - lap 1310-1355 m and 1440-1545 m, the gravel S-bends: the racing line swings to its 1.6 m margin
    (ai/line.ts LINE_MARGIN) at the outside edge on each exit and the car, at the plan's speed (1330)
    or at full throttle out of the bend (1450-1480, 64-88 km/h), runs 1-6 m past it onto the grass,
    where the bale rows stand 0-3 m off.
  In a race those cars are hit or stop in the bales and are put back. PROPOSED (owner to choose; no
  change made): (1) LEVEL DATA, behind a switch - Pembreezy RX's line kept further from the edge on its
  gravel (a level field for loose-sector line margin). MEASURED as a throwaway (the same tool, not
  kept): 2.6 m -> off 21.0 s, 15 excursions, 1 by a bale, the 25 laps +39 s (~1.6 s a lap); 3.6 m ->
  15.2 s, 13, 2, +18 s. The 1200 m corner stays (its cause is the drift). (2) THE AI (shared, needs the
  owner's OK): no held drift while the car is over its speed plan (brake first) - every loose level
  would change. (3) Bales further out at the three exits - hides it, not proposed.
  OWNER 11-16: fix 1 and fix 2 YES, fix 3 no ("Fix it don't hide it"); "ideally not be a new system
  just a tune of an old one".
  FIX 1 BUILT behind ?pbzline=1 (FIX.pbzline; Level.looseLineMargin, set on Pembreezy RX only; ai/line.ts
  looseLimits - the line's own edge limits, the LINE_MARGIN it keeps, made LOOSE_LINE_M on the level's
  loose sectors; testlist 'pbzline'): 2.6 m in the commit (the owner picks 2.6 or 3.6).
  MEASURED (_pbzoff, the AI alone, 25 laps; off / 2.6 / 3.6): off the road 52.8 / 41.0 / 15.3 s,
  excursions 31 / 24 / 9, within 1.5 m of a bale or tyre 14 / 7 / 1; the 25 laps 2015 / 2030 / 1999 s
  (no lap-time cost to read: the earlier throwaway gave +39 s at 2.6 and +18 s at 3.6 - noise at 25
  laps; the same tool's base run gave 42.1 s and 52.8 s off on two runs). THE FULL FIELD
  (tools/scratch/_pbzrace.mjs on the second PC, 20 AI, 4 laps, rx-super; off / 2.6 m / 3.6 m, seed 1
  then 2): put back 23 / 28, 29 / 23, 34 / 22 a race - half to nine tenths of them at lap
  1100-1300 m (20 / 11, 14 / 15, 26 / 17), the corner after the gravel hairpin whose cause is the
  held drift (fix 2); AI off the road a median 32.9 / 26.9, 36.9 / 23.6, 28.4 / 21.4 s a race; 20 of
  20 AI finished every race; the tool's own driver
  (no put-back) stuck on the gravel in every race, as before. So the line margin alone does not cut
  the field's put-backs; the lone AI's excursions it does (above). PROOF: switch off, simhash SAME
  (13 runs, and a drive run on Pembreezy RX), worldhash --highway 20 SAME (the PC, the base round98
  against the fix).
  FIX 2 (?driftbrake) PASSED 11-29 (owner 11-29: "2. Yes" to "Does driftbrake pass?"), the default
  (TODO-DONE, PASSED 11-29 (second batch)). FIX 1 (?pbzline) REPLACED 11-29 by ?looseline (the owner:
  "an ai rule not a track specific rule"), its switch and Level.looseLineMargin deleted; ?looseline
  PASSED 11-29, the default (TODO-DONE, PASSED 11-29 (seventh batch)).
- DEMOLITION DERBY (owner 11-10: "Demolition derby levels classic tarmac circle - and we can reuse
  stock car tracks ect for that too"): a classic tarmac circle arena, and a derby mode on the stock
  car tracks (Stock Car, Grass Track, Old Wobbly). Questions when we come to it (the AI ramming, how
  a car is out, the winner).

### 3c. CHAMPIONSHIPS (plan agreed 11-09: "F1 / Gt / Maybe btcc not dtm", "Sst it is then", "Dakar
ok", "Wrc ok", "we forgot rally cross", "your suggested working order for this is fine")

Names agreed with the owner before they ship (the register: NOTES.md ONE PARODY PER REAL NAME).
1. F1 / GT / BTCC: every planned track is built and passed (F1: Sillystone, Moanaco, Spa-
   Frankenchumps, Monzarella, Snoozuka, Yass Marina; GT: the Nerdburgring Nordschlep, Le Manky,
   Spa, Bathworst, the Dieatona road course; BTCC: the UK venues we have - no new tracks). Open:
   the championships themselves; DUBAI (Dubious Autodrome) a possible extra.
2. WRC: one famous stage per rally remade from the map data as the venues are (Col de Turini,
   Ouninpohja, Sardinia, Safari, Acropolis; Sweaty Lamb is Wales).
3. DAKAR: open desert, checkpoint gates, other racers, Deaf Valley's terrain; short stages (3-6
   min). NO EXTRA HAZARDS (owner 11-09: "jsut what's there terrain cactus other racers ect rocks
   surfaces ect is dangerous enough"); a missed checkpoint a time penalty. NAVIGATION DECIDED (owner
   11-10): a MAP in the pause menu - pixel art, like a real map but not exact, looking like a BOOK
   (its surface in our terrain look), unclear as a real one: NO "you are here", only landmarks and
   rock features; a procedural stage's map from the SAME SEED as the stage. And a small pixel-art
   COMPASS on screen for those events. ("ask any questions when we come to do it".)
4. SST (Stadium Super Trucks): "keep it simple 5-10 tracks and a couple different trucks with
   different specs"; street circuits, our circuits and stadiums, with jump ramps
   (world/flipramps.ts exists).
5. RALLYCROSS: the RX tracks and cars we have (Knobhill RX, Slidden Hill; the Fjord Fiester RX) plus
   the new tracks above. The event HEAD-TO-HEADBUTT (the ROC format): 1v1 heats (best of three, a
   knockout bracket) AND a 4-car race round the whole path - the heats and the bracket a game mode
   to agree with the owner first, after the police (owner 11-11).
6. DEMOLITION DERBY (above).
CARS: talk to the owner once the tracks are done (trucks, a Dakar car / truck).

### 3d. The older open plans (in this order)

The owner's orders as agreed: 10-25 "Then (owner to order): ... sound + settings G, Story +
upgrades H, new levels (Dieatona), multiplayer I"; 11-03 "2 the UPGRADE SYSTEM with the agreed
garage (below); 3 SOUND (ask about every sound first); 4 STORY". The 10-24 order: "9 G sound /
settings -> 10 H upgrades with Story mode -> 11 I multiplayer (spike earlier, to keep the sim
ready for it)".

G. SOUND + SETTINGS (M): pause menu SOUND sub-menu (car, environment, radio channel, menu: each a
volume + mute); a SETTINGS screen off the main menu with the same and the GENERAL DIFFICULTY;
TEST MODE's difficulty applies to that event only; the main difficulty (settings) is for Story.
BANNERS (owner): an option in settings; the difficulty sets its default (on for easy, fewer on
hard, forced OFF on the hardest), changeable without changing difficulty; TEST MODE may change
it for the event. SLAVE FM: the owner's own project on the laptop (read it, NEVER change it);
stream at slaveFM.duckdns.org. SOUNDS: consult the owner on every sound before building it,
and a test to approve - no running ahead.
- ANTENNAS + A CB RADIO (owner 11-07: "talk to me about it when it comes to sound"): a few-pixel
  antenna on the cars that have one, a bolt-on CB radio UPGRADE with push-to-talk - discuss then.

H. UPGRADES + GARAGE (XL, with Story mode). THE DESIGN (owner OK 11-30; the page and the per-car
stock table: docs/specs/upgrades.md): Engine (top speed, acceleration, heat / seize resistance),
Body (every damage and puncture chance; trim colour; WEIGHT, a stripped shell; aero), Drivetrain
(acceleration, shift speed, grinding chance), Suspension (usable grip; how much the ground steers
you), Quality (random faults: punctures, leaks, 1-30 s power losses with smoke). Tyre pressure:
DROPPED (owner 11-30: "not needed ... complicates it too much"). New garage screens.
THE LADDER (owner 11-30, replacing "every car's today = level 5"): 1-2 banger | 2-4 road car /
modded | 4-6 race spec | 6-8 peak, pro modded ("8 pips = peak reality") | 8-10 engine swap /
spaceframe / extreme (headroom, a slightly gentler step, tunable). STOCK LEVELS PER CAR AND PER STAT:
road cars QUALITY 7-8, ENGINE 3-7 (by power to weight; an M3 / Type R higher), BODY 2-4 (heavy, no
cage), SUSPENSION 3-5 and DRIVETRAIN 3-5 (sporty higher); rally / RX builds QUALITY ~8, ENGINE 6-8
(club cars 5-6: "only blueprinting"), BODY 4-8, SUSPENSION 6-8, DRIVETRAIN 6-8. Bangers 1-2 on every
stat, repairable to stock. SERIES gate on BODY (a cage minimum 4-6, a weight / spec maximum) and an
ENGINE range; SUSPENSION / DRIVETRAIN loosely if at all; QUALITY never. The rally / RX builds become
their road cars' level targets. EVERY CAR HAS STATS (owner 11-30): the purpose-built cars too, their
own stock levels mostly 8-10 (docs/specs/upgrades.md), upgradeable as any car.
FAULTS AND COSTS (owner 11-30): a banger a few faults a race (first "5-10", then "too harsh": QUALITY
1 about 3, 5 and above 0.3 or better), falling steeply with QUALITY, a stock road car very few - never
overwhelming; a RESET mid race fixes active faults; fixing a banger is cheaper than a fancy road car;
a race car's body panels are cheap, its performance suspension / brakes / engine costly to damage
("I like this logical varying to cost and stats").
STEPS (each its own switch and phone test): 0 measure today's fault chances and each car's 50 km/h
wall hit (agreed: "Percentages: proposed after measuring today's chances (Q8)"); 1 ENGINE +
DRIVETRAIN on the mods seam, the TEST garage ◀ level ▶ rows, levels saved per car (owner GO 11-30);
2 SUSPENSION + BODY; 3 QUALITY (the fault rates, approved first); 4 the race targets (Saxo VTR ->
Saxo Max first); 5 series gates and AI levels; 6 the road twins of batches 3-4; 7 the agreed garage
layout - BUILT 11-30, brought forward (?upgrades; owner: "a sensible blend between pit stop and the
old ref"): the garage's panel per stat (icon, LV n/10, segmented pips, measured rows, UPGRADE ▸),
TYRES, the KM/H / MPH chip; the UPGRADE screen's big numbered pips, NOW / LV n / GAIN, TRY LEVEL n
▶ / ◀ GARAGE; SUSPENSION and BODY live with step 2 (grip, damping, braking; toughness /10 to one
decimal and not capped - owner 11-30: a tractor 14.8/10 - weight), QUALITY with ?faults; in landscape the stat panels under the car, two columns. ICONS: ENGINE, DRIVETRAIN, SUSPENSION and BODY the owner's
own (owner-art/upgrades, assets/upgrades), QUALITY the pit's REPAIR icon. Story's prices, BUY and the repair bill with Story.
STEP 0, MEASURED (11-30; node, the game's own step order with damage, an 8-car AI field, 10 min):
faults today come only from crashes - per car per race on Thruston (hatches), Castle Kum (saloons),
the Grass Track (106s): no puncture, leak or seize; on Knobhill (WRZs) water leak 0.13, seize 0.13,
8.5 s of heat fade; big hits 0.25-2.0 a car a race. TOUGHNESS today is the same for every car: a 50
km/h head-on wall hit (barrier bounce 0.3) gives all 100 cars damage 1.78 (worst front corner 0.82),
a bill of £2,671, power 0.88, front grip 0.84 and a radiator leak - no car is tougher than another
yet (BODY's step). FAULT RATES, AGREED (owner 11-30: "now let's try that"): faults in a normal race by QUALITY 1-10 -
3, 2, 1.2, 0.6, 0.3, 0.2, 0.1, 0.05, 0.03, 0.02; the mix: power losses with smoke (1-30 s) half, slow
punctures a fifth, water / oil leaks the rest; a RESET clears them. STEP 3 BUILT: see QUALITY below.
STEP 1, BUILT (?upgrades; carlevels.ts, carmeasure.ts, menu/upgrades.ts, ENGINE.md "Upgrade levels"):
ENGINE -> mods.power, mods.topLimit (the limiter off above stock) and a new mods.finalDrive (the box
geared for the power); DRIVETRAIN -> mods.shiftTime, mods.inertia. The TEST garage's UPGRADES: a
ten-pip bar per stat, ◀ level ▶, the effect against stock, TRY ✓ (profile.levels); the garage's top
speed and 0-100 are the car's AT ITS LEVELS (measured by driving it, carmeasure.ts, a slice at a time;
tools/carstats.mjs uses the same steps). The AI keep their stock.
REWORKED (owner 11-30): LEVEL 8 IS THE CAR'S OWN REALISTIC PEAK - its own engine well tuned (x1.3 NA,
x1.6 turbo, x1.4 diesel, x1.3 heavy diesel, x1.2 electric; under 110 / 150 / 85 / 45 kW a litre; never
below stock or its race build); 9-10 an engine swap, gently capped (x1.1, x1.2 of level 8), vans,
buses and the tractor the same; level 1 as it was (0.8 power). MEASURED (LEVELS= tools/carstats.mjs,
top km/h / 0-100 s at level 1, stock, 8, 10 - ENGINE and DRIVETRAIN both at that level): Pollo
142/20.8, 156/15.8, 176/11.4, 189/9.4; Saxo VTR 173/12.6, 192/9.8, 256/5.2, 273/5.0; BMV Em3
249/5.9, 250/5.0, 302/4.5, 324/4.1; Fjord Transfit 138/18.6, 148/14.8, 168/10.1, 180/8.8; Skool Bus
91/-, 101/57.7, 115/34.9, 126/27.3; AEC Routemonster 68, 68, 74, 79; JCBee Fastrack 70, 70, 77, 82.
Switch off SAME (worldhash all levels; simhash thruston, knobhill-rx). OWNER 11-30 (round259): the Fiester's RX
power (454 kW, another engine) is the swap at level 9 (owner, later: "leaving a little room for
some upgrade"), 10 a gentle step more (x1.09); its 8 its own 1.25 well tuned; the
Saxo VTR's levels spread from stock to 8 (the Saxo Max's 157 kW at 8), no two levels the same on
any car (a 3 % blueprint step a level at least). BUILT: every car's power rises at every level 1-10
(100 cars checked).
QUALITY (step 3), BUILT (?faults, with ?upgrades for the garage row; physics/faults.ts, ENGINE.md "Upgrade
levels"): mods.faultRate from the car's QUALITY (the agreed curve over a 12.75 km race; a fixed-spec
car as QUALITY 8), for you at launch and for every AI car (their stock QUALITY until AI levels); the
chance comes with the distance driven; a fault is one the game already had - a 1-30 s power loss at
half power (pops and engine smoke), a slow puncture, a slow water or oil leak - and RESET mends it. The
TEST garage's UPGRADES has a QUALITY row (faults a race, now and at stock). MEASURED: through stepFaults,
2000 races each - QUALITY 1 2.79 faults a race (5.9 % of races none, 11 the most; power losses 50 %,
punctures 19 %, water 15 %, oil 15 %), QUALITY 5 0.31 (73 % none), QUALITY 8 0.051 (95 % none). A real
8-car AI race on Thruston (10 min, 16 km a car) at QUALITY 1: 2.9 faults a car (power losses 1.75,
punctures 0.63, water 0.38, oil 0.13), and from them 0.25 seizes, 36 s of heat fade and 0.88 put-backs
a car (step 0, no fault rate: none). ?faults off SAME (simhash thruston, knobhill-rx); on, knobhill-rx
DIFFERENT (the AI draw for faults: meant).
QUALITY FOLLOW-UPS (owner 11-30, ?faults), BUILT: a power loss's DEPTH is rolled by QUALITY
(physics/faults.ts powerKept, mods.faultSeverity 1 at QUALITY 1 .. 0 at 10): a cut-out 12.1 % at
QUALITY 1, 7.5 % at 5, 4.3 % at 8; else 10-50 % lost, under 25 % lost in 33 / 47 / 55 % of them (100,000
rolls each; the distribution PROPOSED, for the owner's OK). A LEAKING CAR DRIPS: drops on the road under
its radiator (water, the water cover's sheen) and its sump (oil, the oil cover's purple), left where
they fall and fading in about 4 s - a dotted trail (render/enginesmoke.ts emitDrips, the road-level
puffs); any leak, a crash's too; RESET mends the leak and the drops stop. (The wet / oil CELLS a leak
already left on the ground stay as they were.)
STEP 2, SUSPENSION AND BODY, BUILT (owner 11-30: "we need all of the stats we agreed on for every car";
?upgrades; carchassis.ts, ENGINE.md "Upgrade levels"): SUSPENSION -> gripLat / gripLong (usable grip: a
ladder from the measured stock grip by SUSPENSION level, half its gain the suspension's) and a new
mods.damping (the dampers, physics/loads.ts); BODY -> mass (1.5 % stripped a level), a new
mods.damageTaken (TOUGHNESS: each car by its own weight, x its shell's level; damage.ts hit and roll);
its mods.punctureK REMOVED (owner 11-30: "make sure we don't have both quality and body affecting
puncture chance, only quality should"). The AI take hits by their own build too. MEASURED
(SUSPENSION and BODY at level 1 / stock / 8 / 10; grip G by carstats, the 50 km/h wall hit's damage;
it was 1.78 for every car): Pollo grip 0.92 / 0.99 / 1.21 / 1.25, 1067 / 1067 / 987 / 955 kg, damage
2.46 / 1.97 / 1.30 / 1.14; Saxo VTR 1.03 / 1.12 / 1.28 / 1.31 G, damage 2.65 / 2.12 / 1.40 / 1.23; BMV
Em3 1.07 / 1.11 / 1.31 / 1.33 G, 1495 -> 1338 kg, damage 2.08 / 1.66 / 1.10 / 0.96; Fjord Transfit
0.75 / 0.82 / 1.01 / 1.03 G, damage 1.80 / 1.44 / 0.95 / 0.83; JCBee Fastrack 0.90 / 0.94 / 1.05 /
1.08 G, damage 0.75 / 0.60 / 0.40 / 0.35; Formula Won (fixed spec) damage 2.27. The screen's rows are
Worker F's (carlevels levelMods / levelsOf / stockLevels; carchassis stockToughness). PROPOSED for the
owner: the suspension's half share of the grip gap, the weight stripped a level, the toughness ladder
and the square-root weight rule. Springs left as built. TRAVEL not built (the agreed garage's item).
- [ ] UPGRADES + PROGRESSION: every car from base spec up (BRIEF.md's 10-pip system; the mods seam
  exists, every multiplier 1.0); limited by SERIES ELIGIBILITY (over-upgrade and the car no longer
  qualifies); mods shown with the stats ("Engine v2: top speed +10 mph"). Not started.
- RACE CONVERSIONS AND SERIES ENTRY (owner 11-16): a road car is upgraded INCREMENTALLY, through the
  normal upgrade levels (nothing new), towards its one-make race version: the road Renolt Cleo RS
  200 (Clio III 200 Cup) towards the Cleo Cup race car (switched to the Clio III Cup to pair); the
  road Citrone Saxo towards SAXMAX spec. Story entry rule, owner: "you can't enter Sax Max
  Championship in story mode until you've upgraded your car ... max out bodywork ... because that
  would cover strength and weight". So BODY must cover weight (a stripped, lighter shell) as well
  as strength - today's plan has Body as damage and puncture chance only: confirm when H is built.
  ROAD CARS ARE STOCK (owner 11-16): every road car is its real base standard spec. A championship
  sets its own limits (the series baseline, caps, weight limits); the player upgrades up to them,
  and if over a limit must downgrade, or buy another car - the player juggles it. Upgrades and
  downgrades both exist.
  AI CARS VARY TOO (owner 11-16): each AI car's upgrade level is spread between the series'
  bottom and top limits, like driver skill, so the field has variety.
- THE REPAIR BILL (owner 11-16): after a Story race, back in the garage, the bill pops up, part by
  part (what is missing or broken, a price each), and the player pays it or goes into DEBT.
- THE AGREED GARAGE (owner 11-03, mockup "RAC3R Menu Redesign"; the menu look is done): the
  upgradeable parts' level bars head the sections they apply to (Engine, Drivetrain, Suspension,
  Body, Quality); tap a stat -> its upgrade screen (levels, now vs that level, gains, price);
  TOUGHNESS (Body, per car from its real build, measured from a 50 km/h wall hit); TRAVEL (a
  suspension travel limit: bottoming out, clearance in mud - world/belly.ts); UNITS one game-wide
  setting (a KM/H / MPH chip). TEST garage TRY vs STORY garage BUY; test wear never reaches story;
  paint costs in story.
- With it: COLOURED SPRINGS AND DAMPERS with the suspension upgrade (owner 11-07; the strut a wheel
  throws in its brand colours, render/carparts.ts flatStrut); the Naffcar extras (active AIR
  BRAKES / cowl flaps, aero parts as upgrades; roadmap G).
- BODY & AERO (owner 11-30, liked from their upgrades art, owner-art/upgrades): BODY upgrades also
  improve AERO - downforce and drag (Cd) - alongside weight and toughness. To plan with the owner
  (how much per level, which cars, the look on the car: splitters, wings) before building.

STORY (Story mode with its garage, money, BUY & FIT, "buy what you last tested" with tick / untick):
- STORY PLAN (owner 11-22, the ladder - later order to discuss as we get there). Currency: £. START
  MONEY BY THE DIFFICULTY picked ONCE at the start of Story (owner 11-22): Mobile game £3,000, Game £2,200,
  Realish £1,600, Real but you're rich £1,200, Real £900; the difficulty LOCKED for that Story save; your first car a low-statted banger. A crash or RESET in a licence event fails it: a free
  restart (a fee only the first time).
  THE DRIVING LICENCE IS THE GAME'S FIRST EVENT (owner 11-22): semi-realistic, BLENDED WITH THE
  WALKTHROUGH that pops up (it teaches the controls); TEST MODE LOCKED until you have the driving licence.
  1. DRIVING LICENCE: 4 events in a car park (drive round the parked and moving cars without a crash;
     pull up in a space; reverse park; pull out, round again and out onto a road) in the school car,
     teaching every control; run as a mini championship (all 4 for the trophy, the licence).
  2. SOLO HIGHWAY RUNS unlock: pick 5-10 km and the traffic density, survive; more money the quicker,
     always some - THE MONEY FLOOR, always available.
  3. ADVANCED DRIVING LICENCE: 3-4 events (night, wet, handbrake turns ...), a mini championship.
     OPTIONAL (owner 11-30), as in real life: not needed to race - hard-mode skilled-driver training
     for whoever wants it.
  4. ARDS RACE LICENCE: one clean lap under a fair time (the AI average x ~1.15 in a fixed hire car) on one
     of ~5 UK circuits.
  5. GRASS TRACK + SMALL ENGLISH HILL CLIMBS (popular ones you can throw a cheap car round and come back
     to in another class / upgraded; coned or small - NOT Pikes Peak yet). TO BUILD before / with Story.
  6. ROAD CARS ON UK CIRCUITS, then up naturally. (Owner 11-22:) several road-car championships open
     at once, by power band (low to high powered road cars) - the order is open, but at first you can
     only afford a car / the money for one; the 40 new cars must give a good spread for this.
  STREET RACES (the highway, story speak): ALWAYS available, not pushed. Randomised: field size, a class
  you own, the drivers' skill - scaling with your Story progress. An entry fee by Story progression; the
  pot: 20 cars - the winner most, the next 3 most of the rest, a little to 5th; 10 cars - top 3; 5 cars -
  winner takes all. Police: fines rising with the wanted level and crimes, speed cameras too; BUSTED 3
  TIMES IN ONE STREET RACE = the car impounded, a release fee.
  RESTART CAREER (owner 11-22): a RESTART STORY option for when you run out of money. Licences once
  earned are KEPT whatever difficulty they were earned on: a restart (or a fresh career after them)
  skips past the licences to "about to buy your first car" with that difficulty's start money; the
  difficulty can be CHANGED at a restart (otherwise locked per save).
  REPLAYS: Story events stay replayable as another way to earn, always IN SPEC (the event's class /
  spec limits - no fast car in a slow race).
  (Owner 11-22:) a restart keeps ONLY the licences you have finished; all other trophies, money,
  cars and upgrades are lost. A replay pays HALF the first win, but never less than enough to cover
  basic damage plus a little bonus; street races and solo highway runs pay as normal.
  BUYING CARS (owner 11-22): the start money buys a few cars, more on easier difficulties. A FAKE
  MARKETPLACE of used-car adverts: randomised cars, each priced at random within its range by its
  CONDITION; each advert in our menu style - the car's image, its stats and upgrades listed below - and
  a TEST DRIVE button that opens a solo endless-highway run in it.
  SAVES: a SAVE CODE (copy out / paste back) - "still unsure", to discuss more; Safari wipes site data
  unvisited for 7 days.
- SPIKES PEAK (round 2, the rework, its own track type, the 5 km course, its stones, rocks,
  marks and drop looks) PASSED 11-29, the default (TODO-DONE, PASSED 11-29); ?hillgrade (the grade
  engine, the endless road's climb) PASSED 11-29, the default (TODO-DONE, PASSED 11-29 (sixth
  batch)). ?climbshade and ?hillnotape PASSED 11-29 too (owner:
  "yes spikes"), the default (TODO-DONE, PASSED 11-29, THE CLIMB'S SHADE AND NO TAPE).
- SHELSLEY SQUALLS (?shelsley): PASSED 11-29, the default under HILL CLIMBS (TODO-DONE, PASSED
  11-29 (seventh batch)). Its road's ends (?climbends) DROPPED 11-30 (TODO-DONE, DROPPED 11-30).
- [ ] STORY MODE: ROOKIE SEASON (grass track, stock car, time trials: hillclimb / runway cones) ->
  ROOKIE 2 (similar events, track variations, harder to win); we pick the events; money / points
  also for NOT finishing top 3; replayable events / championships for more money (finish 5th,
  earn, upgrade, come back and win). Not started (the menu shows Story locked). Outside TEST MODE
  the setup's SEASON slider gives way to the global season then.
- [ ] STORY ECONOMY AND EVENTS (owner 11-30, the design - build with Story, step 5 of the upgrades):
  - IN SPEC: an event takes a car that meets its series' base spec, with a little room to upgrade
    inside the class. A car OVER the limit cannot enter: you downgrade it yourself (SELL the part,
    some money back), or use / buy another car. Not an automatic downgrade.
  - YOUR GARAGE (storage) holds several cars, the same model more than once (e.g. three 205s at
    different levels for different events). Progress mostly means upgrading, not downgrading.
  - THE FIELD LEANS per event: some fields bunch near the top of the allowed spec, some near the
    bottom (a first try at a tough one may cap you at 4th: earn, upgrade, come back and win).
  - PAY DOWN THE PLACES: prize money to the top half (top 10 of 20, top 5 of 10), the most to 1st,
    falling steadily ("that kind of flow makes sense"). SPONSORS from the in-game brands (SPUM,
    KUM, GOOD YEAH, CREEM ...) offer their own amounts by event and placing; one may pay more at an
    event where it has more advertising. Where the money comes from depends on the event.
  - ENTRY FEE the first time you enter an event (replays as agreed 11-22).
  - OPEN, NOT LINEAR: several things to do at once; buy a dearer car and start higher, come back
    richer to upgrade for weaker championships. LOCKED BY MONEY (and driver skill): no F1 at once
    because you cannot afford it.
  - BUYING CARS: the MARKETPLACE as a very basic, eBay-like flow, SWIPED like a dating app: pixel
    cars with their stats shown like the garage page, a BUY page. Upgraded versions of the portal as
    you progress. Its name: FLOGGER (owner 11-30; eBay-like, "flogging" your car).
  - FIELD TOUGHNESS: NOT shown before entry. Set MOSTLY BY THE DIFFICULTY picked; a SLIGHT tilt by
    Story progress steps (a little easier early, a little harder later - only a little).
  - THE LEAN IS RANDOM EACH TIME, as the AI fields are now (cars, levels, grid differ; a restart
    re-deals too): every race feels a little different. Nothing extra to build.
  - PAY TO THE TOP HALF is for events; STREET RACES keep their own agreed pot (11-22).
  - BRANCHING AFTER THE DRIVING LICENCE (owner 11-30, revises the 11-22 ladder's order): hill climbs,
    street races and lower-spec events open straight after it; RACE events need the ARDS licence
    first; without ARDS also PARKING CHALLENGES and DRIFT EVENTS. A choice of which direction to push
    first; everything must be completed eventually.
- [ ] BRIEF.md open questions before the economy: rivals vs ghosts, the broke-player floor, fuel /
  damage persistence, what a pip is worth in lap seconds.

I. MULTIPLAYER (XL): possible on the web now - WebRTC works in Safari and inside an iPhone app
wrapper, so it is built once. Needs a small signalling server (room codes) and a relay for strict
networks; one phone hosts the race (best connection, measured in the lobby), the others send
inputs and get the cars back. A SPIKE (two phones on the tunnel) before committing.
- Owner (10-24): "Multiplayer: no rush; talk it through in detail when we get there."
- Owner (11-22): "Multiplayer is still a desire but only after we iron out most issues and keep
  the FPS constant at 60" - so it comes after the finished product (below), gated on a steady 60 fps.
- A player too far behind is LEFT BEHIND (the endless road would grow past memory): a hard limit by
  time or distance; the place at that limit is the result (first out of a 10-car race = 10th).
- The other players' cars are drawn through the same off-view cull as the AI's (render/screen.ts
  forEachDrawnCar; CARCULL), or a full online grid loses it. Every phone must build the same world:
  worldhash (tools/worldhash.mjs) is the check that the build is identical.

### 3e. Small open items

- THE TYRE CHECK'S WHEELSPIN BANDS (tools/tyrecheck.mjs test 3; widened twice in batch 1, +4 then
  +8 C - foreman 11-23: never again; a car that fails it is reported with its numbers). WHAT THEY
  MEAN, MEASURED (tools/scratch/_spinslip.mjs): 8 s full throttle from rest on wet tarmac, the
  driven tyres warm ~0.25-0.3 C a metre of slip they scrub. Under +1.5 C: no spin (the Yawris,
  Pollo 0 m; the Fiester 2.8 m). Under +8 C, A LITTLE spin, the driven tyres only the warmer: the
  Pugoat 106 17.6 m (+4.9 C), Coarsa 20.3 m (+5.7), Ibiza 28.0 m (+7.3). Over +8 C (~30 m, ~4 s
  over 3 m/s), A REAL SPIN, the driven tyres 5 C+ over the rest: the Saxo VTR 30.6 m (+8.4), Astra
  36.1 m (+8.8), Qashqai 41.9 m (+11.5), Golf 67.7 m (+17.3). The line sits between the Ibiza and
  the Saxo VTR. Better later: judge by the slip scrubbed (the tool's numbers), not the heat.
- FOR THE AI REWORK / TUNE (owner 11-16: "still looks like on tarmac Pembreezy too many drivers
  come off the track - maybe this should be saved for the ai rework / tune as they seem to go off
  to regularly / pile up on first corner"; "that the same on dongington ect"): the AI on
  Pembreezy's tarmac, Dongington and other circuits leave the track too often and pile up at the
  first corner. PARKED HERE TOO (owner: "Yes they should wait too"): the Pembreezy RX fixes are
  the default now - ?driftbrake (no held drift over the speed plan) and ?looseline (the loose
  line by skill on every level, which replaced ?pbzline), PASSED 11-29. Not fixed now: measure
  it with the AI tools (seeded, tools/scratch/_seedrandom.mjs) as the first case of the AI tune.
- FARTMOOR (owner 11-08): a highway theme - a super country lane with crossroads and traffic.
- THE WOODEN-FENCE CENTRAL RESERVATION (11-09 NEXT on the varied reservation): the varied
  reservation passed 11-09 (git 3195055; the dual carriageway has wood 15 %, highway/presets.ts) -
  check with the owner whether anything is left, else close it.
- BRANDS SNATCH: kerbs on the closed GP loop (11-07: "Not yet").
- THE NORDSCHLEP and LE MANKY in full (both passed 11-10 as SIMPLE first builds): the pit lanes,
  roads, buildings and stands; the Nurburgring GP circuit; the Bugatti circuit.
- DRIVER NAMES (K16): every AI racer a name (parody puns, the NOTES rule) with the number on the
  scoreboard / results; the player sets their own in settings with safeguarding (no swearing, slurs
  or racism; a filter that catches spaced / leetspeak spellings). Proposal / mockup first. S-M.
- THE STUDIO NAME in the credits (menu/credits.ts says "made by G"): a parody pun, to be picked; a
  line there for anything else the game takes.
- CARS IN THE WEATHER (Q9 ideas, approved 10-24): mud and dust building up on the car body; a wet
  sheen on cars in rain.
- TECH DEBT: objcheck fails on main (Killder: 6 of 1118 objects at rest move at load);
  JokerRule.estCost is read but never set (an unfinished car's joker always costs 5 s); thick mud
  road stretches keep their white edge lines (road.ts strokeRibbonEdge omits dirt / mud / grass, not
  thick mud); two Surface types (cars.ts, world/types.ts) and the renderer's / HUD's car shapes
  narrower than the traffic's (loop.ts casts) - one car type; carstats a little stale (a re-measure
  moved 6 numbers by 0.1 after 11-03); KNOWN BUGS (tools/runall.mjs KNOWN): racecheck, an RX race
  with two jokers - case C stuck on lap 3, no +30 s penalty.

- NEXT AI REWORK (owner 11-22, on SPIKES PEAK): "AI seem to really struggle staying on the road on the
  hairpins / don't brake appropriately" - the hill climb's tight hairpins (R 5-15 m) at real grades; for the
  next AI rework, not now.

- OWNER 11-23 MORNING DECISIONS: batch 2 names approved; the GC8 Impreza DROPPED (the Subaroo WRZ is
  the Impreza - one car, many specs) and ADDED instead: the Ford Sierra RS Cosworth, the Peugeot 205 GTi,
  the Renault 5 GT Turbo (12 cars; parody names to approve); the M3 E46 its own car; rare classics at
  their real traffic share. Fuel: real rates, the 1-lap start margin kept. TURBO LAG approved (behind a
  switch). PERF: global fixes only - the AI deciding 30 times a second first, then other global wins (no
  device cap, no cheap far-away AI). RESETS (all tracks): only ever back onto track already driven this
  lap (?resetdriven, Worker C; PASSED 11-29). Nitrous Nook: banking and joker as built. Hill climbs: smooth corners;
  SPIKES PEAK's patches round one corner blended into one, no rim; Shelsley: woods across the map, the
  road running on past the start and finish. NEXT AI REWORK, plan first: too slow through sharp corners,
  braking / steering on straights at nothing, overshooting sharp hairpins; the beached cars at Ste
  Devote; the SUVs' incidents. BUILT (Worker A, approved plan E -> A+B -> C -> D -> F/G -> H): E
  ?beached (PASSED 11-29, owner: "Beach ai pass", the default); A ?aispeed (the plan's tight-corner
  factor 2 m, not 6), C ?aiexit (the throttle
  within the grip circle on the exit) and D ?aipedals (one foot): PASSED 11-29 (owner: "Ai seem good
  yes"), the default. aifieldcheck (8 circuits x hatch / F1
  x 3 seeds, Realish): A+C laps median 1.0 % quicker (9 of 16 quicker, 5 slower), incidents 486 ->
  497 (car-to-car hits 82 -> 55, spins 102 -> 86, put-backs 40 -> 64), off-road +9 %. DROPPED,
  measured worse: 0.95 of the cornering grip (incidents 641), B - 0.85 of the braking grip
  (incidents 961), the downforce counted in the plan (the F1 at Thruston 0 -> 61 put-backs). The
  early braking was the plan's 0.70 braking curve followed exactly (no other trigger); D next:
  the pedals hunt (alone: brake / throttle both pressed ~10 % of the time, ~70 flips a minute).
  F ?aisight (owner 11-23: "AI shouldn't see round blind corners and crashes should still be
  possible"; the fixes (a) + (b) approved 11-28), BUILT, under test: a driver reacts only to the cars
  it can see (walls, pit walls, buildings, rock faces, wooden fences and solid props 2.5 m+ block the
  view; Armco, tyre walls, jersey barriers, catch fences and a tunnel's cover do not) once seen for
  its reaction time (0.25 s top .. 0.6 s weakest), a car within 10 m always known; each driver goes
  round a stopped car on its own side. MEASURED (aifieldcheck, Moanaco F1, field of 6, 16 seeds a
  side, the link stack with vs without, the tool's put-backs now the game's): incidents 813 -> 688,
  car-to-car hits 159 -> 119, put-backs 194 -> 170, off 185 -> 160, spins 275 -> 239, passes 520 ->
  438. (The first matrix's 57 -> 214 put-backs was the tool's own nearest-point put-back looping one
  car at the tunnel mouth, sight on or off.) The 8-track matrix at 16 seeds a side: not yet run.

## 4. IDEAS / PARKED (one line each; the full wording is in TODO-DONE.md)

- Judder: Safari's held frames - "ignore judder, it's ok atm"; before itch a screen recording.
- itch.io: build #2201136 (10-24); push only when the owner says; the page pictures ready, unloaded.
- The lean drawing plan (paused 10-17) and fixed zoom steps (only for the lean path).
- The minimap simplified, if ever needed (owner offered; no need measured).
- Outside TEST MODE the setup's SEASON slider gives way to the global season (with Story mode).
- STORMS + LIGHTNING (K19): flashes, darker sky, gusts; thunder later (sounds: ask). Cost first.
- HEAT SHIMMER (K20): a faint wobble over hot tarmac; measure the phone's cost first.
- LOOSE-GROUND SIDE GRIP (K14): a berm against the sidewall on gravel / sand - to discuss.
- SPARKS ON BARE RIMS by the wheel's own spin (a wheel spinning on its rim).
- MORE VEHICLES (e.g. an M3 as its own car).
- Tyre marks adding grip on the racing line; mud carried onto tarmac - not built, ASK if wanted.
- The highway AI's dodging (owner: "let's leave it for now"; "ai don't dodge properly").
- Weak drivers over-driving on purpose (felt grip, R4 part 2) - on hold, owner to discuss.
- WATCH: an AI F1 field spins more since the real aero (its braking without ABS) - when it comes up.
- WATCH: the menu race on the highway sat still once (cars at 0 km/h) - not reproduced.
- WATCH: markjump (a rim mark after a reset, 11-04) - "unless I see it again".
- WATCH (found 11-15, section 2 THE MENU RACE'S NaN): a NaN car state once in menucheck (11-04).

## 5. QUESTIONS FOR THE OWNER

- ANSWERED 11-15: CROUGHED RX'S JOKER - none (owner: "no joker if it's not there in real life");
  the hand-laid loop removed, the level passed (TODO-DONE).
- CROUGHED RX'S START (worker 11-15): no source found says where Croft's rallycross grid stood.
  Built: the grid on the circuit's Main Straight (the start lane), the line where it meets the lap
  north of the pits, the first corner Clervaux (a 2016 report: "spun into the gravel at the first
  corner" - Clervaux's trap). RECOMMENDED: keep it.
- CROUGHED RX'S BIG SCREEN (worker 11-15): no screen prop exists (existing props only): a board
  labelled LIVE stands in by the start. RECOMMENDED: a big-screen prop (new art) if you want one.
- ANSWERED 11-14: Deaf Valley's exit names KEPT ("There ok for Death Valley"); the countryside
  highway levels: names in the same style if they lack them ("I think it has them tho already") -
  check, make them only where missing. CHECKED (foreman): the countryside list exists, with four
  plain real towns; owner "Pun them": GHOULE, SKUNKTHORPE, BRIGGADOON, HOWDY-DEN behind
  `?exitpuns=1` (highway/extras.ts SLIP_NAMES); PASSED 11-15, the default.
- ANSWERED 11-14: Dongington Park's catch fence in front of the Hollywood grandstand KEPT (owner:
  "Keep dongerton catch fence"); its test-list reminder removed.
- ANSWERED 11-14: GitHub tidied (owner: "The 108 only"): the 109 branches whose every change is in
  main deleted; kept: experiment/hudtext and 14 old versions / October experiments (worker/091,
  093, 119, 224; foreman/birdsmess, dongington-venue, moanaco-venue, police, police2, portals,
  snotterton-venue, stadiumtyres, thruston-venue, wobbly-venue).
- ANSWERED 11-14: the black wire / rope fence replaced on the old levels too ("Replace it there
  too"; "Oh is that not already done"). CHECKED (foreman): it IS already done - no level builds a
  'fence' barrier any more (all 63 levels and the stages built and counted: 0). Closed.
- PARKED 11-15 (owner: no siren "until we do all sound" - "With sound" meant WITH THE SOUND
  PASS, misread as a go): off the test link and the test list; the code stays behind `?siren=1`,
  off, for the sound pass. Was: a police SIREN. BUILT 11-15 behind `?siren=1` (FIX.siren; env
  SIREN=1), to approve: a police car chasing - its light bar flashing (`car.blues`) - sounds; a
  cruising or waiting one (and an angry driver) is silent. Synthesised as the engine is
  (`audiosiren.ts`, no files): the UK two-tone, 600 / 800 Hz, ~0.6 s each (the wail and the yelp
  are one constant, `SIREN_TONE`). The nearest 2 chasers heard at most (`game/sirens.ts`); level by
  distance (half at 30 m, silent past 260 m), duller far off, panned left / right; no Doppler
  (the engine has none). Through the master gain (SOUND slider, MUTE); silent on the menu, at
  pause, behind the loading screen and a walkthrough, at the chase's end, while the page is
  hidden. Visual twins already there: the flashing light bar and the HUD's flashing blue behind
  the stars; nothing visual added. MEASURED (laptop): the live game (tools/scratch/_siren.mjs):
  1-2 voices while chasers are lit, 0 at pause (2 again on RESUME), 0 within 0.5 s of the heat
  clearing, 0 on the MAIN MENU; the siren's frame step 0.009 ms (CPU x1) / 0.035 ms (x4); frame
  work with 3 chasers, off / on: x1 median 9.5 / 8.0 ms, x4 79.1 / 78.7 ms (noise). Its level
  (rendered, tools/scratch/_sirenwav.mjs): at 25 m ~11 dB under the engine at 110 km/h, ~6 dB
  under it passing at ~10 m. Switch off: worldhash, simhash (all runs), renderhash (highway) SAME.
  AT THE SOUND PASS, OWNER TO HEAR: the pattern (two-tone / wail / yelp), its level, Doppler.
