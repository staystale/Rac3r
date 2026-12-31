# RAC3R - finished work

The record moved out of `TODO.md` on 11-11 (owner: "Can we move done things on the todo to a
TODO-DONE file so we aren't always reading a huge list of completed tasks"). Everything here is
finished - passed, defaulted, approved, dropped by the owner, or superseded - kept as written,
with its measured numbers and the owner's verdicts. Every NEXT, "next", "waiting" or "owner to
decide" below is history: what is still open is in `TODO.md` (an open plan's full original
wording is kept here too, marked in [brackets]). The sections are the old file's, newest first.

Where to look: championships and venues - CHAMPIONSHIPS, NEXT 11-07; the highways (traffic, Deaf
Valley, stations, bridges, junctions, police) - THE OWNER'S LIST 11-10; cars, paint, crash parts,
rolls - OWNER 11-07; the AI rework - Where we are 11-04; the driving root fix, the K list - OWNER
LIST 11-01; TypeScript, mud, grass, lamps - Queue; weather, surfaces, car systems, damage,
lighting, bushes and trees - OWNER LIST 10-24; the checking tools - Tools that are wrong.







## Moved in the 12-25 tidy

### From TODO.md: 12-25 handover (merged) and 12-24 evening state

- SERVED on the phone link: a9324a1d (12-25 afternoon; full verify OK, the new tracks raced with every link switch on, 0 page errors). The same code is on GitHub as foreman/round300, its checks running (18 picture shards now); all green, then main (NOTES routine, no asking).
- NOW 12-25 AFTERNOON (owner awake): merging the worker batches, then full verify, GitHub, serve, the whole link again with the new switches (moreclimbs, moredrift, tyrescreens, flyfields when merged).
- NEXT, in order: (1) merge cars-b, fly, events, tyres as they come back; (2) the ARDS test, then the off-road test hill; (3) the pass round: approved switches made the default, their test entries removed; (4) last LOOK items and the code map; then the queued features below.
- TYRE SCREENS REDESIGN (owner 12-25), MOCK-UP APPROVED ("spot on now"), BUILDING behind ?tyrescreens (worker n25-tyres; spec docs/specs/tyre-screens.md): claude.ai artifact "RAC3R tyre screens". One screen for the Story rack, the Story shop and Test: info at the top (9 grip bars against a compared tyre), the home scene in the middle, buttons at the bottom (conditions, then brand, then step through). Story never tries, Test never buys. Owner 12-25: "looks quite good"; NO yellow circle round the picked tyre, a SHORT white arcade flash when picked (like the menu buttons' press: the white OUTLINE only, no shading inside it, chunky blocks, five hard on / off blinks in about 0.2 s that SPEED UP as they go out (34 ms down to 17 ms, one screen frame, FLICKER in tools/scratch/tyremock/mockup.html), never a fade, also with the phone's Reduce Motion on), then nothing; the same on the car picked, along its own outline, with no box or button showing over the cars (the tap area is invisible); PIN was unclear, now COMPARE THIS. DECIDED (my picks, approved with it): tyres that do not fit are hidden in the shop and in Test (the rack keeps them, NO FIT, so they can be sold); a worn set shows the grip it has now; part-worns behind USED TODAY in the shop; Test shows a plain garage floor with the car and the tyres in a row.
- MERGED 12-25: two DRIFT TRACKS, ?moredrift (on test): Mayhem Sportsland (laid by hand: no map data for the real venue) and Slidden Hill Drift (weak drivers go off a lot there: 30 of 48 runs at difficulty 0). Fact for the open-entry question: road cars gripping round score as well as drift cars.
- MERGED 12-25: batch 19 chunk 5, seven club rally cars and three road twins (Rally up to 1.2 L 3 -> 7 cars, Rally4 / R2 4 -> 7; test entry rallyclubcars). Left out for lack of facts: AX GT, Panda 4x4, 106 Rallye.
- MERGED 12-25: four ROAD HILL CLIMBS, ?moreclimbs (on test): Gurston Frown, Hairwood Hill, Lotion Park, Les Danglers. Not measured: frame time on Les Danglers (about 1,700 trees). Not in Story yet.
- MERGED 12-25: batch 19 chunk 6, eight cars: Rally4 / R2 7 -> 12 (Clio and Corsa Rally4, 208 R2, DeeEss3 R3T, 500 Abarth R3T; the class was 7 after chunk 5) and Kit car 1.5-1.6 L 4 -> 7 (Clio II, Corsa and Punto S1600); four new road twins (Cleo 1.3 TCe, Coarsa 1.2 Turbo, Fyat 500 Abarth, Cleo 1.6 16V). LEFT OUT: Fiesta S1600 (no rally car of that form: the S1600 Fiesta is a 2010 road special), Fabia S1600 (none found). Test list entry rallyclubcars2. Question for the owner: the plan's Clio S1600 row named the Clio I roster car; the real S1600 is the Clio II, so a Clio II road car was added.
- CHAMPIONSHIPS, THE FACTS (12-25): docs/specs/story-championships.md (decided rules, each series READY / NEEDS CARS / TRACKS / CODE, nine contradictions in the notes to ask about). THE BLOCKER IS CODE: nothing starts from the events table, no standings, points or round to round. Worker n25-events builds the agreed steps 2 and 3 (docs/specs/story-events-table.md section 10).
- WORKERS NOW (Sonnet, worktrees n25-*, branches worker/n25-*): cars-b (hill climb Unlimited 2 -> 10, Drift Pro 8 -> 12: last fixes), cars-d (batch 19 chunk 7: kit cars, Group B), events (championships steps 2 and 3, ?ards=1 for tests), fly (?flyfields), tyres (?tyrescreens). MERGED: cars-a, cars-c, climbs, drift.
## 12-24 EVENING STATE (older): SERVED a36f4f6a (12-24 night: + storyfixes, hudtext). Before: 6a8336d4 = everything from 12-24 incl. the TYRE RACK framing fix (rack + every parked car in the free area, no tap under the panel, zoom floor 0.1) and the EVENT CARD polish (locked rows keep lines, CITY + HATCH bracket words, one-line detail labels); storysavecheck paint cases now gated on STORYPAINT/STORYHUB/STORY env. Owner link = the 12-24 evening link (with &stylemix=1). ALL WORKERS IDLE. The owner RESTARTS Claude Code now so the new NOTION connector loads: in the new session first check Notion tools are visible (ToolSearch notion), then start the ROUNDUP PASS (foreman only, nothing changing), then NOTION data tables (reviewed manual pulls), then the QUEUED NEW FEATURES (Story events step 2+ first: make the events playable). Owner still to give notes on the sponsor review doc (claude.ai artifact RAC3R sponsors and deals (review), https://claude.ai/artifact/49fMd8zQr6EzJt5wQHVFqG). Open: lorry/van/quick style shares need a phone judgement (ASK_MAX 0.3 cap on rig steering); 10-car rack taps are narrow (~25-40 px) in portrait.

Finished entries moved word for word out of TODO.md on 12-25 (evidence: the switch is gone from src/core/fixes.ts, or the entry itself says PASSED / DONE / DROPPED / superseded). The old state blocks (older, NIGHT, OVERNIGHT, MORNING, DAY) are here whole; their still-open items were copied to TODO.md section 3e.


### From TODO.md: 12-24 MIDDAY STATE (older): SERVED c6a1ac33 (careerramp words, EVENTS street row count + dark ink, ?worldweather). MERGED NOT SERVED: ?homeclock (4132d471/6707ac06; PC fm91 checks running), testlist trim. WORKERS: GM5 money3 (B time bonus with my target formula: (14 + km x 19.5 / 0.65) x traffic 1/1.05/1.12/1.2 x road 1/1.1/1.1/1.6 twisty x night 1.1; then C highway road/scenery ladder: countryside motorway early, single lane later, Stockholm + Hells Highway much later); GE3 hubfix (three-level event buttons); GS2 missing (?storyevents step 1 data + rows + street spec ceiling; PC checks; revert testlist joins); GT3 stacks (trailer smoke, then home rack tyres via the real tyre painter); GA2 finish (one-sided tyres + verify check); GH2 dressing (?homecars: cars parked outside caravan, capacity 10-12 .. ~100, NO SPACE refusal, wonky angles per use, exact per-car taps, selected car idling); GW surfaces (hub follows world weather). QUEUED: STOCKHOLM SINGLE-LANE PETROL STATIONS/GARAGES ACROSS THE ROAD (owner 12-24 screenshots; old generator bug: highway/stations.ts, cityplan.ts) - next free slot; HOME SCENES for every home + THE CARSTLE with its private test track (owner: include in the homes work; ask order); hub weather line under the clock (GW step 3 after homeclock). OWNER OPEN: drunk drivers (remind), ARDS car pick (BMV EM5?) + hire fee meaning, banger-bash cap, folk-friday, round length, parking/drift rep, homes order.

## 12-24 MIDDAY STATE (older): SERVED c6a1ac33 (careerramp words, EVENTS street row count + dark ink, ?worldweather). MERGED NOT SERVED: ?homeclock (4132d471/6707ac06; PC fm91 checks running), testlist trim. WORKERS: GM5 money3 (B time bonus with my target formula: (14 + km x 19.5 / 0.65) x traffic 1/1.05/1.12/1.2 x road 1/1.1/1.1/1.6 twisty x night 1.1; then C highway road/scenery ladder: countryside motorway early, single lane later, Stockholm + Hells Highway much later); GE3 hubfix (three-level event buttons); GS2 missing (?storyevents step 1 data + rows + street spec ceiling; PC checks; revert testlist joins); GT3 stacks (trailer smoke, then home rack tyres via the real tyre painter); GA2 finish (one-sided tyres + verify check); GH2 dressing (?homecars: cars parked outside caravan, capacity 10-12 .. ~100, NO SPACE refusal, wonky angles per use, exact per-car taps, selected car idling); GW surfaces (hub follows world weather). QUEUED: STOCKHOLM SINGLE-LANE PETROL STATIONS/GARAGES ACROSS THE ROAD (owner 12-24 screenshots; old generator bug: highway/stations.ts, cityplan.ts) - next free slot; HOME SCENES for every home + THE CARSTLE with its private test track (owner: include in the homes work; ask order); hub weather line under the clock (GW step 3 after homeclock). OWNER OPEN: drunk drivers (remind), ARDS car pick (BMV EM5?) + hire fee meaning, banger-bash cap, folk-friday, round length, parking/drift rep, homes order.

### From TODO.md: 12-24 MORNING ANSWERS (older): hub clock - YES time passes at home (GM5 worker/money3: ?homeclock, then ?hwbonus). Early wins - NOT YET lowered (leave). Labels - every career difficulty shows ROOKIES..PROS by career progress (names + behaviour); lap times stay difficulty x progress (GR2 worker/runcosts, ?careerramp words only). Time bonus tiers +25/50/100 % OK FOR NOW (GM5 part B: target time from bot data, I set numbers). Story events 10 Qs - ASK AGAIN. Drunk drivers - no answer, REMIND. NEW ASK: live current weather on the home hub - weather is per event only (world/weather.ts rolls at race start from the season); needs owner decision whether hub weather = the weather events start in. Itch: not yet.

## 12-24 MORNING ANSWERS (older): hub clock - YES time passes at home (GM5 worker/money3: ?homeclock, then ?hwbonus). Early wins - NOT YET lowered (leave). Labels - every career difficulty shows ROOKIES..PROS by career progress (names + behaviour); lap times stay difficulty x progress (GR2 worker/runcosts, ?careerramp words only). Time bonus tiers +25/50/100 % OK FOR NOW (GM5 part B: target time from bot data, I set numbers). Story events 10 Qs - ASK AGAIN. Drunk drivers - no answer, REMIND. NEW ASK: live current weather on the home hub - weather is per event only (world/weather.ts rolls at race start from the season); needs owner decision whether hub weather = the weather events start in. Itch: not yet.

### From TODO.md: MORNING 12-24 FOR THE OWNER: served a45c75b3. NEW to test: ?hudrig camera (car+trailer clear of controls, centred on highways), Story home 2nd row (alarm clock + name), DRIVERS row on run/race panels (styles really used), landscape pre-run fit, street race fixes (HUD gap, last = -1 rep, readable cards), ?careerramp (ramp, labels, payouts - proven to ACCEPT: rep 0 win £625, rep 1000 win £62,500). Link = previous + &hudrig=1&careerramp=1. QUESTIONS: drunk strength (remind); hub clock still at home - should time pass at home?; early 9-car win £720 vs his ~£500; GAME top field tops at HOT SHOTS (PROS only on Real); highway time bonus tiers (+25/50/100 %); Story events 10 Qs; itch (not yet).

## MORNING 12-24 FOR THE OWNER: served a45c75b3. NEW to test: ?hudrig camera (car+trailer clear of controls, centred on highways), Story home 2nd row (alarm clock + name), DRIVERS row on run/race panels (styles really used), landscape pre-run fit, street race fixes (HUD gap, last = -1 rep, readable cards), ?careerramp (ramp, labels, payouts - proven to ACCEPT: rep 0 win £625, rep 1000 win £62,500). Link = previous + &hudrig=1&careerramp=1. QUESTIONS: drunk strength (remind); hub clock still at home - should time pass at home?; early 9-car win £720 vs his ~£500; GAME top field tops at HOT SHOTS (PROS only on Real); highway time bonus tiers (+25/50/100 %); Story events 10 Qs; itch (not yet).

### From TODO.md: OWNER ASLEEP 12-24 ~00:50 - work overnight; DuckDuckGo CLOSED 02:31 as OK-d (graceful close ignored; stopped by its main PID 17868; free RAM 1.6 GB after); morning: one link + test notes + questions (REMIND drunk drivers testing; hub clock stands still at home (game clock runs only while driving) - should time pass at home?; time bonus tiers, Story events 10 Qs, drunk strength, payout table with new prize scale, camera result)

## OWNER ASLEEP 12-24 ~00:50 - work overnight; DuckDuckGo CLOSED 02:31 as OK-d (graceful close ignored; stopped by its main PID 17868; free RAM 1.6 GB after); morning: one link + test notes + questions (REMIND drunk drivers testing; hub clock stands still at home (game clock runs only while driving) - should time pass at home?; time bonus tiers, Story events 10 Qs, drunk strength, payout table with new prize scale, camera result)

### From TODO.md: 00000. HANDOVER 12-23 END OF DAY (foreman) - older

## 00000. HANDOVER 12-23 END OF DAY (foreman) - older
SERVED NOW: a45c75b3 (verify, storysave, fmload all OK incl careerramp): + career ramp, labels, payouts (?careerramp). Before: d13cc538 (verify, storysave, fmload all OK incl hudrig): + hudrig camera, hub clock + name row, DRIVERS row, landscape pre-run fit. Before: fe49843c (worldhash same, storysave ALL OK, verify OK, fmload none; simhash TOTAL same, run alone): + street race fixes (HUD gap, last rep, readable cards). Before: f70ba962 (fm85 OK: + trailer spray fix, water trail back, car trailer via transporter cargo). Before: 59152cdd (fm84 OK: + liquids track from first pass). Before: af73c209 (fm83 verify+fmload OK: + livestock, tipper, real car on car trailer). Before: 82929676 (fm82b: verify + fmload all switches OK; worldhash same; simhash not re-run - full job hit the PC 15-min limit): + box trailer, boat, car trailer, ?towtraffic. Was: 38cf734f on the tunnel (link = the 12-23 evening link in this chat: all switches incl. stickers, realtyres, steepsheen, resetrejoin, codriverfirst, streetraces). Checks fm80 passed at 38cf734f. Branch foreman/round300 pushed to origin at 6846e5a5 era; push again (routine) and READ the CI result.
RUNNING (4 workers): GH left-door sticker mirrored fix (PRIO=1); GL one wipe + one spread rule MERGED ce3ccf1d (oil smears ~6 m, milk ~4, fuel ~2, water ~1);
- GT2: ?hudrig camera MERGED cf33e3a5 (car + trailer in the free area between HUD and controls, 0 overlaps; centred horizontally on highways; circuits keep look-ahead). Idle. ALL SIX TRAILERS + towtraffic MERGED (3754585b). Known: tipped car-trailer shows a painted red car side (not the picked car); car mass not added. Was: 2) Six trailers one at a time behind ?towing, owner sees each: horse box (approved; fix vents/plain tilt/tandem axle), small box, boat, flatbed+car, livestock, tipper; then ?towtraffic (rare, vans/pickups/4x4s).
- GR (worker/runcosts): step-1 report in (dials barely move highway races; mistakes no effect on highway; row 4 slower?). Decided: ramp end rep 1000; lever = difficulty-row interpolation from a floor row; payout winner = anchor x field factor, floored, late 4-car capped 2x; labels OK. Follow-up: row lever does NOT change highway races (speed capped elsewhere) - GR tracing the cap; road test hung, redoing as 6 short runs; row 4 slow = queues in traffic (wander 0.12); payouts redo so totals rise early<mid<late. Then show owner. ORIGINAL: career difficulty RAMP (chosen difficulty = ceiling, start well below), field LABELS from the real field (ROOKIES..PROS x CLEAN/ROUGH/DIRTY, 10-20), shared PAYOUTS story/payout.ts (early all-but-last flat, mid top half, late top third top-heavy, podium +25/10/5 %, sponsor hook). Then my OK, then build.
IDLE: GU GM4 GL GC GE GB GQ GH GV2 GF2 GD GS GA FC2.
OWNER PASSED 12-23 (make default in a pass round later): caravan/towing, oneliquid, realtyres, highway runs, street races ("seem good"), resetrejoin, openedge + biomes, co-driver (react, first, kinks, reset lines), bushlane, honest loading bar, edgeless; liquids look.
OWNER OPEN / ASK AGAIN:
- Drunk drivers: few soft weaves seen - ASK AGAIN after more testing whether to make slight/very stronger (option b).
- Stickers: fixes for live preview + rolled door stickers SERVED 38cf734f - owner to re-test.
- Steeper water shine, traffic snap-back fix: not yet commented by owner.
- ITCH: NOT YET (owner 12-23) - after payouts/labels/fixes; ASK every time.
NEXT QUEUE (plan each first, owner OK before building): NEXT STORY EVENTS - GM4 drafting docs/specs/story-events-next.md from past decisions (worker/storyplan); sponsor deals LATER (owner 12-23) unless needed; roadworks with signs, car batch 19, F1 pace Imola/Zandvroom, traffic at 300%, PASS ROUND making the passed switches default (hashes move), liquid squares 0.75 m only if ever needed for speed.
NOT MERGED ON PURPOSE: worker/edges ?cutcheck (no case it changes a result).
RULES REMINDERS: plan every task and give workers the plan; read CI after every push; workers one PC job at a time; low-memory kills are never restarted without the owner's OK.

### From TODO.md: 0000. NIGHT 12-22/23 (owner asleep) - running; morning items

## 0000. NIGHT 12-22/23 (owner asleep) - running; morning items
- SOUNDS: some hits silent with ?soundvariants (GS investigating, PC check of every key); co-driver volume slider (FC2); co-driver 12 new funny lines + "dot" fix (FC2, re-rendering; owner hears them in the morning).
- SLOW START (GB report, worker/bootload): the phone loads ONE bundle (__bundle.js, 1.6 MB gzip; venue data 0.5 MB of it), not the 35 MB module path my first test measured (correction told to the owner). The 40 % stall is the boot bar's guess (share from the last load, parks at ~0.45) while the MENU RACE's level + AI line build (5-12 s at CPU x4: covers/patches 1.3 s, line smoothing 2.2 s); the bundle is re-downloaded every load (no-store). MORNING ASK: (A) bar keeps moving honestly; (B) serve.mjs: ETag/no-cache (repeat load ~0) + brotli (-23 %) - needs the owner's OK (his server); (C) lazy venue data (-32..46 % bundle, bigger change); also whether to make the menu race build lighter/later.
- F1-08 line: CLOSED by the owner 12-23 (cannot reproduce; the garage lift's half-pixel arm blur was found and fixed, merged af201f4d).
- ALLEY WATER 'jumps with zoom' (GC): no tint/edge/tile change with zoom (19-zoom colour sweep); only the diagonal sheen streaks sweep across the 520 m uniform strip as you zoom - MORNING: ask the owner what jumps (pinch or speed zoom, which part); option: no sheen on that lane.
- CO-DRIVER (merged 6ee09a5e): 12 new lines on _listen/codriver.html (A-F) + dot-fix check (G); VOLUME slider default 75 % = +3.5 dB (100 % = +6 dB, 2x) - owner to listen; MORNING: re-trim the pace-note clips' 0.06-0.34 s hiss lead-in (moves call timing) yes/no.
- STREET RACES plan ready (docs/specs/story-street-races.md, GH): MORNING questions 1-9 in the doc; already answered by agreed rules: quitting and RESTART are free (fee refunded), losing is free.
- LIQUIDS ?oneliquid built (GL); draw shape by measured cost + pictures; simhash on the PC.
- EDGELESS ?openedge checkpoint 2 (GE): every level, the 250 m reset, fields as real ground, marks via tiles.
- STORY FLY v2 pre-paint (GF2), SURFACE DRAWING step 1 pixel-identical (GU), CONTAINER spin + alley water zoom (GC), HIGHWAY COSTS proofs (GR), STAGE FIXES (GA: late starters, first call, aityres, stagetiming B), HIGHWAY TRAFFIC items 1-4 (GM4), SPONSOR DRESSING rollout to every track (GV2).

### From TODO.md: CI (12-23)

## CI (12-23)
- GitHub checks failed every push since 12-20 (menucheck MAIN MENU at 844x390; thumbcheck storyhub thumbnail). Worker GQ on it (worker/menufix). READ EVERY CI RESULT after a push from now on.

### From TODO.md: REMINDER FOR THE OWNER (12-23)

## REMINDER FOR THE OWNER (12-23)
- Owner 12-23 evening: NO ITCH yet - payouts, labels, sticker fixes etc. first. Ask again after.
- ASK AGAIN later: drunk drivers stronger (b)?
- When water, fuel, milk and oil all look the same as they wipe off and spread (the SMALL-SQUARE style, worker GL), REMIND the owner about pushing to itch, and ASK first (never push without his yes).

### From TODO.md: 000. 12-22 DAY (foreman) - running and next

## 000. 12-22 DAY (foreman) - running and next
- SOUND VARIETY (worker GS, worker/soundaudit, ?soundvariants): wired and baked; under test. Mud beds passed and wired. Not yet varied: the vehicle kinds' layer (car, truck, caravan, banger, parkedcar, plane, container, pipe, engine: 1 layer + the 3 tier crashes), bale-hit, ~35 single sfx (lights, toggles, countdown, thunder, engine death, starts, airbrake, reverse beep, ...), crash scrape, rim, squeals, rain, shots, beds, tyre/liquid sounds, 'sand' and 'line' kinds (see `SOUNDVARIANTS=1 node tools/soundcoverage.mjs`).
- OPEN LEVEL EDGES (?openedge, worker GE, worker/edges): checkpoint 1 audit (every level: road-to-fence distance, fence contacts, verdict; every system that reads the edge), then the box off, countryside as real ground, 250 m reset. NOTES "OPEN LEVEL EDGES".
- STORY FLY v2 (worker GF2, worker/fly2): realistic mixed fields, sharp level + coarse ring pictures, stand-in frame counts old vs new.
- HIGHWAY RUNS items 1-4 (worker GM4): Ddrift/Dwobble, ?trafficlife (owner's night table passed 12-22), clock day/night, ?hwtraffic pickers.
- TEST GROUNDS (foreman): car parts as parts, scrap cars as road cars, ?fluidcool, ?saltsplit - merged, checking; one-water plan to the owner next.
- CARAVAN props become the real towing caravan (with the towing job; NOTES).
- OWNER 12-22 AFTERNOON PHONE TEST: PASSED ?saltsplit and ?fluidcool (make default), the alley's car parts (wishbone etc.), highway runs work and pay. TO FIX:
  - ALLEY (foreman): ONE water only (two kinds still there); BILL'S SCRAP cars must be real roster cars parked (today a prop: odd weight, spins); the CONTAINER too light / bounces and spins you off.
  - HUB (worker GH): home rep steps to the agreed 0/200/400/600/800/1000 (+ Carstle 1500) - today 15/35/55/75/95; the NEXT HOME bar only inside the homes menu, not on the hub; remove the white arrow on the hub road.
  - F1-08 CARS (worker GH, check): a white line through the body to the front wheels (seen on the Honder RA-08); their sound is the muscle V8 family (cyl 8), the Formula Won uses the F1 six - owner: "doesn't seem like our other F1 car".
  - HIGHWAY RUN COSTS (worker GR, plan first): the repair bill (agreed: wrecked part 40 % of its upgrade price at the car's level, light damage in proportion), speeding fines, getting busted by police (a bust loses big sponsors and rep) - none charged today.
  - TYRE STACKS outside the home: worker GT2 Part A, not merged yet.
  - SOUND AUDIT (worker GS): every object you can hit has a sound; variants (surfaces 2-3, others 2+, random pick, menu 1); owner hears new sounds first.
  - STAGE FAIRNESS (worker GA report, worker/stagecheck ace3020e; asked the owner): AI never fits tyres for the weather; cars home before your green are plan x 1.05 (never meet snow/ice) - unfair in snow; DNF label = 2 x a computed winner; (BUGS late starters past slot 8 and the first pace note: FIXED, NOTES STAGE FIXES A + B); long chained calls early at slow speed; one dry car stuck at Ikeaflatpack 1737 m (trace).
  - DAKAR SALT PANS: the small salt pans on every Dakar stage are CONCRETE ground (dakarfield.ts), only dakar-6's dried lake is salt: ask the owner.

### From TODO.md: 00. OVERNIGHT 12-21/22 (foreman) - merged, served, open

## 00. OVERNIGHT 12-21/22 (foreman) - merged, served, open
MERGED (all on foreman/round300; checks per merge: tsc, lint, PC worldhash/simhash/_fmload/verify):
- GS stickers round 6 (42 die-cut stickers, flipped; ?stickersample) and the 34 CAR MAKERS
  (two sheets, approved:false - off until the owner approves; _gs-pics\makers\).
- GT test grounds round 3 (?testgrounds2): original 14 m lane pitch, the KERB lane drawn (painted
  concrete + 490 m of kerb), a SALT LAKE lane (salt = playa art: looks like SALT CRUST - question).
- GD Dakar co-driver (?dakarvoice): 28 clips, 11 ideas, cooldowns, voice only.
- GP pit stops for every car (tools/pitcheck.mjs, 274 rows): long buses fixed behind ?pitsall.
- GE batch 18 chunks 2 (Rally2/Group A 8), 3 (BTCC 8, WRC on the house curve), 4a (GT3 7);
  GR chunk 4b (RX Supercar 7). Every class 12; racerowscheck 0 differences for existing cars.
- GE batch 19 PLAN (docs/specs/batch19-plan.md, plan only, 8 questions).
- n25-cars-b batch 19 chunk 11 (hill climb Unlimited 10) and drift Pro +4 (12): built, committed; hill climb row 8 (GT2 RS Clubsport) left out (not a real Unlimited car). Left: engine trims baked on the PC (enginelevel-data), phone test of `climbdriftcars`.
- GJ RED BULLOCK RING (?redbullring), the Red Bull Ring at 1/2.
SERVED b263bc46 (batch 18 complete). RED BULLOCK RING merged after (80bd4790), not yet served.
RUNNING: GI INTERLAGOON (?interlagos) - tidying the infield service roads before merge.
FLY (foreman, branch fly/transit2, NOT served): real scenery strips from the game
(tools/transitart.mjs: motorsport, town, desert, country), the hub floor 700 m N-S with field
hedgerows/trees, the scenery's edge never trails the level's world edge. LEFT: frame-time A/B
with and without the fields on a QUIET PC (the loaded PC gave 100-150 ms idle frames - invalid).
OWNER QUESTIONS: the morning list (salt lake, WRC stage pace, part-built WRC class, Dakar phrase
numbers, weak stickers/makers, missing maker names, pit geometry for long vehicles, portrait pit
menu clipping, F1 AI put-backs at Brands, repair bill plan, Focust RS Mk3 name, 720S GT3 power,
classcheck in verify, batch 19 questions, track names).

### From TODO.md: 0. NOW AND NEXT (12-16 end of day) - the order of work; details in the entries below

RUNNING (3 workers max, laptop memory; heavy runs on the PC via pc-run.sh):
- GD worker/codriverall (from c613ce29): CO-DRIVER ON EVERY RALLY STAGE except Dakar (co-driver passed 12-21, now default).
- GE worker/racerows (from 4ea9560c): BATCH 18 CHUNK 0 - several race versions per road car, the WRC class, SERIES_TYPES, pit/fuel by race row; then chunks 1-4 (WRC, Rally2, BTCC, GT3+RX), 42 race cars + 29 road twins approved 12-21.
- FY3 worker/storyfly3: the fly with a CSS countryside transit scene (owner 12-21).
- NEXT FREE SLOT (owner 12-21): TEST CENTRE FIXES for FE (worker/teacher): lesson 2 indicate at the first roundabout; boxes auto-hide after reading time; lesson 4 stays in car park A (nose in, pull out, reverse in; no drive to car park B); LIGHTS ON instruction at night.
- GF worker/flogger (from ad24f7a3): BUY & SELL step 1 behind ?flogger - FLOGGER swipe adverts (random spec per site, shelf life, limited listings), BUY to the pitch, one money function in bank.ts writing every BARCLUNKS line.
- GS worker/stickers (from b75b0507): SPONSOR STICKER SAMPLES (CASTRAIT, MOANSTER, SPUM, HONEST RON'S) as sticker + board, behind ?stickersample, for the owner's style OK.
- GR MERGED ad24f7a3 (worker/nobits 1ade7a5c): the bits-falling sound REMOVED (owner 12-21). SERVED ad24f7a3 (with the bank).
- FT worker/aifollow (from 3c29d0ce): AI FOLLOW-UP behind ?wideline - why single-seaters run over the limit (Sillystone kink; the plain game too), the wet and Shelsley regressions; mechanism first.
- FU worker/frametidy (from c65169c1): FRAME TIDY-UP steps 1-2 (?tileup one tile upload a frame; ?carsprite counters then prebuilt car sprites), same game, A/B.
RUNNING AS FC STEP 3 (12-21: owner picked the voice vctk-p243, CC BY 4.0): Sweaty Lamb in game behind ?codriver, CO-DRIVER settings (mute, EARLY/NORMAL/LATE) in SETTINGS + PAUSE, credits line. Steps 1-2 were: CO-DRIVER PACE NOTES (owner 12-21, NOTES "CO-DRIVER"): step 1 the notes for Sweaty Lamb (Wales) as text + a map for the owner to check; step 2 two or three British Piper voice samples (licence checked) for the owner to pick; step 3 Sweaty Lamb on a link behind ?codriver with the voice and the CO-DRIVER settings (Settings + pause menu: mute, early/normal/late, remembered); step 4 every rally stage after the pass. Dakar: none (later idea: casual co-driver lines).
- FP MERGED 42c2317f (worker/loadbar 87ea87ac): the ?loadall bar in straight lines at one pace (game/loadbar.ts); stalls over 300 ms 14 -> 1 in 7 cases, Sweaty Lamb first load longest stall 4600 -> 117 ms, no end leap; a 0.005-0.012 dip at the work end left; load time +0-100 ms (up to ~0.5 s on a first highway load). simhash on the PC (fmbar1) pending.
HIGHWAY CARD ART: the first card (hw-countryside-twisty) APPROVED 12-20; the rest queued (above).
MERGED 12-20 MORNING: worker/loadall - L1 LOADING ALL behind ?loadall , on test (owner 12-20: the screen stays up 240 ms a word of its tip; ?tipms dial gone; kept load times checked as plain numbers under 60 s): post-fade work moved up front (reach field, a first frame, the fly-in's marks tiles), the bar by measured stage times (kept per track in localStorage). Measured: worst post-fade gap Spa 2.2 s -> 0.33, Sillystone 0.72 -> 0.37, marks in the fly-in 26-379 ms -> 0; the hill climb worse (0.8 -> 1.25 s); total load longer by the moved work (~0.4-3 s at x4); a first load of a long level still plateaus (one long task). Owner questions: tip time rule, localStorage stage times, the longer load.
ORDER (owner 12-19: bugs first): the examiner (running, FB), THEN the HIGHWAY JOB (below), THEN the AI LINES JOB (owner 12-19 YES, ?wideline): the racing line does not use the road's width through bends (Sillystone: the 55 deg left kink after the start straight - centre R ~30 m, 13 m wide; the line R 48 m where ~110-130 m fits; the pole car brakes 100 -> ~78 km/h for it; tools/scratch/fm-polebrake.mjs, fm-pbpath.mjs). Owner: "make the better lines and lift and dab braking everywhere ... make the AI push its line and go faster". ONE AI system (ai/line.ts build + smooth), every track: (1) MEASURE per corner on many tracks: the width the line uses vs the road, its radius vs the widest that fits, the plan's drop and the brake used; (2) the line out-in-out to the edges (kerb margin kept), kinks straightened; (3) where the plan's drop is small, lift or dab, not a full brake (the steady pedal exists); OWNER 12-19 on the Sillystone kink: "you have to brake for that corner, but not that aggressively, and not that far ahead" - so ALSO the braking point: measure the plan's braking decel (brakeG x kBrake) against what the car can really do, brake later and lighter where it holds; (4) laps faster, offs and contacts no worse (aifieldsuite), every start/road/mode type; behind ?wideline. PART B (owner 12-19, after A measures; build on what exists - ai/traits.ts pace/skill/aggression, ai/driverSlide.ts slide hold/catch (slippery ground only today: on wet tarmac the hold MEASURED 3x the offs), the drift controller (drift events only), mistakes): higher-skill / higher-aggression drivers PUSH past the plan at times (and pay for it sometimes); a near-grip-loss SAVE may brake mid-corner as well as in a straight line; slides HELD and controlled with feathered throttle (and counter-steer), not only lifted out of. Plan to the owner first. PART C (owner 12-19): PATCHES (puddles, snow, ice, oil, mud; on tarmac AND dirt) - the AI still brakes harshly / swerves at them on the phone. WANTED: an ATTEMPT to drift toward the higher-grip ground, smooth, never sharp, better with skill (low-skill drivers barely try), and no slamming the brakes (a lift at most, as patchPlan says). LOOK FIRST at what exists: ai/patchPlan.ts (the plan: short patch none, sustained by share, never harder than a lift), ai/line.ts ~388 (a gentle grip bias in the line; 0.35 yanked kinks), ai/cornerLine.ts (steering round a patch like a cone put the field on the oil MORE - measured), the felt grip (driverFelt) and the slide catch. MEASURE where the harsh brake and the swerve really come from (brake and lateral jerk at patch edges, per source) before changing anything.
DONE 12-17: ?tcperf PASSED (owner: "much better") and is the default; the switch, its testlist entry and its off paths are gone (far-car carry, thinned decisions, bay plans spread: mean frame -18 % at 100 %, 0 stuck; open: a rare car far off its route, cause unknown).
B2. PAUSE DOES NOT PAUSE THE SOUND (BUG): the in-game pause menu must pause all game audio. DONE 12-19 (worker EU, worker/pausefix, not merged): the pause menu closes the race bus (audio.ts setPaused); menu sounds still play; proof tools/scratch/eu-pause.mjs.
B4. DRIFT RESULTS: use the same sounds and the flashing highlight as the other results screens. DONE 12-19 (worker EU): the drift sheet plays the place jingle and flashes your row (menuflow tableShown, driftsheet.ts).
L1. LOADING: everything possible loads on the loading screen, including the tyre marks of earlier cars on staggered events (they pop in during the camera fly-in now); the bar follows the TRUE progress, animated smoothly, with time to read the tips.
C1. TRACK LENGTH ON EVERY CARD (was 0b).
C2. DAKAR MUD PATCHES POPPING ON ZOOM (was 0a).
D2. GRIP PER TYRE: NOT DOING (owner 12-20: "we're not going to do that unless I ask").
D4. HUD / DASHBOARD COLOURS: OWNER PICKED "A - LIGHTNING LEADS" 12-19 (mockup https://claude.ai/artifact/TcxVQ7ZQKKsmV8g2VsvgnJ, artboard A): COL.live green -> lightning blue #4fd8ff (rev bar #35c4ff, gear, position, tyres in range); labels (STAGE etc.) orange #ff7a2a; values white; secondary text greys; tyre temps grey (cold) / blue (in range) / orange #ff9a50 (hot) / red #ff3a2a (over); panels the menu near-black #120e12 with the pixel bevel #2c2128; MUTE orange. QUEUED: build behind ?hudcolours (one palette change in the HUD colour table, no layout change); every HUD element checked in pictures at both sizes.

### From TODO.md: 0a2. OWNER 12-13 MORNING

## 0a2. OWNER 12-13 MORNING
- [ ] TANKER LEAK CLICKING (owner phone 12-13: "strange repeated clicking noise even after all the liquid sounds have played and stopped when a tanker tips over and leaks ... surely the liquid should be the longest sound / only sound playing"). The phone report logs no crash/liquid voices. MERGED 6e92dd91 (worker X) ?leakclick: NOT the liquid - the PART DRIVE-OVER tick (cones/coneCar.ts hitByCar drivenOver -> notePart(obj,'over'), audiocrash part-over 0.77 s): the rolled cab and tanker lie still (~0.01 m/s) on the panels they threw, so each part re-ticked every 0.3 s cooldown FOR EVER (396 ticks in 52 s, 170 after the leak ended at 27 s). Fix: no drive-over sound from a car slower than 0.5 m/s (any car stopped on a part). On: 9 ticks, all within 2.6 s of the tip, 0 after 30 s; leak loop identical. worldhash/simhash off SAME. Wavs sent (live captures). PHONE: tip a tanker, wait out the leak - silence after.
- [ ] AI TRAILERS RANDOM (owner 12-13: "the player has a trailer, the AI should too ... not specific trailers, just the fact that they have one. They should randomize which trailer"; could not test: his link lacked &aitrailers=1). Rig-driving options question SKIPPED by the owner ("probably fine as it is", wants to see the AI race first) -> P's merged driving stays; worker/rigdrive parked. MERGED 0c58b381 (worker Y): the missing &aitrailers=1 explained it (switch off: no AI tows). Now each AI tractor (only Scanyah R450 and Volvoh FH460 can tow; the class field also draws the rigid Kamass 4326 and Mershady Unimug, which never tow) draws its own trailer from the garage TRAILER row (curtainsider + 10 CARGO_CHOICES) by the race seed (lcg, same seed same trailers); every grid slot takes the longest rig reach when any AI tows: 24 grids, columns exactly 26.34/26.37 m, least gap 2.61 m, 0 overlaps, every type seen. Walked: oval, circuit, rallycross, F1 circuit, Nordschleife tow; rally stages do not (by design); endless roads / hill climbs not tested. worldhash/simhash off SAME. PHONE: test mode, a Scanyah or Volvoh, pick a trailer, VS AI with &aitrailers=1 - the AI rigs tow mixed trailers, the grid even; AI: YOUR CAR gives 5 towing Scanyahs.
- [ ] CONTAINER BOUNCE (owner: "a container should bounce less than car on car" 0.25) -> e 0.1 inside ?loosesolid; ROLLED TRAILER WALL (owner: "ideally the same as it is sideways") -> collision follows the drawn rolled shape, ?rollwall. MERGED 7f31ada7 (worker Z): (A) CONTAINER_RESTITUTION 0.1 (cones/coneLong.ts longHit, own constant; pallets/logs/crates keep the shared RESTITUTION 0.45): hatch broadside 30 km/h recoil 2.71 -> 0.13 m/s, 50 km/h 8.0 -> 1.55 (container 1.0 -> 0.62 m/s); the 0.45 off-centre 50 km/h case was unstable (recoil up to 31 m/s, repeated contacts), 0.1 repeats exactly. (B) ?rollwall: physics/rollfoot.ts rolledFoot = the drawn rolled footprint (shared section maths render/rollsection.ts, the 12 roll pictures, wheels, aboard load) used by contact.ts carContact and cones/coneCar.ts bodyContact; at 90 deg box/curtain/loaded transporter 4.00 m (was 2.55: cars sank 0.7-0.8 m into the drawn body), tankers 3.70, military 3.55, empty transporter 3.00, flatbeds 1.8-3.9 by load (bare side was a 0.61 m invisible wall). Proof: gap to the drawn edge 0.00 m in every case; a car 0.3 m outside is free in all 48 cases; container vs rolled flatbed overlap 0. Not covered: rolled CARS keep their upright box, coneTape and track walls use the spec width. worldhash/simhash off SAME. PHONE: hit / drive beside a rolled box trailer and a rolled flatbed with &rollwall=1 - cars stop at the drawn edge, no invisible wall; a container barely bounces a car (&loosesolid=1).
- [ ] TURINI SNOWY HILLS (owner 12-13: "snowy hills on Col de Turini are too steep and slippy. I cannot get up them even in a 4-wheel drive rally car. Maybe less snow or less steep hills"). MEASURED (worker AA, worker/turinihills c90f7087, scratch only): the CAUSE is hairpinrise.ts flattenHairpinRise - it finds 26 apexes, holds +-70 m (+40 m ease) of each flat = 51 % of the road, so the whole 391 m climb lands on the other half: grades median 0, p90 27 %, max 73 %, 1205 m over 15 % (raw traced road: max 26 %, 615 m over 15 %; the real Route de Turini ~7-8 %, short bits ~14 %). Winter start = 94 % snow on the road (mu ~0.35). A stock 4WD WRZ climbs 0/14 steep stretch runs in winter (pull limit on snow ~17.5 % grade; dry 14/14); studded 7/14; RWD/FWD 0. Top-down nothing shows the slope. OPTIONS (lab predictions, winter, 4WD WRZ/studded/Delta/Quattro/RWD/FWD of 14): A same zones, climb spread evenly: max 17 %, 12/14/5/13/0/0; A2 zones +-45+30, even: max 12 %, 13/14/12/14/0/3 (hairpin leg gap 5.9 -> 7.4 m: check the demo driver + AI); A3 = A2 x 75 % climb: max 9 %; (b) less snow (all snowy levels unless per-level): 50 % cover -> WRZ 6/14; (c) A2 + 50 % snow -> every 4WD 14/14. Recommended A2 (+ wall check; fall back to A). ASKED the owner. Was: measure in the real game the grade along the stage (hairpins are flattened by hairpinrise.ts, so the straights carry the climb), the snow/ice cover the weather lays (Level.snowy), and whether a 4WD rally car can climb each steep stretch on snow / ice / dry; then PROPOSE to the owner (less snow, gentler grades, or both) with numbers before building. (My quick grade script tools/scratch/_turinigrade.mjs read the climb wrongly - not trusted.)
- [ ] PUNCTURE HISS INAUDIBLE (owner 12-13: "punctures maybe a tiny bit quiet ... I can hear the initial noise but [not] the hiss afterwards ... I asked you to make it quieter, but I can't hear it at all"). audioliquid.ts HISS_TRIM_DB -10 (owner 12-07) trims the puncture / slow puncture / blow-out tails and the slow-leak loop; tail at -10 = -49 dBFS rms (0 dB -39). Premix sent: now -10 / -6 / 0 / +4. OWNER: "all the hisses the same volume ... controlled so they play out at the same volume ... maybe how it was before to -4 dB" -> MERGED 4588c371 (worker AB) ?hissmatch: measured as played (22 kHz files on a 48 kHz context; offline model = in-game tap within 0.05 dB), today the four sit 11 dB apart (puncture -49.1, slow puncture -50.9, blow-out -39.9, slow-leak loop -39.9 dBFS); on, all four at -43.1 (HISS_LEVEL_DB -4 = the one number; HISS_MATCH_DB offsets 0 / +3.22 / -10.69 / -9.24); in-game on: -43.15 / -43.10 / -43.24 / -43.12. Puncture, slow puncture and loop ~4-6 dB louder than today, blow-out tail ~3 dB quieter; blasts unchanged. Wavs sent. Hashes off SAME. PHONE: &hissmatch=1 - every hiss heard, all the same level (-4 dB: owner "let me try it in game").
- [ ] TRAILER WHEELS AS WHEELS (owner 12-13: "the trailer wheels should act as normal wheels and degrade surfaces faster as there are more wheels passing over it / grip and leave marks if sliding"; plan OK'd "sounds good"): each of the 6 trailer wheels reads its own ground for grip, feeds the same wear cells (snow pack/ice, grass, ruts, dirt), leaves tracks/skid marks; player, AI and physical traffic rigs; frame cost measured. MERGED (worker AC, worker/trailwheels b51c8772) ?trailwheels: world/wheels.ts one source for the 6 wheel spots (axlerows uses it), wear.ts sweepWheel shared, world/trailwear.ts, trailer.ts sixWheelForces (per-wheel mu, split-ground yaw moment), marks + spray for trailers (they had none). Proofs: split ice brake yaw 0 -> 1.77 deg/s (35.6 kNm); snow -5 C: one rig crossing packs snow (40 % packed, 21 % ice) where a car needs 4; grass: rig drive 1 = 67 % dirt (car 0). Dry tarmac: the trailer never slides in normal driving (brakes never lock, EBS), so skid marks need a real slide (forced in the game: streaks shown). Cost +3.3 us per trailer step (~0.04 ms a frame for 6 rigs); browser frame runs noisy. Traffic trailers: wear, marks only under the traffic rule, no spray. Hashes off SAME. PHONE: &trailwheels=1 - tracks behind the trailer on snow, grip with one side on grass/ice, spray.
- [ ] TURINI GRADE (owner 12-13: "can't get up with ice spike tyres ... go to like 50% or 40% so it is still steep and hard but not impossible, let me test"): MERGED (worker AA, worker/turinihills 90807434) ?turinigrade dial: scales the climb after the hairpin flattening (hairpins stay flat, legs meet closer). Max grade 73 -> 36.5 % (0.5) / 29.2 % (0.4); m over 20 %: 885 -> 245 / 135. Winter start, made it of 14: stock 4WD WRZ 0 -> 10 / 11 (fails only the steepest 710-880 stretch, plus 4120-4190 at 0.5), studded 7 -> 14 / 14, Delta 0 -> 5 / 9, Quattro 1 -> 10 / 12, RWD 0 / 0, FWD 0 -> 1 / 4; dry: all 4WD 14/14. AI field (5 WRZ, winter, 420 s): today leader 1890 m, rest ~510; 0.4 leader 4268 m, others 790-1340 still creeping; none finish in 420 s. Props and ground read one rise (no float/sink); propcheck with turiniprops + 0.4 OK; hashes off SAME. PHONE: &turinigrade=0.5 and 0.4.

### From TODO.md: 0a4. OWNER PHONE TEST 12-13 AFTERNOON

- [ ] OVERNIGHT EXTRAS (owner 12-13: if there is time and spare workers): a car batch or two (batch 13+, the class rules: thin classes first), more WRC stages (one famous stage per rally from the map data, as the others) and more Dakar stages (dakar-4.. on the same builder, no extra hazards). OWNER 12-13: WRC all 9 (Portugal Fafe, Germany Panzerplatte, Argentina El Condor, NZ Whaanga Coast, Corsica, Mexico El Chocolate, Japan, Croatia, Estonia; split long ones like Turini; names for the owner); Dakar 4-6 rocky canyon / dune sea / dried salt-lake plain, each its own time of day. PLUS (owner 12-13) a TRACK QUEUE that keeps chugging between major tasks: the major tracks we have missed (UK, Europe, F1, US); foreman list proposed 12-13 (F1: Albert Park, Interlagos, Red Bull Ring, Zandvoort, Imola, Montreal, Singapore night, Baku; UK/IE: Lydden Hill circuit + RX, Mondello Park, Isle of Man Mountain Course in stages; Europe: Hockenheim, Nurburgring GP, Mugello, Portimao; US: Laguna Seca, Road America, Watkins Glen, Indianapolis oval + road course); OWNER 12-13: F1 all but Baku (dropped); Lydden Hill we have (Slidden Hill); Mondello Park (not built) + Isle of Man (stages) yes; Hockenheim, Mugello, Portimao yes (none built); the Nordschleife is built (the GP loop is not: suggested as a second layout); US: skip. Every new track: the standard steps (natural line, props pass, barrier check, full size). DEMOLITION DERBY (owner 12-13): UK style - everyone drives round in a circle (laps), reversing allowed; points for the damage you cause to others; put a car out and it is out; no resets or limited resets; a car is OUT when it cannot move ~10 s, its engine dies, or it loses two wheels; AI picks targets and rams, mostly backwards (foreman idea, not objected to). THREE event types (owner 12-13): LAST CAR STANDING, MOST POINTS, and a MIX OF LAPS AND POINTS. ALSO (owner, the normal game): a car too damaged should have its engine die - today a seize comes only through engine heat (radiator/oil loss, physics/engineheat.ts); owner 12-13: the engine dies (stalls, cannot be restarted) when its fluids are lost / it runs too hot and seizes (as now), OR on SEVERE damage only - hit too hard, the car too broken for the rest to work (drivetrain bent); plan the severe-damage rule (threshold from the existing damage model, which hits count, what the player sees) with the owner before building. DAKAR 4-6 DONE (worker BA, worker/dakar456, ?dakar456, MERGED by the foreman 12-14): Pairs-Dakkar 4: Canyon Clatter (rocky canyon, 8 h), 5: Dune Sea Slog (dune sea, 18.3 h), 6: Salt Flat Scoot (salt lake, 12.5 h) - NAMES PROPOSED 12-14, owner to pick; worldhash / simhash off SAME; numbers in NOTES. SALT LAKE RESETS (BA b0d4768e, merged): AI arrive at bends at 40-60 m/s, run wide and hit rocks/pits/cactus/stones placed close to the route; fix in the stage data: DakarTheme.routeClearM (CLASSIC 9 m as before, SALT_LAKE 60 m) - resets 24 -> 10 over 2 seeds x 6 AI (stages 1-5: 0-2 per car). Frame time at the densest spot (shared, loaded laptop): dakar-4/6 no heavier than dakar-1. ROOT (shared AI, NOT changed): ai/line.ts plans dirt bend speed from mu 0.56 x peakK 2.10 = 1.18 g, uncapped, and a placed car can start at lineRun's 64 m/s - see AI OFF THE ROAD entry. TOOLS: framecheck.mjs hangs when window.__game is late (an exception inside its async promise executor); thumbs.mjs drops switch-gated levels (turini-1/2, fafe, panzer) from the index on every run - both QUEUED. The dune sea reads brown, not golden (sand drawn as grain over the base, all Dakar stages): OWNER 12-14 "leave Dakar how it is" - no change; names kept as proposed. PHONE: &dakar456=1.
- [ ] WRC STAGES: THE STONES (owner 12-14: "we can pass it all, just do the stones after"): the eight passed stages (Fafe, Panzer, El Condor, Whaanga, Corsica, Mexico, Japan, Croatia) are the default; the stones on them are the open job (the rally stones rules, NOTES; Estonia, worker BV, is still on test).
- [ ] RESULTS TABLE: PENALTIES (owner 12-13 phone picture, a 20-car rally stage, scratchpad owner-results-1213.png: "penalties are written but not applied to the grid ... show the applied penalty and their time as it was, but their position relative of both"). MEASURED in code: the order and GAP already use total = time + penalty (raceflow.ts endRace), but the TIME column shows the TOTAL (menu/race.ts 314/357 fmt(racer.total)), so a +5 s looks unapplied. Fix (switch): TIME = the time as driven, PEN = +s, order and GAP by the total (so the place reads from both). ALSO in that picture: P1-P3 all 4:03.80 +0.00 (three identical stage times - identical outcomes = a bug, find the cause), a header reading STARTS, and the REPAIR column cut off at 390 wide. MERGED (worker AT, worker/results 4e562861) ?resultspen: columns POS, CAR, TIME (as driven, ~ kept), PEN, TOTAL (time + pen; landscape only - at 390 portrait it does not fit beside REPAIR, so it is dropped there), GAP (from the total), BEST (only when someone has a lap time), REPAIR; the note reads "PLACE AND GAP = TIME + PEN". Narrow table 13 px, 4 px gaps: 390 px pane 362/362 (was 424/362, PEN + REPAIR clipped), 844 fits; laps table with BEST fits both. IDENTICAL TIMES cause: ai/traits.ts caps pace at 1, so at the hardest difficulty equal cars (6 of 20 rally-4x4 on Col de Fromage) get one lineRun prediction and every "home before your green" car = pred x 1.12 -> identical; fix: the prediction takes the driver's own +-3 % (game/grid.ts driverSpread, from the traits seed; who is home is decided before the spread) -> no ties. STARTS = the wrapped tail of "STAGE · STAGGERED STARTS" on a scrolled pane; now "STAGE · STAGGERED". Hashes off SAME. SEEN, not changed: an estimated car at under 25 % of the stage uses the prediction and can top the table; home cars use x1.12 while driven cars end 0.97-1.08. PHONE: &resultspen=1 - a rally stage with a cut: TIME as driven, PEN, place from both; nothing cut off; no identical times.
- [ ] CAR BATCH 15 - PASSED 12-15 (default; worker BU 34f6caf2), 8 race rows on roster road cars, NAMES PROPOSED: Nissun GT-Arr GT3, Lamburghini Hurrikan GT3 Evo, ?vantgt3 Aston Martyr Vantage GT3 (GT3 2 -> 5), Vaxhaul Ashtray BTCC, Hiyundai i30 N BTCC (BTCC 2 -> 4), Fjord Arr-Ess 200 Evo, Renolt Cinq Maxi Turbo (Group B 3 -> 5), Vaxhaul Coarsa S1600 (Super 1600 3 -> 4). Figures EST (from memory). GAP: GT3/BTCC builds lap 3-11 % slower than the purpose-built racers - race levels did not reach race grip/aero (batch13-plan gaps G1/G2), true of every race row. OWNER 12-14: YES - race-level upgrades add race tyres (grip) and downforce, balanced PER CAR and REALISTIC where possible (owner 12-14): each race row its own tyre grip and downforce from the real car's class and spec (a GT3 has GT3 aero, a BTCC car BTCC aero, a Group B car little), not one number for all; the class ends up close on pace as real series are: QUEUED (worker, ?racegrip; measure every race class: build vs purpose-built lap times; road cars at road levels unchanged). Rally4 has no candidate under the rules. FIX racegrip BUILT 12-14 (worker CB, worker/racegrip, ?racegrip, branch not merged): race tyres through the tyre system (GT3 Slick, BTCC Slick, RX Mixed new; the existing Gravel for the rally series; Test mode fits the series tyre free from the series page, Story buys it) + the race row's downforce at its race BODY level + the AI's speed plan counts the build's grip. Lap vs the series' purpose-built cars, before -> after: GT3 +3.1..5.9 % -> -1.5..+1.3 %, BTCC +5.1..10.8 -> -1.8..+1.7, RX Super +8.0..8.5 -> -1.7..-0.4, Kit 1.5-1.6 +7.5..10.1 -> -5.1..-0.2, Kit 2.0 +6.2..9.8 -> -5.9..-2.6, Rally up to 1.2 +6.4..8.1 -> -4.6..-1.8, Group B +3.5..23.5 -> -5.7..+10.2 (Cinq T2 +10.2 slow, RS200 -5.7), 4WD turbo -0.1..7.1 -> -10.2..-5.0 (i20 N -10.2 fast), Super 1600 +7.1..13.5 -> -1.0..+6.1, Folkrace no gap. See ENGINE.md RACE GRIP. PHONE: &racegrip=1&buildlist=1.

### From TODO.md: 0a3. PRE-STORY SHAKE-DOWN (owner 12-13; decisions in NOTES.md)

- [x] BUGS (worker AF, worker/bugsweep 0e1c7a2b, merged tools only; NO src change): (A) RX two jokers: no game path sets 2 jokers (a human driving the lane twice only; AI takes 1); the lap-3 stick was racecheck's own teleport breaking a wheel (fixed in the tool: repair after each jump; a 2-joker race ends with +30 s on the fake clock); racecheck stays KNOWN until it runs on a real screen (hangs headless). (B) ?finishest built and measured, NOT better (stage order still wrong, circuit identical) -> dropped. FACT: a joker really costs ~1-3 s (extra length 0-86 m; slidden-hill's is 44 m shorter), the flat 5 s default is ~4 s high: a data-only estCost 1.5 OFFERED; OWNER: "no, it should take 5 or so surely, or is that just how long it takes an AI to take the joker? jokers are different lengths on different tracks" -> explained (estimate only, not a penalty); asked about per-track values. OWNER 12-13: per-track joker cost. MERGED (worker AR, worker/jokercost c9c399ab) ?jokercost: joker lap minus the same car's normal laps (laps 2+), rally-4x4, 6-lap races, diff 1/2/3 x 16 seeds, lone car (6-car field as cross-check): slidden-hill 1.4 s, knobhill 2.3, L.A. Lively 2.8, Holjes 4.1, Pembreezy RX 4.0, Nitrous Nook 8.5 (diff 1+2 only: the AI WEDGES in its joker lane at diff 2/3 ~983 m - 24 of 32 lone runs reset, 153 resets in the field: QUEUED BUG) -> MERGED (worker AX, worker/nookwedge b2ab8809) ?nookwedge: NOT the joker lane - the MAIN line's east hairpin just past the gap jump (540-553 m), joker or not. CAUSE: the speed plan's backward braking pass (ai/line.ts planSpeeds) counted full braking over the ~44 m the kicker throws the car, where its brakes do nothing; it landed ~28 m/s on a plan of 22, needed ~7 m/s2 to make the hairpin with 5.7, ran onto the bank and steepClamp stopped it. Diff 1's slower plan scrubs it. FIX (shared AI, switch): ai/airSpan.ts marks a kicker's flight to its landing table; no braking credited there, so the AI brakes before the kicker. Lone rally-4x4, 6 laps, 16 seeds - runs with a reset / resets / 6-lap mean: d1 0/0/420.7 -> 0/0/421.9 (+0.3 %, noise-level); d2 10/26/423.3 -> 0/0/406.9; d3 15/87/447.6 -> 5/6/410.1. 6-car field, 8 seeds, all resets: d1 27->22, d2 66->17, d3 164->69. Other RX: only L.A. Lively has ramps (its joker lane): resets 0/0, joker 0.3-1 s quicker, laps same. SECOND SITE ~1100 m (after the crossover, diff 3: 6 resets in 5/16 with ?nookwedge) -> MERGED (worker AX 1e6ada95) ?dirtbank: not the dirt - the line there is tarmac (mu 1.06) and the plan right; the car brakes 34->17 m/s turning in, the front saturates (slip 0.3 rad), runs 6 m wide onto mud and the bank. ai/planBrake.ts brakeLeft took the full cornering grip as the friction circle; with the switch 0.8 of it (COMBINED_SHARE). 0.9 / 0.85 do not fix it (3 / 2 runs of 16 reset). Lone rally-4x4 16 seeds x d1/2/3, both with ?nookwedge: Nitrous d3 resets 6->0, 412.1->403.9 s, off 27.2->16.5; COST ELSEWHERE (every tarmac bend entry): Slidden Hill +4.1/+4.5/+4.4 s (+1.6 %), Holjes +3.7/+2.1/+2.3, Pembreezy RX +3.3/+2.4/+2.2, Knobhill +1.0/+0.6/+0.7, L.A. Lively level; resets elsewhere 0->0, off-road within 0.4 s. FOREMAN: merged for the owner to judge (owner 12-13: slower on some tracks "not really an issue"); RECOMMEND keep (an AI that never wedges is worth ~1 %). OWNER 12-14: KEEP IT (phone test still to come). Joker cost data (8.5 / 2.8) not re-measured. Hashes off SAME. PHONE: &nookwedge=1 - Nitrous Nook at difficulty 3: AI land the jump and make the hairpin; results check: unfinished cars without a joker exactly 1.0 s earlier on Pembreezy RX, order unchanged. ?jokeridx: drive() held the main line's path/index after jokerStep/pitStep switched the state to a branch -> planDecel read past the branch's end; afterSwitch goes on from the new path: throws 1/24 -> 0/72, the guard reached 5/24 -> 0/24. Hashes off SAME. PHONE: &jokercost=1&jokeridx=1 (an RX race; jokercost shows only on an unfinished car's estimate). (C) the audio throw not reproduced (24 demo swaps, 8 menuchecks clean); weak leads: highway placeholder slots, game.car undefined at a session swap; the stack logging stays. (D) Killder: objcheck passes now (1375 objects, 0 moved, 4 runs) - the 6/1118 note was stale.
- [ ] RACE NUMBERS (owner 12-14): ONE driver number 1-99, picked in SETTINGS next to your name, REMOVED from the garage paint shop; the game puts it on your car AUTOMATICALLY for every organised event (circuits, rallycross, rally stages, hill climbs, Dakar, ovals - anything with a grid or start order) and takes it off for free driving (highway, free roam, Test Centre); same rule in Test mode and Story; asked together with the name when Story asks your name at the start (until then, Settings). Not the same number as an AI in the field (the AI renumber around it). MERGED (worker BR 5334d496) ?racenum: Settings row -10/-/#N/+/+10 (NONE until picked, profile.raceNum, with or without ?names); the paint shop number row gone; the car wears it at an organised event (category.ts isOrganised: circuits, rally incl. Dakar/generated stages/hill climbs, rx, ovals; not roads or test) and none at free driving; AI never take your number; results "#27 YOU". PHONE: &racenum=1&names=1.
- [ ] NAMES - MERGED (worker BM 55860f35) ?names: 91 parody driver names (src/drivernames.ts, dealt by the race seed, no repeats) on the results table (#7 LOBE on a phone, full name wide) and podium; YOUR NAME + SAVE at the top of Settings (profile.name; YOU when empty); filter src/namefilter.ts + blocklist src/nameblock.ts: normalises spaces/dots/leetspeak/repeats, 73/73 bad caught, 55/55 innocent pass (Scunthorpe, Dickens, Essex, Penistone, Wankel, Fukuda, Nigeria...), "THAT NAME IS NOT ALLOWED". Mockups on the morning page. Left: highway racers unnamed, AI names do not avoid yours, Story name prompt later. PHONE: &names=1 - set a name in Settings, try a rude one, race. WAS: AI driver names on results; the player's name in Settings with a thorough filter; Story asks for its own name at start; studio name before publishing.

### From TODO.md: 0b. TURINI PROPS ON THE ROAD (CI propcheck 12-13; never checked while ?turini was a switch)

## 0b. TURINI PROPS ON THE ROAD (CI propcheck 12-13; never checked while ?turini was a switch)
- [ ] ?turiniprops MERGED 615f4725 (worker W): 9 solid props on Col de Turini's road. Cause (world/levels/turiniclear.ts offTheRoad): six corner blocks and a marshal were moved 8 m out from their OWN leg onto the hairpin's OTHER leg (the landing spot was only checked against props, never the road); one block's middle was off the road but its 5x5 body 2 m on it (movesOff tested the middle); an 18 m sponsor board (stagegen dressStageSigns, 'board' never moved) lay across the other leg. Fix: a moved block/crowd/small piece must clear every leg, a block/crowd whose body overlaps moves, a board on any leg is dropped. Every failing piece had no clear spot and was DROPPED (blocks 23 -> 16, crowds 27 -> 23, boards 24 -> 23, cones 3688 -> 3677). propcheck: off turini FAIL 9 (CI stays red on this until passed), on all clear. worldhash/simhash off SAME. Before/after pictures checked (a block + a crowd on the tarmac at a hairpin junction gone). PHONE: drive Turini's hairpins with &turiniprops=1 - nothing on the road, the hairpins not too bare.

### From TODO.md: 0c. TRAILER PIN SNAP (found by worker U, player too)

## 0c. TRAILER PIN SNAP (found by worker U, player too)
- [ ] ?pinsnap MERGED ee782ba5 (worker U, split from worker/rigdrive): a cab roll over 5 rad/s snaps the pin, and the contact push read as a RESET (wasReset's position-jump test), so lineUpTrailer stood the trailer back up with its load. Now only vehicle.ts reset() sets car.rigReset and wasReset reads that; lineUpTrailer clears it (the other teleports, recoverAI / recoverCar, end in a reset). Proof (_pinsnap.mjs, Thruston, box, cab roll 8 rad/s + 1.5 m push): on the trailer goes over (side), load 10 -> 0, 41 pieces thrown; off it stands up, load 10 kept; reset lines it up in both. worldhash/simhash off SAME. PHONE: roll a Scanyah with a loaded trailer hard - the trailer should go over with it, not pop upright; RESET still lines it up.

### From TODO.md: 0. OWNER REPORTS 12-12 (diagnosing, workers A/B/C; no fix yet)

- [ ] ?aitrailers REVIVED (owner 12-12 again: "in a race with a truck and you select a trailer in test mode, the AI will also have trailers and the grid spacing ... logically spaced out to fit, but still even"; first asked 12-08, coded 12-09 on worker/i-aitrailers 349d6321, never proven or merged): MERGED 1609c03c (worker P): grid even (each column 26.34 m apart = rig 17.34 + 9 m, no overlaps in 24 grids), no trailers without the player's; aiReset mends the rig; RIG_TIP_SHARE 0.45 caps the rig's planned grip by the trailer's tip point (rolls 21 -> 3 per 150 s); +6 ms median at CPU x4. BUT AI rigs race badly: Thruston no lap in 120 s (offs 27-71 s, folds 85 deg in 5/12, the R17 bend), oval laps 48-89 s vs 30-39 without trailers; the AI line does not know the trailer's width / pull. Existing bug (player too): a cab roll > 5 rad/s snaps the pin, the contact push reads as a reset and lineUpTrailer rights the trailer. FOLLOW-UP worker U (worker/rigdrive 72e38b28, not merged): ?pinsnap proven (only reset() lines a trailer up); the rig line (ai/rigLine.ts, speed at the trailer axle 0.6 of tip point, lean, keep-on) cut offs (Thruston 9.3 -> 5.2 s) and added laps (57 -> 62) but DOUBLED ROLLS (1.11 -> 2.42; oval 0.69 -> 2.13) and hits up - not merged. Retasked 12-13 02:15: why a lone rig enters R17 at 10 m/s against a 7 m/s plan, then the bunching, the lean kept only if 6 seeds show a gain. Not for the phone yet.

### From TODO.md: 1. UNDER TEST (on the phone now)

- [ ] ?bowwave - REWORKED 12-09 (worker H, worker/h-bowwave): the V spray kept (start clamped to the real nose), plus ONE thin bow ripple ahead of the nose (render/bowwave.ts) that carries on ahead when the car slows below the wave's speed; side spray and wheel ripples unchanged. Not merged until the owner approves the picture.
- G2's ?tapfade (worker/g2-tapfade, f6ef15e2) is superseded by the passed TAP TO START on the loading page and will not be merged.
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
?gravelwear and ?gravelspin (the RWD climbs), ?wallshoulder (the highway racers' near side),
?pitpick (the pit box chosen on entering the lane) and ?classes2 (the car classes) PASSED 12-01,
the default (TODO-DONE, PASSED 12-01).
?upgrades (the upgrade levels, the agreed garage, SUSPENSION and BODY) and ?faults (QUALITY's
random faults) PASSED 12-01, the default (TODO-DONE, PASSED 12-01, UPGRADES AND FAULTS).
?pittiming (the AI's pit stop lap as the joker's) PASSED 12-01, the default (TODO-DONE, PASSED
12-01, AI PIT TIMING).
?aisight (the AI rework's F: the AI react only to the cars they can see) PASSED 12-01, the default
(TODO-DONE, PASSED 12-01, AI SIGHT).
?upgradelooks, ?rustgrade, ?paintlock, ?springcolours, ?upgradeprice, ?roadversions, ?hairpinfollow,
?pitstuck, ?cooldownplain and the car batches 3, 4 and 5 PASSED 12-02, the default (TODO-DONE,
PASSED 12-02).
?debrisgrid, ?venuegrid, ?prescot, ?shelsleywoods, ?stonesolid and Spikes Peak's drops (?spikedrops,
?dropblend, ?dropdepth, ?droplip, ?dropstreaks, ?dropposts) PASSED 11-28, the default (TODO-DONE,
PASSED 11-28, DEBRIS GRID ...). ?understeer and ?pitentry passed too (Worker A defaults them).

### From TODO.md: 2. BEING BUILT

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

### From TODO.md: 3a2. The owner's list of 11-13 (bugs first, then tracks: "Do all tracks first", then cars)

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
18. F1 vs WORLD CIRCUITS in the menu: PASSED 11-16, the default (TODO-DONE, PASSED 11-16, THE PASS
    BATCH 3).
19. LOW RANGE: PASSED 11-17, the default (TODO-DONE, PASSED 11-17, LOW RANGE).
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

### From TODO.md: 3b. Tracks (the venue helper builds, the foreman reviews, the owner passes; one switch each)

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
  Park = BLIGHTY PARK, the Nitro-style one (after Glen Helen) = GLEN HELLISH (built as NITROUS NOOK, PASSED 11-29), the swap-over = SWAPSIES (built as
  CROSSOVER CROSS, PASSED 11-29). Real (traced, real tarmac / gravel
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

### From TODO.md: 3d. The older open plans (in this order)

- [ ] TORN CORNERS DRAW ONLY WHAT STAYED - BUILT 12-06 as ?armsgone (owner 12-06: "Anything that can snap off and is emitted should, a bit like real life, so I guess really it should go down to the frame. Maybe the frame rails can just bend more if in a big impact. But if the wheels just come off, then the frame rails can stay."): a part thrown with the wheel (car.suspOff: strut, wishbone, drive shaft, track rod) is not drawn at that corner, top view (render/carcorners.ts) and underside (render/carunder.ts) alike; a torn wheel with its arms not thrown looks as today; the frame rail is bent by the tearing hit's size (car.tearSize, recorded once in wheelBits): none up to 0.5, rising to BEND_DEG at 1 (options 25 / 40 degrees; the one number is `bendDeg` in render/carcorners.ts). Owner to pick the bend.
- [ ] F1 TEAMS: WIDER SPREAD OF UPGRADE LEVELS (owner 12-08: "can the cars upgrade levels vary a bit more across the teams"). Today's stock levels are only 8-9 (carlevels.ts) and the pace spread is +-2 % power, +-1.2 % grip. A per-team level table and a matching pace spread are PROPOSED to the owner; waiting on their OK before building.
- SPIKES PEAK (round 2, the rework, its own track type, the 5 km course, its stones, rocks,
  marks and drop looks) PASSED 11-29, the default (TODO-DONE, PASSED 11-29); ?hillgrade (the grade
  engine, the endless road's climb) PASSED 11-29, the default (TODO-DONE, PASSED 11-29 (sixth
  batch)). ?climbshade and ?hillnotape PASSED 11-29 too (owner:
  "yes spikes"), the default (TODO-DONE, PASSED 11-29, THE CLIMB'S SHADE AND NO TAPE).
- SHELSLEY SQUALLS (?shelsley): PASSED 11-29, the default under HILL CLIMBS (TODO-DONE, PASSED
  11-29 (seventh batch)). Its road's ends (?climbends) DROPPED 11-30 (TODO-DONE, DROPPED 11-30).

### From TODO.md: 3e. Small open items

- DRIVER NAMES (K16): every AI racer a name (parody puns, the NOTES rule) with the number on the
  scoreboard / results; the player sets their own in settings with safeguarding (no swearing, slurs
  or racism; a filter that catches spaced / leetspeak spellings). Proposal / mockup first. S-M.
  THE DONINGTON FOLLOW-UPS (owner 12-01; the ?aisight report at Dongington): ?hairpinfollow PASSED 12-02, the default (TODO-DONE,
  PASSED 12-02). ?liftfirst PASSED 12-02, the default 12-05
  (TODO-DONE, PASSED 12-02, LIFT FIRST).
  THE HIGHWAY'S ROLLING START (?rollspeed): SUPERSEDED by ?rollgrid's flying start, passed 12-05
  (TODO-DONE, PASSED 12-05, THE ROLLING GRID HELD AS ONE).

### From TODO.md: 5. QUESTIONS FOR THE OWNER

- ANSWERED 11-15: CROUGHED RX'S JOKER - none (owner: "no joker if it's not there in real life");
  the hand-laid loop removed, the level passed (TODO-DONE).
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

## PASSED 12-17 (owner): ?tcperf (worker ER, worker/perfmarks)
?tcperf (the Test Centre's far-car carry, thinned decisions, bay plans kept and spread: ai/roamLod.ts, docs/specs/tctraffic.md section 9) passed ("much better"). It is the default; the FIX entry, the testlist entry and every off path (isClear's old per-sample loop, the unmemoised plans, the all-cars look, the unspread wakes) are deleted. worldhash 2f814c13... and simhash 5543fbb6... totals unchanged (the Test Centre is in neither).

## THUMBNAILS PASS 12-16 (owner: "pass, do them all"; worker DY, worker/thumbsA)
?thumbart is the default (the mini line, the free-roam arrows, the pictures); the art list is data (assets/thumbs/art/index.json from tools/thumbart/build.mjs); 36 circuit / rallycross / oval / stadium venues have a picture each, their layouts share it (contact sheets A-batch1..4). worldhash and simhash SAME (menu only).

## PASSED 12-16 (owner late morning)

- [x] PASS 12-16 END OF DAY (owner: 22 switches passed, ?tcfault dropped, ?driftrec a dev tool; worker EN, worker/bigpass): tcfix, tclicence, lplates and lroof, parkedsys, markcull, nostubs, leakends, aihandbrake, upvariety, startsound, rotary, nowhoosh, hockenheim, estonia, dakar456, turinigrade (the 0.35 climb stays; the test dial is gone), softedge, saltwear, fluidsoak, names, racenum and resultspen are the default, their switches, testlist entries and old paths deleted (the old results table, the paint shop's number row, the old class-by-levels rule, the stub, the front-pair leak). DAKAR_STAGES holds all six stages. ?tcfault dropped with ALL its code (contactfault.ts, the shove window, the learner back-off, the sheet NOTE). ?driftrec stays as a dev tool: off the test list, nothing runs without its switch. Kept gates: tcmissions2, tcexaminer, tcbusy, tcrules, buildlist, racegrip, driftrec, soundtest. [sim] [world] [look]
- [x] PASS projtime, driftevent, drift, tctraffic, tcmissions, conekerb, ghostdodge (owner 12-16; worker DV, worker/pass1216): made the default, the seven switches, their testlist entries and the old paths deleted - projected AI times with the unfinished penalty, the live place and the draw rule (the old live-place loop, STAGE_DRIVEN_RATIO and the flat +-3 % driverSpread are gone); the drift slide controller, the drift track Ebisoo Minimart in the menu, drift qualifying and tandem battles, the drift HUD box, sheet and guide, no lap count for a drift event; the Test Centre roaming learner traffic (no racer grid there: racerCount) and missions 1-4 with the leniency and the advisory sheet (the old coneCourse and reverse box are gone: mission 4 paints its own); loose objects slide to the run-off fence, not pinned at the floor edge; the AI races a car going about its speed instead of swerving. KEPT as switches: ?tcmap (the Test Centre level), ?driftrec (a tool), and every other switch the owner did not pass.
- [x] TRACK ART RULES + PASS tcmap, tcpark (owner 12-16; worker EC, worker/artrules): no vehicle in any track picture, one picture per track (Wobbly = the Old Wobbly oval, Turini 1 = the night picture, four new set-stage pictures, the check in tools/thumbart/onepicture.mjs), the Test Centre on the track select for everyone; see NOTES.md for the pictures, the hashes (worldhash d23093c0..., simhash e5d59330... SAME) and why ?parkedsys stays a switch.

## PASSED 12-14 EVENING (owner: "we can pass it all")

- [x] PASS the new cars (owner 12-15: "Pass the new cars"; worker DH, worker/carpass): 28 switches made the default and deleted - batch 15 race rows (gtrgt3 huragt3 vantgt3 astrabtcc i30btcc rs200gb cinqmaxi corsas1600), batch 16 drift cars (s13road s15 rx7 chaser skyline supradrift zdrift e46drift) and driftspec, batch 17 (twingo fiestar4 porch962 madza787 ordir10 tundratt torolocko jondear passattfr idr s800). Deleted: every FIX gate and the off path (the `...(FIX.x ? [...] : [])` spreads are plain entries; the shadowed old entries they overrode in carlevels.ts stock levels and carpaint.ts TYRE_LOOK; carclass.ts listIf and the `!FIX` road-class entries; the `gated` helper of cars17tables.ts, the `isOn` field of the batch 16 / 17 car lists, the batch 17 Twingo pair ternaries), the 28 fixes.ts entries, the testlist entries cars15 / cars16 / cars17 (the racegrip and buildlist entries no longer name the car switches), tools/scratch/cm-apply17.mjs (the one-shot that wired the switches in) and the S13ROAD / DRIFTSPEC env lines of the cy-* scratch tools. KEPT: ?racegrip, ?buildlist, ?upvariety, ?rotary (not passed; the race rows are reachable through them, the cars themselves are in the garage and in their classes on the plain link). driftspec.ts keeps its `!FIX.upvariety` test (the steering lock is the SUSPENSION ladder's with ?upvariety). drift-s13 is the road Nissun Sylvya S13 (151 kW, road class Sports 2.0 L) with the old drift car its Drift Pro build; the garage's measured carstats.ts still holds the old drift-car numbers for it, shadowed by carstats2.ts (carstats.ts is generated: a regeneration drops it). [sim] [world] [look]
- [x] PASS turinirework (owner 12-15: "Turini rework, I think, yes, that can pass"; worker DB, worker/turinipass): Col de Turnip 1 and 2 (turini-1, turini-2) are the default; deleted: the old one-stage `turini` level (LEVELS entry, buildTurini, TURINI_NAME / TURINI_KM_M, laplengths entry, menu kind / climate / category / WRC_IDS entries), the old-road branch of buildTuriniFrom (`byFootprint`: now always the footprint rule), turiniclear.ts offTheRoad (the middle-point rule and its ?turiniprops reach points: only the one-stage build used them; isFree / outsideSign stay, turinifoot.ts uses them), ?turiniprops (nothing else read it) and both testlist entries. ?turinigrade stays (the test override of the 0.35 climb, not passed). venues/turini.ts (the traced road) stays: tools/turinireshape.mjs reads it. A saved last track 'turini' falls back to test-track (profile.ts); an old ghost best named Col de Turnip stays listed in the accolades. Tools now on turini-1 / turini-2: stagecheck, laplengths, propcheck, scratch/aitune/ck_suite. [sim] [world] [look]
- [x] PASSED 12-14 EVENING (owner phone test: "we can pass it all, just do the stones after"), made the default (27 switches, their off paths deleted; the default hashes now equal the old all-on ones): loosemass, enginedeath, oillight, menudenied, loadall, loadtips, lorrysounds, chevronsound, freetrailer, rolledcar, rigputback, nookwedge, dirtbank, overbrake, gravelai, stubtuck, draworder, jokercost, jokeridx and the WRC stages fafe, panzer, condor, whaanga, corsica, mexico, japan, croatia. dirtbank and overbrake are ONE rule now: the plan's friction-circle share is 0.8 up to 22 m/s falling to 0.6 at 32 m/s (planBrake.ts). Their entries follow as they were.
- [x] LOADING SCREENS (owner 12-13): with the return-to-menu job, check EVERY place that needs a loading screen (any slow switch); one loading screen, titled for what is loading. TIPS LINE on loading screens: owner wants it, list first (incl. feathering: tap accelerate / brake to be less harsh) - LIST SENT 12-13 (28 tips; owner: all of them on every loading screen; each tip gives ALL the ways, concise). Owner edits: 11 steering = settings change the stick feel (curve/expo, throw, size; touch only - keyboard left/right are all-or-nothing, the settings do not touch it); 19 cold tyres warm faster the harder you push and the hotter the track; 24 the joker only in the rallycross events that have one. A worker checks every tip against the game before it goes in. MERGED (worker AW, worker/loadtips 250ff904): ?loadall - the one slow switch with no screen was LEAVING A RACE FOR THE MENU (pause MAIN MENU / TRACK SELECT, the results' buttons: enterMenu builds the menu race's level): longest freeze 1.1-3.5 s on the laptop, 4.2-8 s at a phone-class x4 CPU, nothing on screen; now the same loading screen titled MENU (only when the level changes), the work split in 3 tasks (longest freeze 0.6-1.05 s laptop, 2.9-5.6 s x4) - it covers the wait, it does not shorten it. START/RESTART unchanged (already screened); garage->race and Test setup go through START; Story has no entry yet. ?loadtips: one random tip under the bar (never the same twice running), the menu's small face and text colour; 20 tips in src/menu/loadtips.ts, overlap check clean at both sizes, timing unchanged. LEFT OUT (wrong for the game today; worker's suggested wording, OWNER TO OK): 11 - there are no on-screen arrow buttons: "Steer by touching the left of the screen. Settings change how the steering stick feels and its size."; 16/17/18 - pits only on circuits with PIT STOPS on, and RESET does not reset wear: "RESET mends the car and a puncture; on circuits with PIT STOPS on, a pit stop gives new tyres or repairs."; 23 - cut penalties only in rallycross and rally stages, a big circuit cut puts you back: "In rallycross and rally stages, cutting a corner costs a time penalty. On a circuit a big cut puts you back on the track."; OWNER 12-14: use all three -> added to loadtips.ts (23 tips). 26/27/28 (rep) - no rep or Story yet: in when Story is built. NOTE 10 says "spiked tyres", the game's tyre is "Studded Snow". Hashes off SAME. PHONE: &loadall=1&loadtips=1 - leave a race to the menu: MENU loading screen instead of a freeze; a tip on every loading screen.
- [x] WRC FAFE + PANZERPLATTE (owner 12-13 WRC list, first two) - MERGED (worker BD, worker/wrc2 7fa79686), behind ?fafe and ?panzer, NAMES PROPOSED: "Fafe Flyover" (OSM way 267322686, gravel, 4.4 km real / 2.19 km game, 241 m climb, pine/eucalyptus, crowds, one authored 2 m jump crest at m 370 - the 25 m DEM cannot show the real jump; grade max 23.2 % after flattening, 86 m over 20 %: kept, no snow in Portugal) and "Panzer Pancake" (Baumholder range Ringstrasse, concrete, 5.1 km real / 2.6 km game, max 11.7 %, hinkelstein rows as solid rock props 1.6 m off the edge). Sections ASSUMED (OSM names no stage). Demo driver: Fafe 174 s, Panzer 112 s, 0 hits. Frame: Fafe = Acropolis; Panzer p95 higher (ground tiles 12.7 vs 8.2 ms, not traced). Also thumbnails for turini-1/2 (thumbcheck now passes). Standard steps clean. Hashes off SAME. PHONE: &fafe=1&panzer=1. OWNER QUESTIONS: names only. OWNER 12-14: he cannot check real-world details online ("don't trust it, ignore it", e.g. the hinkelstein stones) - the foreman decides those: sections as traced, jump at m 370, stones 1.6 m off the edge, kept.
- [x] WRC EL CONDOR + WHAANGA COAST (owner WRC list) - MERGED (worker BK, worker/wrc3 f7edc677; tool fixes a7a44cd7: framecheck waits for the game, thumbs.mjs keeps switch-gated ids), behind ?condor and ?whaanga, NAMES PROPOSED "El Condor-Blimey" / "Whaanga Wipeout". Condor: Ruta Provincial 14 (Altas Cumbres), 5.2 km real / 2.6 game, uphill, gravel, max 18.8 % (the plateau top was 33.5 % after flattening: not used), no jump (SRTM shows no crest). Whaanga: Whaanga Road, 5.0 / 2.5 km, max 17 %, the sea drawn from the OSM coast but 100+ m from the road (the road never runs by the open sea) - foreman: accepted. Both climate warm (no snow). Demo 221 / 194 s; pro AI 27 / 23 s off. Condor rocks (BK 394bf4b7, merged): boulder rows/clusters every 10 m 3-12 m off the edge, outcrops every 55 m; none within 13 m of the edge near bends (a denser try gave rock hits at hairpin exits); rocks 258 -> 601; demo 223 s, no rock hits; frame time noise. PHONE: &condor=1&whaanga=1.
- [x] WRC CORSICA + MEXICO - MERGED (worker BO, worker/wrc4 3eecc463) behind ?corsica / ?mexico, NAMES PROPOSED "Corsican Corkscrew" / "Guanajuato Guacamole". Corsica: the D 56 north-east of Ajaccio, 5.0 km real / 2.5 game, tarmac 6.5 m (widened from 5.5: pro AI off-road 58 -> 30 s, demo hits 3 -> 1), edge lines as Turini, maquis, walls, max 13.4 %. Mexico: gravel track north-west of Guanajuato, 5.0 / 2.5 km, 2450-2660 m, cactus (snaps, can puncture), red boulders, max 15.2 %. Sections ASSUMED (steeper candidates rejected). Climate warm. Hashes off SAME. PHONE: &corsica=1&mexico=1.
- [x] WRC JAPAN + CROATIA - MERGED (worker BS, worker/wrc5 5ee46317) behind ?japan / ?croatia, NAMES PROPOSED "Cedar Sayonara" / "Croatian Crumble". Japan: Aichi road 490 east of Toyota, 5.0 / 2.5 km, tarmac 6.5 m, conifer plantation from 5 m, armco on bends (wrcstage spec rails), max 6.5 %; pro AI 14 m wide at an S-bend (shared AI); frame 80 ms vs Corsica 49 -> thinning tried (BS a81c99d7: trees 1469 -> 1042): NO gain shown; in a quiet round Japan BEFORE was level with Corsica (61.5 vs 60.6 ms) - the 80/49 was noise. DROPPED (measurably-better rule); branch worker/japantrees kept, not merged. Croatia: county road 2215, Krapina-Zagorje, 5.0 / 2.5 km, villages + church, vineyards, hay bales, 5 short broken-tarmac patches; no added crests (they made the demo crash: measurably worse). Sections ASSUMED. Hashes off SAME. PHONE: &japan=1&croatia=1.
- [x] AI OFF THE ROAD AT PRO PACE ON STAGES (finding, worker BD 12-14): on Panzerplatte the pro AI (aidrivecheck "real") is off the road 34.8 of 73 s; same pattern elsewhere (Spikes Peak 105.7 of 243.7 s, Acropolis 62 s, Sardinia 48 s, Sweaty Lamb 21 s, Shelsley 17.7 of 29 s). Dump: after a long fast straight the car brakes 0.6-0.9, the rear slides (slip 0.2-0.35 rad, "over"), and driverPedals.ts sets brake = 0 while over/drifting - it coasts 118 km/h into a 90 km/h bend and runs 22-28 m wide. Not grip (mu read right), not slope (flat: 32.7 s). Diff 2: 8 s off; mobile 0.4 s. NEXT (worker, shared AI, switch, 12+ seeds on every stage type): keep braking during an over-slide on a hard surface / brake earlier after a long straight; measurably better or drop. BUILT (worker BG 62dc8fa8) ?overbrake: the pedal release is a SYMPTOM (keeping the brake: same or worse, dropped); the CAUSE is the plan treating full steady-turn grip as the friction circle - the front saturates braking into a fast bend. Fix: the plan's friction-circle share falls 0.8 -> 0.6 between 22 and 32 m/s (one ramp, the ?dirtbank system). Panzer 12 seeds off-road s d2 12.2->1.9, d3 27.8->8.2, d4 33.9->16.6, stage 4-6 s faster; RX +0.5-1.9 % race time, circuits +1-2.4 %, contact/incidents mixed at noise. Foreman first said stages only; OWNER 12-14: ONE AI SYSTEM, no per-track change (NOTES) -> applied everywhere by speed: MERGED (2d5c23d4). Prescot hill climb 6 seeds off-road d1 6.1->0.3, d4 42.7->23.6. PHONE: &overbrake=1. GRAVEL (worker BG d360b4c7) ?gravelai MERGED: the same family - the plan used the braking-left-in-a-bend rule (brakeReach) only on grip >= 0.7, so on gravel it braked full while the bend took 0.4-0.5 g; now at every grip (physics only). 12 seeds (both with ?overbrake) off-road s d1-d4: Acropolis 14.8/30.2/53.3/65.5 -> 7.5/11.2/21.4/31.9 (and faster), Sardinia 19.5/28.3/45.9/67.8 -> 7.6/13.5/33.3/44.8, Sweaty Lamb and a forest stage about halved (2-4 s slower); RX +0.3-1.6 %; circuits identical. LEFT (also seen on the Dakar salt lake: dirt bend speed planned at 1.18 g, uncapped): at pro pace the plan's corner speed itself sits at the tyre limit on gravel (a corner-factor retune would help: not done, owner's call if wanted). PHONE: &overbrake=1&gravelai=1 - a gravel stage at a hard difficulty.
- [x] RETURN TO MENU SLOW (owner: "coming out of a race back to track select can be quite slow sometimes ... needs a loading screen so the player can tell something is happening"): measure, then the existing loading screen / indicator on that path.
- [x] ARMS STILL STICK OUT (owner 12-13 with 2 phone pictures, session yss897 highway: a rolled black car with two pairs of grey arms sticking out past its side, its wheel lying nearby; "still seeing wishbones or arms sticking out and bent on certain cars" ... "maybe all"). Owner's standing wish (12-06/12-12): what snaps off is thrown, down to the frame; what stays deforms. Plan: a torn wheel's leftover arms never reach past the drawn body edge (bent in and back by the hit until tucked under the body outline, upright and rolled); bigger hits throw them as now. Measure every car's stub reach past its body first (all of the roster), before/after pictures. Behind ?stubtuck. MERGED 25fca406. NOT PASSED 12-13 (owner phone picture: a pink-cab lorry on the highway, its left wheels torn off, dark ">" arm stubs still sticking out past the left side at both axles): the tuck does not reach lorries / heavy rigs. QUEUED: find why (lorry draw path, body sprite, wellArms look), owner 12-13 later: "it seems to happen on trailers too" (a trailer's torn wheel leaves its stubs out); fix under the same switch, check every vehicle type (cars, vans, buses, tractor units, trailers). MERGED (worker AP, worker/stubrigs 71707b3c): CAUSE = a CRUSHED side (crushS ~0.8): the dented outline sits inboard of the subframe and the tuck only moved the arm tip, clamped at the chassis end, so the 40-degree bent frame rail + strut top (the ">" and its dot) stayed outside, at every trailer axle row and the cab front-left. Fix: tuckedInnerY / tuckedRailRow (armtuck.ts), strut clamped (carcorners.ts drawExposedStrut); a trailer's nose corners (no wheel) never set wheelOff (world/wheels.ts hasNoWheel; damage.ts hardHitCorners, openwheel.ts rollRipWheels) - it had added +400 to the bill and metal-corner sparks at the pin. Pictures: Volvoh+box off shows the owner's ">" at cab + 3 axles, on none. Cars unchanged (189 cars 0 px). Hashes off SAME. Not done: the rolled underside has no crush clamp (look there if a rolled lorry still shows a stub). PHONE: &stubtuck=1.
- [x] GREYED-OUT BUTTON TONE (owner 12-13: a negative tone when a greyed-out menu button is pressed - like the fail sound but brief, like the back press): two candidates sent (scratchpad denied/: A = the back press pitched down twice, a short dun-dun down, 0.20 s; B = the fail sound's opening cut to 0.22 s), both at the back press's level. OWNER 12-13: B. QUEUED (worker): assets/sound/sfx/menu-denied.wav from scratchpad denied/denied-B.wav (0.22 s, at the back press's RMS), a menu-denied entry in the MENU family (audiosfx.ts). NOTE: an HTML disabled button fires no click, so with the switch addButton keeps the look (same CSS as :disabled) via a class + aria-disabled and plays menu-denied on a press; also garage.ts:124 sets disabled directly; find every greyed thing (locked track cards, Story gating later, canvas menus). Behind a switch. MERGED (worker AS, worker/denied e294f71f) ?menudenied: menu/widgets.ts lockButton - with the switch a greyed button is not HTML-disabled but class is-locked + aria-disabled (same look: opacity .38, no press face, no blink) and a press plays menu-denied and does nothing else; covers STORY (LOCKED), BUY CARS (SOON), BUY (STORY) on livery and tyre screens, PAINT / RIMS level lock, pause HUD rows OFF IN REAL, upgrades COMING pips (all via addButton/lockButton; no canvas-drawn or other greyed controls found). The wav got the bake's own 40 ms end fade (verify soundclicks failed on a cut tail at -35 dB), still 0.22 s; the source is in tools/sounds/rec/sfx (untracked) so a re-bake keeps it. Press test: off silent, on asks menu-denied once, no blink, menu stays; 0 page errors. Hashes off SAME. PHONE: &menudenied=1 - press STORY, a BUY, a locked PAINT: a short low no-tone, nothing else.
- [x] MISSING SOUNDS (owner 12-13: "anything else? missing sounds? I should have them"): a worker walks EVERY game event against the sounds (a coverage table: event -> sound or none, CLAUDE.md sim rule 12) and makes candidates to send (premixed, at the right level). Foreman's first list of gaps found by a scan: a TIME PENALTY given (track cut, joker missed - nothing plays; the denied tone B could serve); LAP complete / last lap / best lap (no lap cue); the ENGINE DYING (seize now, severe damage soon: cough, splutter, dies; a starter that will not catch); LORRY AIR-BRAKE hiss at a stop; REVERSE BEEPER on lorries and buses; Test Centre mission pass / fail stings. Each with its visual twin where the game shows it. OWNER 12-13: PENALTY = the denied tone B; LAP: no sound (leave out); ENGINE DYING: no starter - it just stops: a backfire pop or two (the existing pops), grey then black smoke, the engine sound gone; LORRY AIR BRAKES: maybe, try one of the puncture hisses; REVERSE BEEPER on lorries/buses: SYNTH it, a few candidates; the worker's search: obvious gaps only, do not spend long (most things have sounds). EVERY new sound goes to the owner on the _listen page, ONE BUTTON PER SOUND (never a sequence file), for approval before it goes in. CANDIDATES (worker AV, _listen/missing-sounds, tools/scratch/sounds). OWNER 12-14 PICKS: ENGINE DEATH = engine-death-3 (a pop, the engine winds down and cuts in ~0.4-0.5 s) - goes in with the engine-death mechanic; REVERSE BEEP = reverse-beep-1 (1000 Hz, square edge) on lorries and buses reversing - to wire (switch); AIR BRAKE: "maybe 3 but not slowed, or maybe no air brakes at all ... the broadband shh perhaps, played once" -> two new buttons made: airbrake-4 (the blow-out at normal speed) and airbrake-5 (the shh once); OWNER 12-14: AIR BRAKE = airbrake-5, played once. MERGED (worker BH 548dedac) ?lorrysounds: air brake once (under 1 m/s after over 5 m/s), reverse beep looped (along-speed under -0.5 m/s; the file got a 0.5 s closing gap, 2 s loop), carclass Truck/Bus incl. rig cabs, yours + AI + traffic by distance, nearest 3 beepers; ENGINE.md LORRY SOUNDS; awaits the owner's phone test (&lorrysounds=1).
- [x] CHEVRON HIT SOMETIMES SILENT (owner 12-13, on the airework/turinirework link: "I hit one of the chevron signs and I'm sure the sound didn't play; mostly fine"): find when a chevron (pole layer, now +3.5 dB by default) plays nothing - the per-object cooldown, the voice cap, a solid vs loose chevron, the closing-speed floor, a knocked-down chevron hit again. MERGED (worker AU, worker/chevron 2b8b86d2) ?chevronsound. Measured in the real game (thruston, hatch into 1/3/5 boards at 10/30/60/100 km/h, head-on and glancing): every board touched at 30+ km/h was heard; SILENT: (1) closing under the 1.5 m/s layer floor - every glancing hit at 10 km/h; (2) a FLATTENED board (flat after 2 hits) driven over plays nothing - likely the owner's case (AI or an earlier lap flattened it); (3) the voice cap: a board's layer was dropped when 4 car-crash voices were live (4 wall hits just before: 0 of 2 heard); (4) the 0.3 s cooldown was stamped before the floor check (a graze then a real hit lost the real one). Fix: pole hit from 1.0 m/s (the tyre thud floor) plays the layer's quietest; cooldown only for a hit that sounds; a loose object's layer takes the oldest voice like a car crash; a car over a flattened chevron plays the light part-over tap (PART_KINDS chevron, gain 0.12). No gains changed. On: glance 10 km/h 1/1, 3/3, 3/4, 5/5; flattened 1-7 taps instead of 0; under crashes 2/2. ALSO the PHONE REPORT (?report=1) now carries a "sound" line (src/reportsound.ts): every crash/layer/part/liquid/leak sound asked for: ms, what, size, heard, why not (floor, cooldown, cap, budget, far, bank, suspended, muted, quiet, repeat ...), 40 rows per post, oldest dropped and counted. Hashes off SAME. PHONE: &chevronsound=1&report=1 - brush boards slowly, drive over a flattened one.
- [x] DRAW ORDER: SPARKS AND HEADLIGHTS (owner 12-13, 2 phone pictures): (1) sparks glow THROUGH a car body - an orange-roofed car with sparks under it, the roof brightened in patches; sparks outside the body (beside it) are fine, sparks from under the car may pass underneath, but they must not light up the body from below (top-down they are hidden by it). (2) headlight beams draw over a petrol station canopy roof (night, Highway): the beams should be under roofs.  MERGED (worker AQ, worker/draworder f4694009) ?draworder: causes - the night light map is a dark layer over the cars; openSparks rubbed a hole along every spark streak (destination-out), over car bodies too; beams were rubbed out and only tree canopies/tunnel slats got the dark back. Fix (render/lightroofs.ts, light.ts): the spark light clipped off the cars' footprints; the dark put back over every roof in the decks' order (canopy, shop, services, shack, pit garages, grandstands, hangar, towers, official box, marshal hut, block buildings, rock arch span) before the lamps, so a lamp above can still light a roof. Pictures checked (canopy, hangar, tower, arch, sparks under/beside). Garage-row beam not demonstrated (a floodlight pool covered it). Frame time same within noise (busy PC). Hashes off SAME. Every spark over a body is hidden (no spark height in the data). PHONE: &draworder=1.
- [x] ARMS MERGED 25fca406 (worker AI, worker/stubtuck b7f81aea) ?stubtuck: roster measure (closed cars): upright 10/189 stuck out (short tails: Saxo VTR 0.87 m, Ibiza, Saxo kit, Mini...), underside 65/180 -> 0 / 0 on (render/armtuck.ts one outline source); the rolled SIDE view draws no arms - the owner's picture was THROWN wishbones landing at the hub lined up with the car at a standstill (0.6-1.3 m past the edge, angle within 0.6 rad) -> throwKick: outward 3 x (1 + 2 x hit) m/s, 2x spin: they rest 1.8-2.6 m clear, turned. Hashes off SAME. PHONE: &stubtuck=1 - tear a wheel off a hatch (Saxo / Ibiza / Mini), upright and rolled.
- [x] COLLISIONS (queued, PLAN OK'd by the owner 12-13 "yes"): a hitched trailer never hits its own cab (the joint keeps them); from the moment it breaks free (pinFree / snapped) it is a contact body like any vehicle - its own cab, the player, cars, props - by weight; the contact pass runs whenever 2+ bodies exist (a lone rig with a free trailer included), not only with AI / traffic; rolled cars collide as drawn (as ?rollwall trailers); EVERY loose object (pallets, logs, pipes, crates ...) by the real two-body impulse by mass, like the container. Order: foreman's choice (owner "whatever order is best"). PART 1 MERGED (worker BC, worker/collide 50b7ba0a): ?freetrailer - BEFORE: a lone rig never ran the contact pass, so the cab drove THROUGH its free trailer (centre 0.95 m from the trailer's line); also at the pin break the trailer nose lay 2.1 m over the cab tail and the contact threw them apart in one step (cab +1.45 m, worst frame jump 1.95 m). ON: the pass runs for a rig whose trailer is free (cab stops 4.15 m off, trailer pushed 2.0 m); a trailer fresh off its pin stays out of its own cab's contact until the two have been clear once (break jump 0). Traffic rigs' trailers still not in the pass. ?rolledcar - a rolled car collides as drawn (rollfoot.ts from its own profile, roundness and tyres): 11 cars x 7 roll angles x 2 sides, median gap to the drawn edge 0.18 -> 0.06 m (hatch 90 deg +0.12 -> 0); left: tall narrowing bodies keep some air (Scanyah cab 30 deg +0.78 m, F1 wings +0.29). Frame cost: noise (highway 6 rigs + traffic, A/B twice). Hashes off SAME. PHONE: &freetrailer=1&rolledcar=1 - break a trailer free and hit it with your own cab; push a rolled car. OLD WOBBLY PIN (measured only): banking/bumps/contact NOT involved (typical load 0.5 % of the break); all 4 breaks are on the FIRST joint step of a NEW trailer after an AI put-back (lostTrailerTooLong -> aiReset/mendAiRig): pin gap 2.6-3.6 m, the joint's correction (JOINT_BETA) fires the cab 0 -> 120-134 km/h, impulse 2.4-2.7x the break -> the pin goes again, loop every ~6 s. Suspect (untested): clampWorld shoves the new trailer off the barrier at the put-back spot before its first step. MERGED (worker BC 42f61bde) ?rigputback: CAUSE proven - aiReset parks the cab half over the road edge nose turned, attachTrailer lays the trailer straight behind it across the run-off/wall, clampWorld shoves it 2.6-3.6 m sideways on step 1, the joint fires the cab to 118-134 km/h and the pin breaks (loop every 6 s); 2nd cause: a stuck put-back's trailer overlapping another rig's trailer. FIX (game/airigspot.ts): the AI rig put back as the player's (whole width inside the edge), the trailer laid along the road, cab AND trailer clear of every car/trailer, stepping back along the lap if not. 8 seeds, 60 s, 5 AI rigs: Old Wobbly new trailers broken within 3 frames 8 -> 0, first gaps over 0.5 m 2.8-3.8 m -> none; Thruston 0 -> 0 (gaps 1.22 -> 0). Other pin breaks (rolls, crashes) unchanged. HIGHWAY (worker BJ 385b12c7, merged): the 1-in-8 highway case was the PLAYER's own rig, not an AI: resetspot.ts resetOthers listed AI cabs but not their trailers, so your rig was put down on an AI's loose trailer, the contact pass shoved the cab 0.55 m, the pin broke; now (under ?rigputback) towed bodies are in the list for your reset too (highway 8 seeds: broke within 3 frames 1 -> 0, worst first gap 2.57 -> 0.10). LEFT: pressing R twice in one step breaks the pin (off and on, not looked at); recoverAI (rare exception path) untouched. Hashes off SAME. PHONE: &rigputback=1 - Old Wobbly with AI rigs: a put-back rig drives off with its trailer, no loop. PART 2 MERGED (worker BI, worker/collide2 47f19fd5) ?loosemass: every loose object meets a car by the real two-body impulse by mass (coneLong.ts twoBodyHit, the container's impulse made general; momentum ratio 1.00 for every kind that stays whole; was 1.9-2.5 light, 16-21 heavy; objects of 5 kg or less used to cost the car nothing). Lorries now meet objects at their nose/sides (the test reach is half the car + 1.5 m). Sliding objects slow at a constant 4.5 m/s2 (cone lane x20 at 60 km/h: 43 % -> 9.6 % loss; row 1.2 %; single cone 0.3 %). Banger/caravan/podium bounce as cars (CAR_E 0.25): a hatch into one still loses 76-84 % (physics at 900-1800 kg). Log pile of 6: 39.7 %. No NaN, no pass-through; frame cost noise. Hashes off SAME. PHONE: &loosemass=1 - drive into cones, pallets, logs, a banger.

## PASSED 12-14, CAR BATCH 14 (owner: "car batch pass")

- [x] CAR BATCH 14 - PASSED 12-14 (owner: "car batch pass"; names as proposed), made the default (8 switches, listIf gates and traffic shares deleted; hashes SAME). (owner 12-13: "another batch of cars or 2 overnight"; AY's class table from the code: thinnest that matter = rally pairs (Group B 2, Rally4 2, Kit cars 3), RX (S1600 3, Supercar 4), Hatch 1.7-1.9 (2 plain road cars), estates 1.5-1.6 / over 2.0 (3 each); foreman picked 9; 205 T16 out by the no-repeat rule). MERGED (worker AZ, worker/batch14 1b930b78), were each behind a switch, names as proposed (NOTES): ?pickanto Kiya Pickanto 1.0 (Hatch up to 1.2; a learner car for the Test Centre; 0-100 13.1 s vs claim 14.3), ?tiposw Fyat Tipo SW (Estate 1.5-1.6; 193 km/h vs claim 200), ?a3t Ordi Aye3 1.8T (Hatch 1.7-1.9; 8.4 s = claim), ?rs2avant Ordi Arr-Ess2 Avant (Estate over 2.0; 5.6 s vs claim 4.8 - grip did not change it), ?manta400 Vaxhaul Mantah 400 (Sports over 2.0; its Group B build lands in Group B), ?pug206 Pugoat 206 XS (Hatch 1.5-1.6; its S1600 build lands in Kit car 1.5-1.6), ?xsarakit Citrone Xsarah Kit Car (a race row on the roster's Xsarah: Kit car 2.0), ?polorx Folksvagon Pollo R Supercar (a race row on the roster's Polo: RX Supercar; Knobhill best lap 46.9 s vs DS3 RX 48.8). SKIPPED the 208 WRX: the 208 already has its Rally4 row and the system holds one race row per car. Every car drove (thruston laps vs classmates sane; stage/RX for the race rows), no NaN or stuck car; pair proof _pairproof14. Contact sheet: scratchpad batch14/contact-sheet.png (the Manta Group B and 206 S1600 bonnets have two dark vents that read a bit like eyes; the Polo Supercar a blue boot panel - owner to judge). Hashes off SAME.

## PASSED 12-14 MORNING (owner: "walkthrough style change pass"), the default - walkstyle

- [x] WALKTHROUGH RESTYLE (owner 12-13: "it looks weird, like our original colour scheme, wrong now"): the walkthrough / rules cards (guide.ts) in the modern menu style (check the Menu Redesign artifact and the live menus first); show the owner ONE card before/after first; behind a switch. Then every new event type's first-time intro is thorough (NOTES). LOOK-FIRST BUILT (worker BB, worker/lookfirst, switch ?walkstyle): the STEER card (first a new player sees) in the menu look; the cards share one paint path, so every deck card changes (src/guidestyle.ts, hooks in guide.ts); words, timing, buttons, taps unchanged; NOT PASSED: owner to judge before it is used for the rest. PHONE: &walkstyle=1&guide=1. PASSED 12-14: switch, gates, the old amber/teal paint path and the testlist entry removed (foreman).

## PASSED 12-13 NIGHT (owner: "you can pass the AI rework, it seems fine"), the default - airework

Made the default by the foreman (9c283cb7).

- [x] AI REWORK ?airework - MERGED 0272b7f4 (worker AL, worker/airework b78e6568): causes (Pembreezy, a lone car off at d 535 every lap): the speed plan took ~0.9 g across AND 0.7 braking at the same point (more than a tyre has) -> turned in at 26 m/s vs plan 19; the soft rejoin (0.9 m cap) then held it on the edge 60 m and it left at the next bend. Fix: braking cut within the friction circle per point where grip >= 0.7 (ai/planBrake.ts); edge return within 1.5 m of the edge (ai/edgeReturn.ts), yielding to any move and any car within 6 m (0.0 s fired while avoiding, audited). 12 seeds x 6 cars x 3 laps: Pembreezy off-road 291 -> 195 car-s, incidents 54 -> 31; Naffcar 576 -> 289, 78 -> 36, 2 % faster; Thruston/Dongington/RX inside the noise; contact s up 11-52 % on 4 tracks (bunching), RX -15 %. Steering tries (wheelbase lead, slip lead, yaw damping) measured worse, dropped. Spikes "slower" was the tool (a progress jump at ~4000 m). Pen-y-Cowpatt +4.6 % slower. Highway unchanged. Towing rigs, 12 seeds x 5 rigs (Thruston): off/on resets 12/15, rolls 73/75, hits 44/34, off-road 220/241 s - inside the seed spread (sd: resets 0.9, rolls 3.2 per seed): the 3-seed "worse" was noise; a tractor gate was not better, not kept. FOUND: the speed plan reads the TRACTOR's carstats alone (gripG 0.81, brake100 54 m, 8.1 t) - a loaded rig brakes longer than the plan assumes, with or without the switch: QUEUED (the plan for a towing rig uses the rig's mass and braking). FOUND: hairpinFollow planDecel reads path.pts[nearIdx] past a joker branch's end (main line index held at the switch; 1 in 24 RX races threw in the baseline) - guarded behind the switch only; real fix QUEUED (reset the index with the path). Spikes loose-hairpin off-road (14-60 s per seed at 2500-3500 m): QUEUED separately. PHONE: &airework=1.

## PASSED 12-13 NIGHT (owner: "pass lorries"), the default - rigfollow

Made the default by the foreman (7db72119).

- [x] AI TRAILER RESET (owner: "sometimes AI's trailers didn't reset and vanish when they did - they should follow what the cab does"): bug. MERGED 4fb3332d (worker AM, worker/rigreset 73763ebe) ?rigfollow: the endless aiReset returned before mendAiRig (trailer left 200-370 m back, undrawn, wrecked, popping in) and recoverAI had a one-step stale trailer; now refitted, mended and lined up at once; AI + traffic-rig trailers in the crash sounds' live set. Hashes off SAME. FOUND: on the highway every AI rig sheds its trailer 1-3 s after the start (all 4 free by 2.5 s): not cured by rigfollow -> with the rolling-start job. Also: on circuits a trailer that comes off its pin without a cab reset is left behind for good (report only). PHONE: &rigfollow=1. OWNER 12-13 PHONE: looks good, BUT (1) an AI that loses its trailer should be put back (reset) with it, never race on without it; (2) the real fault: at a put-back the OLD trailer is left behind in the road (the new one comes with the cab) - the old one must go. OWNER: AI only (a player resets it themselves), after the usual short stuck wait. BUILT + MERGED cfe81b32 (worker AM, a75980ca): heap-walk probe - NO old trailer object survives a put-back (only a transient leadCar ref, gone by 3 s); what the owner saw = an AI whose trailer let go and was never put back. Now lostTrailerTooLong (game/aistuck.ts, STUCK_RESET_S 6 s, not while held/rolling, AI only) -> aiReset with a new trailer: highway/Thruston/oval forced losses put back at 6 s, old one gone, player's trailer never touched. The old trailer's thrown loose load stays (clearing it would hit others' loads). FOUND: on the Old Wobbly oval rig 1 loses its trailer 4x in 40 s (switch off too): the pin giving way there - QUEUED with collisions. (Was: NEXT resume worker AM, same switch) after the rolling-start job (AO), since the highway start sheds every rig's trailer and rule (1) would put them all back at the start.

## PASSED 12-13 EVENING (owner phone test: "pass"), the default - rigstart

Made the default by the foreman (ff6ca17a).

- [x] ROLLING START WITH RIGS (owner 12-13: "rolling starts in lorries with trailers: the grid spacing doesn't correct itself to a larger spacing and they collide at the start; maybe just adjust the grid spacing"): the standing grid is length-aware (gridlen.ts), the rolling formation is not. MERGED (worker AO, worker/rigstart 84a708fd) ?rigstart: cause = the endless highway's own grid (highwayrace.ts hwSlot: 14 m rows / 7 m stagger for 5 m cars, not gridlen.ts), each ~17 m rig's trailer laid over the next rig (overlap -1.87 m, 13 pairs touched, all 6 pins free by 10 s); circuits/ovals/standing grids were already length-aware. Fix: hwSlot no nearer than gridlen slotBackM, traffic span cleared that far. Highway all-rig / mixed: min gap -1.87 -> +1.10 m, contacts 13 -> 0, pins broken 6 -> 0; plain cars and every circuit identical; the last rig 24.7 m further back (~1 s later over the line). SAME cause as AM's highway shedding. Hashes off SAME. PHONE: &rigstart=1.

## PASSED 12-13 LATE (owner phone test), the default - soundlevels, oiltanker

Owner 12-13: "the sounds and oil tanker pass". Made the default by the foreman (dd109249): switches, gates and test entries removed. The entries as they stood:

- [x] SOUND LEVELS (owner: chevron / pole sign hits "a great sound, just slightly louder"; "look at the volume levels across the game: engine too loud? pole hits too quiet") + MISSING IMPACT SOUNDS. MERGED 483f8f35 (worker AK, worker/soundlevels e8b9fa5c) ?soundlevels: pole layer +3.5 dB (chevron -14.4 -> -10.9 re i4 cruise, level with the tyre thud); silent before and now sounded: cone, bin, sandbag, box, tapepost (tyre thud, mass-trimmed: cone -3.9 dB), flag (pole -5.7), cactus/barrelcactus/tumbleweed (bush), skull (rock), trailer load pieces and torn fence rails/posts (their material); engine measured in line with the 12-06 balance, NOT changed. Note: loose hits sit 10-13 dB under the cruising engine and do not duck it - owner's call. Premix sent. Hashes off SAME.
- [x] OIL TANKER + ORANGE FUEL BAND (owner 12-13: "add a tanker that carries oil, give it a purple band; change the fuel tanker so it has an orange band, not a red band"): a new trailer choice TANKER · OIL (liquid oil: its leak spills the existing slippery purple oil cover, world/oil.ts spillOil kind oil), purple band; the fuel tanker band from #d4561c to a clear orange; garage row, AI random trailers (automatic), rolled look (cargoroll.ts), highway lorry mix (a share of the tankers). Behind ?oiltanker. MERGED (worker AH, worker/oiltanker 0c012b25): tanker-oil 24,000 L x 0.90 kg/L (EST), band #7a35b0 purple; fuel band #d4561c -> #f08c1a orange (render/tankpaint.ts one table); leak = the existing oil cover; garage + AI random trailers only with the switch; highway tankers fuel 5 / milk 3 / oil 2 (EST). Hashes off SAME. Slide on the spill not observed by the worker (the cover is the existing oil grip). PHONE: &oiltanker=1.

## PASSED 12-13 (owner phone test), the default - 9 switches + aitrailers

trailwheels, hissmatch, leakclick, loosesolid, rollwall, pinsnap, stubkink, feltgrip, b12traffic (owner 12-13: "everything else on that link seems to pass"), made the default by worker AG (worker/pass1213 da208bfa, merged a4cd3f32); aitrailers passed 12-13 ("racing lorries with trailers seems fine, pass"), made the default 0f737c69. Their build records stay in TODO.md history and git (merges 615f4725..e45ab469).

## PASSED 12-12 EVENING (owner phone tests), the default - 32 switches

morestones, rigpull, finishplace, trafficgone, batch 13 (i20n see3 leeon i30n amggt vantage s720 w190evo2 cinq2), dakar, dakarhint, turini, turiniclear, ouninpohja, sardinia, safari, safariford, acropolis, sst, ttfeel, jingleclear, soundgone, strapwear, cargomore, cargoloose, hwlorries, longcam, pebblefix, dakarhills. Made the default by worker S (worker/pass1212 7718269e, merged 7f502c19, [sim] [world] [look]): worldhash differs by design (the new levels in the list, stones on stages / forest, Spikes Peak pebbles, the highway crown and verge stones), simhash differs only in gen-forest, stage-sahara, highway-ai, highway-traffic. Owner verdicts in TODO history 12-12 ("small stones seem to pass", "lorries don't seem to pull anymore", "Levels, yeah, they all seem to pass", "Sounds are good", "Pass" on the cargo/lorry/pebble/hills link).

- Finish jingle masked (report j0oedw: both jingles started, under the 10 s cheer and the full race). OWNER 12-12: cheer plays at the flag, STOPS when the results screen comes up, only the jingle plays, jingles slightly louder (+3 dB), the player's results row flashes in time with the jingle. MERGED 02f8ff09 (worker E) ?jingleclear: stopSfx (STARTED list, cap 32; shared src/audiofade.ts fadeAndStop) fades the cheer 0.4 s at the results, setMenuRace(true), jingle +3 dB (-4 to -1), doRestart puts the bus back; onsets table (tools/jinglebeats.mjs) pulses the YOU row. The table opens ~2.5 s after the podium, so the pulse is mostly missed: PHONE TEST 12-12 (report wmvtom: flag+cheer 176.587 s, finish-last 178.201 s): cheer only ~1.6 s before the old stop, the owner did not hear it; the jingle came at the PODIUM, the owner wants it at the RESULTS TABLE, with the YOU row flashing there (not the podium). MERGED 0e896684 (worker E follow-up): podium plays nothing new (the cheer runs on); the table opening (showResultsTable -> act.tableShown, once) fades the cheer 0.4 s, race bus 0.32, jingle +3 dB, the YOU cells flash cyan background / dark text on each onset; flag +6 dB (FLAG_BOOST_DB). Natural autopilot finish: flag and cheer start at the line. The extra 0.32 glide events were audiocrowdwind.ts GLIDE_S 0.15 (not the bus). OWNER PHONE TEST 12-12 (Dakar, report kurebm): "the finish win fanfare was perfect" but NO CHEER heard at the finish - the report shows flag + cheer (variant 3, cheer-5) asked at 392.173 s, jingle at 406.299 s. DIAGNOSED (worker L, real Chromium, output tap): the cheer-5 buffer was there and played its full 8 s at the same level as without the switches (effective -11.7 dB; oval cheer-4 -10.4 dB); no duck, bus, follow, flush or stop touched it before the table (14 s later). Cause most likely MASKING: the flag at +6 dB (?jingleclear) sits 14.6 dB over the stage cheer (8.6 dB without), cheer-5 builds slowly (-28 dB first 0.5 s), and it is only ~3 dB over the Dakar beds. Owner picked +8 dB: STAGE_CHEER_BOOST_DB 8 under ?jingleclear (foreman). OWNER 12-12: "any jingle, volume or cheer at the end of a race ... should be consistent across all races" -> CONSISTENCY PASS MERGED 7b6bfe96 (worker Q): CHEER_MATCH_DB [7.3, 6.2, 8.8, 8] per file (loudest-3 s body: -18.4/-18.8/-22.0/-19.9 dBFS) so every cheer lands at the stage +8 level (body + effective gain -23.6 dBFS on all 12 race types tested, forced finishes); every race type one path (stepFinish, stepResults tableShown, showResultsTable startJingleIfAsked); the highway table now pulses. cheer-2 starts 22 dB under its body (asset not edited; asked). Wavs sent.
- ?strapwear MERGED 9bf0fab2 (worker J): IMPACT_V0_WEAR 4.5, MAJOR_V0_WEAR 12 m/s; wear-only band from 0.5 of the start (flatbed 8.1-16.2 km/h, curtainsider 21.6-43.2 km/h), WEAR_SHARE_MAX 0.3. Node, 20 seeds: transporter single rear 20 km/h freed 0 -> 0.4 cars, 25 km/h 0.4 -> 0.9; repeated rear 12/13.5/15 km/h first car freed at hit 17/12/10 (off: never in 30); pallet flatbed side 10 x 15 km/h frees 14 of 26 (the dial: WEAR_SHARE_MAX); curtainsider unchanged under 25 km/h; a Thruston lap and taps under 8 km/h: no wear, on = off. simhash/worldhash off SAME. Waiting for the phone test. (was owner 12-12 "B/C": slightly lesser impacts break straps; lighter impacts stack; all loads, "but mostly on car transport" - tune and test on the car transporter first). Today (physics/cargoloose.ts loadHit ~283): a hit under IMPACT_V0 6 m/s (flatbed loads) / MAJOR_V0 16 m/s (curtainsider/box freight) does NOTHING; over it, loosen() wears the strap share*near*HIT_WEAR 0.5 and may free the piece, so only big hits stack. Plan, all loads: IMPACT_V0 6 -> 4.5, MAJOR_V0 16 -> 12; a hit from half the threshold up wears the nearest pieces' straps in proportion (no free roll), so several medium knocks break a strap and a light bump never does. Flag sound +6 dB (owner chose from the mixes today / +6 / +10) added to worker E's ?jingleclear.
- Car sounds on removal. OWNER 12-12 changes to the plan: on RESET nothing is cut, a crash/train/animal sound stays at its spot and its volume follows the distance from the player now (dips as you move away); on RESTART every sound playing is flushed (thunder, train, animals, crowd too); a removed AI/traffic/police/cargo car's crash sounds stop; parked traffic engine skip and fuel loop on restart: yes. MERGED fd894ae0 (worker H) ?soundgone: crash voices / bits grains / train / animal sfx follow the live distance (own crashes only after a reset: noteCarReset); restartNow (also a launch from the menu) flushes every sfx but menu-* clicks, crash voices, grains, scrape, leaks, AI engines and squeal, sirens, fuel, over 0.04 s; a crash voice whose owner cars (the struck/striking car + any live car within 6 m) are all gone stops; aiengines skips parked slots (not reproduced in the browser: code read); resetPitStop ends the fuel and clears its timeline. Node logs: reset 60 m own crash 1.243 -> 0.683 within 0.1 s, not stopped; AI field replaced: stopped by +50 ms; restart: thunder + 8 crash nodes stopped; real pit stop restart: fuel loop 0 by +50 ms. simhash on/off SAME. OWNER PHONE TEST 12-12 (answers to the 5 checks): 2 restart flush yes, 3 fuel yes, 4 train/animal fade with distance yes, 5 a crash the player was in carries on yes; 1 CHANGED: "probably just fade out quick" - the player's own crash voices now fade over RESET_FADE_S 0.25 s at a reset (foreman, measured: 1.243 -> 0 by +200 ms). Waiting for the phone test of that. DIAGNOSED (worker C, worker/sounddiag, browser node logs): crash/glass/roll layers and the bits grains (audiocrash.ts playOne, scatterBits) carry no car and play on in full after reset/restart/AI removal (heavy 3.8 s); tyre/liquid one-shots the same (audioliquid.ts SHOTS). Engines, AI squeal, scrape, leaks, siren already fade 0.3-0.65 s after the car leaves the lists. Bugs: a traffic slot parked by clearAround keeps its old car idling 0.6-1.5 s (game/aiengines.ts:46 passes slot.parked as "idles", never skips it); restart mid-refuel leaves the fuel loop running (pitstop.ts resetPitStop). PLAN (asked, ?soundgone): crash/liquid voices record their owner cars (CrashEvent.cars from game/crashsounds.ts, LiquidEvent.car); stopCarSounds/stopCarLiquid fade a voice whose owners are all gone over 0.03 s with the existing fadeOut/fadeShot; called at doReset/restartNow/selectCar/enterMenu, and a per-frame live-car set in stepCrashSounds covers AI, traffic, police, cargo (no call per removal path); aiengines skips parked slots; resetPitStop ends the fuel sound. Not cut: jingles, menu, flag, cheer, weather, a crash whose other car stays.
- ?rigpull - BUILT 12-12 (worker H, worker/h-rigcrown; owner 12-12 option A): the endless highway's crown halved, 0.03 to 0.015 (src/highway.ts CROWN_LOW: ONE camber shared by every road type of createHighway - motorway, the inters, Deaf Valley, Stockholm and the rest; the rally stages and Spikes Peak keep theirs), and the trailer body takes the slope force its own ground puts on it (physics/trailer.ts stepBody adds trailer.slopeLat and slopeYaw, set by the same world/wear.ts applySlopeForces the cars use; it ignored them before, so a trailer amplified the cab's drift about 1.4x). Zero-steer drift measured in the NOTES. Waiting for the phone test.
- ?hwlorries - BUILT 12-08 (worker I, worker/i-hwlorries): articulated lorries (the Scanyah or the Volvoh, a real trailer by a rough real-world mix: curtainsider 39, box 15, flatbed 15, tanker 10, timber 5, transporter 5, military 1) in the highway traffic: 5% of new vehicles on motorway, interstate and dual, 3% walled, 1% single-lane and canyon roads; inside lane, 90 km/h, a lane change only to overtake, game/rigstep.ts shared with the player. The trailer choices beyond the curtainsider need ?cargomore; loose cargo follows ?cargoloose. Waiting for the phone test.
- ?trafficgone - BUILT 12-08 (worker I, worker/i-traffic): the highway traffic's stuck or badly damaged cars are deleted out of view only (stopped 10 s, or wrecked and stopped 3 s in the lanes), a slightly damaged car that runs off is left alone; no fade (nothing is removed in view). Waiting for the phone test.
- WRC STAGE 1: COL DE TURINI (3c item 2) - BUILT 12-06 as ?turini: the Route de Turini (D 2566) Moulinet -> the col, traced from OSM + EU-DEM at half scale (tools/turinitrace.mjs -> world/levels/venues/turini.ts; world/levels/turini.ts, turinidress.ts; docs/specs/wrc-turini.md): ~6 km, 21 hairpins, 390 m of climb, drops, firs, rock cut, a village, crowds; snow and ice from the weather (Level.snowy), a night start (Level.hour 20.5). Awaits the owner's questions (docs/specs/wrc-turini.md), then the next WRC stage.
- THE DAKAR LEVEL (3c item 3) - FIRST PLAYABLE BUILT 12-06 as ?dakar (owner asleep: every assumption is in docs/specs/dakar.md): three seeded open-desert stages (Pairs-Dakkar 1-3: src/dakar.ts), checkpoint gates as lines of flags (game/gates.ts: a miss = 60 s on the stage), dune fields of sand (the bog), rock fields, villages, wells, Deaf Valley's buttes / hoodoos / arches, no road drawn, a compass in the minimap's corner (hud/compass.ts), a pause-menu MAP of landmarks (menu/dakarmap.ts). Awaits the owner's questions in the morning (docs/specs/dakar.md ASSUMED), then the WRC stages, then SST.
- BENT ARMS (under TORN CORNERS) - BUILT 12-12 as ?bentarms (owner 12-12: "wishbones still seen in crash they should deform or come off"; fix approved "yes"): a closed car's torn wheel whose wishbone was not thrown (hit size under WISHBONE_FROM 0.65) leaves the arms (and a shaft that stayed) BENT ALWAYS bent, never straight out: the share is ARM_MIN_SHARE 0.5 for the smallest tear rising to 1 at WISHBONE_FROM 0.65 (the size from which the wishbone is thrown); the end pulled in by ARM_PULL_SHARE and swept back by ARM_SWEEP_PX at the full bend (render/carcorners.ts armBendShare, drawSnappedCorner; render/carunder.ts for the underside). Thrown arms and wheels still on: unchanged.
- WRC STAGE 3: SARDINIA - BUILT 12-07 as ?sardinia (docs/specs/wrc-sardinia.md): 4.1 km rough gravel track near Pattada, 6.5 m, real rises only; demo driver 5.05 min. Awaits the owner's answers (which road, name, authored crests).
- WRC STAGE 2: OUNINPOHJA - BUILT 12-07 as ?ouninpohja (docs/specs/wrc-ouninpohja.md): the middle 4 km of Ouninpohjantie, gravel, 3 authored jump crests, forest, spectators, the yellow house. The 4 km cut and the name APPROVED 12-07; jump places still open.
- PEBBLE FIX (owner 12-12: "yes mostly, a few is ok"; worker I) - BUILT 12-12 behind ?pebblefix: no loose stone inside a solid prop on any level (world/morestones.ts moveStonesOffSolids in finishLevel: moved to the nearest free spot, else dropped), and Spikes Peak's and Turini's pebbles that lay on the road are laid at its edge, a few kept on straights 500 m apart (world/levels/spikesdress.ts pebbleSpot). Measured: NOTES 'PEBBLE FIX'. Waits for the owner's phone test (testlist 'pebblefix').
- SMALL STONES ON OFF-ROAD GROUND (owner 12-12; worker I) - BUILT 12-12 behind ?morestones: stages (every stage-*, gen-*, sweaty-lamb, killder) and the three Dakar stages that carry fewer than 0.6 x 150 loose stones a km get stones to 150 a km (world/morestones.ts, in finishLevel), the highway gets a patch of 6-13 on a verge about every 1.2 km, past the guard rail (highway/vergestones.ts); none on circuits, ovals, rallycross, hill climbs, test grounds. Measured: NOTES 'MORE STONES'. Waits for the owner's phone test (testlist 'morestones').
- DAKAR HILLS AND PITS (owner 12-12; worker I) - BUILT 12-12 behind ?dakarhills: 1.6 steep hills (2-6 m over 10-25 m radius) and 2.6 deep pits (1-3 m over 4-12 m) a km of route, held to a 0.6 slope, clear of the route, gates, villages, wells, landmarks, start, finish and the dune shortcut (src/dakarhills.ts). Waits for the owner's phone test (testlist 'dakarhills').
- DAKAR V3 (12-08): the ground field, junk and stones, reset onto the own trail, red X map, large dunes and holes - built; awaits the owner.
- DAKAR V2 - BUILT 12-07 (?dakar=1, docs/specs/dakar.md v2): owner's feedback done (subtle you-marker, gate poles, ?dakarhint=1 option, varied terrain, ground look). Awaits the owner's answers: steeper tables? gates readable from further than 20 m (camera change)? keep hidden pits shading-only? Stage times with 3 AI at the demo pace 4.1 / 3.2 / 4.4 min (x1.25 for a person).
- TROPHY TRUCK FROM REAL NUMBERS (worker G2, 12-08, ?ttfeel): the trophy truck's weight, yaw and rear stiffness from its sources, so a quick turn at speed no longer swings its tail; awaits the owner's test (testlist 'ttfeel').
- LONG-VEHICLE CAMERA (12-08, ?longcam): built, measured on the lab/circuit/highway; waits for the owner's phone test (trailer swing, reverse bias, buses).
- RESET / RESTART PUT THE LOAD BACK (12-08, ?cargoloose): built; real-flow proof waits for the browser hold (tools/scratch/_resetload.mjs). Other per-vehicle start states: see the report.
- ?finishplace - BUILT 12-12 (foreman; owner: "the win fanfare should play at this screen after a race" - the agreed set D jingles, game/moresounds.ts finishJingleOf): flow.myPlace was set only by a lapped race (the crossing order, before penalties) and the highway; a stage never set it, so no jingle played after a stage. endRace now sets it from the results table (tools/scratch/_finishplace.mjs: stage P12/16 -> low, P1 -> 1st, P16 -> last, P4/8 -> mid; off: none). Waiting for the phone test.
- CARGODECK (12-09, ?cargoloose): per-piece straps, deck slide, one at a time, chain knocks, roll exits, pieces drawn one by one; written and checked in node only (tools/scratch/_deckcheck.mjs); needs the real-flow strips (brake, rear hit, roll for the transporter; logs), frame time and the look of the flatbed pieces against the old baked loads. Step B (a container and boxes rolling like cars) only after the owner has seen the strips.
- CAR TRANSPORTER, OWNER PHONE TEST 12-10 (worker J, branch worker/j-cargodeck; fixes built, wait for the owner's phone test, link with ?cargomore=1&cargoloose=1): (2) and (3) FIXED: a rolled or tipping trailer draws its cars (each as a rolled body of its own, render/deckcars.ts over render/rollbody.ts) and they leave from where drawn, to the side the trailer lies on (physics/cargodeck.ts rowOf; the side was read from the unwrapped roll angle and the sign was applied twice); what slid across a deck is put back when the trailer stands again; a car (or loose piece) leaving a rolling trailer now keeps its roll angle and rate, heading, yaw rate and the speed of its spot (no jump, no side knock, no jitter; tools/scratch/_releasedump.mjs). (4): the test link lacked ?cargoroll (the lying flatbed was the plain box; cargoroll is the default now). A transporter's cars now leave mid-roll with the roll's turn, the rear exit's forward knock is gone, a rolling trailer stays unhitched (12-12, worker J, branch worker/j-cargo2). The flatbed's pallets are now 26 stacks of 2 that split (12-12, branch worker/j-pallets; waits for the owner's phone test). (1) DECIDED 12-12, built: a car whose strap is BROKEN rolls on its own wheels along the deck (cars.ts ROLLING_RESISTANCE 0.015 g instead of the 0.3 g crate friction; physics/cargodeck.ts accelerate), so pulling away, a climb or braking moves it, one per lane off the rear; a car with its strap held never moves; the freeing thresholds are unchanged (tools/scratch/_deckgame.mjs scenes p, bf, cf). Before that, OPEN (1), owner's decision: with the agreed physics a car can leave only over the rear (a rear hit that changes the trailer's speed by about 5 m/s or more, with the straps freed by a change of 6 m/s or more) or off a rolled trailer; braking only slides them forward to the headboard and no climb or pull-away reaches the deck friction (0.3 g). Measured: tools/scratch/_deckgame.mjs. Left: the owner's phone test, a roll test with traffic for frame time.
- CAR BATCH 13, NINE CARS - BUILT 12-12 (worker K, owner route C; names APPROVED 12-12 (owner: "Batch 13 names ok"), cars still under test; each behind its own switch, src/newcars18.ts, newcars19.ts, roadrows13.ts, render/newcarlooks17.ts, carbits14.ts, tools/scratch/_cars13data.mjs + _addcars13.mjs): PAIRS (the Flabia's pattern: the road car in the roster, its Rally2 row reached by levels into rally / 4WD turbo, buildClassAt proof tools/scratch/_pairproof13.mjs): ?i20n Hiyundai i20 N <-> i20 N Rally2 (Hatch 2.0 L), ?see3 Citrone See3 1.2 <-> See3 Rally2 (Hatch up to 1.2 L); PLAIN ROAD CARS: ?leeon Seat Leeon 2.0 TSI and ?i30n Hiyundai i30 N Fastback (Hatch over 2.0 L), ?amggt Mershady-AMG GT S, ?vantage Aston Martyr Vantage and ?s720 MacLaren 720S (Supercar; the 720S at 374 kW/t is over the class's 289 top: kept in it, no class made), ?w190evo2 Mershady 190E 2.5-16 Evo II (Saloon over 2.0 L), ?cinq2 Renolt Cinq Turbo 2 (Hatch 2.0 L). Every road car in the UK traffic at its licensed share while its switch is on (DVLA via howrareismycar / rarityradar; the Cinq Turbo 2's 20 and the 190E's 47 are ESTs). Not built (owner 12-12): Fjord RS200 (in the roster), Renolt Cleo V (another Clio), Subaroo 22B (another Impreza). Their GT3 / BTCC versions are a later, separately approved job (no series gate exists: plan docs/specs/batch13-plan.md section 3.4). Real figures cited in the row comments and tools/lib/realfigures.mjs, EST marked. MEASURED (tools/carstats.mjs, with the real figure): Leeon 249 km/h / 5.4 s (250 / 5.9), i30 N 251 / 6.0 (250 / 6.1), AMG GT S 310 / 3.8 (310 / 3.8), Vantage 320 / 3.7 (314 / 3.6), 720S 336 / 3.2 (341 / 2.9), 190E 253 / 6.6 (250 / 7.1), Cinq Turbo 2 202 / 7.2 (200-203 / 6.9-7.7), i20 N 234 / 6.6 (229 / 6.7), See3 187 / 9.4 (193 / 9.4); the rally builds at the rally levels: i20 N 195 km/h / 3.5 s 4WD, See3 192 / 3.2 4WD (Flabia 185 / 3.1). Open for the owner: the 720S 0-100 is 10 % slower than its 2.9 (its grip 1.65 is already the 100-0 of 30 m); the Vantage's 8-speed ratios are shortened (the ZF 4.696 first gave 4.4 s); the i20 N Rally2 power conflict (216 kW, ultimatecarpage and the Hyundai PDF's 300 hp).
- CARGO COMES LOOSE (12-08; owner: loads able to come out, be collidable, cause issues, break with aggressive driving; worker J; ?cargoloose): trailer.load = strap health, pieces (pallets 8 / pipes 6 / logs 12 / crates 10 / container 1 / the curtainsider's and box's freight / the loaded transporter's 6 cars), damage; ?dev=1 line; triggers: a hit's speed change (flatbed loads from 6 m/s, curtain and box freight only from 16), a roll's impacts, strap wear from really rough driving (landing over 4 m/s, a corner over 0.7 g for 2 s, rough ground at 12 m/s and over; normal laps on 3 circuits wear zero). Released pieces are loose objects (world/loadthrow.ts): pallet and crate and box break as before, new kinds pipe, log, container (render/loadlooks.ts); the puncture chances by kind; the highway cull takes them by road distance; parts cap 48; the trailer gets lighter and lower and draws bare when empty. The transporter's cars are real traffic road cars, driverless: a traffic wreck slot on the highway (ai/trafficDrop.ts), else game.traffic.wrecks (cap 8, 300 m behind on a highway); the same body step as the traffic's wrecks (ai/trafficPhys.ts stepTrafficBody). Not built: loading cars or a ramp (maybe Story). REAL-FLOW FIX (12-08 phone test, worker J, j-cargoreal): a rig's roll takes the trailer with the cab's and calls no hitRoll on it, so the roll trigger never fired in real play (loads existed, strap stayed 1, nothing came off); the trailer's state is read now (physics/cargoloose.ts readState): rolling, side or roof breaks the straps and 92% of the pieces go over the next 1.5 s (a container 65%), a heavy load (10 t or more) leaning past 65% of its balance angle for 0.5 s snaps them first. The loaded transporter carries six real roster cars in one line a deck (physics/loadcars.ts, drawn by render/deckcars.ts with their own sprites, painted on the rolled side, dropped as the same cars), on a real open frame (render/cargolooks.ts).

## PASSED 12-12: THE GROUND DENSITY CROSS-FADE (?stepfade; owner: "Ground blend was fine no jerks seen", "Ground blend yes"), the default

Made standard by worker N (worker/passfade, 17f2334a; merged 0751bea4): the switch deleted; worldhash and simhash SAME; the ground at rest byte-identical (glground toDataURL, dakar-2 and thruston, 5 zooms).

- Dakar "sometimes the map shifts or jerks / reloads quickly": NOT REPRODUCED (worker B, worker/dakardiag): no reload (session parts continuous), no mid-stage frame over 65 ms on the phone, camera smooth in plain driving, none of dakarhills/morestones/longcam/wrcshade changes anything (wrcshade does not apply to Dakar: no roadRiseAt). Candidates: RESET (Dakar resets ~2 s back along the trail, camera hard-cuts 40-100 m: renderer.snap), RESTART fly-in (zoom to the overview in one frame), the ground detail step swap at stop/go zoom changes (fine ripples appear/vanish). OWNER 12-12: driving normally, thinks it is the detail redraw; asked if one level could be kept (no: full detail all the time was ~11x the tiles zoomed out, passed 11-15; mid all the time is half-resolution zoomed in). MEASURED (worker F, worker/stepswap, desktop dpr 3): a step swap moves NOTHING (features 0-0.4 px, props 0) but 39-52 % of Dakar pixels change (thruston 7-25 %): the same specks at the same places flip bright/dim and the ripples re-segment (row correlation 0.71), because the 17.3 px/m texture lands as alternating 4/3, 3/2, 2/1 px texels per step and the GPU minify filter (glground.ts LINEAR_MIPMAP_LINEAR, scale < 1) differs per step; the cut is one frame. Proposed ?stepfade: first the same filter at every step (cheap; measure how much it removes), then a short GPU cross-fade (~0.1 s, both steps already resident via readyStep) if still visible. OWNER OK 12-12 (reuse what exists: no ground cross-fade exists; reuses groundColour, the premultiplied blend state, blitStep, readyStep). MERGED aedd2bef (worker G): Part 1 (one filter at every step) MEASURED no gain (dakar 38.5 -> 40.7 % changed), dropped; Part 2 cross-fade STEP_FADE_S 0.12: old step at 1-a with its solid pixels kept whole (keepSolid), new at a; the fading-out step's tiles held (tileLimit). Per-frame change at a swap, stationary: dakar 1.74 in one frame -> 0.65/0.82/0.63, thruston 0.48 -> 0.24/0.37/0.14, sardinia 0.36 -> 0.14/0.12; highway noisy; swap frame cost not above a normal frame; switch off: ground canvas pixel-identical (10 views). All levels. OWNER PHONE TEST 12-12: "Ground blend was fine no jerks seen"; PASSED ("Ground blend yes"): make-standard job BUILDING (worker N, worker/passfade).

## PASSED 12-12: BENT ARMS + WRC SHADE (owner: "Yes, make bent arm standard. WRC shade, yes"), the default

Made standard by worker I (worker/passarms, 0c2ae271; merged 14b22551): the switches and the old paths deleted - with the road shade on every roadRiseAt level the climb shade, its blend / blur / wobble (render/shadeblend.ts), the rims and the soft uniform had no user and went too. worldhash SAME, simhash 13/13 SAME (the thrown parts' tear is not hashed); sardinia / shelsley / spikes parked shots match the switch-on look outside the car and HUD (0.15-0.48 % noise).

- bentarms: OWNER 12-12 - arms that stay ON bend with impact damage (car.dmg[corner], the number that already gives the toe pull), harder = more; torn off may stay straight, kinked thrown pieces nice to have. MERGED 91255662 (worker D): armKinkPx(car.dmg[corner]) - straight under dmg 0.1, then linear to ARM_KINK_PX 5 sprite px at dmg 1 (0.19 1 px, 0.37 2, 0.6 3, 0.9 4); measured dmg: pitwall 30/60/100 km/h FR 0.37/1.00/1.00, armco 100 km/h 0.67; drawn on open-wheelers, a closed car's opened corner (barely visible upright), the rolled underside; thrown wishbone/rod/shaft kinked by tear (PART_KINK_PX 2). Painters moved to render/armlines.ts (cars.ts was 835 lines). worldhash SAME, simhash all 13 runs SAME with the switch off (6 run by the foreman). PASSED 12-12 (owner: "Yes, make bent arm standard"): make-standard job BUILDING (worker I, worker/passarms).
- ?wrcshade - PASSED 12-12 (owner: "WRC shade, yes"; Spikes Peak "looks great"): make-standard job BUILDING (worker I, worker/passarms). BUILT 12-12 (worker H, worker/h-rigcrown): Sardinia, Ouninpohja, Safari, Acropolis, Turini, Shelsley and Spikes Peak in the standard stepped light and dark (4 bands, the height term as on Knob Hill) with the height measured from the nearest road point (render/roadheight.ts), in place of the climb shade (a level with roadRiseAt: no height term, 12 soft bands, blended cells); Spikes Peak too since 12-12 (owner: "Yes everywhere should have terrain shading"; its smooth by-depth drop shadows become stepped blocks). Waiting for the phone test; the menu thumbnails do not use this shade (the flat overview painter), so none are re-shot. OWNER 12-12: "Everywhere should have terrain shading as normal" - Shelsley keeps the stepped blocks on its road too (option A). Spikes Peak included too (owner 12-12: "Yes everywhere should have terrain shading").

## PASSED 12-12, CARGO (owner: mostly pass; ?cargo, ?cargospill, ?cargoroll, ?truckdebris and ?rollsound deleted, the default; ?cargomore and ?cargoloose stay behind switches)

- [x] LORRY ROLL SOUNDS (worker G2, 12-08, ?rollsound): rolled lorries and trailers scaled by mass, the own trailer heard as yours; awaits the owner's test (testlist 'rollsound').
- [x] LORRY CARGO, PHASE A (your own rig first; docs/specs/cargo.md; owner 12-07: approved, "any fluid should work with our existing fluid systems", NO FIRE for now) - BUILT 12-08, behind ?cargo and ?cargospill (worker J): the TRAILER row of the Scanyah's garage cycles curtainsider, a flatbed (steel pipes 26.2 t / pallets 20.2 t / a 40 ft container 24.2 t), a dry freight box (19.8 t), a fuel tanker (27.5 t) and a milk tanker (32.8 t), each with its mass, the height of its centre (tip g 0.31-0.45) and its picture (render/cargolooks.ts); a hard hit or a roll on a tanker opens its tank (world/tankspill.ts): the litres run out as fuel / milk ground cover on the oil system (cover kinds fuel and milk: grip 0.30 / 0.55 of the surface, their own GPU looks, rain washes milk, the trailer's mass falls as it empties). Behind ?cargomore: a timber trailer with logs (28 t), a military flatbed with a tarpaulin (18 t), a car transporter loaded with eight cars (19.4 t, the tallest: lifts at 0.30 g) and empty (9 t). NOT built yet: loads that shift or fall off, traffic lorries (phases B and C), a slosh for half-full tanks. SOUND (worker G2, 12-08, ?cargospill): the owner's picks wired - a gush when the tank splits and a glug loop that thins and fades as it empties (game/liquidsounds.ts, audioliquid.ts); milk uses the same two; page _listen/spill-b/.
- [x] CARGO ROLL AND LEAK FIXES (12-08 phone test; worker J; ?cargospill and ?cargoroll): (1) A rolled or side-lying tanker now spreads its pool: the leak starts at the tank's back end and half of it runs out along the tank's length, beside it, the disc growing with the litres out (1.5 m up to 9 m); before, every drop fell in a 3 m patch under the lying trailer and nobody saw it. Fuel looks brown with a sheen (it was nearly clear and vanished on dark tarmac). (2) ?cargoroll: each cargo trailer's rolled body (render/cargoroll.ts: roof line, roundness, side picture) is its own - flatbed deck with pipes / pallets / container, box, round fuel and milk barrels, timber on bunks, tarpaulin dome, transporter loaded and empty - at every roll stage; off, the plain curtainsider box for all. The roof stage (underside) is still the same chassis for all. Not built: cargo coming loose, cars inside the transporter (discussing with the owner), roll sounds (G2).
- [x] TANKER LEAK FROM ITS HOLE AND LORRY CRASH DEBRIS (12-08 phone test; worker J; ?cargospill and ?truckdebris): (1) a split tank has ONE fixed hole in the tank's own frame (the hit's point on the shell, the lowest edge as it lands, else the rear valve), the liquid drips from it a cell per 25 L out, the pool grows from the hole by the root of the litres out (to 9 m) and drifts downhill; the old scatter along the trailer is gone; a 0.4 s spray burst at each impact only (render/watersplash.ts emitTankSpray, render/tankdraw.ts). The litres and flow are as before. (2) ?truckdebris: a lorry's cab and trailer (Scanyah, Volvoh, Kamass) shed 2.2 times a car's chances and up to 3 extra panel pieces a corner hit, parts cap 40, and the player's trailer joins the chips and sparks (it made none). Measured pieces a hit / a roll: car 3.7 / 5, cab 3.2 / 2.2 -> 10.2 / 10.0, trailer 1.1 / 1.7 -> 7.1 / 8.2.

## PASSED 12-12, THE LITTLE ROCKS MOVE (owner: "make small stones standard on every level, movable"; ?looserocks deleted, the default)

- [x] Built 12-08 (world/looserocks.ts): every static rock prop up to 1.2 m across is a loose stone of the cones system in the one post-pass of finishLevel. Worlds that changed with it: the levels that had small rocks (see NOTES).

## PASSED 12-12, CAR BATCH 12

- [x] PASSED 12-12 (owner: "New cars ok" / batch 12 passes: yes; names as proposed; switches deleted, the cars in the roster and classes by default): CAR BATCH 12, THE THIN CLASSES - BUILT 12-12 (worker K; names PROPOSED, owner to approve; each behind its own switch, src/newcars17.ts, render/newcarlooks16.ts, carbits13.ts, render/carprofile2.ts): ?xjr9 Jagwar XJR-9 and ?c9 Sowber-Mershady C9 (Proto / Group C), ?r18tdi Ordi R18 TDI and ?p908 Pugoat 908 HDi FAP (Proto / LMP1, non-hybrid), ?silverardo Chevvy Silverardo Trophy Truck (Trophy truck), ?bigfut Bigfut Monsta Truck (Monster truck), ?fent942 Fent 942 Varrio and ?mf8s Massie Fergusson 8S.265 (Tractor), ?nova500 Fyat Nova 500 F and ?renolt4 Renolt Four GTL (Hatch up to 1.2 L City), ?citarro Mershady Citarro (Bus). Not built: the Porsche 962C (no figures found), the Porsche 919 and Toyota TS050 (hybrids: no hybrid system), the Mini 850 (one car, many specs: the roster's Minnie Cooped S). No traffic share (no licensed counts offline). Real figures cited in the row comments and tools/lib/realfigures.mjs, EST marked.

## PASSED 12-10, THE BOW WAVE (owner: "Bow wave pass"; ?bowwave deleted, the default)
- [x] The V spray kept, its start clamped to the car's real nose (was a fixed 0.9 m past the front axle: up to 0.56 m ahead of the bumper on short cars); one thin bow ripple ahead of the nose (render/bowwave.ts), which carries on ahead at the wave speed (1.2 m/s) and fades when the car slows below it (worker H).

## PASSED 12-09, SMOKE PUFFS NO LONGER VANISH TOGETHER + THE CLOCK FIX (owner: "Smoke puffs" passed; clockfix "Yes"; ?clockfix deleted, the default)
- [x] A negative frame time from game/pacing.ts made every puff NaN at once (render/airflow.ts sqrt), the whole pool removed: render guard (worker H) and pacing.ts step() never below zero. Owner phone, 4 levels with ?clockfix=1&report=1: 45748 frames, notNumber 0, negative frames 0. Knobhill 19 AI before: 94-747 puffs lost at once in 6 of 14 runs; after 0 in 6. Puff counters stay in ?report=1.

## CULLED 12-12, THE KEI THREE (owner: yes)
- [x] DONE (worker/k-keicull): Suzooki Capuchino, Honder Beet and Dyehatsu Copenn deleted the way the Beetle was: their rows and painters (src/newcars6.ts, render/beginnerlooks.ts), carbits, carclass (Sports up to 1.2 L), carlevels, carpaint, carreal, carstats2, carvalues, physics/limiter, rollshape, turbo and wake, render/carprofile, carshade, carsprite, enginesmoke, tools/lib/realfigures.mjs and the car-values and upgrades specs. The Smurt Roadstar stays, alone in Sports up to 1.2 L (one-make, accepted). A saved profile that owned one still loads (menu/profile.ts).

## CULLED 12-09, THE FOLKSVAGON BEETEL 1200 (owner: "cull the beetle, we aren't getting it right"; it had passed as option A earlier that day)
- [x] DONE (worker/g2-cull2): folks-beetel1200 deleted the way the F2 Stocker was: the roster row and its traffic weight (src/newcars13.ts), carbits10, carclass (Hatch up to 1.2 L City), carlevels, carpaint, carreal, carstats2, carvalues, physics/rollshape and wake, render/carprofile2, carshade, carsprite (race number spot), enginesmoke, newcarlooks13 (paintBeetel, beetlePlan, its looks row and the now-unused inside import), tools/lib/realfigures.mjs and the dead ?beetel switch in core/fixes.ts. A saved profile that owned it still loads (menu/profile.ts).

## CULLED 12-08/12-09, THE BriSKA F2 STOCKER, THE AUTOGRASS SPECIAL AND THEIR CLASSES (owner: "Cull stock car too"; "stock car is a race event, ignore it, that's fine. Get rid of the class too."; the Autograss Special: "Cull it")
- [x] DONE (worker/g2-cull): banger-f2 and grass-special deleted with the Stock car class, the Grass track class and the STOCK / GRASS family, with every reference: the rows and their curves, carclass, carlevels, carpaint, carvalues, carstats, carbits, rollshape, wake, the side profiles, crest shading, the buggy painter (paintBuggy) and the banger painter (paintBanger), the open-buggy part drawing (underskin, debris, hanging, openwheel and the 'grass' and 'banger' kinds), the 'stock' tyre class in the tyre lists, the tools, the specs and the baseline. The stock-car oval and the grass-track LEVELS stay as venues; their AI fields come from the player's class like every level. The kei three (Capuchino, Beet, Copenn) are HELD: owner "leave it for now, remind me tomorrow".

## REJECTED 12-08, THE ELEVEN REDRAWN EARLY CARS (owner: "The redrawn cars are awful. Keep the original looks, but maybe make any fixes needed to those cars so they can be painted / damaged the same as the rest."; ?carredo1 and render/carredo.ts deleted)
- [x] The eleven cars drawn by the generic shell (the Mini Cooper S, Chevelle SS 454, BMW E46, Volvo V70 R, Impreza WRX STI, Huracan, Fiesta RX, 306 Maxi, Silvia S13, the F2 stock car and the Fastrac) were redrawn behind ?carredo1 (worker G2) and the owner rejected the redraws. Switch, painters and the corrected side profiles are gone; the original looks are exactly as before (renderhash SAME). The paint and damage fixes the owner asked for are the next job.

## PASSED 12-08, THE SUPER TRUCKS FROM REAL NUMBERS (owner: "Super trucks pass."; ?sstlook deleted, the default; the five SST tracks stay behind ?sst)
- [x] Both Stadium Super Trucks rebuilt from the series' real numbers (worker G2): 1,300 kg, 4.09 m by 1.75 m, 35 in tyres, 660 mm of travel, the big rear wing; a new top-down look (an open bed, a tall cab, a scooped bonnet, the wing on endplates, tyres outboard; two liveries) and side profile (render/sstlooks.ts, render/carprofile2.ts). Handling: a step of the wheel at 80 km/h on tarmac used to spin the SST-1 (overshoot 1.29, 58 deg of slip, never settled); now 1.01, 3 deg, settled in 0.7 s; coasting past the limit 2 to 7 deg; peak grip unchanged (1.06 to 1.12 g tarmac, 0.73 dirt). The held full-throttle slide stays. Laps: Thruston 89.3 s to 87.9 s, sst-lalively 66.8 s to 66.0 s. Garage numbers 226 km/h, 0-100 5.6 s. The simhash changes wherever an SST races.

## PASSED 12-08, AI UPGRADES AND FAIR HAIRPINS (owner: "1. Yes", "2. Yeah")
- [x] AI upgrades (?aiupgrades deleted, the default): an AI car's levels vary only in a race whose event has a spec; no event has one yet (they come with Story), so every AI races at its stock build.
- [x] Fair hairpins on every taped stage (Spikes Peak, the rally stages, rallycross): no boulder near the road edge, posts 1.6 m out, no tape on bends under 12 m radius, no climb inside a hairpin. No switch (it was default); testlist entry removed.

## PASSED 12-08, THE OLDER SOUND CHECKS (owner: "the older sound checks pass ... Most of the sounds I've heard seem good now"; no switches, testlist entries removed)
- [x] aisqueal, soundwake, soundpolish, menusound, firsttap: the AI squeal and quieter menu race, sound returning after leaving the page and the button sounds, the sound polish (crash ducking, rebalanced levels, no clicks), the menu race's own sound, and the first tap without lag.

## PEMBREEZY TYRE WALL: OPTION C (owner 12-08: "C looks good"; Pembreezy RX and Pembreezy)

- A loose object the map stood OUTSIDE the floor is not placed (cones.ts resetCones, onFloor): Pembreezy RX's 40 objects (105 tyres) of a mapped tyre wall up to 28 m past the edge, and the one 0.5 m stack of Pembreezy. They slid to the floor's edge when woken (objcheck failed on Pembreezy RX 1, Pembreezy 40 before); objcheck now passes every level. Options A (snapped onto the edge) and B (the wall standing diagonally past the edge) are dropped. MEASURED (node, before / after): Pembreezy RX lapdriver 110.8 s, 0.0 s off, both; aifieldcheck hatch-rwd diff 2 x6 seed 1, 3 laps: all six finish 3 laps, 0 -> 0 resets (before 1), contact 16.9 s in 133 events -> 6.5 s in 67. worldhash unchanged (the objects are dropped when placed, the level data is the same).

## PASSED 12-08, THE F1 TEAMS' SPREAD (owner: "I trust that it will be accurate ... different cars having slightly different tuning, that's a natural spread ... pass for now"; ?f1spread deleted, the default)

- The ten F1 team cars' levels table (F1_SPREAD_LEVELS, src/newcars16.ts, none at 10) and their pace from the levels (power from the engine, grip and downforce from the body and suspension, the gear change from the drivetrain) are always on; the old uniform rows path is gone. SPREAD_SCALE stays 1 (owner: "leave it"): about a second first to last on Thruston, solo (tools/f1pace.mjs). The F1 laps of any tool that races them change from the old uniform ones.

## PASSED 12-08, THE NEW CARS (owner: "most of the new cars are good though, so yeah, we can pass them."; ?nextgen1, ?nextgen2, ?nextgen3, ?sst1, ?sst2 and car batch 7's ?hylux, ?discoverer, ?patroll, ?p405, ?zx16v, ?countryman, ?kamass, ?unimug deleted, the cars in the roster and their classes)

- The three Next Gen Cup cars (Naffcar Chevvy Camarro ZL1, Naffcar Fjord Mustung Dark Hoarse, Naffcar Toyoter Camree XSE; Naffcar class), the two Stadium Super Trucks (Stadyum Supa Truck SST-1 and SST-2 Lite; Off-road / Super truck) and car batch 7 (Toyoter Hylux, Lend Discoverer, Nissun Patroll, Pugoat 405 Mi16, Citrone Zee-Ex 16V, Minnie Countryman, Kamass 4326, Mershady Unimug) are always in the roster. ?sst, the Super Truck TRACKS, is a separate switch and stays under test. Their built notes (specs, measured numbers, names) are in the sections below and in docs/specs/sst.md.

## DROPPED 12-08: ?hwyshade and ?circuitshade (stepped hill shading on tarmac)

- Built as two switches to remove the height term's two-shade tarmac patches and bands (highways, circuits). The owner rejected both: "for road/terrain shading, it should look like this image, with shade and highlights for the different textures and terrain, even if it's on the road or off the road. All terrain should generally be textured like this... I don't know why we changed how roads are shaded. I never asked for that." The stepped light/dark shading is the wanted look. Both switches and their code are deleted; glshade.ts is as before.
## PASSED 12-08, WATER SPLASHES, RIPPLES AND SOUNDS, SMOKE FADE (owner: "splash sounds and ripples staying in the water, that works. Smoke trails fade instead of popping, that seems to be working."; ?watersplash and ?smokefade2 deleted, the default; ?safariford stays a switch)
- [x] Water splashes (workers G2 and H): ripple rings, sideways droplets and a V bow wave for each wheel in standing liquid (a puddle, a ford, oil, and a tanker's fuel and milk), per wheel and scaled by speed; a ripple is made only where its whole final size is on the liquid, one that loses its liquid fades out, and no water puff pops (a full pool fades the faintest out over 0.2 s). Sounds on the same frames: a puddle splash per wheel entering at spray speed (puddle-1 and -2, level-matched to -6.4 dB K-weighted, started 0 ms after the first droplet, device latency 51 to 59 ms on top), the crawl-5 river loop at a walking pace, and the owner's FORD pick B4 played live (the bed swelling x0.75 to x1.25, a lower splash about every 0.5 s while two wheels are in, an exit splash as the last wheel leaves). A wheel that flickers out of the wiped water is held 0.25 s for the sound; on Safari's real ford (10 m) the drive gives entry splashes, 2 run splashes and one exit splash at 12 m/s.
- [x] Smoke and dust fade: a puff's last 0.25 s fade to nothing (the 4 steps used to end at 0.125 of its opacity and cut), and a full pool fades the faintest puff out over 0.2 s instead of deleting one (worker G2, smokefade2).

## PASSED 12-08, ROLLING STARTS (owner: "starts are so much nicer now", "starts. those two."; ?rollstart2 deleted, the default; the highway's flying start still runs at 25 m/s from step 0, now with its trailer carried; standing starts untouched)

A rolling start's formation is stepped ahead under the loading cover by the sim's own fixed step (game/rollpreroll.ts, a stage of readyStages), each trailer lined up behind its cab at the cab's speed on the first placement (game/rollgrid.ts: the highway's flying start broke every pin on step 1, 5 of 5 trailer types, 11-24 MN), the sim runs on through the fly-in and the 3-2-1 begins 0.2 s after it, and the marker's pace is capped through each bend (game/rollbend.ts: 60 % of the most tip-prone body's tip point, eased at 2.5 m/s2; the oval had rolled every trailer type over in its last bend at 16 m/s). Measured (tools/scratch/_rollprobe.mjs, tools/rollstart2check.mjs, x1 unless said): shown to GO 13.0 s to 5.2 s on the ovals and 12.4 s to 5.2 s on the highway; cover +0.4-1.0 s (x4: +3.4-5.9 s); the longest cover frame not longer than before; 0 rollovers and 0 broken pins on stock-car, naffcar, dieatona, oldwobbly and the highway with 5 trailer types (stock-car before: 5 of 5 rolled at 7.1-9.8 s; oldwobbly 2 of 2); peak share of the tip point 0.15-0.71 (before 1.1-1.9 where it rolled); a car-only field keeps its curve (green 10.96 s, 5.17 s shown to GO).

## PASSED 12-08, TAP TO START ON THE LOADING SCREEN (owner: "the tap to start after the loading screen at the initial load passed"; ?tapstart2 deleted, the default; the menu's START pane and the fade-away-over-the-pane branch deleted)

The menu's own TAP TO START button takes the boot bar's place on the same page (logo and pane unmoved: logo y 113.1 / 351.1 before and after at 844x390 / 390x844); the tap lets the menu and its race go under the page, which stays fully up until 2 race frames are drawn after it, then fades out over 450 ms (ease-out, compositor), and buttons answer once it is under 50 %. Measured (tools/tapstart2check.mjs, laptop, noisy): tap to cover 0 % 1.0-1.1 s at x1 and 1.5-1.6 s at x4; first answering button 0.8 s at x1, 1.4-1.8 s at x4 (old pane 0.2 s); the first long task (400-780 ms) hidden under the cover; at x4 two to four 100-380 ms race frames still show under the fade (the race itself is slow there; waiting for smooth frames never settled and was dropped). worker/g2-tapfade (?tapfade) superseded.

## PASSED 12-08, SOUND TWINS AND SURFACE SOUND VARIETY (owner: "Sound twins seem right. Surface sound variety and quieter hitters seems fine."; ?soundtwins and ?surfacevar deleted, the default)
- [x] Sound twins: every audio cue has a visual twin. Lightning with the thunder (two steps of the sky lifting: level 1 at 40 ms, 0 in the gap at 160 ms, 0.7 at 250 ms), the BEST lap time blinking gold and white with the accolade (now played at the lap, not at the later save), the pit stop's results on its sounds' clock (the repair clears the damage at its sound, a wheel flash per wheel-gun shot, the jack's lift, the fuel as it flows; the stop still takes 6.1 s), and a Dakar gate's two end poles blinking as you cross it (worker I: i-soundtwins, G2).
- [x] Surface sound variety: gravel, dirt, sand, grass, mud and snow each play a varied loop (audiosurfacevar.ts: 2 to 6 voices over the ground's own recordings, random offsets, drifts and slow crossfades; rare stones on gravel and dirt), and the tyre hisses are quieter. Same voices and levels as the old switch (gravel 2 voices at level 0.44, grass 3 at 0.40, snow 2 at 0.80, ice 6 at 0.035) (worker G2, worker I).

## PASSED AGAIN 12-08, GRASS BY SEASON AFTER THE BLACK-GROUND FIX (owner: "Seasonal grass isn't causing the same missing floor issue anymore. Pass."; ?seasongrass deleted again)
- [x] SEASON GRASS TINT, BACK BEHIND ?seasongrass (12-08): passed, then it drew black ground tiles on the GPU path (a non-zero tint share turns some ground black; cause in glpaint, worker H) and tilesPalette tintGrass moved 20891 of 32768 palette entries (UI and fixed colours collected with the grass), shifting tarmac, the Lab floor and white. Fix both, then hand back to the owner. FIXED (worker H, h-grassfix): glpaint bindPalette deleted and re-made the palette texture on a new lookup and the ground then sampled black; it now uploads into the same texture. tintGrass collects only the grass's own colours (1550 entries moved, was 20891). Lab and test-track, seasons 0-3, two seeds: 0 black px; floor, tarmac and white unchanged.

## PASSED 12-08, GRITTY MENU SOUNDS, LOCAL SEASONS, GRASS BY SEASON (owner: "Gritty menu sounds pass", "Local season And grass pass"; ?localseason and ?seasongrass deleted, the default)
- [x] Gritty menu family (C, heavily crushed), finish jingles by place (set D), rock, bush, tree and plywood hits (worker G2, soundfix5). No switch: default since its merge.
- [x] Local seasons: a climate per level (world/clock.ts CLIMATE_OF: north, warm, desert, south, tropical, alpine) reading the UK game clock; trees, weather odds, temperatures, sun times and day length follow it (worker I, i-season).
- [x] Grass by season: the grass ground shifts a little toward a tint by the local season (world/weather.ts grassTint, render/tilesPalette.ts; desert none).

## PASSED 12-08, THE F1 TEAM CARS (owner: "f1 teams pass although can the cars upgrade levels vary a bit more across the teams"; ?f1teams deleted, the default; the names approved; the wider spread is a new TODO)
- [x] THE F1 TEAM CARS (2008, PRE-KERS) - BUILT 12-08 (worker J; names PROPOSED; src/newcars16.ts, carlooks.ts, carbits12.ts, carreal.ts F1_AERO): ?f1teams adds ten generic major teams to the single-seater class on one shared spec (2.4 L V8, 785 hp, 605 kg, no KERS): Freeari F1-08, MacLaren MP-08, BMV Sowber F-08, Renolt R-08, Toyoter TF-08, Toro Rossa STR-08, Red Bullock RB-08, Willums FW-08, Honder RA-08, Force Indya VJM-08. Pecking order is the 2008 constructors' points, as power +2.0 % to -2.0 % and grip +1.2 % to -1.2 % (solo, same driver, thruston: 1.15 % of a lap, 0.57 s, exactly in that order; AI field races are noisy: 95 % CI about +-0.7 % per team, neighbours not separable). Measured alone: 325-328 km/h, 0-100 in 2.5 s.

## CAR BATCHES 8, 9, 10 AND 11 - PASSED 12-07 (owner: "If so, yeah"; their switches deleted)

- CAR BATCH 9, ROAD BASE CARS OF THE TOURING / RALLY / RX / GROUP B CARS - BUILT 12-07 (worker J; names PROPOSED, owner to approve; each behind its own switch, src/newcars10.ts, render/newcarlooks10.ts, carbits8.ts; the race version of each is its upgrade target, a comment only): skipped as already in the roster (the Subaroo WRZ, the Lanced Evo VI, the Delta Intergrill, the Silica GT-Fore, the Sierrah, the Escourt, the Pugoat 205 / 306 Maxxi, the Pumah); the Celica ST185 skipped (the ST205 is its roster car), the Octavia vRS and the 306 GTi-6 and the Puma 1.7 skipped (their rally pair or sibling is in). MEASURED alone (tools/carstats.mjs, top km/h / 0-100 s, real in brackets): ?kwattro Ordi Kwattro 2.1 Turbo 227 / 7.3 (221 / 7.3), Sports over 2.0 L; ?metro Em-Gee Metrow Turbo 181 / 10.8 (180 / 9.9, the box's ratios EST), Hatch 1.3-1.4 L Sport; ?rs200 Fjord Arr-Ess 200 239 / 6.2 (225-241 / 5.0-6), Sports over 2.0 L; ?em3e30 BMV Em3 E30 238 / 6.7 (230 / 6.8), Saloon over 2.0 L; ?alfa155 Alpha Romero 155 Twin Spark 215 / 9.1 (208 / 9.0), Saloon 2.0 L; ?accord Honder Accorde 2.0i 204 / 9.6 (210 / 10.6), Saloon 2.0 L; ?primerah Nissun Primerah 2.0 GT 216 / 8.9 (220 / 8.4), Saloon 2.0 L; ?vectrah Vaxhaul Vectrah 2.0 202 / 9.8 (215 / 10), Saloon 2.0 L; ?lagoona Renolt Lagoona 2.0 16V 208 / 9.4 (205 / 9.8), Hatch 2.0 L; ?xsarah Citrone Xsarah VTS 222 / 7.8 (220 / 8.0), Hatch 2.0 L. Traffic: the UK licensed counts, many EST: see newcars10.ts.
- CAR BATCH 8 PART A, FOUR VANS AND A MONSTER TRUCK - BUILT 12-08 (worker J; names PROPOSED, owner to approve; each behind its own switch, src/newcars12.ts, render/newcarlooks12.ts, carbits9.ts, render/carprofile2.ts): ?transporta Volkswagon Transporta T5 2.5 TDI, ?berlingoh Citrone Berlingoh 1.6 HDi, ?vivarro Vaxhaul Vivarro 2.0 CDTi, ?connectt Fjord Transfit Connectt 1.8 TDCi (ROAD / Van, in the UK traffic at EST shares of the vans' pool), ?monsta Gravedigga Monsta Truck (OFF-ROAD / Monster truck: 9.4 L, 1,119 kW, 4,536 kg, 66 in tyres). Part B, the cargo system, is a plan only: docs/specs/cargo.md.
- CAR BATCH 10, PADDING THE THIN CLASSES - BUILT 12-08 (worker J; names PROPOSED, owner to approve; each behind its own switch, src/newcars13.ts, render/newcarlooks13.ts, carbits10.ts): ?beetel Folksvagon Beetel 1200 (Hatch up to 1.2 L City), ?uno Fyat Uno 1.1, ?cleo12 Renolt Cleo 1.2 RN, ?pandah Fyat Pandah 4x4, ?aygoh Toyoter Aygoh 1.0 (Hatch up to 1.2 L), ?mikra13 Nissun Mikra 1.3 K11, ?fiestah Fjord Fiestah 1.25 Zetec (Hatch 1.3-1.4 L), ?fokuss Fjord Fokuss 1.6 Zetec (Hatch 1.5-1.6 L), ?crex Honder CRX 1.6 VTi (Sports 1.5-1.6 L), ?pulsah Nissun Pulsah GTi-Arr (Hatch over 2.0 L, a Group A rally base). Traffic: EST licensed counts off the generic FWD hatch.
- CAR BATCH 11, THE THIN ROAD CLASSES - BUILT 12-08 (worker J; names PROPOSED, owner to approve; each behind its own switch, src/newcars14.ts, render/newcarlooks14.ts, carbits11.ts): ?break306 Pugoat 306 Break 1.6 (Estate 1.5-1.6 L), ?passatt Folksvagon Passatt Variant 2.0 20v and ?mondayoest Fjord Mondayo Estate 2.0 (Estate 2.0 L), ?rs4 Ordi Arr-Ess4 Avant (Estate over 2.0 L), ?eleven Lotuss Too-Eleven and ?monno Bak Monno (Lightweight), ?diabolo Lamburghini Diabolo VT and ?f355 Freeari F355 Berlinetta (Supercar), ?challenga Doge Challenga R/T 383 (Muscle), ?eks5 BMV Eks5 3.0d (SUV over 2.0 L). The batch 10 Pulsar's and Pandah's inputs were fixed from sources (real ratios, final drive, tyres, size).

## PASSED 12-07, FINAL SOUND PASS: THE LIMITER, AI SQUEAL, the approved levels (owner: "?limiter PASSED", "everything else is fine"; ?limiter and ?aisqueal deleted, the defaults; six -1.5, brake squeal and ABS bursts +4, tyre knock +4, hisses -10 dB)
- [x] FINAL SOUND PASS (MEASURED 12-07: nothing clips at the default volume (0.5, worst -2.6 dBFS); at 100% the 20-car grid start clips 6.5 % of the time, a heavy crash / the finish / a police chase a few samples; ?limiter=1 (audiogroups.ts LIMITER, in the test list) holds them at -2 dBFS with everyday loudness unchanged (+0.02 dB); the owner decides whether it becomes the default; level proposals in the report) (owner 12-06: "When all those sounds are in, are you going to do another pass over it? Check volume levels and stuff. Clipping."), after ?moresounds (the missing sounds and menu family) is wired: (1) tools/soundlevels.mjs over EVERY sound, the new ones included, one table against the engine at cruise, outliers proposed with A/B demos for the owner; (2) CLIPPING: the peak of the whole mix in the worst moments (a heavy crash with ducking, glass, parts and bits, a full grid of AI engines, heavy rain, the siren, the finish cheer) through the real master; if it can clip, a gentle master limiter/compressor (one node before the destination) with its numbers, A/B demo; (3) soundclicks + the runtime click check on every new sound.

## PASSED 12-07, MORE SOUNDS (owner: "Ok pass", after the one-button listening page; ?moresounds deleted, the default)
- [x] BARE TREES WITH CONNECTED LIMBS - BUILT 12-07 as ?barelimbs (owner 12-07: "the branches don't connect and it's unclear what they are"): the bare winter tree is a trunk with four limbs to the canopy corners, each a chain of touching squares thinning to the tip and forking twice; the shadow follows the same squares; snow whitens the thin parts. Firs, scrub and leafy trees unchanged. PASSED 12-08 (owner: "Bare trees pass"); the switch and the old floating-squares path are gone.
- [x] MORE SOUNDS (?moresounds=1, in the test list: moresounds; src/audiosfx.ts is the table and player, game/moresounds.ts the per-frame side, tools/lib/sfxbake.mjs the bake, tools/soundsfx.mjs the demos, tools/soundlevels.mjs the levels). WIRED (owner 12-06 picks): handbrake, lights, ABS / TCS / low-range, speedo tap, indicator ticks, checkpoint (the halfway mark), start-light beeps and GO, flag and cheer, pit stop (jack, wheel gun, fuel, repair), garage paint and upgrade, accolade (a new fastest lap), animals (ambient + hits), sheep poof, hay bale, thunder (heavy rain, 40-120 s apart), trains, ABS squeal bursts. The MENU family (menu/widgets.ts addButton, chosen by the button label: menuSoundOf; sliders have none) is wired. HOOKS WAITING (no table row or no caller): a win fanfare, money (the results screen), buy (no purchase code yet), a story trophy (nothing awards one yet). When the owner passes it: delete ?moresounds (default on) and the flag in audiosfx.ts / audioroad.ts.

## PASSED 12-06, BARE TREE SHADOWS (owner: "bare trees ... fixed")

- [x] BARE TREES CAST ONLY THEIR TRUNK'S SHADOW - BUILT 12-06 as ?treeshadow (owner 12-06: "trees that have lost their leaves still have shadows. They shouldn't."): the only way a tree loses its leaves in the game is winter (render/trees.ts isBare: a leafy tree when the season is 0); a crash does not strip a tree (the leaf pop, render/leafpop.ts, is for bushes). The bare tree drew its full canopy-sized shadow (0.32 dark, 1 x 1 canopy side) under its branches; now it casts only the trunk and the four branch squares, thrown the same way. Firs, scrub and leafy trees in leaf are unchanged. PASSED 12-06; the switch is gone.

## PASSED 12-06, RIMS AND STUB AXLES, SNOW EDGE, TORN-OFF CORNERS, SIREN, DISTANCE LAW (owner: "Rims and stub axles are okay in the game. And that's great for snow edges"; armsgone "pass"; siren and sounddist "all works")

- [x] RIM AND STUB-AXLE SOUNDS - BUILT 12-06 as ?rimdrag (owner picked set 1, all from our scrape: a rim rolling, a rim locked or sliding, a torn-off wheel's axle or frame; YOUR car only; hard ground full, gravel / grass / mud / snow dull at 0.45, ice none). src/audiorim.ts reads car.onRim / car.wheelOff / the lock and slip; tools/lib/rimbake.mjs bakes the loops. Test-list entry rimdrag. PASSED 12-06 in the game, the default; its switch is gone.
- [x] SNOW LIES LIGHTER AT THE ROAD EDGE - BUILT 12-06 as ?snowedge (owner picked the lighter band, 0.8 m, strength 0.6: SNOW_EDGE_WIDTH_M / SNOW_EDGE_STRENGTH / SNOW_EDGE_COLOUR in render/glfield.ts; the band of road ground with non-road within 0.8 m, in the catch texture's third channel, computed once per chunk). Test-list entry snowedge. PASSED 12-06 in the game, the default; its switch is gone.
- [x] SNOW EDGE: one band, its shade by contrast (owner: "pick by contrast is fine"): light over thin snow, blue-grey over full cover, on every track (render/glfield.ts).

## PASSED 12-06, CRASH LAYERS BY MATERIAL (owner: "ok" on the in-game demo; ?crashlayers deleted, the default)

- [x] A hit also plays the OBJECT's sound by its material (src/crashmaterials.ts, coverage-checked): Armco = a slice of our scrape recording (rail-a), another car = car-2, tree = wood-2, lampposts = pole-2 / pole-4 at random, wooden fence knock = wood-2 / wood-4, pallets and crates = smash-3 / smash-1 (+2.1 dB), marshal hut and a broken wooden fence = smash-3, glass = glass-2 on a window breaking, rollover = roll-1 when the roof or a side meets the ground; walls (concrete) and plastic silent. Loose objects sound from their own hit by closing speed. Layers ~5.5 dB under the crash, hard start, 0.08 s fade. PASSED 12-06.

## PASSED 12-06, TYRE AND LIQUID SOUNDS (owner: "N yes"; ?tyreliquid deleted, the default)

- [x] TYRE AND LIQUID SOUNDS - BUILT 12-06 as ?tyreliquid (owner picks by ear from worker I's demos): BLOW-OUT (a burst, flat in 0.5 s) = puncture-1's start + slowleak-2 as the deflation, one 0.6 s file; PUNCTURE (a hit's fast leak) = the bead-seater air blast + its short hiss (1.6 s); SLOW PUNCTURE = that blast alone (0.5 s) at half level, then slowleak-1 as a quiet loop while tyreLeak > 0 and the tyre has air, fading as it empties; OIL SPILL (crash or roll, when a patch lands) = splash-2 120 ms after the hit; RADIATOR BURST (water shows) = steam-2, then the trickle-3 loop as the water leak while engLeak and water remain, by leak rate; OIL LEAK (oilLeak with oil left) = the same trickle at 0.6 of the water's (owner 12-06: "quiet version of a normal leak"); water and oil together: one voice, the louder. Own car CAR group, others WORLD by crashNearness (audiocrash.ts). Caps: 3 one-shots, 2 leak loops. src/audioliquid.ts, game/liquidsounds.ts, liquidqueue.ts, tools/lib/tyreliquidfx.mjs. Levels untuned: the owner judges by ear. PASSED 12-06 on the in-game demo tyreliquid-ingame; the switch is gone.

## PASSED 12-06, TYRE THUDS, CRASH TAILS, CAR PART SOUNDS (owner: "A and B pass")

- [x] Tyre walls and loose tyres thud, noted from the object hit by closing speed (cones/coneCar.ts, coneGrid.ts; CRASH_TYRE 1-20 m/s -> 0.5-1.0, 0.25 s per object; tyre-vs-tyre knocks above 2 m/s at half gain). Every crash rings out with a 0.15 s fade (CRASH_FADE_S), the light file tail rebuilt; CRASH_MASTER 0.8 (-2 dB). Car parts: off, hit (wall / car / object above 2 m/s), driven over, slide or pushed (the scrape loop at 0.3), light / medium / heavy by kind (crashtable.ts CRASH_PARTS), 0.3 s per part, at most 8 a second nearest first, never stealing a car crash voice. PASSED 12-06 on the demos tyre-ingame / parts-ingame.

## PASSED 12-06, CROWD AND WIND, ONE SOUND SCREEN, SOUND AFTER LEAVING THE PAGE (owner, after the in-game test: "Yup / Pass"; ?crowdwind deleted, the default)

- [x] CROWD AND WIND - BUILT 12-06 as ?crowdwind (owner OK 12-06: "only at the start of a race in a stadium ... for a little while as the level's introduced / you zoom in. And on rally corners where there's lots of people, but quieter - it's a bit loud"; wind "only above 100 miles an hour"): Gregor Quendel's cheering (CC BY 4.0) on a level with grandstands from the level fly-in through the countdown to the green, then faded out over 2 s (gain 0.8, WORLD group); beside a 'crowd' prop (rally stages, rallycross venues; not on levels with grandstands) quieter, gain 0.3 within 20 m, fading to 0 at 40 m; Stilgar's wind (public domain) on your car (CAR group) silent below 161 km/h, smoothly to gain 0.7 at 250 km/h, pitch 0.95 -> 1.10 by 280 km/h (src/audiocrowdwind.ts, game/crowdscene.ts, tools/lib/crowdwindfx.mjs). Owner to phone-test; the levels are untuned. OWNER 12-06 (after the first test): "U ok. V is too quiet ... this should be used if your car is close to the stadium too / near a crowd fade in n out with distance from a crowd. W is too quiet too." DONE: the pass-by crowd now plays near grandstands (nearest edge) as well as rally crowds, through the race, in a session only; its gain is one const (PASS_GAIN, now 0.6) and the wind's another (WIND_GAIN, now 1.3), the owner to pick by ear from V1 0.45 / V2 0.6 / V3 0.8 and W1 1.0 / W2 1.3 / W3 1.6 (the demos cw-v*-stand/rally, cw-w*). OWNER 12-06 picked V2 and W3: PASS_GAIN 0.6, WIND_GAIN 1.6. Next: the owner tries it in the game, then the pass. PASSED 12-06 in the game; the switch is gone.
- [x] ONE SOUND SCREEN (master + MUTE, CAR, WORLD, MENU) from SETTINGS and the pause menu, and SETTINGS > CREDITS - PASSED 12-06.
- [x] SOUND AFTER LEAVING THE PAGE (audio.ts wakeAudio: suspended or iOS interrupted, woken on a gesture, on return and each frame) - PASSED 12-06.
## PASSED 12-06, CRASH SOUNDS (owner: "X ok"; ?crashsfx the default, its switch deleted)

- [x] CRASH SOUNDS - BUILT 12-06 as ?crashsfx, PASSED 12-06 ("X ok"), now always on (owner: option A of each weight, light / medium / heavy, the tyre barrier sound for a tyre hit, a scrape loop only while sliding on something hard). src/crashtable.ts is the data (size tiers, files, gains, the hard / soft kinds), audiocrash.ts plays, game/crashsounds.ts decides, damage.ts hit() notes (crashqueue.ts); tools/crashcheck.mjs is the coverage check. Test-list entry crashsfx.

## PASSED 12-06, ENGINE FAMILIES (owner: K "all good apart from the electric sound", then the retuned electric sound "Y is ok"; no switch)

- [x] Every roster car has a baked engine voice: six, ten (V10), five, three, twin, two-stroke (the Trabant), electric, beside i4 / V8 / diesel (tools/lib/enginebake.mjs, src/enginefamily.ts; tools/soundfamilycheck.mjs walks the roster and fails on a gap; the old live voice deleted). The electric car retuned 12-06 (an octave lower, a soft rotor whirr, 3 dB quieter): all OK.

## PASSED 12-06, ROAD SOUNDS (owner: "all sounds up until G seem to pass"; ?roadsfx and the old filtered-noise tyre, surface and bump voices deleted - the real recordings are the only road sounds)

  ROAD SOUNDS (REAL RECORDINGS) - BUILT 12-06 as ?roadsfx (owner picks rec2 / rec3): tyre squeal crossfaded by slide kind (skid-1 corner, -3 brake, -6 slide, -5 spin; hard surfaces only), gravel / grass loops, tarmac roll (roll-1), rain light / heavy by WEATHER.rain (WORLD group), thumps per hit and per kerb stripe (2.0 m); src/audioroad.ts, tools/lib/roadfx.mjs; measured by tools/roadsfxcheck.mjs, coverage tools/roadsurfaces.mjs, demos tools/roadsfxdemo.mjs. Awaits the owner's listen + phone test; then pass the switch and delete the old noise voices.
  PASSED 12-06: the switch is gone; src/audio.ts no longer has buildTyreNoise / updateTyreNoise, buildSurfaceNoise / updateSurfaceNoise, buildBumpVoice / updateBumpVoice, the shared noise buffer or the oldVoices readout. Then added (owner: "all of the snow sounds are acceptable ... blend and use them", "J1 or 2" for ice): SNOW = three crunch loops crossfaded by speed (3 / 11 / 22 m/s), ICE = its slide hiss h1 -> h2 by speed (5 / 15 m/s) with the squeal's trigger.

## DONE 12-06, SMOKE TRAILS (?aipuffs passed, the default; ?fadesteps dropped)

- [x] NEXT 4, SMOKE / EXHAUST / DUST TRAILS POP OR RESET (?aipuffs PASSED 12-06, the default, its switch deleted; ?fadesteps DROPPED 12-06 (owner: drop it - not measurably better), its switch deleted; owner 12-02: "they still seem to glitch and
  pop out or reset sometimes ... needs another pass ... careful looking at and logical
  suggestions"). Fixed 11-03 (particles.ts makeRoom: the shared, capped puff pool, MAX_PUFFS 1600);
  LEAD SUSPECT: NEXT 2's drips fill the same pool (up to ~150 drops a second a leak, every AI with a
  leak too). Do NEXT 2 first, then MEASURE at MAX CAPACITY: a full AI field on gravel / sand / dirt,
  COLD weather (more visible exhaust), damage and leaks, tyre smoke; at the screen sizes we cater for
  (844x390, 390x844, and the PC / desktop size we support); count puffs dropped early per kind.
  Also check: trails restarting on a RESET, a surface change cutting a trail, puffs dropped off
  screen then seen again. Report causes and a fix plan first.
  DIAGNOSED 12-05 (Worker B, tools/scratch/_trailpop.mjs): with 20 AI the puff pool sits at its cap,
  mostly AI engine puffs from cars over 90 m away (90-93 %), thrown with no AI mark so makeRoom's
  "AI first" step missed them; the fade was 4 steps (last 0.125 alpha). BUILT 12-05 ?aipuffs (AI
  engine puffs only near the view +60 m, marked AI) and ?fadesteps (8 steps); measured result:
  60 s, Knobhill, 20 AI, cold: your smoke only (realistic) pool peaks 1539/894 -> 1176/691, thrown
  75241 -> 27387, 0 early drops either way; drips on, your smoke only: early drops 25661 -> 1273 (0 on
  screen); worst case (all 21 cars smoking) makeRoom calls 54148 -> 22692, thrown 118275 -> 49224;
  YOUR puffs let go early: 0 in every run. NOT 0: AI puffs on screen in the 844x390 and 1280x720
  worst cases (562 -> 707, 916 -> 941: AI tyre smoke and dust inside AI_DUST_M fill the pool; the
  least-life-left pick for them was tried and was not better). renderhash SAME with both switches off.

## PASSED 12-06, CAR BATCH 6 (owner: "All the cars are approved"; the default, its 20 switches deleted)

- [x] CAR BATCH 6, ROAD CARS FOR THE THIN CLASSES - BUILT 12-06 (OWNER 12-06: names OK; GT-R stays Supercar; Showgun stays SUV; FH/Enviro limiters stay, off at the first engine upgrade as built; R8/GT-R/Supra/Atom pace gaps: "look and fix" (worker); dump valve + turbo recordings: none fit, look on other free sites. owner: "more appropriate vehicles that we need to fill in our classes"; each behind its own switch, src/newcars7.ts, render/newcarlooks7.ts; names PROPOSED, owner to approve; specs re-sourced from live pages (URLs in each row; EST marked), the UK counts only partly sourced - Mondeo, 406, Logan, Juke are EST). MEASURED alone (tools/carstats.mjs, top km/h / 0-100 s, real in brackets): ?cavaleer Vaxhaul Cavaleer GSi 218 / 8.4 (217 / 8.5), Saloon 2.0 L; ?mondayo Fjord Mondayo 2.0 203 / 9.5 (203 / 9.6-10.1), Saloon 2.0 L; ?emarrtoo Toyoter Em-Arr-Too 1.6 204 / 8.9 (200 / 8.1), Sports 1.5-1.6 L; ?atomm Aerial Atomm 3 248 / 3.5 (240 / 3.4; pace fixed 12-06: shiftTime 0.12 EST), Lightweight; ?fh460 Volvoh FH 460 90 limited (90), Truck; ?v850 Volvoh 850 T-5 Arr Estate 241 / 6.7 (245 / 6.9), Estate over 2.0 L, turbo; ?p406 Pugoat 406 Estate 2.0 194 / 10.3 (203 / 10.9), Estate 2.0 L; ?loggan Darcia Loggan MCV 1.6 157 / 13.5 (163 / 14.3), Estate 1.5-1.6 L; ?jook Nissun Jook 1.6 178 / 10.9 (170 / 11.5), SUV 1.5-1.6 L, in the traffic (70,000 EST); ?envyro Alexandar Dennys Envyro 400 100 limited, Bus, in the traffic off the Routemonster (0.05 of its 0.07).

- [x] CAR BATCH 6, PART B (owner 12-06, ten road cars for the thin classes; each behind its own switch,
  newcars8.ts + render/newcarlooks8.ts; names PROPOSED, owner to approve; specs checked against
  published sources 12-06, each row's comment names them; MEASURED top km/h / 0-100 s vs the real
  car): ?mustung Fjord Mustung GT 198 / 6.7 (~204 / ~6.9); ?chargah Doge Chargah R/T 204 / 6.9 (~200 /
  ~7.0); ?zed350 Nissun 350Zed 249 / 6.1 (250 / 5.9); ?soopra Toyoter Soopra Mk4 TT 249 / 5.3 (250 /
  5.1; pace fixed: quick sequential twins, curve low 0.8); ?showgun Mitsubushy Showgun DI-D 170 / 11.3 (170 / ~12.5 EST); ?arr8 Ordi Arr8 V10 323 / 3.7
  (316 / 3.9; pace: 0.40 s manual change, still ~5 % quick, cause open); ?gtarr Nissun GT-Arr R35 315 / 3.6 (310 / 3.5; pace fixed: 0.175 s DCT change, boost built by the launch); ?em5 BMV
  Em5 E39 250 / 5.1 (250 / ~5.0); ?ess2000 Honder Ess2000 250 / 6.3 (240 / 6.2); ?roadstar Smurt
  Roadstar 174 / 11.1 (175 / 10.9). Traffic: DfT VEH0120 UK 2025 Q4 counts, taken off the generic
  cars as batch 5 did (newcars8.ts comment). A drift build of the 350Z is its upgrades, later.

## PASSED 12-06, NEW ENGINE SOUNDS (owner: "we approved most of the engine sounds, but we need to make sure that my approved gear change sound is the only one used, and same for turbos and blow-offs and stuff"; ?newsound and the round-1 'B' sounds deleted, the baked sounds are the only engine sound)

- [x] REAL SFX: TURBO, DUMP VALVE, SIREN - BUILT 12-06 under ?newsound (owner picks: turbo 3, dump valve 1, siren 6). Real recordings replace the generated whistle, blow-offs and the siren tone (tools/soundbake.mjs, tools/lib/sirenloop.mjs, src/audiosiren.ts); credits in CREDITS.md; test-list entry realsfx. Diesels keep no blow-off.
  AS BUILT, STEP 1 (12-05, behind switches; owner's sound approach in NOTES.md): the SOUND screen
  (PASSED 12-06, ONE SOUND MENU, TODO-DONE: MASTER, CAR, WORLD, MENU sliders + MUTE). ?newsound = your car's engine from BAKED samples (tools/soundbake.mjs
  -> assets/sound/, 3 families inline-4 / V8 / diesel x variants M R2 meaty / X R2 meatier (B = round-1 sporty, kept to compare); audiosamples.ts,
  audionew.ts, enginefamily.ts; EVs and other engines keep the live voice) with gear thunk, blow-off, pops
  (the enginesmoke backfires), turbo whistle; ?soundtest=1 is the listening page, tools/soundemo.mjs makes
  pre-mixed demo WAVs. ROUND 2 (owner: weak, high, whining): meatier engines (variants M / X), a
  noise-band turbo whoosh, layered pops, a gear-grind. ROUND 3: the version follows the ENGINE
  level (enginefamily.ts MEATIER_FROM_LEVEL: i4 6, v8 / diesel 8). TO DO: the owner picks a variant per family; then the other families (six, flat/boxer,
  rotary, three, EV), other cars (Doppler), weather, crashes.
  ?upgradepops (12-06, owner: only upgraded cars pop; PASSED 12-06, the default, its switch deleted): the lift-off backfire (and its pop sound) needs ENGINE level 8+; fixed-spec cars none.
  ROUND 4 (12-06): gear change = the real Mustang gear-stick recording (owner pick; assets/sound/rec-gear-0.wav, CREDITS.md); dump valve / turbo recordings were all rejected, those stay generated.
  PASSED 12-06: ?newsound is the default and its switch is gone (only the listening page keeps ?soundtest=1); the frozen round-1 variant B (engine files, gear / blow-off / pops-N, turbo-B), &soundvar and the generated siren are deleted. In the game: M (meaty) and X (meatier) by engine level, gear = rec-gear-0, blow-off = rec-blowoff-0, turbo = rec-turbo, siren = rec-siren, pops = the r2 pops.

## PASSED 12-06, ONE SOUND MENU (owner approved the ?soundmix sliders; then: "make sure the pause menu for mute and stuff and the main menu sound settings are the same menu and linked together ... It should include the mute button"; ?soundmix deleted, the default)

- [x] SETTINGS > SOUND (MASTER, CAR, WORLD, MENU, each a slider + MUTE; menu/settingssound.ts, audiogroups.ts) is the ONE sound screen: opened from the main menu's SETTINGS, the pause menu's SETTINGS and the pause menu's SOUND button (which replaced the pause menu's own slider + MUTE). One store (localStorage rac3r.vol / rac3r.mute and rac3r.vol.<group>), read live, so the HUD VOL button, the M key and both menus agree. SETTINGS > CREDITS (menu/credits.ts) lists every credit from the one list src/creditsdata.ts; CREDITS.md is written from it (tools/creditsmd.mjs, checked by verify). Checks: tools/soundmixcheck.mjs.

## PASSED 12-06, CRASH SPILLS (owner: "Crash spill, I think, was okay"; the default, ?crashspill deleted)

- [x] NEXT 3, CRASHES SPILL MORE OIL AND WATER - BUILT 12-05 as ?crashspill (owner 12-05: gently more, by severity and chance, by what is damaged; max 8 wear cells; the burst comes out of the radiator's own water). Oil: `min(8, amt x 8)` x (0.5..1 by the engine's end) x (0.5..1 rolled) drops over `2 m x sqrt(n/4)`; rolls 1-3; radiator crack: up to 8 cells of engWater at once. On clean ground (crashOil direct, 200 seeds): amt 0.2 1-2 drops, 0.5 3-4, 0.75 4-6, 1.0+ 5-8 drops (distinct cells mean 4.7, max 8); far end about half (3-4 drops, cells mean 2.7); water crack size 0.5: 3-4 cells, size 1: 5-8 cells taken (distinct wet mean 4.0). A drop on a covered cell (the crash's glass) tries again, 4 tries (DROP_TRIES), and the burst takes only the water that landed; real hit(), front hatch: oil cells 3.4 (0.8) / 3.8 (1.2) (off 2.1 / 2.2), rear 0.8 / 1.2: 1.2 / 1.8 (off 0.5); the crash's oil then covers some of its water cells (wet 0.3 / 0.8 shown, 0.7 / 2.2 without the oil), overheating to 115 C 0-6 s sooner. Owner 12-05: the oil over the crash's own water stays (oil floats on water, "A leave it"). Real knobhill AI races (3 min, 11 AI, seeds 1-2): only hits under 0.2, no change (0-3 oil cells in total). Switch-off simhash / renderhash SAME. Photos tools/scratch/_crashspill-*.png.

## DEFAULT 12-06, NO COLOURED DRIP PUFFS (owner, a screenshot of blue puffs behind a leaking car: "Still seeing blue smoke for leaks? Check and fix"; ?nodrips made the default, its switch and emitDrips deleted)

- [x] NEXT 2, NO COLOURED SMOKE - BUILT 12-05 as ?nodrips (knobhill, 8 leaking cars, 60 s: blue+purple drip puffs 4755+4755 thrown, pool peak 921 -> 275, no early drops either way; renderhash --only knobhill,test-track,highway + simhash SAME off; photos tools/scratch/_nodrips-*.png) (owner 12-02: "blue and maybe even purple smoke sometimes for water
  and oil. That should never happen ... the only smoke or steam should be steam white-grey and smoke
  darker grey to black, depending on what's damaged"; "this should have been caught by our no new
  systems rule"). CAUSE: ?faults' drips (render/enginesmoke.ts dripLeak, WATER_DRIP / OIL_DRIP)
  are drawn as SMOKE-POOL particles in the water sheen / oil rim colours. FIX: remove those particle
  drips; a leak drips through the EXISTING ground water / oil system (world/oil.ts spillOil and the
  water patches) at the previously agreed rate; a damaged part has a chance to spill in a crash;
  smoke stays steam (white-grey) or smoke (grey to black) only. CHECK FIRST what the ground system
  already does for leaks and crashes. Its own switch.

## DONE 12-05, NO TAP BRAKE ON THE GREEN (owner: "get rid of that tap brake feature. They should race as soon as the lights go green.")

- A held AI car on a rolling start now steps with its own controls (ai.ts heldInput brakes only a
  standing start's held cars); order.ts atPace and rollPaceNow deleted.
- MEASURED (_rollspeed.mjs GOSTEP / GOLOSS, the PC, stock car, AI 11, seeds 1 + 2, 5 levels): the
  numbers are BIT-IDENTICAL before (4fc0e2e1) and after, because the tap never fired: loop.ts
  stepWorld runs stepStart (t += dt, green) BEFORE stepAI, so on the green step startHeld() is
  already false for every AI (the placeField comment's "end of the step" is the player's order).
  Green step (frame 0): AI change min / max -0.014 / +0.054 m/s over all levels, the player -0.063
  .. +0.025 (the frame before, placed cars: -0.012 noise). First 0.5 s: the dvMin -0.25..-1.1 m/s
  of the old _rollspeed is the DRIVERS' own braking/lifting (the autopilot player loses as much:
  -0.64, -1.13), not a pace hold. atPace was dead code on every rolling start.

## PASSED 12-05, THE ROLLING GRID HELD AS ONE (owner on round294: "pass for rolling start and pit stop"; the default, ?rollgrid and ?rollspeed deleted)

- ?rollgrid PASSED 12-05 (owner), both stages; the old formation (ai/formation.ts driven slots, order.ts formationWant, atPace's old use, stepRollingGreen / stepRoadGreen, greenrelease.ts's per-driver reaction) deleted with it. THE ROLLING GRID AND THE COUNTDOWN (owner 12-02: "the pole can pull away first and gets
  a little head start ... all grid positions are fixed and they all roll together as one grid, so
  no one has an advantage, no matter power of car"; "we've lost the countdown. It should go 3, 2, 1,
  go at the start of every race, including highways"; "highway races can start rolling as well ...
  they don't have to start from a stop and roll up to speed"). CAUSE: ai/formation.ts holdSpeed
  pushes only as hard as the gap, so cars behind settle 1.6-2.8 m short and a little slower; a
  rolling green comes at a line, so the HUD shows ROLLING START and no 3-2-1 (hud/overlays.ts
  startLightsText). PLAN (owner's idea, agreed): HOLD THE WHOLE GRID AS ONE - during the formation
  every car (yours too) is placed on its slot by the game (kinematic: slot position, heading, the
  pole's speed; gear and revs set to match), not driven by rules; at the green all are released
  in the same instant at the same speed. 3-2-1-GO on EVERY race: on a rolling start timed to the
  pole reaching the line (distance / speed), on a standing start as now. The HIGHWAY: a flying start
  (the field placed already at the pace, the 3-2-1 straight away). Watch the hand-over (no lurch,
  wheelspin or gap at release). Measure: gaps and speeds at the green, places at +10 s, engine 1 /
  stock / 10, circuits and highway. Its own switch.
  PLAN AGREED 12-05 (?rollgrid, Worker A after ?pitafterline): a formation MARKER (track / road m)
  moves on a fixed curve (circuits: ROLL_ACCEL to ROLL_PACE from the grid; highway: HW_ROLL_PACE
  from t 0, a flying start); every car (yours too) PLACED each step at marker - slotBackM(slot),
  gridColumn(slot) (onTrack / roadPose), heading along the road, velocity = the marker speed, gear
  and revs by trafficSpawn gearFor; tGreen worked out at armStart (distance to the line / the
  curve), so the standing-start 3-2-1 lights run (ROLLING START under the reds until then); at the
  green EVERY car released on the same instant (no greenrelease reaction; owner 12-05).
  BUILT STAGE 1 (12-05, circuits, ?rollgrid; game/rollgrid.ts, ai/formation.ts placeInFormation;
  Worker A, PC numbers, 5 rolling levels x seeds 1-4 x engine 1 / stock / 10, 11 AI): at the green
  every car's gap to its slot 0.01-0.12 m (off 1.2-9.9 m), speed spread 0.01-0.06 m/s (off
  0.3-3.1), the green at the marker's time (pole crosses 4-12 ms after it, one step), no lurch or
  wheelspin at the release (wheelspin <= 2.1 m/s as off 0.9-2.8; stock-car off 19-22), 3-2-1-GO on the
  reds. Open: contacts in the 10 s after the green are not lower (Old Wobbly 41 on vs 19 off over
  12 runs).
  BUILT STAGE 2 (12-05, the highway's flying start, same switch): the marker runs at HW_ROLL_PACE
  25 m/s from t 0 from the pole's grid place, the green at HW_LINE_M / pace = 10.4 s, the 3-2-1-GO
  on the HUD; PC numbers (5 AI + traffic 1.5, 12 runs per mode): gap off slot at the green <= 0.23
  m (plain off <= 15.9, ?rollspeed <= 240), speed spread <= 0.04 m/s (8.5 / 27), the green 25 ms
  before the pole's crossing of the line (one step + the road frame), contacts before / after the
  green 0 / 3 (off 23 / 19, ?rollspeed 35 / 5), no lurch (dv >= -0.19), wheelspin <= 1.8.

- ?rollspeed (the highway's rolling start at 90 km/h, green at a line) SUPERSEDED by ?rollgrid's flying start, 12-05; its record:
  THE HIGHWAY'S ROLLING START (owner 12-02: "upgraded cars on rolling starts can be quicker than
  their stock counterparts"; on the highway): the formation already held a speed - MEASURED
  (tools/scratch/_rollspeed.mjs, 8 cars, traffic, seeds 1-3, your car engine 1 / stock / 10): at
  the green (6 s, ~54 km/h) within 0.1 m/s and 1.2 m of each other, the gain all after it (engine
  10: 5th -> 1st in 10 s). ?rollspeed BUILT (Worker A; owner's option c), under test: the pace
  builds to 90 km/h and the green comes as the pole crosses a line 260 m up the road. MEASURED
  (_rollspeed, highway, 8 cars, traffic, seeds 1-6 x your car engine 1 / stock / 10, off -> on):
  the green 6.0 -> 15.8 s at 14.4 -> 25.2 m/s; speed spread at the green 0.13-0.17 -> 0.19 m/s
  (an engine-1 car 1.41: it falls 4.5 m off its slot at 90 km/h); out of place 0 / 0; bumps
  before the green 0 / 0, with traffic 0 / 0; in the 10 s after it bumps 4 -> 10 and with traffic
  0 -> 6 (the field meets the traffic at speed); in those 10 s engine 10 gained 1.5 places a
  start off (stock -0.3), -0.2 on (stock -0.5). A longer clear road after the green (to cut the
  bumps with traffic) was offered; the owner 12-02: "leave highways as they are for now".


## PASSED 12-05, PIT STOP AFTER THE LINE (owner: "pass for rolling start and pit stop"; the default, its switch ?pitafterline deleted)

- ?pitafterline PASSED 12-05 (owner on round294); BUILT (simhash SAME with the switch off) (owner 12-02): "on races with pit
  stops, sometimes after the random change some AI take a pit stop before they've even crossed the
  start line. They should have to cross the start-finish line at least once before taking a pit
  stop." (Seen in wA153: 2 of 160 cars pitted on their first pass, lap 1's plan decided before the
  line.) Fix: no pit stop before a car's first crossing of the start-finish line, any race length;
  the random spread itself stays as passed. Its own switch; measure the same seeded pit runs.
  BUILT: ai/driverPits.ts onTheLap does not decide while `ctx.crossed` is false (game/ai.ts: the
  race's own progress `car._prog` < 0 or unset (the AI steps before the race order), the grid sits at negative progress); it decides on the pass
  after. MEASURED (the PC, brands-snatch, 20 AI, seeds 1-4, 3 and 5 laps, off vs on): turned into
  the pits before the first crossing 1 of 160 cars off (3 laps, seed 3, a lap-1 plan: 0 on, its
  stop moved to lap 3), 0 of 160 on; 5 laps (fuel) identical off and on. Stops by lap, 3 laps: off
  {0:1, 1:48, 2:31}, on {1:46, 2:33, 3:1}; 5 laps both {1:22, 2:21, 3:33, 4:3}; missed 1 / 1; the
  other 7 pairs of runs identical, the one that differs (3 laps seed 3): longest queue 7 / 6,
  contacts entry/lane/exit 5/14/12 / 14/14/22.


## PASSED 12-02, LIFT FIRST (owner: "pass"; the default 12-05, its switch deleted, no Moanaco fix)

- ?liftfirst PASSED 12-02 (owner) - the default after Worker A's Monaco fix (its +32%
  contacts there) lands; BUILT (Worker A),
  KEPT for the owner to feel (owner 12-02: "You lift off before braking"), under test: held up and
  closing slowly on a car not braking, lift first, brake only if the gap keeps closing. MEASURED
  (same runs): brake lights in traffic -1 point (most are behind a car braking harder than a lift
  slows, so are braked), hairpin touches the same, contacts Dongington 319 -> 281, Moanaco 445 ->
  548. A 16-seed proof of both is next. DROPPED (measured no better): the longer gap into tight
  corners and the close follower's other line in a hairpin (touches 31 -> 31, 44 -> 46).
- THE MOANACO CHECK (wA170 + wA170b, the PC, tools/scratch/_followdiag.mjs, 180 s, 20 AI, seeds 1-4
  dry and rain, off / ?liftfirst): contacts 555 -> 649 (dry 234 -> 324, rain 321 -> 325); per minute
  in traffic 6.1 -> 6.7; touches following the car ahead (what the lift changes) 57 -> 47. The
  same setting ranged 36-106 contacts by seed: the earlier +32 % (fewer runs) was the seed spread.
  Owner 12-05: no Moanaco fix ("it is just the noise of our system from its randomness ... no two
  races will be the same"), make it the default (ai/liftFirst.ts holdBehind, driverPedals.ts
  liftedBrake: every AI).

## PASSED 12-02, TEST LEVELS RESET (owner on round290: "pass"; the default 12-05, its switch deleted)

- TEST LEVELS RESET (owner 12-01: "any cars upgraded in test mode should reset after every race
  back to their stock setting"): ?testreset - TRY's levels drive the next run and stay through its
  restarts; leaving the race or test drive puts every car in the test garage back to stock (owner
  12-02). A RESTART keeps the levels (owner 12-02, confirmed). PASSED 12-02 (owner: "pass"); the default
  12-05 (game/menuflow.ts resetTried: every test run).

## PASSED 12-02 (owner on round286: "visible upgrades, yeah, great"; rust "pretty good ... maybe we can work on that later"; "paint and rims all locked properly"; "spring colours work"; "upgrade prices seem to work"; "road to rally car spec, I think that passed"; "hairpin braking ... passes"; "AI pit stops pass for now"; "any of the new cars I've seen look great and seem fine"; then "cool-down lap pass")

The default 12-02, their switches and old paths deleted: ?upgradelooks (the looks always from the
levels), ?rustgrade (the graded worn looks; the old three-step WORN table gone; the look to
revisit - TODO), ?paintlock, ?springcolours, ?upgradeprice (the price always shown), ?roadversions
(the batch 3 / 4 cars always their road versions), ?hairpinfollow (the boxed cap always at the
plan's braking; BOXED_BRAKE gone), ?pitstuck, ?cooldownplain (coolDown's held throttle and
coolOut gone) and the car batch switches - batch 3 (sixcento, sharade, adumb, pugoat208, swiff,
pumah, meggarn, coupay, flabia, delta, lunchia037), batch 4 (s1rx, ds3rx, c30rx, rxlite, c2s16,
kalina, puntos16, folk240, folk900, folk740) and batch 5 (twocv, fyat126, trabunt, kar, jass,
sandyro, kiyaseed, madzafree, capuchino, beet, copenn, jimminy): every car always in the roster,
its class and (batch 5) the traffic; carclass.ts's whileOn gone. A stale ?aisight entry (passed
12-01, unread) removed from fixes.ts too. Testlist entries removed. The records, as they were:
- THE VISIBLE UPGRADES (owner 12-01: "make different body mods appear at different stages, so
  more often an upgrade has a visual result too"): ?upgradelooks - the agreed ladder on the car
  (docs/specs/upgrades.md "Visible upgrades"; upgradelooks.ts, render/upgradeparts.ts), on your
  car in the race, the menu's camera car and the garage lift. Phone test.
- SPRING COLOURS (owner 12-02): ?springcolours (with ?upgradelooks) - SUSPENSION above stock
  colours the springs, each level its own (teal, sky blue, green, yellow, orange, red, purple,
  pink, gold for 2-10), on the car's exposed strut and the struts thrown in a crash. Phone test.
- RUST BY QUALITY AND THE PAINT LOCK (owner 12-01): ?rustgrade (with ?upgradelooks) - QUALITY 1
  almost all rust, 2 heavy patches, 3 spots and a dent, 4 faded; ?paintlock - the garage's PAINT
  opens at QUALITY 5+ and BODY 3+ (the car's current levels, TEST too), greyed with what it needs
  below (docs/specs/upgrades.md "Visible upgrades"); RIMS the same lower, QUALITY 3+ and BODY 2+
  (owner 12-02); a livery painted before a downgrade stays (owner 12-02). Phone test.
- UPGRADE PRICES IN TEST (owner 12-01: start around £220, up to 10-20k, scaled by the car's
  real-world cost): ?upgradeprice - the upgrade screen's level line shows the price in gold,
  "LEVEL n · £X · FREE IN TEST" (docs/specs/upgrades.md "Prices"; upgradeprice.ts). Phone test.
  BY EACH CAR'S VALUE (owner 12-02, AGREED: "gauge it this way for all cars"): the class tiers and
  the per-car override replaced by each car's multiplier from its UK used value, (USED / £4,000) ^
  0.27, x0.9 / x1.1 where its parts are notably cheap / dear (src/carvalues.ts, generated from
  docs/specs/car-values.md - its values and each car's price new); a road version (?roadversions)
  by its road car's value; a race car's BODY at most x1. The table, every car, old tier -> new:
  tools/scratch/_carprice.mjs.
- THE ROAD VERSIONS (owner 12-01, plan 3 approved): ?roadversions - all steps built (the 20 road
  rows, the engine rows, the race parts by level, the rebalance at the rally levels 12-02, the class
  by the current levels with the AI's rally builds, the spec tag; the tyres already fit;
  docs/specs/upgrades.md "Rally and RX cars are road cars plus levels"). Phone test.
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
- CAR BATCH 3, RALLY (owner-approved 11-29; the class plan's tables, scratch research marked
  sourced / estimate): eleven rally cars, each behind its own switch (newcars4.ts, painters in
  render/newcarlooks6.ts), no traffic share, the interim subclasses until the classes. HALF 2 BUILT:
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
  8.0; Adam 188, 6.5; 208 189, 5.8; Swift 194, 6.2. CLASSES (src/carclass.ts, each car in
  only while its switch is on): Rally up to 1.2 L (Mikra, Seicento, Charade), Kit car 1.5-1.6 L
  (Saxo, Puma, Swift), Kit car 2.0 L (306 Maxi, Megane, Coupe), a new Rally4 / R2 (Adam, 208), a new
  4WD turbo (Fabia, Delta), Group B (Kwattro, 037); classcheck and classcheck --grid clean, on (78
  cars) and off (67).
- CAR BATCHES 4 (RALLYCROSS) AND 5 (BEGINNERS), the thin classes padded (car classes: PASSED
  12-01, TODO-DONE):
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
- THE HAIRPIN FOLLOW (from THE DONINGTON FOLLOW-UPS, owner 12-01): ?hairpinfollow BUILT (Worker A), under test - the boxed follow cap brakes at the plan's 0.70, not 0.9 (the rain was already in its grip). MEASURED (tools/scratch/_followdiag.mjs, 20 cars, 180 s, rain seeds 1-4 + dry 1-2, off -> on): Dongington hairpin touches 31 -> 23, contacts 319 -> 271, the same pace; Moanaco touches 44 -> 32, contacts 445 -> 410, ~3 % less distance.

## PASSED 12-01, AI SIGHT (owner: "cleared those problems, approved it, pass it")

The default 12-01, its switch and old path deleted: ?aisight (ai/sight.ts carsInView: a driver
reads only the cars it knows of; ai/hazards.ts: each driver goes round a stopped car on its own
side). The old path gone with it: every car in reading range known at once, the field-wide side
set by the first driver round (hazards.ts SIDES), and the room made for a swerver alongside
(car._hazardMove, the cars beside in driverTraffic.ts carsStep). Testlist entry removed. The
record, as it was (from the AI rework's list):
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

## PASSED 12-01, AI PIT TIMING (owner on round272: "pit stops working and pass")

The default 12-01, its switch and old path deleted: ?pittiming (ai/driverPits.ts stopTimed and
pitStateOf: the stop lap from the joker's spread; game/fuel.ts fillForRace and game/grid.ts
startFuelLap: each AI's start fuel to it). The old compulsory-stop lap draw (lap 2 .. the last but
one) and the AI's fixed start fuel (half the race and a lap) gone. Testlist entry removed. The
record, as it was:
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

## PASSED 12-01, UPGRADES AND FAULTS (owner on round270: "upgrades with icons, pass. Faults, pass"; the stats for every car, F1 included, and toughness past 10 passed too)

The default 12-01, their switches and old paths deleted: ?upgrades (the garage's stat sections and
UPGRADE screens, the levels on the mods seam at launch, every AI car's toughness by its build; the
old garage stats list and the greyed UPGRADES SOON gone - menu/garage.ts, game/menuflow.ts,
game/grid.ts, menu/statrows.ts levelFigures) and ?faults (QUALITY's faults for you and the AI, the
leak drips, QUALITY's row built - physics/faults.ts, render/enginesmoke.ts, menu/statrows.ts).
Testlist entries upgrades, chassis and faults removed. H's open steps (4, 5, 6), BODY & AERO and
the Story items stay in TODO. The record, as it was:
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
own stock levels mostly 8-9 (docs/specs/upgrades.md), upgradeable as any car. EVERY STAT HAS
HEADROOM (owner 12-01): no stock level is 10 (the F1 car 9 / 9 / 9 / 9 / 8). A car that never reaches
100 km/h shows its 0-60 KM/H (owner 12-01). D's numbers AGREED (owner 12-01): the power-loss odds,
half the grip gap, 1.5 % weight a level, damage by weight.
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

## PASSED 12-01 (owner on round268: "gravel worn patches and wheelspin seem to pass"; "highway shoulder seem to pass"; "pit boxes, yeah"; "car classes pass for now, maybe some adaptations later")

The default 12-01, their switches and old paths deleted: ?gravelwear (world/dig.ts wornLayer: sand
worn from gravel is a thin layer on the gravel bed), ?gravelspin (physics/wheelspin.ts: a spinning
tyre on gravel / dirt keeps LOOSE_SPIN_SHARE 0.9 of its peak), ?wallshoulder (ai/sideRoom.ts,
ai/wallShoulder.ts: the highway racers' near side as options), ?pitpick (world/pitpick.ts,
ai/driverPitPick.ts, game/pitstop.ts: no fixed box - the grid slot's box and _pitBox gone) and
?classes2 (carclass.ts: VS AI deals only from your class, the garage files and labels by it - the
old subclass pool and the plain upper-case types gone). Then, as the classes record said ("ON
PASS: the rows' sub and CLASSES' subs go"; foreman 12-01: yes): every roster row's sub (101 rows),
CLASSES' subs (and batch 4's RX types) and the garage's fallback to a row's sub deleted - the table
is the one class system (classcheck --grid unchanged: 0 outside, every car in one class; simhash and
worldhash SAME). ?wornbrake (the AI braking for the worn patches) stays HELD on
its branch. The records, as they were:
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

## DROPPED 11-30, THE HILL CLIMBS' LONG ROAD ENDS (owner: "I don't like the elongated hill climb levels, put them back to how they were")

?climbends deleted with everything only it used: world/levels/climbends.ts, the CLIMB_ENDS_M ends
in world/levels/spikes.ts and shelsley.ts (and shelsleydress.ts's verge), render/ribboncull.ts and
its use in render/road.ts, the scratch tools _climbends.mjs, _roadends.mjs, _overviewq.mjs and
_climbdrive.mjs. The hill climbs are as they were before it: their 250 m run-up and stop zone
(Spikes Peak 60 m), the same map and trees. The record, as it was:
- THE ROAD'S ENDS (owner 11-29: "the road stops dead"; "Extend further no return road"; then on
  the first build: "just extend the road slightly not the whole map ... The map size was fine it
  was just the drivable road length"; the bending lane, plan (b), "b is probably better"):
  ?climbends - the map exactly as it was (its box, ground, woods, the valley's band, bales,
  crowds and stones all built from the road with its old ends: world/levels/climbends.ts), and
  only the drivable road runs on: from each old end straight on, then bending like a lane (80 m
  radius at the tightest) to keep the most room ahead, 25 m off the map's edge and 150 m off the
  course and the other end (an end that starts nearer, as Spikes Peak's 60 m ones, never comes
  nearer than it starts), up to 1.5 km. Trees and stones only left out on the new road's verge.
  MEASURED (tools/scratch/_climbends.mjs): stop zone / run-up Shelsley 250 / 250 -> 1500 / 804 m,
  Prescot 250 / 250 -> 650 / 352 m, Spikes Peak 60 / 60 -> 1500 / 1500 m; past 300 m the ends
  keep 143+ m off the course and 26+ m off the map's edge; the map's box the same to 0.1 m; trees
  Shelsley 9500 -> 9230, Prescot 6314 -> 6242. (Each old end points at the map's edge with only
  the map's margin past it - 120 m, Spikes Peak 150 m: at 120 m radius and 40 m off the edge the
  ends grew only ~90 m.) The timed run the same. The demo driver from the start line up the course
  and on to the road's end (tools/scratch/_climbdrive.mjs PAST_M=end, the real game): Shelsley to
  1472 of 1500 m past the finish, Prescot 622 of 650, Spikes Peak 1478 of 1500 - slowest past the
  finish 52 / 55 / 64 km/h, never more than 0.6 m off the road's middle. propcheck, barriercheck
  clean; off: worldhash SAME. The ribbon's cut is still worth it with the lanes (per-layer timers,
  Shelsley CPU x4, a tile: off 3.8 ms, on 4.4, on without the cut 5.7). THE TILE COST (the first
  build's 1.5 km straight ends): the road ribbon's whole-road path
  and edge lines were built for every tile (per-layer timers, Shelsley CPU x4: a tile 10.0 ms off,
  13.5 on); render/ribboncull.ts (under ?climbends) leaves out every stretch wholly above or below
  the tile: 9.7 ms. renderhash with it on vs without the cut: prescot SAME; brands-snatch t08,
  thruston t08 / t14 / damaged at most 2/255 on 101 / 3 / 1 px of 1266x585; off SAME.

## PASSED 11-29 (eighth batch) (owner on round247: "Road skew fix pass")

The default 11-29, its switch and old path deleted: ?tunnelskew (every tunnel portal under a road
cut to its crossing - world/venuecross.ts mouthShearOf, render/props/venueprops.ts drawTunnel; the
cut's ground, the underground stretch, its night trace and the race road under a crossover drawn
the same shape: world/crossinggeo.ts cutOf / undergroundOf, render/cutclip.ts). Square crossings
(X Gayms, Brands Snatch's path tunnel within 2 deg) and Moanaco's covered tunnel byte-identical
to before (photos at every portal, both sizes). After round247: the faint seam square across the
road at the cut's open end, where the road's two passes met, and a 1.5 m gap in its white edge
there closed (the underpasses' pass one road sample longer at each end). The record, as it was:
- CROSSOVER CROSS PASSED 11-29 (owner on round230: "Yes nitro nook and cross cross racing pass but
  yes fix / look at that tunnel issue"): the racing, the default (TODO-DONE, PASSED 11-29 (second
  batch)). OPEN: its TUNNEL look - the tunnel sticks out of the ground (owner 11-29; all tunnels to
  be drawn one way): ?tunnelskew built (every portal under a road cut to its crossing: a
  parallelogram, its lintel along the road above; the cut's ground and the road under it hidden
  the same shape, nothing on the grass; square ones as before). Built; on the phone next. PASSED.

## PASSED 11-29 (seventh batch) (owner on round244: "Pass for" the test link with ?report=1&looseline=1&hillgrade=1&drycoats=1&hillflat=1&shelsley=1&flowtraffic=1&wallmoves=1 (everything on it passes))

The default 11-29, their switches and old paths deleted: ?looseline (ai/line.ts looseBandOf:
every level's loose sectors keep a margin by the driver's skill and the road's spare width; the
one-line-for-all on loose ground gone; ?pbzline and Level.looseLineMargin were already deleted when
it replaced them) and ?shelsley (Shelsley Squalls listed under HILL CLIMBS: world/levels/index.ts;
?climbends, Worker A's road ends, stays under test and still works on it). NOTE: the Grass Track
measured WORSE with ?looseline at difficulties 1 and 2 (off the road 0 -> 16 and 6 -> 26; 5 -> 14
and 17 -> 33 on the two seed sets); the owner passed it after testing it on the phone. The
records, as they were:
- THE LOOSE-GROUND LINE (owner 11-29: "an ai rule not a track specific rule", "vary by skill even on
  narrow stages"; replaces ?pbzline): ?looseline (ai/line.ts looseBandOf, looseLimits) - on loose
  sectors (not tarmac, broken tarmac or grass) LINE_MARGIN + (0.2 m + 0.4 x the half width over 4.5
  m, at most 1 m) x (1 - skill)^2 (13 m RX 2.6..1.6 m, 9 m stages 1.8..1.6 m), none on a long
  sweeping bend (radius 30-150 m for 30 m either way). MEASURED (tools/scratch/_pbzoff.mjs, the AI
  alone, SEEDED, 16 seeds a side, excursions off -> on): Knobhill d2 17 -> 16 / 18 -> 18 (two seed
  sets), d4 46 -> 42 / 42 -> 41; Nitrous Nook d1 9 -> 1; Pembreezy d2 20 -> 16; Stade de Prance d4
  19 -> 19 / 3 -> 6, d3 0 -> 1; laps within 1 %. Before the sweeping-bend rule (every level, d0-d4):
  better on most RX, the stages about the same (Llanfairsheepdip d3 and Brrrmeatballen d1 worse
  on both seed sets, the tool cannot put a stuck car back). OPEN: the Grass Track (a grass oval with
  dirt bends) worse at d1 / d2 (0 -> 16, 6 -> 26; 5 -> 14, 17 -> 33) - a margin anywhere on an oval
  shifts its whole line about 1.4 m (the line's smoothing). Built; the owner's call.
- SHELSLEY SQUALLS (owner 11-22 / 11-23: the English hill climbs for Story's early rungs, "before
  or with Story"; Shelsley Walsh first): BUILT behind ?shelsley, under HILL CLIMBS - the real course
  traced (tools/shelsleytrace.mjs: OSM's two raceway ways, the heights EU-DEM 25 m via Open Topo
  Data, saved in tools/venues/shelsley.*.json) at FULL SIZE: 912 m, 103 m up (the event's 1,000
  yards, 100 m), mean 11.3 %, steepest 20.5 % over 100 m in the height data; its corners a left at
  ~100 m, a left at ~250 m, a kink at ~400 m, THE S at ~500-620 m (a left of 54 deg / 30 m into a
  right of 54). Spikes Peak's machinery (world/levels/spikes.ts's run-up, stop zone, hillside,
  ghosts up; world/levels/shelsley.ts), the road 7.5 m (SHELSLEY_ROAD_M: the owner's number),
  tarmac, grass off it, a wooded valley (world/levels/shelsleydress.ts: 1093 trees, solid, thinning
  from 5 m past the edge; 34 bales on the corners' outsides; spectators at the S). propcheck,
  barriercheck clean; photos both sizes, day and night, with ?climbshade (the plain shade bands
  the road on any climb, as Spikes Peak's). OPEN: the stage's rally tape lines its corners as every
  stage's (?hillnotape takes it off); no AI (solo). AWAITING THE PHONE TEST.

## PASSED 11-29 (sixth batch) (owner on round242: "Stutter wasn't seen either / Dry pass too"; then "Okay racers flashing pass"; "Yes all" to ?hillgrade, ?flowtraffic and ?wallmoves)

The default 11-29, their switches and old paths deleted: ?drycoats (world/coverfield.ts fillAreas:
the coats only where the level has those areas; every coat filled, gone) and ?hillflat (the
endless road's ground is highway/hillflat.ts hillFlatOf; the hill
climbs' hillClimbOf laid on the highway, gone - Spikes Peak and the hill climbs keep it). With
them ("Yes all"): ?hillgrade (the endless road always climbs HILL_GRADE, 7 %, its ground
hillflat's - highway/hillgrade.ts climbOf), ?flowtraffic (a line with lanes: laneHeld, no
nearest-lane keep; ai/gapPick.ts scores it by flowReach at the speed wanted, the lane cost at
FLOW_LANE_K, boxedLane; the old lane-kept scoring gone - a line without lanes as before) and
?wallmoves, its step 1 FLASH ("Okay racers flashing pass"; ai/wallMoves.ts stepWalled,
game/flashes.ts wallFlash, the FLASH THEM card's line about rivals always; the switch deleted - each next wall move gets a
switch of its own). The records, as they were:
- DRY DAYS STAY DRY (owner 11-29: "yes" to fixing it): ?drycoats - the level-area coats (snow,
  ice, packed snow) filled at an event's start only where the level has them; full coats it did not
  have melted on a warm track and soaked every dry track in ~5 min. Built; measuring.
- THE CLIMBING HIGHWAY'S STUTTER (owner's phone 11-29: a 53-66 ms frame every ~10 s under
  ?hillgrade; option B, owner: "Yes ? No stutter"): ?hillflat - the ground beside the road level
  across at the road's rise (highway/hillflat.ts), not the hill climbs' hillside. Built; measuring.
- HIGHWAY RACERS FLOW THROUGH THE TRAFFIC (owner 11-29: "not wait and move fluidly into a space between
  or clear lane and weave thru"; plan (a)-(d) approved): ?flowtraffic - no lane kept (laneHeld: where a
  move ends, easing back to a lane's middle at ~0.6 m/s with no car in the way), no cost off a lane's
  middle, lines scored by the road they let the driver cover at the speed it wants (flowReach), the
  car beside / mirror / way-across checks unchanged. MEASURED SO FAR (laptop, the PC off; motorway, 5
  AI, traffic 1.5, 120 s, 4 seeds, off -> on, NOISY): held behind traffic 58 / 50 / 45 / 9 -> 42 / 26 /
  59 / 9 % (mean 41 -> 34), longest 59-65 -> 31-94 s, racers 113 -> 116 km/h mean, racer-traffic
  touches 35 -> 14 (hard 1 -> 3), racer-racer 13 -> 19 (hard 1 -> 4). The long waits (tools/scratch/
  _flowdbg.mjs): all three lanes held by traffic within ~25 m at ~97 km/h - no faster line exists.
  Not yet measured: the other roads, the speeders' own numbers, 16 seeds. Built; measuring.
- THE HIGHWAY RACERS AT A TRAFFIC WALL, STEP 1: FLASH (owner 11-29: the wall moves approved, flash
  first; "leave it as is and let me test, I accept some extra crashes"): ?wallmoves (with
  ?flowtraffic) - a racer boxed below its plan behind traffic on the endless road for 3 s x (1.5 -
  risk) flashes the car ahead in its lane, again every 4 s x the same (ai/wallMoves.ts; game/
  flashes.ts sends it through the player's rule, trafficYield.ts noteFlash: half move over, the
  same car flashed three times in 20 s gets angry; the lights the other way 0.3 s; the FLASH THEM
  card says rivals do it too). MEASURED (tools/scratch/_flowcheck.mjs, 5 AI, traffic 1.5, 120 s, 2
  seeds, flow on, flash off -> on): longest wait motorway 69 / 49 -> 31 / 15 s, dual 48 / 33 ->
  18 / 14 s; held behind traffic motorway 36 / 55 -> 35 / 24 %, dual 40 / 36 -> 29 / 14 %; speed
  motorway 99 / 102 -> 108 / 115 km/h, dual 92 / 90 -> 97 / 119; flashes 28-61 a run (a third
  moved over), angry 3-7 a run; racer-traffic touches 3-13 -> 20-38 a run, hard 0-3 -> 2-9 (the
  owner accepts some). Next: the hard shoulder, once the owner confirms. Built; awaiting the phone.

## PASSED 11-29 (fifth batch) (owner on round237: "Ok freeze fix works")

The default 11-29, its switch and old paths deleted: ?nanguard - the endless road's climb under
?hillgrade (still under test) always the hill climbs' hillside and far ground (highway/hillgrade.ts
climbOf: hillClimbOf; the bare grade gone), steepClamp's tests NaN-safe (physics/steepground.ts),
a body not all numbers meets nothing in the car contacts (contact.ts isSound), and a broken traffic
car mended before and after the traffic is driven (ai/trafficStep.ts parkBrokenCars,
ai/trafficSpawn.ts mendBroken; before, only parked after the drive). The record, as it was:
- THE HIGHWAY FREEZE (owner 11-29: "freezing on highways is regular"; the phone report 14:10: the
  frames stopped, the page alive, the game clock on at half speed): ?nanguard (bug fix, approved) -
  THE CAUSE: ?hillgrade's climb gave the ground off the road NaN past ~10-30 m (the grade of a NaN
  road distance), and steepClamp wrote it into a car's speed; now the hill climbs' hillside and
  far ground (hillClimbOf), steepClamp NaN-safe. THE NET: a NaN car no longer spreads it through the
  car contacts, and a broken traffic car is mended (put back where it was) before the traffic is
  driven (driving it threw every step). Repro `tools/scratch/_freezenan.mjs`.

## PASSED 11-29 (fourth batch) (owner on round234: "Reset and all fuel pass / Car batch 2 pass")

The default 11-29, their switches and old paths deleted: ?resetdriven and ?resetfollow (one reset
path: the record follows the car on the road, held after a time off it, with the Monaco fix
5a22b5b4 - game/drivenspot.ts; the old record from the lap query, game/order.ts noteOnRoad, and the
record that moved only to a place no further on than the car had driven, gone), ?fuel and
?fuelstart ("all fuel": fuel wherever pit stops are, a race over 3 laps on half its fuel; a
venue's real share always set), and car batch 2's last seven (?novice, ?gulfmk2, ?escourt,
?silica, ?sierrah, ?pugoat205, ?cinq: in the roster, newcars3.ts BATCH2_CARS, and in the traffic
at their real shares, ai/trafficCtx.ts). Still under test: ?pbzline, ?hillgrade, ?shelsley,
?flowtraffic; ?siren parked. The records, as they were:
- RESETS NEVER ONTO ROAD NOT DRIVEN (owner 11-23, all tracks: "it then places you on the new bit of
  track, as if you'd driven there"; "resetting at the crossover places you on a different bit of
  track"): ?resetdriven (game/drivenspot.ts) - the reset's record moves only by driving, read at the
  car's level. MEASURED (tools/scratch/_resetdriven.mjs, a race, the reset spot read at the car's
  level; off -> on): Thruston cut 293 -> 407: reset at 405 -> 288; Nitrous Nook cut 344 -> 938:
  935 -> 339; Crossover Cross cut 867 -> 271: 270 -> 862 (5 m behind where it left each time);
  resets at each crossing's middle on both legs, at the jump's ground crossing and on the joker
  lane: own leg, 4-33 m behind, with and without (the crossover misplacement not reproduced by the
  tool with the switch off). aifieldcheck 3 levels x 6 AI x 3 laps: all finish, laps the same.
  Built; awaiting the phone test.
- RESET FAR BACK ON SNOTTERTON'S BIGGEST (owner 11-23: "putting me back too far"; the fix approved
  11-28): ?resetfollow, with ?resetdriven (game/drivenspot.ts followDriven). FOUND: ?resetdriven's
  record moved only to a place no further on than the car had driven + 8 m; through a tight
  hairpin the line driven is 15-20 m shorter than the centre line, the record froze for the rest
  of the race (both then grow together) - a reset 328 m back on Snotterton, an AI's record 1192 m
  behind. NOW: while the car stays on the road its record follows its place step by step (a jump of
  over 3 m a step held, as a time off the road); back on the road the place is taken within the
  car's driving + 25 m (the race's put-back cut); a held record takes the place after 100 m on the
  road. MEASURED (tools/scratch/_resetlag.mjs: a race, the AI driving you and 5 AI, 180 s, a reset
  every 30 s; ?resetdriven before -> with ?resetfollow; the record's lag behind its car, the
  worst of the 6 cars): Snotterton 1192 -> 0 m (resets 4-41 -> 4-5 m back), Brands Snatch 962 ->
  0 (one reset 688 -> all 4-6), Croughed 569 -> 0 (29 / 574 -> 4-5), Dongington 991 -> 0, Malarkey
  532 -> 0, Snotterton 100 388 -> 0, Moanaco 50 -> 0, Thruston and Knobhill 0 -> 0. Left as they
  were: a reset in Moanaco's tunnel goes back to before it (151 m, world/trackunder.ts
  clearOfUnder), and a car in the way steps the spot back (17-18 m once each). The 11-23 cuts
  (tools/scratch/_resetdriven.mjs): Thruston 293 -> 407 resets at 288 -> 288 (GAIN_MIN 60,
  APART_MAX 90), Nitrous Nook 344 -> 938 resets at 339 -> 338, Crossover Cross
  867 -> 271 at 862 -> 862; their crossings and joker the same. RESET AHEAD (owner 11-29: "on Monaco
  ... drive onto a section of track I've not yet raced in and reset and it'll put me to the ahead
  section"): the held record let go after 100 m on the road and took the car's place wherever it was;
  now it lets go only when the car came back on the road within what it had driven of the record
  (either way, + 25 m: drivenspot.ts cameBackNear). MEASURED (tools/scratch/_resetahead.mjs: up to a
  stretch, across onto the nearest one 200 m+ further on, then 0-250 m along it; the reset): Moanaco
  (160 -> 1175, 13 m apart) from 100 m on it 1274-1424 -> 160, Snotterton (1005 -> 1380, 22 m)
  1479-1629 -> 1005, Snoozuka 2414-2564 -> 1098, Crossover Cross and the 4 stadiums 24-999 -> the
  stretch left (Brands: no stretch within 30 m); the real game (_resetaheadshot.mjs, 150 m along it):
  Moanaco 1320 -> 155, Snotterton -> 1000. _resetlag (180 s, 6 cars): Snotterton, Brands, Moanaco lag
  0 m, resets 5-6 m back. simhash / worldhash SAME off (and
  simhash with it on). Built; awaiting the phone test.
- FUEL, PIT STOPS STEP 3 (owner 11-22, the plan approved; TODO 16, no record of its own there):
  game/fuel.ts - in a race with pit stops every car carries fuel, filled with the race's need and
  a lap to spare as far as its tank holds; used by the real km (more on the throttle), its weight
  counted (mods.mass); a race needing more than a tank NEEDS REFUELLING (the PIT STOP menu's REFUEL
  NONE / TO THE END / FULL, the fuel gauge, the AI's fuel stops); run dry the engine fades and
  dies, a reset gives a splash and +15 s. MEASURED (tools/scratch/_fuelcheck.mjs, Le Manky, the
  Porch GT3 Arr, 9 laps): 120 L at the start, a lap 12.7 L over 13.7 km (0.93 L/km, rated 1.0),
  dry the engine dies in ~5 s, a reset +20.4 L and +15 s, TO THE END +99.6 L held 33.7 s. The AI
  stops for fuel under 2.3 laps of fuel (it ran dry passing its last pit lane at 1.3).
- FUEL'S START (decided 11-23, TODO 16; ?fuelstart): fuel on wherever pit stops are; a race of 3
  laps or fewer starts with the race's fuel and the margin lap, a longer one with half the race's
  and the margin lap, as far as the tank holds - always one stop; the AI the same. MEASURED (node,
  fillForRace, a GT3 at Le Manky): 2 / 3 laps 40.9 / 54.5 L, 4 / 6 / 10 laps 40.9 / 54.5 / 81.7 L,
  each needing a stop (with ?fuel alone 68.1 / 95.4 / 120.0 L, only the 10 needing one).
- CAR BATCH 2'S LAST SEVEN (owner 11-23: the names approved; no TODO.md record, their builds'),
  each with its own parts, painter (render/newcarlooks5.ts), per-car rows and carstats; MEASURED
  (tools/carstats.mjs, against the real figures; tyrecheck --car and partcheck all OK for each):
  the Vaxhaul Novice (Nova GSi / GTE 1.6) 189 km/h, 0-100 8.7 s (real 188, 9.5), ~1 in 70,000 of
  the traffic; the Folksvagon Gulf GTEye Mk2 (Golf GTI Mk2 8v) 194, 8.7 s (191, 9.7), ~1 in
  34,000; the Fjord Escourt RS2000 (Escort Mk2) 184, 8.9 s (177, 8.9), ~1 in 75,000; the Toyoter
  Silica GT-Fore (Celica GT-Four ST205) 255, 5.9 s (240, 6.1), ~1 in 1.3 million; the Fjord
  Sierrah RS Cossie (Sierra RS Cosworth) 236, 6.8 s (240, 6.8), ~1 in 59,000; the Pugoat 205
  GTEye (205 GTI 1.9) 212, 7.2 s (208, 7.8), ~1 in 34,000; the Renolt Cinq GT Turbo (R5 GT Turbo)
  198, 7.8 s (201, 8.0), ~1 in 150,000.

## PASSED 11-29, THE FUEL GAUGE (owner on round233: "Fuel gauge update pass yes"; earlier "B so 2% = 20%", and on the long laps "b" - keep it as built)

?fuelgauge the default: the gauge and the PIT STOP menu's FUEL read GAUGE_TANK_SHARE (a tenth) of the tank, capped at 100 % (game/fuel.ts fuelView). The record, as it was:
- THE FUEL GAUGE, OPTION B (owner 11-29: "B so 2% = 20%"): ?fuelgauge (game/fuel.ts fuelView) - the
  gauge and the PIT STOP menu's FUEL read the fuel against a tenth of the tank (GAUGE_TANK_SHARE),
  capped at 100 %; the load, the use, the refuel's litres and the AI's stops (laps left, to the end)
  unchanged - nothing else reads the share. MEASURED (tools/scratch/_fuelgaugeshots.mjs, the GT3 VS 2
  AI, ?fuel ?fuelstart; litres: off -> on): Brands 6 laps - start 15.5 L 13 -> 100 %, mid 7.7 L 6 ->
  64 %, low (1.2 laps) 4.7 L 4 -> 39 %, empty 0.2 L 0 -> 2 %, after TO THE END 27.4 L 23 -> 100 %;
  Le Manky 9 laps (a 13.6 km real lap) - start 74.8 L (62 % of the tank), mid 37.3 L and low 16.3 L all
  100 %: the gauge sits at 100 % until 12 L (1.2 laps' worth there). Photos at game zoom, both
  sizes: tools/scratch/_fuelgauge-{brands-on,brands-off,on}-{1-start,2-mid,3-low,4-empty,5-menu,
  6-refilled}-{844,390}.png. The owner kept it as built for the long laps.

## PASSED 11-29 (second batch) (owner on round230: "Beach ai pass / Nitro nook ok / Speed limiters / Cool down lap / Pit entrance and exit / Yes nitro nook and cross cross racing pass but yes fix / look at that tunnel issue / Wall check seems ok")

The default 11-29, their switches and old paths deleted: ?beached (the AI rework's E: a car
beached off the road put back), ?nitrousnook (the level and its in-air pass-over), ?nnarmco (its
barriers tidied), ?limiters (the makers' speed limiters), ?cooldown (the AI's cool-down lap),
?pitmouth (every pit lane's entrance and exit joined to its road), ?crossovercross (the level: its
racing passed; its TUNNEL look stays open in TODO.md, Worker A's ?tunnelskew), ?reachskip (the
wall clamps skipped out of a wall's reach; owner: "Wall check seems ok") and ?driftbrake (no held
drift over the speed plan on loose ground; owner 11-29: "2. Yes" to "Does driftbrake pass?").
Both new levels in the menu's lap lengths (tools/laplengths.mjs: Crossover Cross 1189.1 m, Nitrous
Nook 1348.8 m) and Nitrous Nook's thumbnail painted (tools/thumbs.mjs). Still under test: ?pbzline
(Pembreezy RX's fix 1, its record in TODO.md 3b), ?hillgrade, ?shelsley, ?resetdriven,
?resetfollow, ?fuel, ?fuelstart, ?fuelgauge, the seven car switches; ?siren parked. The AI
rework's record (E with A, C, D) stays in TODO.md's 11-23 answers.
The records, as they were:
- NITROUS NOOK'S MESSY ARMCO (owner 11-23): ?nnarmco (world/levels/nitrousarmco.ts, this level
  only, after the venue's edge is built): the catch fence's fold by the jump's stand taken out, an
  end trimmed back where it pokes into a lane it does not run along, and the 8 m Armco spur off a
  fork by the jump's crossing dropped (a short run joined to a fence would take its kind).
  venueaudit: fold 1 -> 0, short run 1 -> 0; the 3 "ends at a road" left are the joker's own rails
  ending at its mouths, as L.A. Lively's. Barriers 27 -> 26, Armco 2041 -> 2033 m, catch fence
  461 -> 454 m; barriercheck OK. Photos before / after. OPEN: the owner's answer on the rows
  (Armco + catch fence + bales side by side). Built; awaiting the phone test.
    - DECIDED 11-23 (owner: "A, no pits on short tracks"; ?pitmouth): a layout none of whose pit lanes
      meets its road has no pit stops - Cadwallop Club, Snotterton 100, Anglesleazy Club.
    - THE AI'S COOL-DOWN LAP (owner 11-23: yes): after its flag an AI car drives gently, off the
      racing line where safe, so it does not run dry or strand itself while you finish (?cooldown).
- NITROUS NOOK (owner 11-22: the real gap jump over the track with the "on the bridge" rule for the
  cars under it, ~1.3 km, ~half dirt, banked dirt turns, the joker round one banked turn, floodlit,
  under RALLYCROSS): FIRST LAYOUT written on the laptop (PC mode, unverified) behind ?nitrousnook -
  tools/scratch/_nitrousdata.mjs (L.A. Lively's generator laid again; the venue file a placeholder
  until the PC runs it): a figure of eight over the crossover bridge, its east lobe curling round
  so the jump's straight (80 m out of a hairpin) flies over the lobe's own first straight (the lower
  road at ground level; contact.ts apartInAir: no contact more than 1.4 m apart in height); ~1.35
  km as laid, ~52 % dirt; every corner banked to 12 deg (VenueSpec.camber); the joker round the
  west lobe's north-west corner. CHECKED (PC job c34 and the laptop): the generator's file in
  (1348.8 m, 53 % dirt, the joker +112.8 m); verify OK; propcheck, barriercheck clean. THE LAP
  READ: where the lap crosses itself on the ground either leg is the nearest centre line - the
  progress is now held within 14 m of such a crossing and taken up past it (world/gradecross.ts,
  found as the level is built: Nitrous Nook's one, at the jump, the bridge's left out; game/order.ts
  progressOf, game/session.ts). The tools' "three laps a lap" (aifieldcheck, aijokercheck) was
  their own read - at no level and never held on the bridge: both now read the lap as the game
  does (tools/lib/lapread.mjs; aijokercheck steps the crossings too). Now: aijokercheck rx-super
  laps 65.5-67.4 s, the joker lap 75.9-76.9 s, one joker each; aifieldcheck (6 AI, 3 laps) laps
  73.4-86.1 s, 0 put back, ~14.5 s off a car (each lap's ~5 s off); a real race (_ovalrace, the
  game's own count) laps 73.5-78.5 s. THE JUMP (tools/scratch/_nitrousjump.mjs, held at a speed):
  the c34 "100 km/h short" was the tool's window ending before the touchdown; the landing table
  lengthened 12 -> 30 m (its face still 1 m clear of the road below): rx-super clears to the deck
  from 70 km/h, the hatch from 80, the slower land on its face; every car 3.8-4.8 m over the road
  below; the landings at the load cap (2.6) at every speed. AUDIT: a tyre heap in a tree moved; the
  rest as L.A. Lively's (armco ends at the joker's mouths 3, a catch fence's fold by the jump
  stand), an 8 m Armco piece by the jump's crossing left. OPEN: the joker's +113 m (~10 s; L.A.
  Lively's +52) - the owner's call. AWAITING THE PHONE TEST.
- CROSSOVER CROSS (owner 11-22: outdoors, ~1.2 km, two lanes swapping over on a bridge, tarmac
  with some gravel the same on both lanes, no joker, floodlit, under RALLYCROSS): FIRST LAYOUT
  written on the laptop (PC mode, unverified) behind ?crossovercross - the stadiums' generator in
  an open-air mode (tools/scratch/_rocdata.mjs crossovercross: venue.bowl 'none', grandstands
  along chosen stretches), 1189 m, nine corners (east, north-west and south-west hairpins, a bowed
  east and west, the north pinched into an S), gravel on both lanes' north side, the split start
  on the outer lane's east side, floodlight pylons, paddock and dressing. CHECKED (PC job c33 and
  the laptop): verify OK; propcheck, barriercheck clean; venueaudit 166 props, 891 tyres (the
  stadiums 900-1097), one "fold" - 2 cm at an Armco's end by the crossover (37.8,58.5), nothing
  seen. THE AI: aifieldcheck put every car back ~150 times a race - and did the same on Wobbly
  and the Bird's Mess: it never stepped the crossings (the cars met the portals' walls and the
  bridge's cars) - fixed (tools/aifieldcheck.mjs: world/crossings.ts clampWorld where the level
  has crossings, contact only on the same level). Now (difficulty 2, 6 AI, 3 laps, seeds 1 / 2): 0
  incidents, 0 put back, contact 3.9 / 7.6 s, laps 60.4-70.2 s (the Bird's Mess 53.7-62.8, 0 / 1);
  aijokercheck rx-super laps 53.7-55.1 s (the Bird's Mess 46.6-48.6); a real race in the game
  (tools/scratch/_ovalrace.mjs, the player on an AI driver, 1 AI) no put-back, 0.1 s contact,
  laps 57.6-64.2 s. Photos both sizes, day and night (pc-shots/c33). AWAITING THE PHONE TEST.
- SPEED LIMITERS (owner 11-23: "limited where real cars have them. Remove them when they're
  upgraded"; no TODO.md record, its build's): physics/limiter.ts - the BMV Em3 (M3 E46) and
  Em135Aye (M135i), the Volvoh V70 Arr and the Focust ST at 250 km/h, the Teslur Model Why (Model 3
  Long Range) at 233 (tools/lib/realfigures.mjs), the engine's torque faded out over 1 % of the
  limit centred on it (as the rev limiter: no jolt; a downhill or a tow still runs past);
  mods.topLimit the upgrade's hook. MEASURED (tools/carstats.mjs): the Em3 274 -> 250 km/h, the
  Focust ST 257 -> 249, the Model Why 233 -> 233, the Em135Aye 269 -> 248, the V70 Arr 253 -> 248;
  0-100 unchanged; the Lamburghini (no limiter) 327 both ways.
- THE WALLS' REACH SKIP (perf 1, owner: "the AI doesn't need to worry about barriers as such"; no
  TODO.md record, its build's): world/reachfield.ts, a 2 m grid of the distance no wall is nearer
  than; world/crossings.ts clampWorld skips the obstacle, barrier and solid clamps while the car's
  reach, its travel and 0.5 m are short of it. MEASURED (tools/scratch/_reachab.mjs, node, 20 cars,
  60 s, seeded, off and on): every car's state each second the SAME at Moanaco, Thruston, Castle Cum
  and Brands; clampWorld a step Moanaco 753 / 649 -> 461 / 377 us, Thruston 431 -> 199, Castle Cum
  469 -> 301, Brands 376 -> 297 (F1) and 258 -> 181 (hatches).
- PEMBREEZY RX'S PUT-BACKS, FIX 2 (the investigation and fix 1, ?pbzline, stay in TODO.md 3b):
  FIX 2 BUILT behind ?driftbrake=1 (FIX.driftbrake; ai/driverPedals.ts pedals - the existing drift
  rule tuned, no new system: a drift with the car more than DRIFT_OVER_MS, 1.5 m/s, over its speed
  plan is not held - no drift throttle, and it brakes as any car too fast; testlist 'driftbrake').
  MEASURED, the lone AI (_pbzoff, Pembreezy RX, rx-super, difficulty 2, seeds 1-5 x 5 laps; off /
  on): off the road 46.9 / 11.2 s, excursions 26 / 9 (at 1200-1250 m 7 / 0, 1300-1350 m 6 / 1,
  1450-1500 m 12 / 8), the 25 laps 1979 / 1969 s. THE AI CHECK SET with Math.random seeded (the AI
  tools are not repeatable run to run - wear and debris draw Math.random; a measuring preload gave
  the same number twice; every figure is off / on, summed or meant over the runs):
  - aijokercheck (rx-super, difficulty 4, seeds 1-3 x 3 random seeds, a race's mean s / off s):
    Pembreezy RX 391.6 / 28.7 -> 380.1 / 19.6; X Gayms 220.7 / 24.0 -> 222.0 / 17.3; The Bird's
    Mess 246.2 / 3.3 -> 237.4 / 1.7; Stadeprance 227.0 / 1.2 -> 225.9 / 0.1; Holy Jeez 237.0 / 7.6
    -> 238.9 / 7.6; Knobhill, Slidden Hill, Old Wobbly the same (within 0.4 s). Gates 1 a race as
    before.
  - aifieldcheck (6 AI, 3 laps, difficulty 2, seeds 1-2 x 2 random seeds; off s / incidents /
    resets): Pembreezy RX 918 / 142 / 11 -> 574 / 92 / 3; Knobhill 350 / 55 / 2 -> 325 / 52 / 2;
    Sweaty Lamb (rally-4x4) 725 / 119 / 0 -> 603 / 96 / 0; Holy Jeez 336 / 67 / 0 -> 349 / 59 / 0;
    Grass Track (hatch-rwd) 22 / 4 / 1 -> 33 / 7 / 0 (WORSE, small numbers).
  - aidrivecheck (12 loose levels x rx-super, rally-4x4, hatch-rwd x difficulty 0 / 2 / 4, 2
    random seeds; lap s / off s, all levels): 4853 / 281 -> 4856 / 279, 4363 / 462 -> 4364 / 443,
    4190 / 697 -> 4196 / 681. WORSE: Killder difficulty 4 off 185 -> 197 s, Knobhill difficulty 4
    29 -> 33 s, Grass Track difficulty 4 laps +3.3 s (its off 18 -> 11 s). Thruston (tarmac) the
    same.
  - hwracecheck (90 s, difficulty 2, traffic 0.6; twisty 4242, twisty 7, motorway 4242; 2 random
    seeds): the same, every figure.
  - THE FULL FIELD (_pbzrace, the second PC, 20 AI, 4 laps, rx-super, seed 1 / 2; fix 1's off run
    -> on): put back 23, 28 -> 9, 5 a race (at lap 1100-1300 m 20, 11 -> 1, 1), AI off the road a
    median 32.9, 26.9 -> 11.4, 9.8 s; the tool's own racing driver (no put-back), stuck on the
    gravel in every race before, FINISHED both (5.6, 8.4 s off) - so the race closed when it did
    (347, 361 s; before, 534 s at the grace limit) with the AI on 62, 66 of their 80 laps (2, 6
    finished): put back 0.29, 0.35 -> 0.15, 0.08 an AI lap. No page errors.
  PROOF: switch off, simhash SAME (13 runs; the second PC, the base round101 against the fix).
  NOT TESTED: rally stages (generated, aidrivecheck covers Sweaty Lamb and Killder only), the
  other start types (rolling, the RX start lane but Slidden Hill's, standing on the highway), the
  wet and snow (ground under the drift law changes), circuits' gravel traps (the law is off on
  tarmac), difficulty 1 and 3, the player's own car (untouched: the AI only), phones.

## PASSED 11-29, THE CLIMB'S SHADE AND NO TAPE (owner on round227: "yes spikes" to "do all the Spike's Peak items pass?")

The default 11-29, their switches deleted: ?climbshade (a climbing level's own hill shade) and
?hillnotape (no rally tape on a hill climb). ?hillgrade (the grade engine, Shelsley's too) and
?shelsley stay under test. The records, as they were:
- SPIKES PEAK NOT PASSED 11-22 (owner: "the road looks hexagonal / not smooth"; the drops "look awful
  in contrast to our normal terrain texture"). FOUND by photographing each switch on and off at the
  same spots (tools/scratch/_spikeslook.mjs, 2400 and 3600 m): ?climbshade made both - its height
  term, the height above the nearest road with the shade's 0.25 m reference, flipped whole bands on
  the road's own 3 % crown and bumps (the stepped blocks across the road and along its verge) and
  lit and darkened the hillside in hard blocks, a light contour where the ground crossed a road's
  height, a seam where the nearest road changed between hairpin legs; ?spikeshadow's drop shadow
  came on within a few cells past a steep verge (2 m blocks: the road read square by square). The
  road's own edge lines are smooth in every shot. REWORKED (?climbshade v3, the same switch): no
  height term and no road lookups - the slope's light as any level's plus the STEEPNESS (ground
  steeper than 0.3 darker toward 1.2, whichever way it faces) in 12 steps, not 4
  (render/tilesShade.ts cellShade), and none on the road itself; ?spikeshadow's road read blended
  between the 2 m squares and eased in over 45 m (smoothstep; was linear over 25). 1.5-2.6 ms a
  shade chunk. Before / after: tools/scratch/_spikeslook-{all,v5all}-at{2400,3600}-*.png.
  THE SHADOW'S HALF-METRE STEPS (foreman 11-22: still a staircase at the drop's edge): with
  ?spikeshadow on a climbing level the shade is drawn blended between the four cells round each
  point (render/glshade.ts, the shader's soft path: 4 texel reads, not 1; the cells and their
  cost the same, 1.7-2.0 ms a chunk) - the fade in the ground's own texels. The laptop's frame
  rate the same (56, low 12-14); the phone's GPU not measured. Every other level reads one cell as
  before. Photos: _spikeslook-v6all-at{2400,3600}-{390x844,844x390}.png.
- SPIKES PEAK, the owner's yeses 11-22 (Worker C): ?climbshade (v1/v2, replaced above). ?hillnotape - CORRECTION: SPIKES PEAK's 1587-2143 loose objects are the rally TAPE
  posts (world/load.ts tapePass, at every stage corner), not floodlight tyre rings (cornerTyres: 0
  there) - no tape on a hill climb: its loose objects 106 (its stones). The thumbnail painted
  (assets/thumbs/spikes-peak). PUGOAT: the Pugoat 306 Maxxi (cars.ts; NOTES already). AWAITING
  THE PHONE TEST.

## PASSED 11-29, AI PIT LANES, THE AI REWORK A + C + D, SPIKES PEAK (owner on round227: ?pitlanes "they behave better in the pit lanes... a bit tight but don't change anything it's working"; ?aispeed / ?aiexit / ?aipedals "Ai seem good yes"; "Anything for Spike's Peak is clear")

The default 11-29, their switches deleted: ?pitlanes, ?aispeed, ?aiexit, ?aipedals, ?spikespeak,
?spikeshort (the ~5 km course the only one), ?spikemarks, ?spikestones, ?spikerocks, ?spikescree,
?spikeshadow, ?spikehaze. Not passed (the owner's Shelsley bug): ?shelsley, ?hillgrade, ?climbshade,
?hillnotape. The AI rework's record (A, C, D) stays in TODO.md's 11-23 answers. The records, as they were:
    - ?pitlanes (owner 11-28: "they should stick to the side of the pit lane without the bays and only
      drive over the bays when they turn into their own"; plan approved 11-28), BUILT, under test: the AI
      keep the fast lane (the half away from the boxes), follow the car ahead on the lane (no going
      round, only cars on the lane read, cars standing in their boxes not), turn across into their own
      box 14 m before it at 11 km/h, count as stopped only in it across as well as along, pull out when
      the fast lane 25 m behind is clear and go back across over 12 m; an AI put back from the pit lane
      goes 40 m before its entrance, on the far side. The work at the box is unchanged (tyres, repair,
      fuel with ?fuel). MEASURED (node, _pitainode LANELAT, 3 F1, 4 laps, ?pitmouth): stops made
      Brands 3/3, Sillystone National 3/3, Thruston 3/3, Dieatona 3/3, Spa 3/3; each car's middle
      0.0-0.3 m off its box's middle (before: anywhere from -1.4 m, on the fast side, to +4.6 m).

- SPIKES PEAK, THE E36's HILL CLIMB (owner 11-22: Pikes Peak style, a real 7 % / 10 % climb, drops
  at the outside edges, barriers only at the worst corners, alone; the name SPIKES PEAK). OWNER on
  round194: NOT RIGHT - "It's built as a highway level it shouldn't be there should only be 3 for
  now. Hill climb should be it's own track type. And be a single line track like how pikes peak
  or other known hill climb tracks are! If they do up and down events that can also be an option
  in the menu instead of selecting laps ect." TAKEN OFF the endless roads (Worker C: the
  ?hillclimb scenery, its generator - switchback / esses / sweeper clusters, road kinds - and its
  tools deleted; the three sceneries again). KEPT for the new track type: the grade engine
  (world/types.ts Level.climb, world/terrain.ts; ?hillgrade its test) and highway/hillground.ts
  (the hillside grid, the drops, the worst corners' armco; the name HILL_NAME). NEXT: the
  hill-climb TRACK TYPE (a real road traced as data, point-to-point like a stage; an EVENT row -
  UP / DOWN / UP + DOWN - in place of laps) - the plan with the owner. Later: snow near the
  summit, the ghost, the start gantry.
  ROUND 1 (THE DATA) DONE (Worker C): the road from OpenStreetMap (tools/venues/spikes.osm.json,
  ODbL), heights from USGS 3DEP via Open Topo Data (ned10m, tools/venues/spikes.elev.json, 20 m
  samples, 10 calls), credited (menu/credits.ts); tools/scratch/_spikesroad.mjs. MEASURED: the
  course 19.99 km, 2858 -> 4298 m (the event's own 2862 / 4302), rise 1440 m, mean 7.2 %;
  steepest 500 m 13.6 %, 100 m 26.5 % (at a hairpin: likely the DEM, to smooth); 51 turns over
  30 deg in 60 m (120 over 10 deg; the event counts 156), 22 hairpins; 25 turns under the venues'
  least radius 10 m at half scale (47 under the 15.5 m default). OWNER'S ANSWERS FIRST (round 2):
  real grades at half scale, the top section's length, widening the tight hairpins.
  OWNER: one run up; real grades at half scale ("let's try it"); the full true course (~10 km,
  the owner tests the length); hairpins "tight is ok, but keep it looking smooth and connected".
  ROUND 2 (THE ROAD AND ITS CLIMB) BUILT behind ?spikespeak (Worker C; tools/spikestrace.mjs ->
  world/levels/venues/spikes.ts, world/levels/spikes.ts): the course at half scale, 9.99 km,
  718 m up (mean 7.2 %), 8.2 m tarmac (the twisty road's lanes), point to point (run-up, the
  finish at the summit, a 60 m stop zone, one ghost segment); the map's polygon smoothed (its
  10-15 deg kinks); 23 hairpins as tight as the real ones (5.1-14.9 m), only the 7 whose road
  would fold (under 5.1 m: 3.8-5.0) pushed apart as a whole, eased back along both legs, no two
  parts of the road under 9.8 m apart; the heights smoothed (median 9 + mean 9 of the 20 m
  samples: the steepest 100 m 26.5 -> 14.2 %, 500 m 13.6 -> 11.0 %); the ground through
  highway/hillground.ts (now any road, laid 300 m ahead as driven). MEASURED: built in 50 ms; the
  autopilot drives it, the hairpins at 22-32 km/h, ~56 fps (one dip to 44), the car's height
  the profile's (138.6 m at 2.7 km). NEXT: round 3, the world (drops, armco, rocks and trees by
  height, the gantry, the summit); the AI; the menu's own category.
- SPIKES PEAK REWORK (owner on round203): BUILT (Worker C), each behind its switch under
  ?spikespeak: ?spikesmooth - the road as true curves (Catmull-Rom points, one a 2 deg of turn:
  5057 -> 9465 points); ?spikemarks - the two-way centre line; ?spikestones - ~1570 small rock
  props off the road; ?spikerocks - ~106 movable stones (cones/stones.ts: 10 / 60 / 500 kg, a 2 %
  puncture a distinct hit, the drive-over chance up by a quarter of what is left each hit, a rock's
  share of the push and its drag: at 10 m/s a pebble 0-4 m, the boulder 2.3-6.3 m); the drops'
  looks (render/droplooks.ts, in the hill shade): ?spikescree (slope over 0.4: ~10-13 % of the
  ground), ?spikeshadow, ?spikehaze - MEASURED 1.0-2.8 ms a shade chunk (no work a frame; the base
  1.0-1.7). ?spikedrops (PASSED 11-28, the default) - the kept drop code (hillground.ts hillRoadsideOf: a bend's outside
  falls 25 m past the verge; the road's lookup at REACH; drops kept 60 m clear of other road
  parts, the endless road's 120 m left them only on the first 2.3 km): MEASURED, ground 5-30 m
  past the edge more than 15 m below the road 21-29 % (none without), in 30 stretches up to 5.4
  km (none in the W's or above: the legs within 60 m). The looks on the drops: the hill shade
  darkens them; ?spikeshadow a little more; ?spikehaze hardly seen (ground over 15 m below only
  at the drops' feet). ?spikeshort - the ~5 km course (tools/spikestrace.mjs -> venues/spikes5.ts:
  game m 0-1950, 5300-7050, 8650-9990 joined by R 45 m sweepers of -60 / +60 deg): 5.14 km,
  366 m up (7.1 %), 13 hairpins (least 5.1 m), stretches at least 43 m apart.
- SPIKES PEAK'S OWN TRACK TYPE (owner 11-22: "its own track type"): BUILT under ?spikespeak (Worker
  C): TEST MODE's HILL CLIMBS (menu/tracks.ts; world/levels/category.ts LISTED_UNDER - by kind
  still a point-to-point stage), not in RALLY STAGES or ALL TRACKS; one run up, no LAPS row, solo
  by default, VS AI staggered starts (a stage's); its bests and ghost by direction 'up'
  (Level.ghostDir). MEASURED (tools/scratch/_hillmenu.mjs, both sizes): HILL CLIMBS listed after
  RALLY STAGES, Spikes Peak not in ALL TRACKS, no LAPS row VS AI, ghostDir 'up'. Its card has no
  painted thumbnail yet (tools/thumbs.mjs). AWAITING THE PHONE TEST.

## PASSED 11-28, DEBRIS GRID, VENUE GRID, PRESCOT FREE, SHELSLEY'S WOODS, SPIKES PEAK'S STONES AND DROPS (owner on round224: "Everything else passed test", "I'm happy with spikes peak drops for now", "stones fixed")

The default 11-28, their switches deleted: ?debrisgrid, ?venuegrid, ?prescot, ?shelsleywoods,
?stonesolid, ?spikedrops, ?dropblend, ?dropdepth, ?droplip, ?dropstreaks, ?dropposts (Spikes Peak
itself still behind ?spikespeak). ?spikedrops' record is in TODO.md's SPIKES PEAK REWORK. The records,
as they were:
- LOADING, STEP 1: THE VENUE BUILD (owner 11-10 item 13; "yes if it helps"): ?venuegrid - the
  venue builders' near-scans read grids (world/thinggrid.ts, polybands.ts; zones.ts laneAt;
  venuesite.ts nearArmco by number). worldhash SAME on and off. MEASURED: node build, every level,
  laptop: 35.7 -> 29.5 s in all (Spa 2.05 -> 1.29 s, Snoozuka 1.37 -> 0.95, Anglesleazy 1.15 ->
  0.69, Brands 0.85 -> 0.50); the build alone in the browser at CPU x4 (tools/scratch/
  _buildab.mjs, 6 builds each, alternated): Spa 7.57 -> 4.51 s, Sillystone 6.55 -> 4.97,
  Snoozuka 3.37 -> 2.76, Brands 1.94 -> 1.71; Anglesleazy and Thruston the same. The whole page
  load at x4 swings too much to show it (Sweaty Lamb, not touched, 4.6-7.6 s). The renderer's
  floor (step 2) measured and dropped (TODO-DONE, DROPPED 11-23); next the loose cones asleep.
  Awaiting the PC proof and the phone.
- A CRASH'S DEBRIS COSTS LESS (approved 11-23): ?debrisgrid - a moving loose object (tyres,
  cones, panels) meets only the barriers with a segment near its cell (world/barriergrid.ts
  barriersNear, the cars' own, in the same order), none once the walls' reach field
  (world/reachfield.ts, built by ?reachskip's cars - never built by the debris mid-crash: that
  was a 60-65 ms step on the laptop) says no wall is in reach; the cars' resting-object list
  reused. EXACT: tools/scratch/_fieldcones.mjs (19 AI + you, 20 s, Math.random seeded by
  tools/scratch/_seedrandom.mjs - unseeded, two plain runs differ, which is what made the parts
  look inexact before) - the objects' and cars' state hash the same off and on at Brands Snatch,
  The Bird's Mess and Thruston, 2 seeds each, and with ?reachskip on and off. MEASURED (the cones
  step, laptop, Brands Snatch, 3 seeds): p99 2.92 / 2.69 / 2.86 ms -> 2.59 / 2.01 / 2.30 alone,
  1.96 / 1.64 / 1.67 with ?reachskip (that alone 2.84 / 2.55 / 3.75); worst step 4.4-4.8 ms ->
  4.0-6.9 alone, 3.0-4.7 with ?reachskip; steps over 1 ms 494 / 311 / 343 -> 415 / 264 / 372,
  305 / 211 / 242. Built; awaiting the PC proof and the phone.
- PRESCOT FREE (owner 11-23: "go: hand-clean the line and build it with Shelsley's machinery"):
  BUILT behind ?prescot, under HILL CLIMBS - the real Prescott long course (1,127 yards) from OSM
  (tools/shelsleytrace.mjs --venue prescot; the three ways fetched from the OSM API, Overpass at
  capacity): its line HAND-CLEANED (way 300949282 holds the lower climb and Ettore's loop closing
  on itself, 300949284 leaves the loop for Pardon; the club cut-through 300949283 not used; the
  loop driven right-handed) - 1028 m, 44.5 m up (EU-DEM 25 m). Built by Shelsley's builder
  (world/levels/shelsley.ts buildWoodedClimb, Shelsley's own level unchanged: the same build
  fingerprint off, curves, curves + woods), with ?climbcurves (largest shift 0.51 m; roughness p95
  0.68, 0 kinks) and ?shelsleywoods (6315 props). Ettore's loop's way in and way out pass 11.4 m
  apart (centre lines; the road 7.5 m). propcheck, barriercheck clean; the autopilot to the finish
  (102 s); frame median 17.7 ms, work median 4.3 / p99 14.5 ms. Thumbnail painted. Awaiting the
  phone test.
- SHELSLEY SQUALLS' WOODS AND ROAD ENDS (owner 11-23: "trees only next to the road"; "extend
  the road both ways out of sight"): ?shelsleywoods - the run-up and the stop zone 60 -> 250 m
  each (the valley's trees along the run-up too); past the valley's band, a jittered 10 m grid of
  trees out to the map's edge (world/levels/shelsleydress.ts shelsleyFarWoods). Trees 1093 ->
  9500, the map 639 x 964 -> 829 x 1152 m. MEASURED (tools/scratch/_spikesperf.mjs, the whole
  climb, 3600 frames, two runs each, off / on): the game's work median 6.4 / 4.7 -> 5.0 / 5.0 ms,
  p99 18.1 / 12.1 -> 11.3 / 11.9 ms; frame median 17.7-17.8 ms both; load 3.0-3.7 s both - no cost
  at game zoom (the far trees are off screen; at a 0.18 test zoom showing hundreds of them, 51 fps
  against 56). propcheck clean; the autopilot to the finish (53 s). Built; awaiting the phone test.
- SPIKES PEAK'S STONES (owner 11-23: "I can drive through the small stones now"; then on round223,
  solid ones: "small stones don't move when hit anymore?" - collidable AND movable): ?stonesolid
  reworked - the scenery stones (?spikestones) and the drops' boulders (?dropposts) are loose
  stones (world/levels/spikesdress.ts looseStones: by size the small 10 kg, the middle 60 kg or the
  500 kg boulder of cones/stones.ts, ?spikerocks' kinds), no rock props, no solids: 979 small,
  539 middle, 222 boulders with ?spikerocks' 106. Asleep untouched (cones/coneSleep.ts): the
  sim's share a frame 0.6 / 0.8 ms off -> 0.7 / 0.5 on (tools/scratch/_spikesperf.mjs, two runs
  each; the frame's own noise larger). Hit at 10 m/s (_stonehit.mjs, three each): a small one
  driven over twice, shoved 4.9 m once; a middle one 4.8-13.2 m; a boulder 5.4-6.4 m (as
  ?spikerocks' before). Built; awaiting the phone test.
- SPIKES PEAK's DROPS AS CLIFFS (owner 11-22: "the sections are still too distinct / not clearly
  drops"; then "draw it with smoother but random edges, and make nearby sections one section or a
  smooth blend") - five switches to compare, each alone: ?dropdepth (render/dropcliff.ts: darkness
  and a little haze by depth below the road, eased in over 35 m, in place of the steepness's
  darkening), ?droplip (a light rock rim where the ground breaks away, a dark band to 9 m below
  it), ?dropstreaks (rock and scree streaks 1 m across running down the fall), ?dropposts
  (world/levels/spikesdress.ts: 195 posts - the rally stake alone, no reflector post exists - and
  65 boulders on the verge where the ground falls 5 m past the edge), ?dropblend
  (render/shadeblend.ts: each threshold wobbled by a smooth 3 m noise, the chunk computed 3 cells
  wider and box-blurred 2 cells each way - the 1 m staircase is the heights sampled once a metre
  and interpolated: a sharp drop edge steps). The four looks photographed (laptop,
  _spikeslook-c{base,depth,lip,streaks,posts,all}-at{1100,2400}): their edges stepped in 1 m
  blocks; their cost within the runs' spread (0.84-2.29 ms a chunk, base 1.0-1.24). ?dropblend
  written on the laptop unverified; its verify, photos and cost on the PC (job c32). AWAITING.

## PASSED 11-28, THE AI REWORK D (?understeer) AND THE AI PIT ENTRY (?pitentry) (owner on round223)

- ?understeer (the owner: "random stopping / strange cornering seems fixed and behaves quite varied
  and realistic"): a sliding front brakes at 0.35 only while over its target speed, under it only
  lifts (ai/driverPedals.ts). MEASURED (tools/scratch/_aidiag.mjs, 4 circuits, alone): braking
  under the plan hatch 0.9-3.5 % -> 0.0-1.2 %, F1 2.0-8.9 % -> 0.0-0.9 % of the time; the
  aifieldcheck matrix (48 runs, with A + C + one foot): incidents 423 -> 472, laps 2.3 % quicker
  than off, Moanaco's F1 111 -> 175 incidents. In a 20-car pack in the real game after it
  (_brakelog, 11-28): 1.1-2.2 % hatch / 1.6-3.4 % F1, almost all for other cars.
- ?pitentry: the AI plan their stop in their box from before the pit lane's turn in
  (ai/driverPits.ts approachCap). The real game: missed AI stops 13 -> 4.
- The switches, their old paths and testlist entries deleted; ENGINE.md (the understeer floor, the
  AI's pit stops).

## DROPPED 11-23, THE RENDERER'S FLOOR (loading item 2: ?loadfloor; not measurably better)

- THE GRASS BLADE TEXTURES KEPT BETWEEN VISITS (render/texstore.ts, IndexedDB, keyed by each
  surface's layers and the painters' code; built as WIP a7386647 on worker/c-loadfloor): exact
  (every kept texture byte-equal to one painted afresh, read back and over its base: tools/scratch/
  _texstore.mjs), but small: in a settled page at CPU x4 reading the 6 back took 135 ms against
  315 ms painting them; at start-up the read competes with the load (2 of 6 arrived inside its
  1.5 s cap) and a 3-round start-up A/B showed nothing through the spread (no switch 6.6-9.6 s, a
  second visit 5.6-7.1 s). Dropped.
- THE SHADERS COMPILED TOGETHER: measured first (tools/scratch/_shadertime.mjs, the laptop's real
  GPU - AMD Radeon through ANGLE / D3D11, KHR_parallel_shader_compile there): the game's 4
  programs wait ~410-430 ms to link on a browser's FIRST visit, 3.5-4.7 ms on every later one
  (the browser keeps compiled shaders itself), 12-22 ms of compile checks always. Only a first
  visit could gain: not built.
## MEASURED AND DROPPED 11-23, THE GLOBAL PERF WINS 2 AND 3 (the owner's direction; never built)

Measured before building (the 20-car Moanaco bench's CPU profile, tools/fieldbench.mjs):
- PERF 2, ONE GROUND LOOKUP PER WHEEL: the ground step's track lookups are 3.6 % of the step (each
  already searched near a hint); one a wheel instead of ~14 a car would save ~2.4 %, the shared
  surface ~1 % - about 3 %, inside the in-game run-to-run spread. And not exact: a slope sample
  0.3 m off its wheel is on another track segment than the wheel 46-51 % of the time (Moanaco
  46.3, Thruston 51.1, Brands 50.4, Castle Cum 47.0 %; the segments ~1.5 m), so it would read off
  the wheel's segment extended. Dropped (the measurably-better rule).
- PERF 3, A SIMPLER AI DRIVER STEP (exact parts): the driver's 18.5 % is spread thin - the cars
  round it 8.5 % (carsStep 6.3, gapStep 1.7, the path search 0.8), steering 2.7, pedals 1.6, the
  grip 0.8; the exact items left (one other-cars list a step, the grip plan per segment) ~1-2 %.
  Dropped; a 15 Hz traffic read (~4 %, an approximation) held - the AI rework (the owner's crash
  chains and late avoiding) takes "simplify the driver" instead.

## PASSED 11-23, THE HILL CLIMBS' ROADS AS CURVES (owner on round223: ?climbcurves "roads on all hill climbs look better and smoother")

The default 11-23, its switch deleted (world/levels/climbcurves.ts fitClimbRoad: Spikes Peak,
Shelsley Squalls, Prescot Free). ?spikesmooth (Catmull-Rom points through the trace) is
superseded by it and deleted with it (spikes.ts smoothRoad, its switch and its test entry): no
road used it once the fit was the default. As built:
- HILL CLIMBS' CORNERS (owner 11-23: "segmented corners, not smooth like other tracks"):
  ?climbcurves (world/levels/climbcurves.ts) - the trace resampled every 2 m, fitted by Taubin
  smoothing (100 pairs) with every point held within 0.75 m of its trace, then Catmull-Rom points
  between (in place of ?spikesmooth's points through the trace). MEASURED (tools/scratch/
  _bendrough.mjs, the course only: curvature change a 2 m step, p95; kinks over 2 deg/m): Spikes
  Peak 1.53 / 115 (?spikesmooth) -> 0.83 / 17, largest shift 0.64 m; Shelsley 0.45 / 0 -> 0.23 /
  0, largest 0.21 m; the circuits 0.44-0.49 / 0. The 17 left: 7 of Spikes Peak's tightest
  hairpins (3515, 6070, 6486, 6607, 6880, 9505, 9838 m) - smoothing them more moves them past the
  cap (cap not widened: the owner's call). The autopilot: Shelsley to the finish; Spikes Peak
  6983 m in 7 min, no stop (?spikesmooth 5845, plain 7200). propcheck clean. PASSED 11-23.

## PASSED 11-23, CAR BATCHES 1 AND 2 (FIFTEEN CARS), TURBO LAG, BROKEN BRIDGES AT NIGHT (owner on round223)

The default 11-23, their switches deleted (src/newcars2.ts BATCH1_CARS, src/newcars3.ts
BATCH2_CARS, ai/trafficCtx.ts the traffic shares, physics/loads.ts, render/lightdecks.ts):
- CAR BATCH 1, all ten, each in the roster and in the traffic at its real share (the 2025 Q4
  register): the Fjord Fiester (Fiesta Mk7 1.25), Vaxhaul Coarsa (Corsa C), Folksvagon Pollo (Polo
  6R), Vaxhaul Ashtray (Astra J), Nissun Cashcow (Qashqai J11), Toyoter Yawris (Yaris Mk2), Pugoat
  106, Kiya Sportsage (Sportage QL), Skode Octayevia (Octavia Mk3 Estate), Mershady Sprintah
  (Sprinter W906, of the vans).
- CAR BATCH 2, the five passed: the Madza MX-Fiver (MX-5 NA), BMV Em3 (M3 E46), Mitsubushy Lanced
  Evo VI, Honder Civvic Type Arr (Civic Type R FK8), Toyoter Truenoh AE86. The other four (the
  Novice, the Gulf Mk2, the Escourt, the Silica) stay behind their switches.
- TURBO LAG (physics/turbo.ts): a turbo engine's boost builds over its spool time after the
  throttle opens, its torque capped meanwhile; a shift unloads it.
- BROKEN BRIDGES AT NIGHT (?tunneltop, the owner: "Broken bridges fixed"): a straight tunnel's
  underground stretch no longer has the night's dark put back over it last - its own cars lit
  first, the dark over the stretch, then every other light (lightdecks.ts paintUnderground). Also
  passed on main for the itch hotfix (worker/c-tunneltop-pass-main, proven: c37).
Proof on the PC: b56b9ef0 with the seventeen switches == this plain.

## PASSED 11-23, THE QUEUE ON A GENERATED STAGE (owner on round223: ?queuefit "the rally start" PASSED)

The default 11-23, its switch deleted (game/grid.ts gridPos, game/stagequeue.ts queueInput): the
queue on a generated stage carried on straight back from the run-up's start, a queued car stops
while a car is within 7 m of its nose. As built:
- THE QUEUE ON A GENERATED STAGE (owner on round205: "I didn't see any other AI racers on rally
  start behind me and I couldn't see any on the minimap. Do they still spawn?"). MEASURED
  (tools/scratch/_stagebehind.mjs, VS AI 5, starting 1st): Sweaty Lamb and Killder - all 5 queued
  9-41 m behind you on the road, drawn and on the minimap, with or without ?stageline; the
  generator's stage (its run-up 45 m) - the 5th car 174-183 m away, past the run-up on the ghost
  segment. BUILT behind ?queuefit (Worker C, game/grid.ts gridPos, game/stagequeue.ts): the queue
  carried on straight back from the run-up's start (all 5 then on the start spot at their greens,
  -6.5 to -6.8 m; a queued car stops while a car is within 7 m of its nose - two still came 3.7 m
  apart centre to centre once: OPEN, the trace stopped for low memory). ALSO: your start slot on a stage is drawn with
  the difficulty's grid bias (game/grid.ts drawGridSlot: harder, further back) - starting last,
  every AI car is 30 s or more ahead: none behind, none in the minimap's reach (OWNER 11-22: KEEP - "you should also start further back").
  PASSED 11-23.

## PASSED 11-22, PIT STOPS (owner: "Pass, works great"; the box colours and ?pittyretemp passed too)

The default 11-22, the switches ?pitstops and ?pittyretemp deleted (TODO 16 keeps step 3, fuel):
the pit lanes of the venues with one mapped, Le Manky's 24-hour lane traced (world/pitlane.ts);
your stop - the limiter (60 km/h, the light only), your box (your grid slot's), the PIT STOP menu
(TYRES / REPAIR with the owner's icons; FREE), the work (the jobs overlapping) and GO, the race
running on, a reset in the lane back to its entrance, the missed compulsory stop (+30 s, a dry F1
race) (game/pitstop.ts, menu/pitmenu.ts, menu/pitrow.ts: the setup's PIT STOPS row stays);
the AI's stops by the same rules (ai/driverPits.ts: 6.3-7.5 s in its box, Brands); the stop shown
as a joker lap is - the boxes painted, your box in the theme's orange flashing blue once parked,
the lollipop, the joker's arrows, the lap panel's joker line as PIT, the minimap's lane and dot;
fresh tyres leave the box at 50 C on all four (owner: "the temps should reset to 50° all round").
Switch-off proofs: wA93 SAME (simhash; renderhash plain and with RX races - the joker's shared
line and arrows). The pass's proof (wA96, PC): old round215 377aa664 with pitstops=1&pittyretemp=1 vs new
03b86fde plain - worldhash SAME, simhash SAME, the pit AI SAME.

## PASSED 11-22, THE PIT STOP'S LAYOUT FIXES (?pitfit; owner: passed on the phone)

The default 11-22, its switch deleted: the PIT STOP menu COMPACT on a screen 500 px tall or less (a
wide pane, each row on one line, CONFIRM & GO and CANCEL side by side - MEASURED at 844x390,
667x375, 390x844: no scrolling, both buttons on screen, no text overflowing; before, the pane ran
~1.5 screens at 844x390); the PIT LIMITER light placed between the minimap and the right column
(portrait: it had run over the FPS strip); the garage rows' tyre-brand banners turned the right
way up where a row is laid right to left (KUM TYRES read "SERYT MUK": Brands GP and Indy,
Snotterton and Oulton Pork, every layout). The proof (wA98, PC): old 3163fd73 with pitfit=1 vs new
25f127fb plain - simhash SAME; renderhash SAME on brands-snatch, snotterton and oultonpork.
## PASSED 11-22, SPIKES PEAK's FRAME RATE (owner: ?hillcursor and ?recoverwin passed)

The defaults 11-22, their switches deleted: the hillside laid from a kept cursor
(highway/hillground.ts layNewRoad) and the recovery tracking's nearest track point through a grid
(game/nearestpoint.ts). As built:

- SPIKES PEAK's FRAME RATE (foreman 11-22, measure first; owner: "if it helps"). FOUND
  (tools/scratch/_spikesperf.mjs: the stage driven solo 1500 frames, the laptop at full CPU, per
  frame the game's work, sim steps and shade chunks, a CPU profile; against Sweaty Lamb): no hitch
  of its own - the photo tool's LOW 12-14 was its jump building every chunk in view at once (now
  reported apart, tools/scratch/_spikeslook.mjs) - but ~3 ms a frame more steady work than Sweaty
  Lamb (median 7.1-9.4 against 4.3-5.3 ms). BUILT: ?hillcursor (highway/hillground.ts layNewRoad:
  the hillside laid from a kept cursor - it scanned the whole road on every height asked) and
  ?recoverwin (game/nearestpoint.ts: the recovery tracking's nearest track point through a grid -
  it scanned every point each sim step). SAME OUTPUT: ?hillcursor's heights as driven, 25,676 of
  them, the same hash both ways; ?recoverwin the same point as the scan at 4000 places on each of
  six levels. MEASURED, alternated (base, cursor, recover, corner, twice; work median / p99 ms):
  base 9.4 / 25.3 and 7.1 / 16.1; hillcursor 6.6 / 23.6 and 5.3 / 14.3, layNewRoad gone from the
  profile and the shade's build time halved (1371-1720 -> 587-662 ms a run: its heights asked the
  hillside); recoverwin 6.7 / 16.9 and 6.3 / 16.5, updateRecoveryTracking (0.5-1.0 ms a frame) gone
  from the profile. DROPPED: ?shadecorner (the drop looks' road read once per chunk corner) - the
  same pixels, no gain (6.9 / 18.4 and 6.9 / 15.8; the shade time the base's). AWAITING THE PHONE
  TEST.

## PASSED 11-22, OLD WOBBLY (owner: passed on the phone, round211/212)

The default 11-22, its switch (?oldwobbly) deleted: listed under OVALS for everyone
(world/levels/oldwobbly-venue.ts). As built:

- OLD WOBBLY BUILT (Worker C, 11-22, ?oldwobbly, under OVALS): one lane round the pitch, the real
  shape at 1.6 times (straights 85 m, ends R 61), 553.0 m, counter-clockwise, tarmac, a 13 m road
  (the venues'); the stands in two tiers, no roof; the white safety fence 2.05 m off the edge with 8
  boards; inside a kerb all round and a white line 1 m in; the pitch mown in stripes with its lines;
  the pit at the west end of the infield (4 bangers, 2 transporters, a tyre heap); 10 floodlight
  pylons; the twin towers behind the north stands; a rolling start. propcheck, barriercheck,
  venueaudit clean. AI field (aifieldcheck diff 2 x6, 3 laps, standing grid): seed 1 contact 16.2 s
  / 182 events, 2 spins; seed 2 none (Stock Car: 5.3 s / 34, 2.9 s / 35). THE ROLLING START, the
  real race (tools/scratch/_ovalrace.mjs, repeatable; 6 AI + the player on an AI driver, 3 laps;
  seeds 1 / 2): no pile-up, 0 spins, 0 resets; contact 24.0 / 21.6 pair-seconds in 10 / 18 touches
  (7 / 14 of them in the first lap) - Stock Car 7.4 / 2.7 s in 6 / 2, 1 / 2 spins, 10 / 5.8 s off.
  The road at 15 m (measured only, not kept): 12.6 / 9.2 s in 12 / 11, 0 / 1 spin - the narrower
  road doubles the rubbing, not the crashes; the owner judges the width on the phone. The menu
  thumbnail painted. AWAITING THE PHONE TEST.
- OLD WOBBLY SETTLED (owner 11-22): the 1963-on stadium with its twin towers but NO ROOF (the track seen
  and played whole); TARMAC; a ~555 m lap; a football pitch + a small pit area with bangers; the white
  safety fence with boards, tyres only in the pit / infield; floodlights; the Stock Car oval's rolling
  start and contact racing; behind ?oldwobbly, under OVALS (Worker C, after the SPIKES items).
- OLD WOBBLY (approved 11-10): the old Wembley's stock car / speedway track round the pitch, 345 m
  real (378 yd), so built at its size (Wembley's shape, a ~550 m lap) in the old stadium's bowl
  with its twin towers ("it can size match with the current stock car circuit or relative if it's
  bigger irl").

## PASSED 11-22, NO CATCH-UP SPIKE (owner: ?spikecap "Seems much better", "Yes pass")

The default 11-22, its switch deleted (8feccb31; game/loop.ts runSimSteps): a slow frame's sim no
longer catches up in one burst - once 2 steps have run a frame stops stepping after 10 ms of sim and
carries the time left to the next frames (at most 0.1 s carried; more dropped as before); the
fixed 120 Hz step unchanged. Traced (tools/scratch/_perfspikes.mjs, Moanaco with 19 AI, the
laptop's browser): the frames over 33 ms ran 4.7-6.1 steps (2.1 the rest) - the catch-up spiral.
MEASURED (2 runs each, off -> on): frame p99 52.3 / 72.3 -> 36.4 / 36.2 ms, worst 53.7 / 129.8 ->
53.4 / 38.6 ms; frames with work over 33 ms 20 / 37 -> 5 / 1; sim time a wall second 0.970 / 0.974
-> 0.959 / 0.965 (the race a little slower while the device is overloaded).

## PASSED 11-22, GHOST CARS AND ACCOLADES (owner: ?ghost passed on the phone)

The default 11-22, its switch deleted (9d874d73; game/ghostcar.ts, game/ghostrun.ts, render/
screen.ts, menu/ghostrow.ts, menu/accolades.ts): in TEST MODE, on every track but the highways,
each lap (lap 1 and laps with a reset too) or stage run is recorded 20 times a second of its own
clock and the quickest - this session's or the saved best per track, direction (a level's ghostDir:
the hill climb's hook) and car - played back on the same clock as a car drawn 40 % see-through
under the cars, only drawn (never in the field, the contacts or the AI's view); a new best saved at
the safe moments (at most 40 kept). The setup's GHOST row stays the player's option (on solo, off
VS AI until picked; "BEST 1:23.44 (BMV EM135AYE)" under it). SETTINGS > ACCOLADES: TROPHIES (the
profile's trophies - Story adds them; one line until then) and FASTEST LAPS (TEST MODE) per track
and car. MEASURED (tools/scratch/_ghostcheck.mjs): a lap's pose error mean 0.1 cm, worst 0.4 cm
(0.8 cm after saving and loading); 268 characters a second saved (a 78.8 s lap 20.6 KB);
tools/scratch/_ghostshots.mjs: the ghost from lap 2 every second in the real game, never in the
field.

## PASSED 11-22, REVERSE OUT WITH ROOM (owner: ?revroom passed)

The default 11-22, its switch deleted (40dd64da, ba275c30; ai/driveOut.ts, ai/revRoom.ts; owner:
"if stuck behind a car they don't reverse quick enough ... and they also don't reverse enough to
steer clear"; "they should reverse quicker rather than resetting"): held by a STOPPED car in my way,
the hold is stuck after 1.5 s (not 4); still with a car within 1 m of my nose, the reverse after
1.5 s (not 2.5); behind a car in my way it backs up until its nose is a car length + 2.5 m from it
(at most 3 s; it stops for a car within 1.5 m behind), the nose swung away from it. MEASURED
(tools/scratch/_revscene.mjs, nose 0.5 m from a car crashed across the road by the wall, 8 drivers,
seeds 1 / 2, off -> on): first reverse 2.5 -> 1.5 s; alone - freed in 10.1-33.5 -> 9.8-9.9 s,
given up 1 / 0 -> 0 / 0; boxed in by a second stopped car alongside - given up (the game puts it
back) 6 / 8 -> 0 / 0 of 8, freed 5-6 / 1 -> 8 / 8 in 12.6-21.5 s, touches 12-52 / 22-39 -> 3-5.
Normal racing (tools/scratch/_revcount.mjs, Brands, seeds 1-2, 180 s): reverses 8 -> 6, the game's
put-backs 6 -> 4.

## PASSED 11-22, GO ROUND EARLIER AND WIDER (owner: ?passearly + ?passwide "pass")

The default 11-22, their switches deleted (e5a4600f; owner round189 "AI seemed to stop when cars
were stopped ahead ... plenty of room to the side", 11-21 "go round earlier / wider"):
- GO ROUND EARLIER (?passearly; ai/driverTraffic.ts pushSeen, ai/stopDodge.ts inLineOf): a stopped
  car ahead (under 3 m/s) is read by the gap picker where it stands across the road held to my
  point AND in my line's terms at its own point - on a line sweeping across the road a stopped car
  on it was read 8 m off to the side and the move began 27 m out; the stopped-car brake lets go of
  a car once clear of it until 0.3 m inside its clearance again (it held and let go every step at
  the edge: target 12 <-> 60 m/s, the brake in pulses). Reading a much slower car still moving on
  in my line's terms was tried and dropped (gone round toward where it was going, and followed).
- GO ROUND WIDER (?passwide; pushSeen): a stopped or much slower car read 1 m wider by the gap
  picker.
MEASURED (tools/scratch/_passscene.mjs, 8 drivers, seeds 1 / 2; off -> both): a stopped car on the
line 120 m ahead - the move begun 27-28 -> 54-55 m out, km/h lost 109-125 -> 6-11, touched it
8 / 8 -> 0 / 0 of 8, 6.2-6.9 -> 3.9-4.1 s to pass; a car 15 m/s slower 50 m ahead - lost 33-46 /
11-44 -> 0-1 / 0 km/h, the stopped-car brake's re-holds 6-12 / 0-10 -> 0-2 / 0-3; a stopped car
on the line 70 m ahead - lost 24-93 / 10-58 -> 2-9 / 2-8 km/h.
## PASSED 11-22, THE STARTS AND THE TYRE TRACKS (owner: ?nojump, ?stageplace, ?stageline, ?gantrylights, ?stagetracks passed on round205)

The defaults 11-22, their switches and old paths deleted (Worker C): no early start on any start
(START_EARLY gone; a rolling start's would-be jumper goes on the green itself); a stage car ahead
placed at its driven pace; a stage's queue creeping up, each car timed from its own green; every
start gantry's lights; a stage's tyre tracks.
[A STAGE'S TYRE TRACKS (owner 11-22: from the start line for each car already through, cheap):
  BUILT behind ?stagetracks (Worker C, game/stagetracks.ts): the skid-mark layer's own wheel marks
  along the racing line with each car's own smooth wander, eased onto the line before the car (its
  own marks carry on). MEASURED: 37-82 ms once at the spawn for 4-5 cars (12-16k marks); ruts on
  the gravel only (a rolling tyre marks nothing on tarmac, as everywhere), faint before the first
  car, clear in the bends. OWNER on round202: NOT PASSED - "look weird and have strange horizontal lines thru them". CAUSE: a stroke every racing-line point (~1.5 m: each joint of two round-capped strokes doubled into a bar across the rut) and 4 cars x 4 wheels within ~1.4 m of one line (one dark band). FIXED: a stroke every 0.25 m (a car's own at ~30 m/s), each car's line 1 m apart, its wander gentler; 162-213 ms once at the spawn. AWAITING THE PHONE TEST.]
[THE STARTS (owner 11-22, the suggestions passed): BUILT (Worker C), each behind its switch:
  ?nojump - no early start anywhere (START_EARLY 0 for every car; no AI jumps a rolling start's
  green, its reaction kept); ?stageplace - a stage car ahead placed at its driven pace (x 1.12);
  ?stageline - the queue creeps up a place as each car goes, the next onto your start spot, every
  car timed from its own green (game/stagequeue.ts); ?gantrylights - every start gantry's pods
  show the countdown and the green, a stage's each car at the line (world/startlights.ts).
  AWAITING THE PHONE TEST.]

## PASSED 11-22, ?STAGETIMES, ?STAGEPOS, ?STAGEHOLD (owner: passed on round202)

The defaults 11-22, their switches deleted (Worker C). A home car's time is its prediction x
STAGE_DRIVEN_RATIO 1.12 (game/grid.ts placeStageCar); a stage's P n/N is live timing
(game/stagepos.ts: splits every 20 m, N the whole field, hud/laps.ts fieldSize); no car goes
before its green on a rally stage (game/order.ts earlyS; every other start too under ?nojump).
[A HOME CAR'S TIME AS DRIVEN (owner 11-22: "try (a)", else (b) the class's driven average):
  BUILT behind ?stagetimes (Worker C; game/grid.ts STAGE_DRIVEN_RATIO 1.12, MEASURED: 13 cars
  started 1-3 slots ahead on Sweaty Lamb, REALISH, their driven part over its predicted part
  1.10-1.15). A home car 4 slots ahead: 110.9 s predicted -> 124.2 s, 5th of 6 (the driven cars
  114.8-122.9 s). Found: a car placed down the stage keeps the prediction's pace for the part it
  never drove (up to ~10 s for 3 slots ahead). AWAITING THE PHONE TEST.]
[A STAGE'S LIVE POSITION (owner 11-22: "P n/N should show true to the current times
  available"): BUILT behind ?stagepos (Worker C, game/stagepos.ts): each car's time every 20 m
  from its own start (a car placed down the stage, and one home, filled from the pace that placed
  it); a car is ahead when, at the furthest split you both have, its time is less; not started:
  behind. N the whole field (hud/laps.ts). MEASURED (tools/scratch/_stagepos.mjs, Sweaty Lamb, 5
  AI): live place at your finish 3, your result 3; P1 for the first 31 s was true (your 24.10 s
  at 300 m to the car ahead's 25.25 s). AWAITING THE PHONE TEST.]
[A STAGE START HELD TO THE GREEN (owner 11-22: "jump starts shouldn't be possible, like all other
  events"): BUILT behind ?stagehold (Worker C, game/order.ts earlyS): no car goes before its own
  green on a rally stage. MEASURED (tools/scratch/_stagejump.mjs, throttle held through the
  lights): before, you and the queued car first moved 0.033 s BEFORE your / its green (START_EARLY
  0.12 s - every event has it); after, 0.083 s after. OWNER: the circuits, RX and highway starts
  still allow 0.12 s early - the same there? AWAITING THE PHONE TEST.]

## PASSED 11-22, A STAGE CAR ALREADY HOME (owner: ?stagedone passed)

The default 11-22, its switch deleted. As built (Worker C; game/grid.ts placeStageCar,
raceflow.ts homeBefore): a car whose predicted run is over before it would be placed (k x 30 - 4
s ahead of your green) is home - not on the road, its start plus its predicted time its result.
[A STAGE CAR ALREADY HOME (owner 11-22, fix (a)): BUILT behind ?stagedone (Worker C; game/grid.ts
  spawnAI, raceflow.ts homeBefore) - a car whose predicted run ends before your green is not on
  the road, its predicted time its result. MEASURED (tools/scratch/_stagecount.mjs, Sweaty Lamb,
  5 AI, you 6th): before, slot -5 placed 33 m down the stage just ahead of you, its start -150 s
  kept - a 270.4 s result, last; slot -4 placed past the finish (1961 m of 1821), timed at the
  green (120.0 s); after, both home and off the road (111.7, 113.2 s). THE PREDICTION IS FAST:
  driven stage times ran 3.5-10.1 s over each car's predicted time (lineRun) - home cars now
  take P1-P2 (owner to decide). AWAITING THE PHONE TEST. NEXT: the real rally start (plan).]

## PASSED 11-22, RALLY STAGES HAVE NO LAPS (owner: stagenolaps passed)

Owner 11-22: "Single rally stages shouldn't have laps either." As built (round196, Worker C;
menu/setup.ts isStage - level.stage or level.gen): no LAPS row VS AI on a set or generated
stage, a stage launched as one run (the race flow ran one anyway: game/session.ts laps 1). The
stage HUD already read STAGE / clock / BEST, unchanged. MEASURED (tools/scratch/_stagesetup.mjs,
the real menu by taps, 390x844 and 844x390): before, "3 LAPS" on Sweaty Lamb and the generator's
stage; after, none; Thruston's still shown.
## PASSED 11-22, THE TRAILER TIPS AND ROLLS (owner: "trailer pass")

The default 11-22, its switch (?trailroll) deleted: the trailer's own two-wheel state at ~0.45 g,
over gently with its cab (one roll, the same face), violently alone (the pin snapped); reset
rights both (physics/trailroll.ts). As built and measured:

- THE TRAILER TIPS AND ROLLS (owner 11-22: "can the truck and trailer roll, or just the truck?" -
    the trailer too, realistic ~0.45 g; the cab follows under a roll-moment limit, the pin snaps
    past it; reset rights both; AI and traffic rigs the same; the load shift later). STEP 1
    MEASURED (tools/scratch/_rigg.mjs, flat tarmac): the tractor tipped at ~1 g (static 0.93 g)
    in circles and J-turns while its trailer stayed upright at 0.44-0.54 g (static 0.68 g, 0.60 g
    with the springs' roll). STEP 2 BUILT behind ?trailroll (physics/trailroll.ts): the trailer's
    own two-wheel state at TRAILER_TIP_G 0.45 g; past its balance it goes over, the pin snaps, it
    rolls and slides on its own (roll.ts); reset rights it; its roll pictures (carprofile.ts: a
    box to 4.0 m; rollshape.ts; rollbody.ts wheels from axlerows.ts - its axle group only).
    MEASURED: it lifts at 0.45-0.48 g, goes over OUTWARD in steady circles (pin snapped); in the
    game's hard turns the cab still goes over first (its tyres pull ~1 g, the trailer ~0.5 g
    behind it). STEP 3 BUILT (owner: "the cab follows if it's a gentler tip; the pin snaps and the
    trailer rolls alone if it's violent", both ways; physics/trailroll.ts stepRigRoll): a body
    going over gently takes the other with it - one roll, the pin held, the same face; violently
    (a roll rate past 5 rad/s, or a pull past 1.6x its own tip point while it leaned) the pin
    snaps. MEASURED (_rigg.mjs): every bend and J-turn over together (cab first, or the trailer
    first in a steady circle), the same face; a 14 m/s side hit on the trailer and every cab
    crash trip (10-14 rad/s) snapped the pin; 8 m/s on the trailer together. In the game
    (_trailrollshot.mjs, the endless road): over together, on their sides, RESET rights both.
    Switch off: every run to the digit. No AI or traffic tows a trailer yet (later).

## PASSED 11-22, THE AI TUNE: SHARED HAZARDS, SOFT RETURN, STEADY PEDAL, HIGHWAY GAP PICKER, REVERSE WHEN STUCK (owner: passed on round186 and round190)

The default 11-22, their switches deleted:
- SHARED HAZARD AWARENESS (?hazard, tuned: 01dbf8ee, 183be3d4; ai/hazards.ts): the first driver to
  go round a stopped or crawling car sets the side for the field (the other side read as taken); a
  car beside a driver going round moves over to make room; a car under 0.6 of my plan and 5 m/s
  slower than me is a hazard, a much slower one read 1.5x further; per hazard N stopped cars (40 m
  along, 8 m across) - gone round from 60 m + 30 m a car (at most 150 m), 0.6 m x N wider, a lift
  at 9 / N m/s2; never cutting back across a car passed on the other side; no speed cap of its own
  (the stopped-car brake stops it short only when it cannot get across). MEASURED before
  (tools/scratch/_pileups.mjs, round182, Brands / Spa): 11 of 13 / 11 of 17 touches into a stopped
  car by a driver who had judged it stopped, each going its own way round; the pack squeezed past at
  a median 12 km/h. Owner 11-22 on round185 "OK, better", round186 "OK, better", passed.
  THE STOP FIX (cad100c3, owner round189: "AI seemed to stop when cars were stopped ahead but there
  was plenty of room to the side"): the lift braked every driver within the hazard's width + 1.5 m
  toward 0 at a stopped car's tail - the cars already clear beside it too; now only while my body
  is in line with it. MEASURED (tools/scratch/_stopside.mjs, 1 or 3 cars stopped across one half
  of Brands' straight, 8 AI, 4 seeds, 16 scenes; passed in 45 s of 128 / held still over 1 s):
  before 90 / 52, the lift fix 107 / 24, with the held rule below 121 / 25, every switch off
  119 / 7. One side per hazard chosen by the room was tried and dropped (worse).
- REVERSE ONLY WHEN STUCK (?revstuck, 9e32abd8, cad100c3; ai/driveOut.ts): the drive-out counts
  its still time only while the driver wants to go (not held to a car ahead's speed, its plan over
  2 m/s), over 2.5 s; a hold that has not moved for 4 s counts as stuck. MEASURED
  (tools/scratch/_revcount.mjs, Brands + Moanaco, 2 seeds, 180 s): reverses 69 -> 20, of them
  behind a car ahead 35 -> 0, give-ups 3 -> 0, the game's put-backs 12 -> 19; the 4 s rule
  changed nothing in those races (it acts behind a real blockage).
- THE SOFT RETURN (?softback, 2432e649; ai/driverDrive.ts crossCap, softBack): every move back
  toward the line takes the soft rejoin's cap, also in traffic; a move out stays free. MEASURED
  (tools/scratch/_rejoinharsh.mjs, round182, Brands, seed 1, 90 s): the cap applied 23 -> 56 % of a
  racer's time on the road, snaps back (uncapped, 1.5 m+ off) 6.8 -> 3.7 %.
- THE STEADY BRAKE PEDAL (?brakepedal, 2432e649; ai/driverPedals.ts zoneStep, pedalZone): in a
  braking zone, not following a car, the brake holds the plan's fall (feed-forward) plus a trim of
  0.7 a m/s over the plan - no on / off dabbing - at the usual braking point (K_BRAKE 0.70).
- THE GAP PICKER ON THE HIGHWAY (?gapdest, F1, 7dd5f467, 87c01811; ai/gapPick.ts destOn): on a line
  with lanes (the highway's) a line more than one swerve across is scored by its own room ahead.
  MEASURED (PC, tools/scratch/_aibase.mjs, 4 seeds, 20 cars, 240 s): the motorway racers 110.9 ->
  122.1 km/h, braking for traffic 838 -> 505 car-s, held behind traffic 64 -> 39 %, incidents 18 ->
  20; on the circuits it raised the incidents (Brands 129 -> 151, Moanaco 112 -> 128, Croughed RX
  91 -> 118), so highway only (owner 11-21: "only if we have to, ideally 1 AI").

DROPPED 11-22 (owner), their code removed:
- ?contactcost (contact costs by kind in the gap picker's line score, after GT Sophy: rear-end 40 a
  s under 2 s, side rub 20 a m under 1 m, cut-off 30 a s under 3 s and 90 within 3 m - d801486c,
  d7f9993f): not measurably better - in staged scenes (tools/scratch/_contactscene.mjs, removed
  with it) it changed the pick only when a level car's nose sat at the driver's back wheels (8 of 8
  drivers moved over -> 3 and 5 of 8, its touches 0 -> 3: held back, then a late squeeze past the
  slow car ahead); owner dropped.
- ?aitune (the AI tune plan, TODO item 9): K_BRAKE 0.85, 0.78 and 0.70 with the follower copying
  the leader's braking, faster reading (READ_WEAK 0.8, READ_S 0.05, GAP_LOOK_WEAK 3.2), closer
  running (2.2 m side by side, 0.45 m going round) and the (a) / (b) variants - every one above off
  on the tight and loose tracks (tools/scratch/_aibase.mjs, PC, 4 seeds; off round178, incidents /
  big / pile-ups: Brands 129 / 26 / 22, Moanaco 112 / 28 / 20, Croughed RX 91 / 15 / 11, motorway
  29 / 13 / 0). Only its steady pedal kept (above).
- ?gapcommit (F2, the keep-the-line bonus while boxed, a sliding scale per driver type - ai/tune.ts
  COMMIT_BOXED, the tools' COMMIT_RACER / COMMIT_SPEEDER dials): worse on every track measured.
## PASSED 11-22, THE RIG'S RESET

The default 11-22, its switch (?trailreset) deleted. Owner 11-22, option b: "articulated lorries
reset fully inside the road's edge, on the bend's line, ready to drive off". Was: the tractor put
down as any car (half on the edge, its nose turned back 5-15 deg) and its trailer straight behind
it - on a tight bend across the run-off. As built (game/rigreset.ts; ENGINE: RESETS): the tractor
along the road, its widest half 0.4 m inside the edge; the trailer's kingpin on the fifth wheel, its
axle group on the road's line one trailer wheelbase back from the pin, facing the pin; a spot whose
hitch passes 45 deg, or on a circuit with a trailer corner off the road, passed over by the reset's
free-spot search; circuits, stages and the endless roads' shoulder.

## PASSED 11-22, TUNNEL LAMPS (owner: "slats pass, tunnel lights pass")

The default 11-22, its switch (?tunnellamps) deleted, with render/coverlight.ts (the clip of a
car's light by the crossing it was in - what made Moanaco's headlights go at the tunnel's mouth).
Owner 11-22: "Tunnels shouldn't turn headlights on or off; surely it should be controlled with
LAYERING, not code". As built (ENGINE: A TUNNEL IN THE NIGHT LAYER): every tunnel cover (each
slat, a straight tunnel's underground stretch) a deck over the light map, traced by its longer
half (by its half length a 26 m slat was left off whenever its middle was off the map - the
flashing at the screen's edge); the tunnel's own lamps a pool in each gap from dusk; the night's
dark put back over every cover last, after every light and tint - nothing lit on a slat top,
indicators and hazards only in the gaps (owner on round184 / 186); GETAWAY STOCKHOLM's day shade
0.55 -> 0.3, and its slats' shade and shadow drawn under the cars, the slat over them (owner on
round188: "shaded or something over most of the slat" - the shadow had been painted onto the car
in the gap). Its slats were Moanaco's already (3.2 m, 1.4 m gap).

## PASSED 11-22, GETAWAY STOCKHOLM, KEEP RIGHT, POLICE BY SCENERY

The default 11-22, their switches (?stockholm, ?keepright, ?copmix) deleted. GETAWAY STOCKHOLM
is a scenery of the endless roads on all 5 road types, driven on the RIGHT; the police by
scenery (countryside 0.1, Deaf Valley 0.4, Stockholm 1, the heat-sent chases too). Its seabed
look is in the ground's palette on every level now (render/tilesPalette.ts: a few colours'
nearest entry moved - renderhash saved again). As built and measured:

- HIGHWAY: a city theme, Stockholm ("getaway"), beside Country and Deaf Valley (owner: yes -
     motorways, tunnels, bridges over water). OWNER 11-21 on the plan: the name GETAWAY STOCKHOLM;
     all 5 road types; tunnels SLATTED as Moanaco's; water NOT walled all the way (gaps, weak
     fences - you can go in); its own colder season numbers in the one weather system (snow banks
     only if the game has them); the existing cars reweighted, no new ones; the same police for now;
     blue signs; Worker C writes the silly signs, the owner approves; police and other speeders
     slightly up (numbers proposed, not set). Build order: (1) card, city stretches, buildings,
     noise walls, signs; (2) water and long bridges; (3) tunnels; (4) climate, traffic, police -
     each to the phone before the next. Drive on the left kept (foreman confirming).
     STEP 1 BUILT (Worker C 11-21) behind ?stockholm=1 (highway/city.ts, ENGINE: GETAWAY
     STOCKHOLM). MEASURED (tools/scratch/_citylots.mjs, node, the first city stretch 400-2100 m,
     3 seeds): share of each side that is a lot - motorway 64%, interstate 59%, dual 61%, walled
     48%, single lane 64% (the rest: slips / approaches / lay-bys 2-8%, the side road 0-17%, gaps
     and bends 16-37%); no building or noise wall on the road or any lane (0 of 576-776 checked
     per road type: a lot is laid once the side road along it is known); photos
     tools/scratch/_city-*-390x844 / 844x390, no page errors. The silly
     signs (presets.ts CITY_SIGNS) FOR THE OWNER TO APPROVE.
     OWNER 11-21 on step 1: "very boring and not varied enough. It needs more unique litter and
     scenery, varying road terrain, more tunnels and bridges etc. Like a city, much busier ...
     Currently it just seems like countryside"; reuse the systems. REWORKED (Worker C 11-21, ENGINE:
     GETAWAY STOCKHOLM): its own stretches on Deaf Valley's plan (city, tunnel, water, raised,
     cutting, a rare park); the ground raised / sunk by stretch (Deaf Valley's roadside hook);
     Moanaco's slats over its tunnels; the river's water both sides of its long bridges, fences
     with gaps, yachts; lots in four styles with parked cars and bins on every built-up stretch;
     its own litter. MEASURED (tools/scratch/_citylots.mjs, node, 400-6000 m, 3 seeds, every road
     type): lots on 61-77% of the city stretches' sides, 57-86% of a cutting's, raised's or
     tunnel's, none on the water; 0 buildings, noise walls or parked cars on the road or a lane
     (of 5,300-5,960 per road type); the desert's stretches the same after the plan was shared
     (8,110 points, 0 different). A window (1.55 km) holds 140-420 parked cars, 70-170 buildings,
     35 slats in a tunnel. Photos of each stretch at 390x844 and 844x390, no page errors. Frame
     time at real counts: on the PC. OWNER 11-21: the traffic stays as it is; "busier" means more
     bridges, tunnels and scenery - the city's bridges over the road at half the spacing (extras.ts
     CITY_BRIDGES): MEASURED (tools/scratch/_citybridges.mjs, 45 km) 0.42 -> 0.62 bridges or
     underpasses a km, with 0.29 tunnels and 0.27 long bridges over water a km. OWNER 11-21: the
     tunnels "dark AND DRY inside", the yachts SOLID, SAND under the water: DONE (citywater.ts: the
     slats' shade over their whole pitch, roof zones - no rain, the yachts moored, a sand zone under
     each water piece), measured on the PC (tools/scratch/_cityroof.mjs). c14 found the tunnels
     partly WET (seed 7: 23 of 44 points): the roofs counted from road distance 0, not the tunnel's
     first slat, and every 92 m a slat laid twice or not at all (two roundings at a span's ends) -
     FIXED: in a downpour 0 wet points in every tunnel lane both ways, 5 roads x 3 seeds; every
     slat laid once (60 / 39 / 33). OWNER on round177: "Okay,
     better Stockholm"; BUG "petrol stations that had water in them on the single track" - FIXED:
     the lay-bys (and their stations) were planned before the water existed and the slips and
     services tested the ground only where they started; now no lay-by, station, slip, services,
     junction or bridge is built off a closed stretch (cityplan.ts cityOpenSpan: the water, a
     tunnel, a cutting, an embankment - laybys.ts's plan, extras.ts isOpenGround over its window);
     tools/scratch/_citylots.mjs counts them (before / after on the PC). "I didn't see any slatted
     bridges or tunnels": the tunnels the likeliest stretch after the city, the city's blocks
     shorter (cityplan.ts KINDS), tunnels a km measured on the PC (_citybridges.mjs). AWAITING THE
     PHONE TEST.
     RIGHT-HAND DRIVING (owner 11-21: GO - keep right, overtake on the left; 3-4 rounds, the mirror
     test first). ROUND 1 BUILT (Worker C) behind ?keepright=1 (with ?stockholm=1): the road's world
     the MIRROR IMAGE of its left-hand twin (highway/road.ts HwState.hand: its points' x mirrored,
     every offset from the road turned - roadPose, roadFrame, locate, dress.ts pointAt, the racing
     line, the lane lines), so every rule in the road's terms holds as it is (keep to the nearside,
     the outside of a bend, slips off the nearside); fields.ts roomFor's normal and a bridge's skew
     and quarter turn turned too (found by the test); a car's indicator its own lamp side (the
     traffic's turned as it is set; the police heat's lane check turned back). MEASURED
     (tools/scratch/_mirror.mjs, node, the same seed built both ways): every road point, prop,
     barrier, zone, lane, water cover and street light the exact mirror (worst 2e-13 m, every turn
     mirrored) on all 5 road types for seed 4242 and on the motorway and single lane for seed 7;
     the dual, walled and interstate on seed 7 the same but near a sign board or a drivable
     bridge - their posts and footway are turned with the picture, not mirrored - where a lamp or
     an approach's end may stand a little differently (both worlds whole). ROUND 2 (started): the
     traffic driven both ways on the same dice (tools/scratch/_police.mjs PART=mirror, you carried
     along the offside lane at 130 km/h, 30 s): our way's traffic keeps the world's RIGHT on the
     right-hand road (world side +0.99, road side the same -0.99 as the left-hand's -1.00). Found
     and fixed: a kinematic car's drift yawed its nose and moved it on the unturned side
     (ai/trafficPhys.ts carryKinematic). The runs stay exact mirrors for 10 s, then part by the
     real-physics cars' rounding (sin of a mirrored heading is not the same to the last bit).
     THE RACERS (read, not yet run - laptop code only): their line frame is the world's (lateral
     from each line point's heading), the road frame's offsets a right-hand road's mirror - so the
     line's lanes are given turned (ai/roadLine.ts), the road view's lateral gap turned
     (driverTraffic.ts viewOf), and the single lane's keep-to-your-side cap worked in the road's
     terms and turned back (driverOncoming.ts ownSideCap; driverDrive.ts holds it with capLat: a
     lowest place on a right-hand road); the start fan works in the line frame (unchanged).
     THE POLICE (read): moving over, the yield lane, edging to the shoulder, the flash target,
     waiting spots and the wake all in the road's terms (mirrored); the chase driver reads by
     heading (the world's). ROUND 3 (read + photographed): the guard's reset onto our hard
     shoulder and the highway grid's columns in the road's terms; the walkthrough's STAY ON IT
     card says the RIGHT lane on a right-hand road (guide.ts). Photos tools/scratch/_cityrh-*
     (390x844, 844x390, ?keepright): our carriageway right of the median, our way's traffic
     going up on the right; the water drawn as water over its sand (art seabed: only with
     ?stockholm - every look's colours make the ground's palette, render/tilesPalette.ts, and its
     four moved Thruston's t14 picture (renderhash, bisected c15); when Stockholm passes, the
     palette changes on every level - renderhash saved again then). The racers'
     moving mirror and the switch-off proof run on the PC (c14). c14: the racers on their side
     only +0.32 of the time on the right-hand road (traffic +0.85; the left-hand -1.00), the runs
     apart from the first second. FOUND and FIXED (laptop, _police.mjs PART=mirror with a
     per-step trace): capLat turned no cap (Infinity) into a lowest place of Infinity - the
     racers steered into the outer wall; the start fan's middle-lane side by seed not turned
     (startFan.ts columnSide); and the oncoming cap's other readers (the side to go round, the
     oncoming car passed by, the gap picker's room: driverOncoming.ts withinCap / capRoom).
     MEASURED (20 s): the motorway's racers and traffic world side +1.00 (left-hand -1.00), the
     single lane's racers +0.83 (left-hand -0.70, overtaking in the other lane); the runs the
     exact mirror for 2 s, then apart from 1e-7 m after 3 physics steps (rounding), every
     decision the same until then. The 60 s run on the PC. NOT on the owner's link until racers
     and traffic read +0.99. AWAITING THE PHONE TEST.
     THE WATER'S MERGE BY 64 m SQUARE (?waterinc, for c13's ~1 s worst frame): DROPPED, not
     measurably better in the game (c14, PC CPU x4, 5 AI, traffic, 3 runs each: Stockholm's worst
     265-298 ms off, 276-305 on, medians alike; the ~1 s frame no longer seen with it off).

- POLICE BY SCENERY (owner 11-21: "too many police on the other levels" - countryside nearly none,
  Deaf Valley some, Stockholm the most, at today's level): BUILT (Worker C 11-21) behind
  ?copmix=1 (ENGINE: THE POLICE BY SCENERY). The shares of today's, the countryside 0.1, Deaf
  Valley 0.4, Stockholm 1 - OWNER 11-21: YES, and scale the heat-sent chases the same: DONE (a
  chaser due from behind is sent at the share), measured on the PC (tools/scratch/_police.mjs). MEASURED (tools/scratch/_police.mjs survey,
  8 km x 3 seeds x the motorway and the dual carriageway, police met within 150 m per 10 km, off ->
  on): at 95 km/h (legal) the countryside 9.0 -> 1.25, Deaf Valley 20.6 -> 5.6, Stockholm 13.5 ->
  14.8 (the same: noise); at 150 km/h (police due, heat and chases) the countryside 40.8 -> 7.5,
  Deaf Valley 38.5 -> 31.0, Stockholm 56.8 -> 45.6 (noise) - most met at speed are oncoming
  police and the chasers a driver's heat sends, which ?copmix does not scale (two Deaf Valley
  dual runs stalled early: its number is rough). AWAITING THE PHONE TEST.

## PASSED 11-21, THE ROLLING GREEN AND THE HIGHWAY FAN (owner: "Starts are good")

The default 11-21, their switches deleted:
- THE ROLLING GREEN (410bafc9, game/greenrelease.ts, ai/driverLane.ts startsNow): on a rolling start
  each AI keeps its formation place until its own release - a reaction after the green by skill
  (0.15 s at skill 1 .. 0.45 s at skill 0) and personality (quick / aggressive -0.05, steady /
  defensive +0.05), or for a share of drivers by risk (5 % + 10 % x risk) a jump 0.1-0.3 s before
  the green - from its seed; the race driver's start phase (keep the grid lane, room, go round)
  begins at its release. MEASURED before (tools/scratch/_rollgreen.mjs, 4 seeds): the start phase
  begun 10-11 s before the green on every oval and all spent there; every car gaining speed
  0.9-1.1 s after the green; Dieatona's order unchanged in 10 s in 3 of 4 seeds.
  MEASURED after (_rollgreen, 4 seeds, the first 15 s after the green, Naffcar / Stock Car /
  Dieatona / the motorway together): touches 157 -> 156, incidents 35 -> 29, pile-ups (5+ cars)
  9 -> 12, places changed by 15 s 131 -> 148 (Dieatona 14 -> 24).
- THE HIGHWAY FAN (0824ea76, ai/startFan.ts): no dodge plan or picked line kept while the start holds
  a car on the endless road; in its start phase it holds its formation lane unless a car truly
  slower (under 0.8 x its speed) is on it, then goes round only to its own column's side. MEASURED
  before (tools/scratch/_hwside.mjs, every switch off): the field slid into the one free lane at the
  green (its mean across -6.3 -> -7.8 m, spread 3.7 -> 8.2 m in 4 s), then weaved back.
  MEASURED after (_hwside, 4 seeds): the field's spread across the road 1 s after the green 5.4-6.2
  -> 3.6-3.7 m, 2 s after 6.2-8.0 -> 3.7-3.8 m (no slide into one lane); the motorway's touches in
  the first 15 s 3 -> 2 (_rollgreen).
PROOF (second PC, round176 with ?rollgreen and ?hwfan on -> this plain): worldhash --highway 20, simhash
and renderhash (Thruston, Brands, the highway) SAME.

## PASSED 11-21, TRAILHEAL, CABGLASS, LAMPFLASH, DASHPHASE (owner: "lorries are good, both fixes", "flicker pass too", the Deaf Valley markings)

The default 11-21, their switches deleted (RESET - and RESTART, owner 11-21: "like every other
vehicle" - mends the trailer: MEASURED with the pass, tools/scratch/_trailheal.mjs, the trailer
all zeros after RESET on Thruston and the Lab and after RESTART; the highway's lane dashes laid by
the road's distance; lorries, vans and buses show
their own side windows when rolled; the lamps' flicker on the sim clock and its flashes):
- OWNER BUG 11-21 "Resetting doesn't heal the trailer for the truck" - FOUND + BUILT (Worker C)
  behind ?trailheal=1: RESET (game/session.ts doReset) mended only the tractor (damage.ts repair:
  dents, crush, lost parts, glass, suspension, wheels, tyres, hanging parts; the bill kept); the
  trailer is a car of its own and was never mended. Now it is mended the same way. MEASURED
  (tools/scratch/_trailheal.mjs, the same damage on both, R): off the trailer kept all of it
  (dents 2.20, 3 parts off, a wheel off, 1.8 tyres flat), on all zeros as the tractor, on Thruston
  and the Lab; photos before / after. RESTART has the same gap (the trailer keeps its damage, the
  tractor is mended) - not changed: an owner question. PASSED 11-21.
- OWNER BUG 11-21 "Lorry cab rolled has no windows? ... Lorries should have side windows like real
  life" - FOUND + BUILT (Worker C) behind ?cabglass=1. THE CAUSE: not the paint - a rolled car's
  side picture (render/carprofile.ts paintSideProfile) has ONE glass band from the waist to the
  roof line, made for cars; the Scanyah's band was its length's last 5 % (the windscreen's rake),
  so its cab's side was all paint; the vans' bands ran up to the roof (windows over 1 m tall), the
  school bus's was one pillarless strip and the Routemaster's one band over both decks. THE FIX:
  each lorry, truck, van and bus has its own side windows (EST from photos): the Scanyah's door
  window high on the cab and the screen's edge; each Transfit's cab door window and screen edge;
  the trophy truck's door window; the farm tractor's tall cab glass round its B-pillar; the school
  bus's ten bays and driver's window; the Routemaster's six upper and five lower bays and the
  half-cab's window. MEASURED (tools/scratch/_cabglass.mjs: a REAL roll - roll.ts startRoll on a
  sideways slide, as a side impact starts it - on Deaf Valley's road, paused on its side): all 9
  on their side at 844x390 and 390x844, by day and at night (the trophy truck landed on its roof
  at 844x390 night in 6 tries), photos and close-ups tools/scratch/cabglass/, the Scanyah, the
  buses and the trophy truck off too; no page errors. partcheck (CABGLASS=1): all 18 kinds OK.
  The Defender keeps the car band (a 4x4's, as the cars). PASSED 11-21.
- FLASHING: racers may flash a car blocking them (traffic or a racer). Traffic flashed moves
  over; flashed too much (a chance) it gets mad and chases whoever flashed it (an AI or the
  player). Racers never get mad or move for a flash, but may flash in races. Flashing works only
  with working headlights; dead lamps cannot. OWNER 11-21: the PLAYER flashes with the existing
  lights switch (on / off rapidly) - no new button; damaged FLICKERING lamps act as a flash all the
  time (they annoy the traffic ahead). OWNER 11-21 on the plan: the flicker as it is (3-8 s after
  a hit, then it settles), on the sim clock; it counts as flashing; NO single-flash anger (3
  strikes only); three flickers anger as three flashes; the racers' flicker flashes traffic too
  and a car angered by a racer chases that racer; racers never get mad.
  BUILT (Worker C 11-21) behind ?lampflash=1 (physics/lampsim.ts, game/flashes.ts, ENGINE:
  FLASHING THE TRAFFIC; the walkthrough's FLASH THEM card on the highway rules). MEASURED
  (tools/scratch/_lampflash.mjs, the motorway, autopilot 100 km/h, a car put 35 m ahead):
  a RACER's corner hit to 0.25 - its lamp flickered ~5 s, the car ahead got 2 flashes, the
  third made it angry at that racer inside 3 s, and it closed 33 -> 3-4 m on the racer over
  the next 9 s; no racer ever angry. YOUR corner hit (twice): the lamp flickered ~3 s and
  settled dead once, steady once; the car ahead got 2 flashes and moved over (half do) before
  a third. Headlights smashed (0.4): a hand flash reached no one (whole: 1). The FLASH THEM card
  photographed at 390x844 and 844x390 (fits, points at LIGHTS). A flicker of 2.4 s or more is 3
  flashes: a car ahead that stays in your lane through it gets angry. PASSED 11-21.

- OWNER BUG 11-21 "Road markings skipping about on the highway level Devils" (Deaf Valley: no level
  is named Devil; its sign DEVIL'S GOLF CORSE) - FOUND + BUILT (Worker C) behind ?dashphase=1. THE
  CAUSE: the lane dashes are painted into ground tiles that are kept (render/tiles.ts) with the
  canvas dash pattern, which runs along the stroked line's own length from the road window's first
  point (phased by sub.sBase). A lane line off the centre is longer or shorter than the road on a
  bend, so each time the window drops road behind, a spot's dashes move along the line; tiles
  painted before and after a move do not line up. Every endless road with lanes off the centre
  (the countryside the same), not the single lane (its one dashed line is the centre line).
  MEASURED (tools/scratch/_dashphase.mjs, in node, 6 km): a spot's dash phase moved per window move
  (every ~300 m) motorway 2.37 m median, p95 4.28 m (of the 9 m pattern); interstate 1.93 / 4.09
  m; single lane 0. THE FIX (render/lanedash.ts): each dash laid where the road's absolute distance
  is in the first 3 m of each 9 m - a dash start's world spot moved 0.000 m between windows
  (motorway 476, interstate 738 checks). Looks the same (photos _canyondashoff / on). AWAITING THE
  PHONE TEST.

## PASSED 11-21, LABSTART AND GRIDPOS (owner: ?labstart and ?gridpos passed)

The default 11-21, their switches deleted (the Lab's one start spot in the open lane; the grid's
place shown from the start):
- FOUND (Worker C 11-21, the rig's reset check): (a) the trailer of a reset rig on an AI - FIXED,
  passed with the trailer (TODO-DONE); (b) the Lab's spawn has a street light 2.3 m ahead and 1.3 m right of it: the 2.55 m
  tractor stands against it and cannot drive straight out (any car narrower than ~2.5 m clears it).
  tools/scratch/_rigreset.mjs. OWNER 11-21: "move the general start position for all vehicles" -
  BUILT behind ?labstart=1 (world/labstart.ts): the start spot (and its painted box) moved to the
  middle of the lane between the two rows of lights (-36, 34; 7 m to each row, 10 m to the lights
  along it), facing down the open lane. MEASURED (tools/scratch/_labstartshot.mjs, 5 s flat out,
  off / on): the hatch 54.6 / 54.2 m, the bus 24.4 / 24.4 m, the towing Scanyah 4.3 m and stuck
  against the light / 7.5 m and moving (11 km/h: the 1-2 hunting without ?boxhold); no hits. The Lab
  tools run (_partsoff, _armzoom, partcheck, balecheck, blendcheck). PASSED 11-21.
- FOUND + BUILT (Worker C 11-21) behind ?gridpos=1: BEFORE THE RACE'S FIRST STEP every car on a
  circuit's grid read P1 on the lap panel - the restart sets game.position = 1 and the running order
  (game/order.ts stepOrder) first runs when the race steps (the first key / tap). Now the place shown
  until then is your grid slot's (game/session.ts showGridPlace). MEASURED (tools/scratch/
  _gridplace.mjs, Thruston, 5 AI, each of the 6 slots): off P1 at every slot, on P1-P6 = the slot's
  real place; once the race steps both read the real place (the order was never wrong after that).
  Also MEASURED (the same tool, 5 AI, each slot): Naffcar's rolling start and Knobhill RX the
  same - off P1 everywhere, on the slot's place. The HIGHWAY's rolling start shows the same P1 at
  every slot before the first step: now covered too (foreman 11-21: the same bug).
  A stage: left out by the code (LEVEL.stage). PASSED 11-21.

## PASSED 11-21, THE TRAILER, BOXHOLD, GRIDLEN (owner: round168 passed)

The default 11-21, their switches deleted (the Scanyah tows the half-loaded curtainsider unless the
garage's TRAILER row says WITHOUT):
  - WORKER A (paused): the Scanyah trailer joint - WIP worker/joint 020b0d07, works; left: the
  trailer's own parts, test entry, night check. OWNER 11-17: no drips; the truck stays slow but its
  box must stop hunting 1-2; the GRID gives each vehicle a slot as long as it is (a rig ~20 m, at
  the back of a mixed grid), a solo start slides back to a spot with the rig's length clear; the
  GARAGE gets a TRAILER row for tractor units: WITHOUT, or the CURTAINSIDER HALF-FULL only (no load
  chooser). Later trailer types: a flatbed with visible cargo first (owner: "I don't mind").
  THE TRAILER'S OWN PARTS + ITS LAMPS (Worker C 11-21, rebased on round166 as worker/c-trailer):
  a curtain section each side front and back, the twin rear doors, the under-run bar (no bumper
  at its nose), its mudguards - no glass, engine, exhaust, mirrors or front wheels; thrown from where
  they sit, drawn lying flat, its load's pallets / its floor under a lost panel (carbits.ts towed,
  render/carparts.ts, render/underskin.ts). tools/partcheck.mjs walks it: panel 4, bumper 1, boot
  2, strut 2, wishbone 2. NIGHT CHECK: it was dark at night while the tractor's tail lamps glowed
  under its nose - now it carries the rig's rear lamps (render/riglamps.ts), dark once the pin
  breaks. Photos: tools/scratch/_trailershot.mjs parts, partsnight, nightlit.
  THE GARAGE'S TRAILER ROW (Worker C 11-21): for the tractor unit only, TRAILER · CURTAINSIDER ·
  HALF-FULL (the first, the default) or WITHOUT, kept per tractor in the profile and read at the
  launch (physics/trailer.ts chooseTrailer; menu/garage.ts addTrailerRow). tools/scratch/
  _garagetrailer.mjs (the real menus, both sizes): WITHOUT -> no trailer, CURTAINSIDER -> hitched.
  GRID SLOTS BY LENGTH BUILT (Worker C 11-21) behind ?gridlen=1 (game/gridlen.ts): each slot keeps
  9 m clear behind the tail of the car two slots ahead (its column) - two 5 m cars: the old 14 m,
  so a grid of cars is unchanged - a towing rig (~17.3 m tractor nose to trailer tail) takes the
  last slot, a solo rig slides back along the road to a spot clear for its trailer (barriers,
  solids). MEASURED (tools/scratch/_gridlen.mjs, Thruston 5 AI): the rig - bodies closer than 1 m
  off 1 (the trailer over an AI), on 0, you 37.5 m back (last); the school bus with 5 buses - the
  column gaps 15 -> 21 m, 0 close either way; the hatch - the same slots off and on (0, 7.5, 15,
  21, 28.5, 36 m back); the Lab alone - the trailer clear off and on (the tractor's box met the
  start posts: slid 1 m). The highway's 2-wide grid unchanged.
  THE BOX HUNTING BUILT (Worker C 11-21) behind ?boxhold=1 (owner: one rule for every auto box):
  in 1st the launch slip and the twin rear wheels' spin took the Scanyah to its 1,900 rpm upshift
  at 0.5-0.9 km/h, 2nd fell to its road revs (690-820) under the 1,100 downshift and it dropped
  back, every ~0.7 s. Now an upshift waits until the next gear's road revs reach its downshift rpm
  (physics/powertrain.ts lowHoldsGear, low range's 1.3 margin kept). MEASURED (tools/scratch/
  _boxhunt.mjs, from rest, 30 s): 2 -> 1 drops alone flat 3 -> 0, up 4 % 10 -> 0; towing flat 4 ->
  0, up 4 % 32 -> 0 (6.9 -> 56.4 km/h at 30 s); towing flat full throttle 72.3 -> 77.7 km/h at 30
  s. Every car (45, full throttle from rest): only the Scanyah's shifts change; tools/carstats.mjs
  every car's numbers the same. (A 1.3 margin everywhere held the gear for good on 14 cars - the
  track car topped out at 116 km/h - so the normal range takes 1.0.)
- THE RIG'S RESET: a RESET of the towing rig put the tractor on a
  spot free of cars, but its trailer, lined up 14 m behind, could land on an AI (Thruston, 3 AI,
  ?gridlen on: 2 of 2 resets) - FIXED behind ?trailer (game/resetspot.ts firstFree tests the
  trailer's box too): 0 of 6 (mid-race, after a jack-knife, by the barrier at the tightest bend,
  with the pin broken - re-hitched), the trailer in line (hitch 1-2.4 deg, gap under 0.1 cm), on
  no car, clear of barriers; at a tight bend it lies straight behind, over the run-off.

## PASSED 11-21, FPS ROW, MARKS, BLIGHTY, THE FLAG (owner: ?fpshud, ?marksage, ?blighty,
?flagfix passed)

The default 11-21, their switches deleted:
- THE FPS ROW (the owner's list of 11-21, item 13):
  BUILT (Worker C 11-21) behind ?fpshud=1 (hud/fpstoggle.ts; game/menuflow.ts hudActions): an
  FPS row in the pause menu's HUD list, on / off, kept on the device (localStorage
  carsim.hud.fps); until it is set the counter shows as before (TEST MODE). MEASURED
  (tools/scratch/_fpshud.mjs, the real menu and pause menu, 844x390 and 390x844): the row reads
  FPS · ON -> OFF -> ON, the panel gone and back, stored 0 / 1, no page errors. Not covered: a
  non-TEST-MODE race (STORY is locked).
- TYRE MARKS KEPT WHOLE ON BIG LEVELS (bug 4):
  FOUND + BUILT (Worker C 11-21) behind ?marksage=1: on the 41 levels bigger than the marks layer
  (marks.ts MARK_EXTENT 302 m) its window followed the player and wiped each strip of ground that
  left it - marks ~300 m behind were cut along a straight line. Now a big level's marks go in
  256 px tiles (61 m, the same 4.2 px/m strokes) made where a mark is laid (marktiles.ts),
  never wiped by a move; a tile goes when the aged fade has cleared it, at most 104 held (the old
  layer's 26 MB, which is freed), the oldest tile fading out first over the cap. MEASURED
  (tools/scratch/_marksage.mjs, a 20 m skid, the window moved 500 m away and back): Spa off 3644
  -> 110 px of skid left, on 3382 -> 3224; the Nordschlep (390x844) off 4997 -> 295, on 5674 ->
  5788; the fade still clears it (on: 120 s faint, 160 s gone); canvases 100 -> 79 MB (Spa).
  Tiles by the lap (_marksize.mjs): Spa 122, Le Manky 256, the Nordschlep 383.
  PC (round 11-21, 19 AI, 150 s, tools/scratch/_marksrate.mjs): tiles live at most 61 (Spa), 57
  (the Nordschlep), 60 (Le Manky), 43 (Pembreezy RX) of the 104 cap; a stroke list for the fade's
  154 s would have held 80 000-377 000 strokes. Switch off SAME (simhash; renderhash thruston,
  sillystone).
- BLIGHTY PARK:
  BLIGHTY PARK BUILT (Worker B 11-16, finished by Worker C 11-21) behind ?blighty=1: Blighty Park
  RX at full size (1429 m, 323 m gravel: the gravel loop INVENTED - no map of the real course - and
  NO JOKER, none shown anywhere) and the Outer circuit at half size (1156 m, all tarmac), one map
  download (world/levels/blightyrx-venue.ts, blighty-venue.ts). The RX at the house minR 10 (owner
  11-21: the track is not changed to suit the AI; the AI is tuned to drive it): its north hairpin
  reads 9.5 m over 8 m (8.9 m through points 3 apart), lap 1429 m; the AI's occasional run wide
  there goes to the AI tune. MEASURED: barriercheck all OK and venueaudit "nothing overlaps" on
  both, propcheck OK; aidrivecheck (blightyrx) real rx-super 52.7 s, hatch-fwd 59.4 s, 0 m off,
  realish 0.4 / 0.2 m off. Photos
  (tools/scratch/_pbzshots.mjs, both sizes + overview) and menu thumbnails.
- THE CHEQUERED FLAG AT EVERY FINISH (bug 3; passed with them):
  FOUND + BUILT (Worker C 11-21) behind ?flagfix=1: hud/overlays.ts drawHudFlag counted the flags
  it had shown for the whole page and reset only when there was no race flow - but a new race
  makes its flow in the same step (game/session.ts startFlow), so after the first finish the
  next race's flag was never new: NO FLAG ON ANY RACE AFTER THE FIRST in a session (a restart,
  another track, a win, the highway). Now the count is kept per flow (flagsShown). MEASURED
  (tools/scratch/_flagrun.mjs, one page, the real menus, 3 laps, 5 AI, a photo every 0.2 s
  from the line; the flag's white cloth share of the screen's middle band):
  off - race 1 (Thruston, P3) peak 15.7 %, race 2 (RESTART, P4) 0.4 %, race 3 (TRACK SELECT, Castle
  Kum, a WIN) 1.4 %: no flag; on - 15.5 % (P4), 15.4 % (RESTART, P3), 16.0 % (Castle Kum, P3).
  The highway (tools/scratch/_flaghw.mjs, two solo 5 KM runs in one page): off run 2 0.2 %, on
  15.9 %.
  The results come up 1.4-1.6 s after the line, after the 1.5 s sweep (not covering it).

## PASSED 11-21, RESET CLEAN AND LAMPS (owner: ?resetclean and ?lamps passed)

The default 11-21, their switches deleted (the owner's list of 11-21, bugs 1 + 2 and 5):
- RESET CLEAN (bugs 1 + 2, RESET STUCK / RESET ROLLED):
  1 + 2 FOUND (Worker B 11-21): a hard side impact queues a roll trigger (car._sideKick, damage.ts)
  that roll.ts tripCheck reads only while the car is on its wheels; one queued DURING a roll stayed
  pending, and reset() left it - the first step after the reset rolled the car again with the
  kick's sideways speed (ending on its side: stuck). BUILT behind ?resetclean=1 (vehicle.ts reset ->
  roll.ts clearPendingRoll: the kick, a barrier ride, the air time, the trip cell, the tip's pull;
  game/session.ts doReset snaps the camera on the joker / shoulder / circuit paths too). MEASURED
  (tools/scratch/_resetcheck.mjs, the real game, REPEAT=6: 57 resets after a crash, a roll or a
  slide at Thruston, Knobhill and Croughed RX): off, 3 rolled again or overturned after the reset
  (all at Thruston), on 0; the slow pull-aways left were on mud / sand / gravel (the loose-ground
  case the owner calls fine).
- EACH VEHICLE'S OWN HEADLIGHTS (bug 5, HEADLIGHT GLOW):
  FOUND + BUILT (Worker B 11-21) behind ?lamps=1: render/light.ts drawBeams started every beam
  1.8 m ahead of the car's centre at +-0.7 m (the bonnet lit on a 4 m car, the cab on the van, 2.4 m
  inside the bus); now from the nose at the car's own lamps, a reach and spread by kind
  (render/lamptypes.ts). Photos (tools/scratch/_lampshots.mjs, night, before / after, both sizes):
  the hatch's bonnet, the van's cab and the bus dark behind their lamps.

## PASSED 11-17, THE TRACTOR AND THE TWO-WHEEL STATE (owner: ?tipping and the ?scanyah tractor passed)

The default 11-17, their switches deleted:
- THE TWO-WHEEL STATE (95526f44; physics/tip.ts): a car may lift onto its two outside wheels before
  it rolls - its sideways pull (smoothed over the body's 0.25 s roll lag) against gravity times its
  static stability, less a roll compliance for a tall vehicle only (CG over 0.6 m; owner: "just tall
  vehicles for now"); steering into it or lifting off brings it down; on two wheels its axles lose up
  to 15 % of their grip; a dice trip on loose ground lifts first. The AI and the traffic's drivers
  save it (the steering to 30 %, off the throttle). No notice: the rolled-body frames show it.
  MEASURED (tools/scratch/_tipcheck.mjs, full lock 4 s on warm race tarmac at 30-80 km/h): only the
  buses lift - the Routemonster at 40 km/h (1.1 deg, down), the school bus at 60 (4.0 deg) and 80
  (9.8 deg), down again; with the save 0.2-0.3 deg. _tiptrip.mjs (200 trips across gravel, over /
  down): at 60 km/h the Golf 189 / 11, the 3 Series 189 / 11, the Strange Rover 190 / 6, the S1
  198 / 1, the Routemonster 200 / 0; at 40 the Golf 174 / 26. Cost 0.016 us a call on four wheels.
- THE SCANYAH R-SERIES (977c41fc; a Scania R 450 4x2 tractor unit; ROAD / Truck, now in the garage;
  NOT in the traffic): measured top 90 km/h (the UK lorry limiter), 100-0 54.0 m, grip 0.81 g. Its
  own parts (a cab door a side, the black steel bumper, the big mirrors, the stack), shaded. Its
  trailer (the pin joint) follows behind its own ?trailer.
PROOF (second PC, old with the switches on -> this plain): follows.
## PASSED 11-17, MORE DAMAGE 2 AND MARK TRACK (owner: ?dmgmore2 and ?marktrack passed, for itch)

The default 11-17, the switches deleted with their old paths: the exhaust and a torn bumper's piece
left HANGING and dragging until they drop (the hanging exhaust the car's own exhaust drawing, the
owner's; world/hanging.ts), the steam and the leaks from the real radiator and sump, the sump's crack
by the hit's size, a later crack widening a leak (physics/leakplaces.ts, engineheat.ts; the old
random 60-120 s sump and the 0.3x reopen gone), and the rear-right skid mark at the rear track
(marks.ts). PROOF: round161 WITH ?dmgmore2=1&marktrack=1 against this plain - see the commit. The
records as built:
MORE DAMAGE 2 (?dmgmore2=1, FIX.dmgmore2; testlist 'dmgmore2'), the owner's damage items 4 and 3.
HANGING PARTS (item 4; owner's answers 11-17: the exhaust hangs by a chance by the damage, about half
overall, and drags a random 100-400 m; a hanging bumper falls off by itself by distance and damage;
the Tesla and open cars as they are): world/hanging.ts. A hit that would throw the exhaust leaves it
hanging HANG_FROM 1.55 less the hit's size of the time (0.2-0.8; a roll's impact as 0.75) - gone from
the sprite, drawn under the body with its tailpipes 0.35 m behind the tail (render/hanging.ts), its
end SPARKING on hard ground over 2 m/s (render/particles.ts emitHangingDrag) - and it drops after a
random 100-400 m of the car's travel (thrown as before), or at the next hit on the tail. A torn bumper
that leaves a piece hanging (world/torn.ts partHangs, shared now with render/torncut.ts) drags 100-400
m x (1 - 0.5 x its end's damage), shedding PAINT CHIPS from its end (no sparks), then the piece drops
('drop:bumper:<c>' in partLost: render/carparts.ts no longer draws it). MEASURED
(tools/scratch/_hangcount.mjs, 200 crashes a car - a rear and a front hit of 10-28 m/s - then driven
at 15 m/s, RANDOM_SEED 1): exhausts left hanging / thrown, hatch-fwd 25 / 18, saloon-rwd 21 / 35,
estate-4x4 28 / 21 (74 / 74 pooled: a half); no exhaust hangs on an open car (track-rwd: 0) or the Tesla (none to throw); each dragged 104-400 m (means 231-249) before it
dropped; bumper pieces 196-206 a car, dragged 51-324 m (means 143-153). The switch off: no hanging.
FIXED while building it: a rear hit's second corner knocked off the exhaust the same hit had just
left hanging (0 m drags); a part left hanging that step is not knocked. Photos
(tools/scratch/_hangshots.mjs: the hatch and the saloon on the Test Track): the sparks behind the
tail, the bumper's piece and its chips; no page errors. PASSED 11-17.
STEAM AND LEAKS (item 3; owner's answers 11-17: oil by the hit's size, later hits widen by their
size, the radiator too; puddles under the real radiator and sump; denser steam when exposed):
physics/leakplaces.ts gives each car's radiator (carbits.ts: nose, tail - the Sport quattro S1 -
or sides, mid-engined) and sump (under its engine); the water lands under the radiator and the
oil under the sump (physics/engineheat.ts stepLeaks: they were 0.3 and 0.15 of the length ahead
for every car); the steam rises from the radiator (render/enginesmoke.ts emitSteam: it came off a
fixed point at the nose), x1.5 when the panel over it is lost (isRadiatorExposed), and the hot
engine's smoke off the engine. The SUMP cracks by the hit's size (120 s to drain from a 0.35 hit
down to 60 s from 0.8; a roll as 0.5; it was a random 60-120 s), and a later crack, radiator or
sump, WIDENS a leaking one by its own rate (each at most 1/30 a second). MEASURED
(tools/scratch/_leaks.mjs: a front hit, then a second of 0.4; off -> on): water after a 0.35 hit 74
-> 74 s, + the 0.4 hit 49 -> 34 s; after 0.6: 40 -> 40, then 34 -> 30; oil after 0.35: 60 -> 120 s,
then 60 -> 57; after 0.8: 60 -> 60, then 60 -> 39. Where they land, parked (m ahead of the middle,
1.5 m cells): the hatch water +2.25, oil +0.75; the S1 water -2.25 (its tail), oil +0.75; the
Huracan water +2.25, oil -0.75 (its mid engine); off: every car's in the same cell, +0.75. Visible
drips in the plan: left out - under the body they cannot be seen; the trail is the wet and oil
cells. Photos (tools/scratch/_steamshots.mjs: the hatch, the S1, the Huracan, panel on and off):
the steam off the nose, the S1's tail, denser with the panel gone; no page errors. PASSED 11-17.
MARK TRACK (?marktrack=1, owner 11-17: fix it, its own switch): marks.ts listWheels laid the rear-right
wheel's mark at the FRONT track; it now uses the rear one (spec.trackR) - only the Routemonster and
the Skool Bus have their own (2.05 front / 1.80 and 1.85 rear: 0.125 and 0.10 m in). PASSED 11-17.

## PASSED 11-17, THE PASS BATCH 4 (owner: the Skool Bus, the E36 Peak and the Transfit Custom passed)

The default 11-17, their switches deleted:
- THE FJORD TRANSFIT CUSTOM (42ec380a; Ford Transit Custom L1 H1, 2012-23; ROAD / Van): measured top
  158 km/h, 0-100 13.4 s, 100-0 50.8 m, grip 0.86 g. The vans' 2.4 of the traffic four ways - the
  Custom 40 (SMMT: the UK's best-selling van), the MWB 25, the SWB 20, the LWB 15 (EST);
  tools/scratch/_trafficmix.mjs (200 000 draws, plain): the Custom 6.5 %, the MWB 4.0, the SWB 3.2,
  the LWB 2.4 (16.1 % the vans). Its own parts (two cab doors, the nearside slide, the twin rear
  doors), shaded.
- THE BMV E36 PEAK (464fa203; BimmerWorld's Pikes Peak E36, the "Bergsteiger", ~1,000 hp) and its
  HILL CLIMB class (Unlimited), now always listed: measured top 268 km/h, 0-100 3.5 s, 100-0 38.0 m,
  grip 1.54 g. Its own parts, shaded.
- THE SKOOL BUS (a6a86010; an IC Bus CE school bus; ROAD / Bus): measured top 102 km/h, 0-100 55.3 s,
  100-0 54.4 m, grip 0.65 g. In the traffic rare (0.02: ~1 in 750 in its hours) and only on the school
  runs by the game's clock (07:30-09:00, 14:45-16:30; not on the clock week's days 5-6; never with
  the clock off - tools/scratch/_schoolruns.mjs), in its own yellow (OWN_PAINT, with the
  Routemonster's London red). Its own parts, shaded.
PROOF (second PC, old with the switches on -> this plain): follows.

## PASSED 11-17, MORE DAMAGE (owner: ?dmgmore passed - the rolled cars, the dragging, the 3 px hot end)

The default 11-17, the switch deleted: a rolled closed car's underside as it is, snapped where a
wheel was torn off; a front wheel's track rod thrown; a roll tears off only the wheels on the face
that hits; a torn-off corner drags its snapped arm or subframe (sparks, score, dig and dirt from
there, a pull by what drags). PROOF: round155 WITH ?dmgmore=1 against this plain - see the commit.
The records as built:
MORE DAMAGE (?dmgmore=1, FIX.dmgmore; testlist 'dmgmore'), the owner's damage items one by one.
ROLLED CARS (owner's damage item 5, plan approved 11-16; moved behind ?dmgmore 11-17 when
?underskin passed): the UNDERSIDE a rolled car
shows is what is really there (render/carprofile.ts underCorner, painted once per damage step in
render/rollbody.ts paintsOf): each corner's subframe rail, its wishbone's arms, a driven wheel's
drive shaft from the middle (only driven axles: the bar across every axle gone), a front's track
rod; a wheel torn off leaves them snapped as the upright car draws them (the arms 0.6 / 0.3 of the
way, the shaft's and rod's stubs when they went, a strut's tower hole). A FRONT wheel torn off takes
its TRACK ROD (world/debris.ts SUSP_ROD, thrown as a 'rod' - render/carparts.ts flatRod - and drawn
as a stub at the rack on the upright corner, render/carcorners.ts drawSnappedCorner). Rolling tears
off only the wheels on the face that meets the ground (physics/openwheel.ts rollCorners): a side's
two; back on its wheels the LANDING side's two (roll.ts now passes the side it came off); on its roof
none on a closed car (in the air), all four on an open car (they stand proud). MEASURED
(tools/scratch/_rollthrow.mjs, 300 rolls a car, RANDOM_SEED 1, off -> on): wheels torn off on the
roof, hatch-fwd 22 -> 0, saloon-rwd 16 -> 0, track-rwd (open) 91 -> 94; back on the wheels 9 -> 4,
23 -> 9, 18 -> 3, each on the landing side (4/4, 9/9, 3/3; off: 5/9, 10/23, 12/18); on a side 39 ->
56, 36 -> 44, 220 -> 212 (the draws part ways); track rods thrown 0 -> 40, 29, 151. Photos
(tools/scratch/_rollunder.mjs, _underpic.mjs): no page errors. PASSED 11-17.
DRAGGING (owner's damage item 2, plan approved 11-16: "more drag, more pull"; the dirt spray yes):
a corner whose wheel was torn off touches the road where the car shows it - its snapped arm's
end, or its subframe's with the wishbone gone (world/debris.ts dragReach, the upright drawing's
SNAP_SHAREs) - so its sparks, its score on hard ground and its dig on soft ground come from there
(world/metalscrape.ts touchPoint, marks.ts markAcross, render/particles.ts wheelPlace), not from
the empty hub's place; on soft ground it throws its ground's spray (dragSpray, particles
emitDragDirt: 30 puffs a second at 15 m/s+); on hard ground the snapped end glows while it sparks
(render/carcorners.ts drawSnappedCorner, 3 px: owner "only a tiny bit bigger"). The PULL by what drags (damage.ts sideDrag,
debris.ts dragPull): the snapped arm 0.7 of the old lost-wheel toe, the subframe 1.4 (the owner's
numbers). MEASURED (_drift.mjs: 60 km/h on tarmac, a wheel torn off, 3 s hands off; off -> arm ->
subframe): hatch-fwd front 12.8 -> 9.0 -> 17.7 deg (5.4 -> 3.8 -> 7.5 m sideways), rear 33.3 ->
23.8 -> 44.0 deg; saloon-rwd front 12.7 -> 9.0 -> 17.7, rear 31.3 -> 22.2 -> 44.5; the switch off
unchanged. tools/scratch/_dragshots.mjs (Test Track, tarmac and grass, 844x390 and 390x844): the
sparks off the torn corners, the dig on grass; no page errors. PASSED 11-17.

## PASSED 11-17, LOW RANGE (owner: "Low gear works perfectly as is")

The default 11-17, its switch deleted: every car with a two-speed transfer box (the Defunder 110,
the Strange Rover) has its low range and its lever; LOW_GRIP stays 1.3 and traction control as it
is (the Defunder up steep sand feathers the throttle). PROOF: round150 WITH ?lowrange=1 against
this plain - see the commit. The record as built:
LOW RANGE (the Defunder 110's LT230 x3.320/1.211 = 2.742, the Strange Rover L322's x2.69; not
    the trophy truck): BUILT behind ?lowrange=1 (physics/lowrange.ts; the lever hud/lowlever.ts
    left of the speedo, HI top half / LO bottom half, 48 x 96, never hidden, a refused pull - 10
    km/h or more - an amber slot and STOP for 1 s; the walkthrough card guide.ts RULES.lowrange the
    first time such a car is driven). In LO the final drive x the ratio (powertrain.ts), the auto
    box holds an upshift the road speed cannot hold (lowHoldsGear: it hunted 2nd-3rd every second
    up a 1 in 3 slope), and the driven wheels' traction grip x LOW_GRIP 1.3 (owner: "turn grip up
    slightly when it's in low range ... to simulate the effect", then "about realistic": 1.3, a
    slow crawl up loose sand). The AI takes LO bogged on loose ground or slow on a climb of 1 in
    3+, HI again on firm gentle ground. MEASURED (tools/scratch/_lowrange.mjs, 10 s flat out from
    rest, HIGH -> LOW, m): Defunder: thick mud 41 -> 71, mud 94 -> 112, sand 77 -> 93, 1 in 3.3
    dirt 41 -> 74, 1 in 2.2 gravel 15 -> 61, 1 in 2.2 tarmac 47 -> 67, 1 in 2.2 dirt -14 -> 38;
    Strange Rover: 1 in 3.3 sand 44 -> 26 (16 km/h), mud 0 -> 16, 1 in 2.2 tarmac 48 -> 107,
    gravel 41 -> 98, dirt 48 -> 83; top speed in LO 74 / 109 km/h (HI 141 / 193). OPEN: the
    Defunder up 1 in 3.3 SAND, stuck in HI and LO flat out (wheels spinning ~3 m/s past their
    peak, TCS at 0.39); in LO it climbs at 0.3 throttle (20 m in 10 s). Awaiting the phone test.

## PASSED 11-16, THE PASS BATCH 3 (owner: corolla, reversefix, f1menu, r13, ibiza, a4avant passed)

The default 11-16, their switches deleted:
- THE TOYOTER COROLLA BTCC (36af5616; Toyota Corolla GR Sport, NGTC, Gazoo Racing UK; TOURING /
  BTCC): always in the roster. Measured (laptop): top 249 km/h, 0-100 4.5 s, 100-0 46.6 m (no
  ABS), grip 1.39 g (the Civvic 249, 4.7, 46.5, 1.39). Its own parts and shading from the start.
- REVERSE AS IN LIFE (ed00b24b): traction control works going backwards; the 20 km/h reverse cap
  holds - the drive fades by the driven wheels' speed across 4 % about the cap (physics/loads.ts
  reverseCap; it was cut by road speed, so spinning wheels carried cars to 23-32 km/h).
  tools/scratch/_reverse.mjs, floored reverse from rest: the Tesla 30.3 -> 20.2 km/h, the 3 Series
  25.0 -> 20.1, the Huracan 23.3 -> 20.2, the Golf 25.4 -> 20.1; the peak slip 8.2 -> 2.7 m/s (the
  Tesla, aids on). tools/reversecheck.mjs OK.
- F1 vs WORLD CIRCUITS in the menu (layout A): the six Grand Prix calendar circuits under their
  own type card, F1 CIRCUITS (world/levels/category.ts F1_LISTED); WORLD CIRCUITS the rest
  (endurance, GT, mountain).
- THE REBELION R13 (2208bf79; Rebellion's 2018-20 non-hybrid LMP1; PROTOTYPE / LMP1, the type now
  always listed): measured top 343 km/h, 0-100 2.7 s, 100-0 35.7 m, grip 1.64 g (the TS010 344, 3.0,
  33.0, 1.65). Its own parts and shading from the start.
- THE SEAT IBEEFA (1d08c79a; Seat Ibiza Mk4 1.4 five-door; ROAD / Hatch): measured top 176 km/h (real
  177), 0-100 12.5 s (12.2), 100-0 42.3 m, grip 1.02 g. In the traffic at its share: every Ibiza,
  ~204,700 licensed (2025 Q4, DVLA via stillontheroad.co.uk), 0.60 %, weight 0.074.
- THE ORDI A4 AVANT (e1fabac2; Audi A4 Avant B8 2.0 TDI; ROAD / Estate): measured top 206 km/h (real
  208; Cd 0.26 x 2.08 set to reach it), 0-100 10.0 s (9.7), 100-0 43.0 m, grip 1.05 g. In the traffic
  at its share: every A4, ~226,700 licensed, 0.67 %, weight 0.082. tools/scratch/_trafficmix.mjs
  (200 000 draws, plain): the Ibiza 934 and the A4 1,079 (0.5 % of the vehicles each).
PROOF (second PC, old with the switches on -> this plain: worldhash, simhash, renderhash):
follows.

## PASSED 11-17, THE PASS BATCH 4 (owner: underskin, carparts and carshade passed on the phone)

The default 11-17, their switches deleted with their old paths: underskin (the lost panels' holes
torn in their own outline with the under-skin layer in them - the engine bay, the wells, the
arms, struts, shafts and subframe, the crush's folded edges, a wheel torn off by the hit's size
taking its suspension, an end crushed past its engine throwing it, the thrown suspension drawn
under the loose parts), carparts (each car's own doors, mirrors, bumpers of their own material,
the vans' and the bus's parts, welded rear wings, the extras - steps 1-6) and carshade (every
closed car shaded). The rolled cars' underside and track rods (damage item 5, built on ?underskin)
moved behind their own switch, ?dmgmore (TODO). PROOF: round146 WITH ?underskin=1&carparts=1&
carshade=1 against the batch plain (?dmgmore off): simhash, worldhash --highway 20, renderhash -
see the batch's commit. Kept: a crash's random draw where the engine's old dice was (world/debris.ts
bigParts), so a crash's random stream is the one it was. Their records as built:

UNDER THE SKIN: BUILT 11-16 behind ?underskin=1 (FIX.underskin, render/underskin.ts; testlist
'underskin'; ENGINE.md UNDER THE SKIN): what a lost panel shows, by each car's real layout (carbits.ts
mount, radiator): bonnet - engine (along / across) behind the radiator, a mid-engined car's front lid
two corner radiators; boot - the engine where it sits behind (no car in the roster yet); wing - the
well reaches 0.45 m in (was 3 px, all tyre), grey, the corner's arms and a driven wheel's drive shaft
(the open cars' drawing) and the strut's top; bumper - the crash bar, and the radiator where it sits
(the S1 and the RX supercar at the back); open cars - a sidepod its radiator, nose / tail their crash
structures, the buggy its frame tubes; a DOOR shows nothing new (asked). PHOTOS (the second PC,
tools/scratch/_partsoff.mjs, every car, front set and rear set, 844x390, 390x844 and a close-up, off
and on): no page errors. COST: framecheck Brands, 19 AI + you all in the hatch-rwd, every car's
panels off at frame 30, CPU x4 on the PC (on, off, on, off): work median 172.3 / 167.0 / 172.4 /
168.1 ms, p95 208.9 / 221.9 / 206.3 / 202.1, worst 255.9 / 348.9 / 244.9 / 270.6 (the PC's x4 with
20 cars is the catch-up loop, ~170 ms a frame either way); a car's picture made every frame
(tools/scratch/_underskincost.mjs, laptop, x1): frame median 1.6-1.7 ms off, 1.9 on (+0.2-0.3 ms each
time a car loses a part or its crush changes a step; nothing on the frames between).
PROOF: switch off, renderhash SAME (the PC, thruston, brands-snatch, knobhill: ~3-7 min a level
there without a GPU, so not all; CI runs the rest).
FAILED ON THE PHONE 11-16 (owner: "We're getting a lot of see thru cars when damaged and it's not showing
wishbones drive shafts or suspension beneath clearly / Also bumpers ect not denting and showing invisibly
connected to car after crash / denting"; "it can be gaps where there is in real life but if it should
expose something like wishbone or engine ect it should"; a lost DOOR shows the floor + sill; "Can the
radiator move back when the front of the car deforms from crashes? Like in real life"). FIXED behind
the same switch (render/cardamage.ts, render/underskin.ts, render/cars.ts; tools/scratch/_skinshots.mjs
photographs every car crushed as a ~0.5 hit leaves it with its parts off - front, side, rear, and a
lighter dent with nothing off - on tarmac). FOUND, the see-through: (1) the dent band's PRIMER CHIPS
and pale creases (grey ~150, random single pixels across the whole band, the windows too) read as
holes showing the road on grey tarmac; (2) the crumpled edge was cut per pixel at random (each
pixel's own jag), leaving speckled holes inside the crush and loose pixels past it. The floating
look: (3) the under-skin layer was painted at each part's place on the clean car, so a crushed end's
radiator, crash bar and its bay stood out past the dented edge, "invisibly connected". FIX: the
crumpled edge cut in 2 px teeth along it (one depth a tooth: no holes, nothing loose); the dent band
FOLDED - the fold dark, a darker fold line every 2 px with a light crease between, fading over the
band, no chips (the bumpers and panels show their dent at a phone's size); the under-skin painted
only where the crushed body still is; each end's crush pushes its radiator, beam and crash cans back
by its own depth (+1 px) and the engine with them once they meet; a side's crush pushes a lost
door's sill in. Readable at a phone's size: a wing's well a dark cavity with the arms, drive shaft
and spring bright steel two px wide; behind a lost bumper a dark under-tray, the light beam just
inside the car's end on its two crash cans; a lost DOOR the sill (the body's paint, darkened), the
floor and carpet; a front-engined car's lost boot lid its floor and spare wheel. Real gaps stay
(through a wheel well past the tyre to the ground). PHOTOS (the laptop, every car - the 19 and the six
behind their switches - 844x390, 390x844, close-up and the phone's view cropped, the base round93
and the fix, both with ?underskin=1): no page errors; no speckled holes, no structure past a dented
edge on any. COST (the second PC, framecheck Brands, 19 AI + you in the hatch-rwd, every car crushed
and its panels off at frame 30, CPU x4, base / fix / base / fix): work median 172.7 / 164.1 / 161.6 /
175.1 ms, worst 240.7 / 270.6 / 394.0 / 266.2 (the PC's catch-up loop: no difference to read);
a car's picture made every frame (tools/scratch/_underskincost.mjs, the laptop, x1, the hatch-rwd, ?underskin=1): frame median 1.8 / 2.0 ms on the base, 2.1 / 2.1 with the fix (+0.1-0.3 ms each time a car loses a part or its crush steps; nothing on the frames between). PROOF: switch off, renderhash SAME (the PC: thruston, brands-snatch, knobhill).
ROUND 2 (owner 11-16 on the phone: "crash wrinkles need to be more uneven rather than just straight
lines"; "can't see drive shafts or wishbones when body work should expose it"; the damage "like in
layers ... a wing ... shows you the suspension arm, drive shafts, and wishbone underneath connecting to
the wheel. And that should all steer and move with the steering"; the parts underneath "should
scrunch and move with the damaged car ... the wheel should actually move and stay connected to the
end of the wishbone"). BUILT behind the same switch (render/cardamage.ts dentPixelFolded, render/
carcorners.ts new, render/cars.ts drawCarWheels / lostWithTorn, render/underskin.ts):
- THE FOLDS UNEVEN: each 2 px of a crushed edge shifts its fold lines by its own amount (up to 2.2
  px, more the deeper the crush), each band of the crumple its own spacing (2-4 px) and each fold
  its own depth - the car's seeded hash, the same every frame; still no pale pixels.
- THE CRUSH EXPOSES A WHEEL: FOUND, the cause - the well, arms and shaft were painted only into a
  LOST wing's hole, never where the crush itself reached the wheel. Now a corner whose end's crush
  passes its wheel's arch, or whose side is crushed in 3 px or more where the wheel is, has its wing
  TORN (taken off the sprite as a lost wing's; no part thrown), and an exposed corner (torn or lost)
  draws each frame UNDER the body - so it shows only through what the body really lacks: the dark
  well, the arms and a driven wheel's drive shaft from the chassis to the hub (the open cars' own
  painter, render/cars.ts drawFixedArms, in bright steel two px wide), a front's track rod at the
  wheel's steer, the strut's top.
- STEERING: the exposed front's track rod and wheel turn with the steering each frame (the baked
  well and arms in the lost-parts sprite removed).
- SCRUNCH: a crushed corner pushes its drawn WHEEL in with the metal - back by the end crush past its
  arch, inboard by the side crush where it is (each at most a tyre) - and the arms run from the
  chassis to where the wheel now is; the radiator, beam and sill were already pushed (round 1).
  Drawn only: the physics' wheel is where it was.
PHOTOS (the laptop, every car - the 19 and the six behind their switches - with ?underskin=1:
the owner's case, a saloon's front corner crushed in to its wheel and nothing off, round 1 / round 2,
and a lighter dent; front / side / rear against round 1's; 844x390, 390x844, a close-up, the phone's
view cropped; the corner steered left / straight / right): no page errors; on round 1 the crushed
corner showed no well, now the well, arms and strut on every closed car; the open cars as before.
COST (framecheck Brands, 19 AI + you in the hatch-rwd, every car crushed on all four corners and its
panels off at frame 30 - most corners exposed - the laptop x1, round 1 / round 2 / round 1 / round 2):
work median 10.8 / 10.7 / 12.2 / 11.1 ms, p95 17.7 / 17.1 / 20.0 / 17.9, frame median 17.7 / 17.7 /
17.7 / 17.6 - no cost to read.
PROPOSED, NOT BUILT (a handling change, the owner decides): A BROKEN CORNER - see the hand-back.
ROUND 3 (the steering in bright steel over the tyre, the hole following the pushed wheel) was taken
off the link: the owner preferred round 2's look ("version 3 has panels that come off and things
that obscure what's there"). ROUND 4, BUILT behind the same switch (render/carcorners.ts, cars.ts,
carparts.ts, objects.ts), from round 2 with the owner's answers ("the wishbones were black on the
F1 ... under the wheels ... The strut ... can be over the wheel"; "nothing underneath the wheel
arch once that gets knocked off, and it should expose to the road"; the body's own layers - sills,
bonnet bay, engine - stay):
- A lost or torn wing's opening is clear to the ROAD: no dark well fill, no dark inner edge strip.
- The arms, drive shaft and track rod as the F1 / F2 draw them (drawFixedArms, OPEN_ARMS: dark,
  1 px), UNDER the tyre; the track rod to the steering arm at the hub turns with the wheel.
- The strut's spring and top mount OVER the tyre, at its inner edge (the top of the arch).
- Thrown suspension (wishbone, strut, shaft) drawn under the loose wheels (render/objects.ts).
- Kept from round 2: the bonnet bay, engine and radiator, the bumper's beam and under-tray, the
  door sill and floor, the boot floor - all clipped to the crushed body, so they crumple with it.
PHOTOS (the laptop: the saloon's corner steered left / straight / right; the Golf and the Sport
quattro crushed deeper - the owner's case stops short of their wheels; front / side / rear sets;
a torn-off wheel's parts): no page errors. Owner 11-16: "that looks much better"; the one-piece
wing and the arms fine. tools/scratch/_skinshots.mjs holds the wheels' steer (round 2's steered
photos were not steered) and has DEEP sets; _thrownorder.mjs photographs a thrown wheel's parts.
PARTIAL STRUT (owner 11-16: "If the wing comes off, it should only partially expose the strut ...
unless it's quite severely dented"; the plan: "sounds realistic"), BUILT behind the same switch
(render/carcorners.ts drawExposedStrut): an exposed corner shows only its strut's inner half unless
its damage is 0.65 or more or its wheel is pushed half a tyre or more; then all of it. PHOTOS (the
saloon and the Golf: a wing off from a light knock - the half; the owner's case and a deep crush -
all): no page errors. NEXT: a big hit at an exposed strut may knock it off (?cornerbreak).
OWNER BUG 11-16 (the live link, a Minnie Cooped S in a garage paint, one end smashed: "no wishbones
and the hub is on ... some parts under show over the bonnet"). FOUND, with REAL crashes
(tools/scratch/_realcrash.mjs: the car driven into a parked one, nothing set by hand): a lost
bumper's (and door's) under-skin layer was clipped to its hole PLUS the depth the crush pushed it
in, so the pushed-in beam, cans, radiator and dark under-tray were painted ONTO the bonnet / boot
lid still on - and that dark block lay over the torn wing's opening, hiding the arms. FIXED (behind
?underskin, render/underskin.ts): each layer clipped to its own hole (a structure pushed in past
it is under the panels still on), and a lost or torn wing's opening cleared of a bumper's or door's
layer. The hub stays on in such a crash (end-on, ~0.5 a corner): a wheel comes off only when one
hit adds 0.4 to a corner that ends at 0.85 (damage.ts) - ?cornerbreak (next) lets a broken corner
lose it sooner. PHOTOS (real crashes at 25-28 m/s, front and rear, left / centre / right; the
Minnie (FWD), the M135i (RWD), the saloon, the Sport quattro (AWD); before / after).
OWNER BUG 2, 11-16 (the live link, the BriSKA F2 Stocker in the wet: "still seeing hubs attached with
no steering arms / wishbones or driveshafts ... across all cars ... Why is this not showing"). FOUND
(real crashes on every car): the arms WERE drawn - the F1's own dark 1 px lines, under the tyre -
but dark on dark or wet tarmac they could not be seen, so a smashed end showed its wheel and the
strut's ring (read as the hub) floating; and a ROLLED car's underside had no arms at all (an axle
bar only). FIXED (behind ?underskin): a closed car's exposed arms, drive shaft and track rod keep
their dark line with a lighter steel edge round it (render/cars.ts armLines, WELL_EDGE; the open
cars unchanged); the underside picture a rolled car shows carries each wheel's wishbone and a
front's track rod in light steel (render/carprofile.ts underArms). AND "why do the springs go under
the tyres sometimes": FOUND - the partial strut was CLIPPED to its inner half along the tyre's edge,
so its ring looked cut by the tyre; now a strut is never clipped: not severely crushed it stands at
the wing opening's inner lip (its inner half under the body still there), severely crushed over the
tyre (render/carcorners.ts drawExposedStrut). PHOTOS: every car of the roster (33) crashed nose
first at 28 m/s, upright and then rolled over (roll.ts) and caught.

## PASSED 11-16, THE PASS BATCH 2 (owner: the TS010 "with the reshape", the Tesla "rev bar and stuff pass", the Routemaster with its wheels / glass / mirrors, the M4 GT3)

The default 11-16, their switches deleted: ts010 (and the PROTOTYPE class), tesla, routemonster,
m4gt3 - always in the roster; the Tesla (0.048) and the bus (0.07) always in the traffic mix
(tools/scratch/_trafficmix.mjs, 200 000 draws: the bus 0.5 %, the Tesla 0.3 %).
- TOYOTER TS010 (Toyota TS010, 1992 Group C; PROTOTYPE / Group C): measured top 344 km/h, 0-100
  3.0 s, 100-0 33.0 m, grip 1.65 g. RESHAPED (f5a22512; owner: "needs to look more like the real
  car, not a rectangle - maybe use shadow and shading"): the real top view - four fender pods,
  the narrow tub and teardrop canopy, the valleys, the spine, the wing over the tail - shaded in
  the flat style (SHINE / SHADE / SHADE_SOFT, render/newcarlooks2.ts), white with the red canopy.
- AEC ROUTEMONSTER (Routemaster RM; ROAD / Bus): measured top 68 km/h, 100-0 79.3 m, grip 0.74 g.
  Its wheels at their real tracks under the body (54b11d13: trackR, front 2.05 / rear twins 1.80
  EST, in the physics too - world/wheels.ts halfTrackAt), 5 x a car's glass (12.9 road-glass cells
  a break against the Golf's 3.4: tools/scratch/_glassthrow.mjs), its big mirrors on arms at the
  cab's front corners, knocked off as the mirror part (carbits.ts mirror).
- TESLUR MODEL WHY (Tesla Model 3 Long Range AWD, 2019-20; ROAD / Saloon; 9534928d): measured top
  233 km/h (real 233), 0-100 4.8 s (4.6), 100-0 36.6 m, grip 1.18 g. One gear, the motor's curve by
  hand (493 Nm flat to ~6,300 rpm, then 324 kW); regen regenG 0.2 (physics/loads.ts: a lift from
  130 slows it 0.21-0.20 g, the 3 Series 0.16-0.06 g: tools/scratch/_coast.mjs); no exhaust, no
  engine or exhaust thrown, the frunk and front motor under its bonnet (carbits.ts electric); no
  petrol stations; ~133,000 licensed (2025 Q4): weight 0.048. Its rev bar (02d65dd7) goes with its
  wheel speed, red only past 98 % of its limit, no shift light (hud/gauges.ts ONE_GEAR_RED).
- BMV M4 GT3 (BMW M4 GT3, G82; GT / GT3; 2887d540): measured top 286 km/h, 0-100 3.6 s, 100-0 29.6
  m, grip 1.44 g, 40-100 2.69 s (the 911: 280, 3.0, 30.6, 1.47, 2.35); a cold launch spins its rears
  1.45 s with the aids (0-100 4.62 s), 4.28 s without (5.83 s). Shaded the TS010's way, the M
  stripes. Its own real crash parts come with the parts plan.
PROOF (second PC: switch off worldhash, simhash, renderhash against the pass batch; switch on
simhash each): follows.

## HUDFIT PASSED 11-16 (the owner), the default

- HUDFIT (was ?hudfit=1) (hud/hudfit.ts; owner 11-16: the landscape column "gets squished";
  the temperature "30°C"; "auto remove fps"; "can ABS and TCS come to the bottom in horizontal
  mode"; "it should stay as it was for vertical phone use"). LANDSCAPE ONLY: the track temperature a
  compact chip (no TRACK, no bar, 46 px), FPS dropped first when the column would reach past the
  brake pedal's touch circle, the ABS / TCS chips on the bottom line just left of the HAND pedal's
  touch circle with a 44 px tall touch area (the chip 30 px). Upright unchanged. PHOTOS (844x390,
  740x360 - FPS drops there -, 390x844 off / on: the same): tools/uicheck.mjs with the switch -
  "HUD reachable on touch: OK, no control overlaps at 6 sizes".
  PASS PROOF: the old code with ?hudfit=1 == the new plain (renderhash, the second PC).

## PASSED 11-16, THE PASS BATCH (owner: "Focus hatch look pass" ... "Everything else was a pass")

The default 11-16, their switches and old paths deleted: focustlook, cleo (as the Clio III Cup),
cleoroad, transfitlwb, transfitswb, saxo, strange, saxovtr, fuelcarry and rollguard. The traffic
mix (tools/scratch/_trafficmix.mjs, 200 000 draws): the old code with the ten switches on and the
new code plain the same line for line. PROOF (second PC): follows.
The cars' records below as they stood in TODO.md; and since:
- THE CLEO CUP became the Clio III Cup (1d82eee2; owner: "switch the race Clio to the Clio III
  Cup"): Renault's 2007 Clio Cup sheet - F4R RS 2.0, 151 kW at 7,300, 7,500 rpm, 223 Nm, Sadev
  six-speed sequential, 3,986 mm, wheelbase 2,585, 20/62-17, SCx 0.77; EST 1,140 kg, 1.80 m; no ABS
  (owner). Measured (laptop): top 212 km/h, 0-100 6.7 s, 100-0 48.6 m (no ABS), grip 1.33 g.
- THE SAXO MAX (0d16fc45, Citroen Saxo Kit Car, RALLY / 2L): measured top 215 km/h, 0-100 5.9 s,
  100-0 49.3 m, grip 1.33 g. Its PC sheet was not run before the pass.
- THE STRANGE ROVER (4e8d207f, Range Rover L322 4.4 V8, ROAD / SUV, the Land Rovers' traffic split
  0.15 / 0.25): measured top 209 km/h (real 208), 0-100 8.4 s (9.2), 100-0 44.9 m, grip 0.97 g. Its
  PC sheet was not run before the pass.
- THE SAXO VTR (16227c8e, ROAD / Hatch, Diablo Red): measured top 192 km/h (real 193), 0-100 9.8 s
  (10.5), 100-0 39.6 m, grip 1.12 g; in the traffic at the Saxos' licensed share (2,306 of ~34 M:
  ~1 car in 15,000) and the Cleo RS 200 at the Clio Renaultsport Cup's (210: ~1 in 160,000).
- THE TRANSFIT SWB's PC sheet (d5a0fcea, second PC): switch off worldhash (--highway 20), simhash,
  renderhash (thruston, brands-snatch, highway) SAME; switch on simhash DIFFERENT in highway-traffic
  only (the mix). newcar: every step ran but the crash picture (its page load timed out twice; a
  re-run loaded but threw nothing - to redo); tyres all OK; partcheck all 10 kinds OK; AI x6
  Thruston 268 s, 3 incidents, laps 82.5-95.9 s; Sweaty Lamb 560 s (the cap), 422 put-backs (the
  heavy van bogging, as the L2 and the LWB); hwracecheck ALL OK off and on.

[As written in TODO.md:]
   THE FOCUST AS A HATCH (owner: "The Ford focus doesn't look quite enough of a hatch back"):
   BUILT 11-16 behind ?focustlook=1 (FIX.focustlook; testlist 'focustlook'): its rear screen now
   0.04-0.10 of the length from the tail (a tailgate's near upright glass, ~5 px from above; was
   0.10-0.26, a long slope that read as a boot deck), the roof from 0.10 to the windscreen as the
   Golf's. Photos (laptop) before / after: the sprite beside the Golf, racing on Thruston at 844x390
   and 390x844. PROOF (PC, base round99): switch off renderhash SAME (thruston, brands-snatch,
   highway, and Thruston with the Focust as the player car).
   THE SHORT-LAP CREDIT (aifieldcheck's AI runs; found on cars 2, 4, 8, 8b): FIXED 11-16 in the tools
   (f16067b1). querySubtrack gives { dist: Infinity, trackDist: 0 } for a car past the track grid's
   reach (~23-35 m off the centreline); aifieldcheck read that 0 as the start line - the progress
   jumped half a lap to it, a lap was credited, it jumped back when the car came within range (runs
   of 0.1 s laps). The game is not affected: game/order.ts already holds the progress while
   !isFinite(near.dist). Now aifieldcheck, aidrivecheck, aijokercheck and scratch/_ailap hold it
   too (the off-road counting unchanged). MEASURED (laptop, round107, 2 6 7 3), before -> after:
   Sweaty Lamb with the Seven - #1 credited 5 laps (5.2 and 37.1 s among them) -> 3; with the Cleo
   Cup - #4 4 laps (42.2 s) -> 3; with the Cleo RS 200 and Thruston with the trophy truck no short
   lap in either run this time (13 / 8 jumps in the earlier traced runs); every car 3 laps after,
   the lap times otherwise the same within the tools' run-to-run noise (aifieldcheck and aijokercheck
   do not repeat exactly: the same code twice, Knobhill seed 1, 206.5 / 205.4 s). aijokercheck
   (Slidden Hill, Knobhill, the S1, seeds 1-2) and aidrivecheck (Sweaty Lamb, the trophy truck:
   150.1 / 150.0 s) the same within it. scratch/_ailap.mjs does not run (it imports the old lab.js),
   before or after. THE GAME'S ONE UNGUARDED READ (order.ts stepStart, not changed): a rolling
   start's AI pole car's trackDist; it would need that car 23-35 m off the centreline in the last
   60 m before the line during the formation (driven at roll pace on the line by its autodriver),
   and would then show green up to ~60 m early. Owner: guard it - BUILT 11-16 behind ?rollguard=1
   (FIX.rollguard; testlist 'rollguard'): an AI pole out of range holds its last place (order.ts
   stepRollingGreen). PROVOKED (tools/scratch/_rollguard.mjs, Thruston, the
   pole put 60 m off the side 30 m before the line): off - green at once, 30 m early; on - no
   green until the pole is back and over the line (10 m on). PROOF: follows.
8. RENOLT CLEO CUP (Renault Clio Cup, Clio V, 2020 on: the one-make racer): BUILT 11-16 behind
   ?cleo=1 (FIX.cleo; testlist 'cleo'), TOURING / One-make (a new type: the one-make cup racers on
   the BTCC bill - owner: "Clio cup isn't a touring car it's a road car isn't it?"; the road Clio
   RS 200 Cup follows as 8b). Real (Alpine Racing's sheets, the Clio Cup GB rules): the 1.33 TCe
   turbo four across the front, "200+ bhp" (149 kW; 180 at the 2020 launch), 300 Nm, 6,500 rpm,
   a Sadev ST82 five-speed sequential (its ZF limited-slip differential not modelled), FWD, 1,120
   kg with the driver, 4,050 x 1,798 mm (the 1,988 quoted is with the mirrors), height 1,400,
   wheelbase 2,579, track 1,550 / 1,490, Michelin 20/61-17 slicks. EST: the power's rpm (5,500),
   the torque band (2,500-4,500), the ratios (2.62 1.95 1.55 1.27 1.06) and final drive 3.36 (to
   ~210 km/h), Cd 0.36 x 2.0, 60 / 40, CG 0.43 m, the splitter and wing (ClA 0.55), mu 1.45,
   springs 2.3 Hz; race ABS, no traction control. No published top speed or 0-100.
   tools/newcar.mjs cleo-cup (second PC, &underskin=1; the rolled pictures timed out loading twice
   in the run and were taken on their own after): top 209 km/h, 0-100 5.6 s, 100-0 33.6 m, grip
   1.34 g (tyrecheck working: tarmac 1.35, gravel 0.90), 40-100 4.31 s; tyres all OK; partcheck
   all 10 kinds OK; AI x6 Thruston 200 s, 3 incidents (1 off, 1 spin, 1 hit), laps 61.6-69.0 s (the
   Civvic 197 s); Sweaty Lamb (loose, run apart) 413 s, 12 offs, laps 117.4-141.3 s - AI #3 was
   credited 12 laps, seven of 0.1 s (the short-lap credit on the owner's list, worse here). LAUNCH:
   no wheelspin even floored from rest (headless, cold tyres, aids off: as the Mini; the Golf
   spins from 0.03 s) - 300 Nm on 20 cm slicks under 60 % of 1,120 kg; not changed, a question.
   Rolled pictures: rests 89 wheels / 115 side / 96 roof of 300. PROOF (PC, base round102): switch
   off worldhash (--highway 20), simhash, renderhash (thruston, brands-snatch, highway) SAME;
   switch on simhash SAME (no level uses the car).
   QUESTIONS for the owner: the Clio V Cup (2020 on) or the Clio IV Cup (2013-19, 1.6 turbo 220
   PS); 200 bhp or the launch 180; no wheelspin off the line (EST torque and gearing would change
   it); its aids (race ABS on, no TC: EST); the stock look (white, Renault Sport yellow roof,
   black wing and splitter); the pipe left of centre (EST).
8b. RENOLT CLEO RS 200 (Renaultsport Clio 200 Cup, Clio III phase 2, 2009-12, 3-door: the road car;
   owner: "a road version would be ace too. Make sure it's classed correctly"): BUILT 11-16 behind
   ?cleoroad=1 (FIX.cleoroad; testlist 'cleoroad'), ROAD / Hatch on road tyres, not in the highway
   traffic (a rare car). The Clio III rather than the IV: "200 Cup" is the III's name (the IV was
   the "200 Turbo", the Cup a chassis option), and its figures are published. Real (Renault): the
   F4R 2.0 four across the front (no turbo), 147 kW (201 PS) at 7,100, 215 Nm at 5,400, six-speed
   manual, FWD, 1,204 kg, 4,017 x 1,768 mm, wheelbase 2,585, track 1,520, 215/45 R17, ABS; 225
   km/h, 0-100 6.9 s. EST: 7,500 rpm, the ratios (the TL4 024's 3.18 1.95 1.48 1.21 0.97 0.81; the
   200's TL4 031 said to differ slightly), final drive 4.5, Cd 0.35 x 2.1, 61 / 39, CG 0.52 m, mu
   1.28, springs 1.7 Hz (the Cup chassis), no stability control (the Cup's deleted - to check).
   tools/newcar.mjs cleo-rs200 (second PC, &underskin=1; every step ran clean): top 226 km/h (real
   225), 0-100 7.1 s (6.9), 100-0 37.4 m, grip 1.18 g, 40-100 5.43 s, no wheelspin on tarmac or
   gravel; tyres all OK; partcheck all 10 kinds OK; AI x6 Thruston 215 s, 2 incidents (1 off, 1
   spin), laps 65.7-75.1 s (the Golf-class pace; the Cleo Cup 200 s); Sweaty Lamb (loose, run
   apart) 421 s, 6 offs, laps 124.7-142.8 s (AI #3 credited two short laps of ~68 s: the short-lap
   credit). Launch: no wheelspin even floored (215 Nm, no turbo; the Golf spins at once). Rolled
   pictures: rests 92 wheels / 138 side / 70 roof of 300. PROOF (PC, base round105): switch off
   worldhash (--highway 20), simhash, renderhash (thruston, brands-snatch, highway) SAME; switch on
   simhash SAME (no level uses the car). QUESTIONS for the owner: the Clio III 200 Cup (2009-12)
   or the Clio IV 200 Turbo (2013-16); the stock look (Liquid Yellow, a darker roof, black blade
   and diffuser); no stability control (EST); not in the traffic.
THE TRANSITS (owner: "Shouldn't the Ford transit be a short wheel base and a long wheel base
   variant"; "C for the transit, all 3"; the SWB "older mk7 please"). The L2 is the MWB (Fjord
   Transfit MWB with either switch on). The vans' 2.4 of the traffic split among those on, SWB 30 /
   MWB 40 / LWB 30 (EST, the owner's "Sure"); _trafficmix.mjs, 20 000 draws: none on - MWB 16.0 %;
   the LWB on - 9.1 + 6.7 %; the SWB on - 9.1 + 6.7 %; both - MWB 6.4, LWB 4.8, SWB 4.7 % (15.9 %).
   The Transit painter (render/newcarlooks.ts) keeps the cab on the nose on every wheelbase
   (transfitCabShare) and is split into box / cab / tail; the L2's drawing unchanged (renderhash).
   LWB: PASSED 11-16 ("Transit pass"; to make the default with the SWB's batch). BUILT 11-16 behind
   ?transfitlwb=1 (0029e818): the Mk8 350 L3 H3 RWD - 3,750 mm wheelbase, 5,981 x 2,059 x 2,650 mm,
   2,290 kg, RWD with the engine along the car, ABS + ESC; EST the engine as the L2's, the MT82's
   ratios and the axle 3.73, 235/65 R16, Cd 0.37 x 4.8, 55 / 45, CG 0.85 m. tools/newcar.mjs (second
   PC, &underskin=1; every step ran, the crash picture on its retry): top 145 km/h, 0-100 16.3 s,
   100-0 51.4 m, grip 0.80 g, 40-100 12.77 s, gravel power-on body slip 14 deg; tyres all OK;
   partcheck all 10 kinds OK; AI x6 Thruston 281 s, 0 incidents, laps 85.0-100.4 s; Sweaty Lamb
   560 s (the cap), 657 put-backs, 0-2 laps each (the heavy 2WD bogging on the owner's list, as the
   L2 and the trophy truck); rolled pictures 10 wheels / 172 side / 118 roof of 300. HIGHWAY
   TRAFFIC, off -> on (PC): hwracecheck ALL OK both (racer-traffic 0 -> 0 steps); trafficcheck
   (named; does not repeat run to run) 14 -> 12 FAILs - FOUND: on the motorway's slow phase an
   LWB (a physics car, 79 km/h) spun off the carriageway at the phase's start (heading -142 deg;
   motorway off 0 -> 2,193 car-steps) and one LWB touched a saloon (kin) on the dual; not traced
   further - to ask. PROOF (PC, base round108): switch off worldhash (--highway 20), simhash,
   renderhash (thruston, brands-snatch, highway) SAME; switch on simhash DIFFERENT in
   highway-traffic only (the mix) - [sim].
   SWB: BUILT 11-16 behind ?transfitswb=1 (d5a0fcea; testlist 'transfitswb'): the Mk7 T280 SWB
   2.2 TDCi 110 FWD (2006-13) - 2,933 mm wheelbase, 4,863 x 1,974 mm, 81 kW, 285 Nm, five-speed,
   ABS; EST the kerb weight 1,700 kg (the sheets 1,609-1,699), the torque band, the ratios and final
   drive, 195/70 R15, Cd 0.39 x 4.0, 58 / 42, CG 0.72 m, no ESP; the Mk7's nose (the wide grille
   with three chrome bars and the blue oval, the tall lamps back along the wings' corners, grey
   bumpers). Measured (laptop): top 142 km/h, 0-100 15.1 s, 100-0 51.2 m, grip 0.81 g. Its PC
   sheet and proofs follow.

15b. FUEL MISSES CARRIED ON (owner 11-16: "Fuel misses stay left for the next station: YES"): BUILT
    behind ?fuelcarry=1 (FIX.fuelcarry, ai/trafficTrips.ts goForFuel / goForNextStation; testlist
    'fuelcarry'): a car going for fuel that is in reach with the pumps taken tries again while still
    in reach; one past its station (not in the nearside lane in time, or the pumps never free) stays
    in the nearside lane and goes for the next station ahead. The roll unchanged (FUEL_ROLL 0.36).
    MEASURED (tools/scratch/_hwtrips.mjs, 480 km: motorway / dual x countryside / Deaf Valley x seeds
    4242 / 7 / 11, 40 km each, traffic 0.6, the laptop; off is JOB 1's run of the same):
    | | pulled in of the cars passing | traffic | police | won | missed | carried on |
    |---|---|---|---|---|---|---|
    | off | 58 / 433 (13.4 %) | 40 / 363 (11.0 %) | 18 / 70 (25.7 %) | 164 / 414 | 84 | - |
    | on | 63 / 448 (14.1 %) | 42 / 355 (11.8 %) | 21 / 93 (22.6 %) | 183 / 437 | 7 | 17 |
    | on, roll 0.32 | 62 / 432 (14.4 %) | 42 / 344 (12.2 %) | 20 / 88 (22.7 %) | 161 / 423 | 2 | 22 |
    (the misses nearly gone, the share pulling in the same within the runs' noise, ~1.7 % either way at
    this size - so the roll is kept; the owner's 5 in 40 is 12.5 %). Leaving 15.1 % on (16.0 % off: a
    car waiting for its next station rolls for no slip). Joins 8, 5 merged, 3 held. Traffic step
    121-256 us (node). PROOF: switch off, _hwtrips 160 km (seeds 4242 / 7) the same line for line as
    the base (round95) but the step timings.

## FINDING 11-16 (owner: "Leave cars they are ok it's only a small % size difference") - THE CARS' SCALE AUDIT

Owner: "The Ford focus seems a little big still but better shape. Compare all cars again each other and
check size and scale." Every car's drawn length and width (the physics length; width, wheelbase and track
drawn real by carreal.ts realShape) against the real car (round107, the cleo switches on). The new cars (1-8b)
are all drawn at their real size, as most of the roster; the Golf (-6.3 %), the M135i (-7.6 %), the Chevelle
(-4.2 %) and the S1 (-3.3 %) keep the shorter lengths of 11-07 ("match the sizes they were ish but in
proportional shape": every car at real size had doubled the AI fields' crashes), and the F1 (-21.4 %) and F2
(-17.6 %) are short for the same reason. So the Focust looks 1.097 x the Golf's length (real 1.028 x). Sorted by
real length the order is not the drawn order (the Golf, the M135i and the S1 drawn below shorter cars). Two
fixes were proposed behind ?carscale=1 (A draw-only, B the real length in the physics for the four road
cars); the owner: leave them. Line-up of every car at one scale:
scratchpad lineup-before.png (the worker's, not kept). EST: the Fiesta RX body (the road Mk7's length), the
306 Maxi's width; no sure figure for the tractor, the F2 stock car and the autograss special.

  car | real L x W mm | drawn L x W m | L err | W err | rank by real / by drawn length
  mini-fwd | 3054 x 1410 | 3.050 x 1.410 | -0.1 % | 0.0 % | 1 / 1
  seven-420r | 3100 x 1575 | 3.100 x 1.575 | 0.0 % | 0.0 % | 2 / 2
  mikra-r1 | 3720 x 1660 | 3.800 x 1.696 | 2.2 % | 2.2 % | 3 / 3
  rx-super | 3969 x 1950 | 4.100 x 1.950 | 3.3 % | 0.0 % | 4 / 10
  kit-2l | 3996 x 1830 | 4.030 x 1.830 | 0.9 % | 0.0 % | 5 / 7
  cleo-rs200 | 4017 x 1768 | 4.017 x 1.768 | 0.0 % | 0.0 % | 6 / 6
  cleo-cup | 4050 x 1798 | 4.050 x 1.798 | 0.0 % | 0.0 % | 7 / 8
  rally-4x4 | 4240 x 1800 | 4.100 x 1.741 | -3.3 % | -3.3 % | 8 / 9
  hatch-fwd | 4270 x 1800 | 4.000 x 1.686 | -6.3 % | -6.3 % | 9 / 4
  hatch-rwd | 4330 x 1770 | 4.000 x 1.635 | -7.6 % | -7.6 % | 10 / 5
  focust-st | 4388 x 1825 | 4.388 x 1.825 | 0.0 % | 0.0 % | 11 / 12
  lambo-awd | 4459 x 1924 | 4.460 x 1.930 | 0.0 % | 0.3 % | 12 / 14
  wrz-awd | 4465 x 1740 | 4.470 x 1.742 | 0.1 % | 0.1 % | 13 / 16
  saloon-rwd | 4470 x 1740 | 4.470 x 1.740 | 0.0 % | 0.0 % | 14 / 15
  drift-s13 | 4520 x 1690 | 4.520 x 1.690 | 0.0 % | 0.0 % | 15 / 17
  civvic-btcc | 4557 x 1875 | 4.557 x 1.875 | 0.0 % | 0.0 % | 16 / 18
  porch-gt3r | 4619 x 2050 | 4.619 x 2.050 | 0.0 % | 0.0 % | 17 / 19
  estate-4x4 | 4710 x 1800 | 4.700 x 1.796 | -0.2 % | -0.2 % | 18 / 20
  defunder-110 | 4785 x 1790 | 4.785 x 1.790 | 0.0 % | 0.0 % | 19 / 21
  muscle-rwd | 5010 x 1930 | 4.800 x 1.849 | -4.2 % | -4.2 % | 20 / 22
  naffcar | 5100 x 2000 | 5.100 x 2.000 | 0.0 % | 0.0 % | 21 / 23
  f2-rwd | 5220 x 1350 | 4.300 x 1.112 | -17.6 % | -17.6 % | 22 / 11
  transfit-van | 5531 x 2059 | 5.531 x 2.059 | 0.0 % | 0.0 % | 23 / 24
  track-rwd | 5600 x 1400 | 4.400 x 1.100 | -21.4 % | -21.4 % | 24 / 13
  effing-tt | 5600 x 2350 | 5.600 x 2.350 | 0.0 % | 0.0 % | 25 / 25
  tractor | no sure figure | 4.200 x 2.100 | - | - | -
  banger-f2 | no sure figure | 4.300 x 1.850 | - | - | -
  grass-special | no sure figure | 3.400 x 1.750 | - | - | -

## PASSED 11-16 (owner: "Name picker pass too") - THE GARAGE PICKER WIDER IN LANDSCAPE, the default (was ?garagewide=1)

- THE GARAGE PICKER WIDER IN LANDSCAPE (owner 11-16 OK; JOB 3a): PASSED and the default; was ?garagewide=1
  (FIX.garagewide; menu/garage.ts the garage box's class 'widepick', menu/style.ts; testlist
  'garagewide'): on a landscape screen the picker's column flex 2.4 / basis 360 px, the stats column
  1 / 200 px (was 1 / 240 each). PHOTOS (844x390, tools/scratch/_newcargarage.mjs): the Fjord
  Effing-150 Trophy Truck's name 3 lines with its count pushed out of sight -> 2 lines with "2 / 2"
  shown; the Honder Civvic Type Arr BTCC 3 lines -> 2 with "1 / 1"; the stats wrap more (CLASS 4
  lines, TYRES 3) and still fit. 390x844 unchanged (landscape only). menucheck with the switch: no
  page errors at both sizes. Not touched: the race setup's picker (asked: the garage).

## PASSED 11-16 (owner: "all pass apart from my earlier comments"; the comments are about
underskin, still a switch) - THE NEW CARS 1-7 AND THE LAUNCHES, the default (was ?porch=1, ?seven=1,
?transfit=1, ?trophy=1, ?civvic=1, ?defunder=1, ?focust=1, ?launchramp=1)

VERDICTS (owner 11-16): the Focust as built (the Mk4, the blue look, ~1 in 34 of the traffic); the
trophy truck's extra Deaf Valley rolls with its grip raise OK; the Mini (never spins at a launch) left
for now; the launch as built ("Pulling away seems fine actually maybe don't change it"). The other
questions below stand as asked.

PROOF (the second PC, both sides there): the code before (f7035666, round94 with car 7's docs) with
all 8 switches (?porch=1&seven=1&transfit=1&trophy=1&civvic=1&defunder=1&focust=1&launchramp=1; the
NAME=1 of each for the node tools) against the new code (138bd9b1) plain - simhash SAME (13 runs),
worldhash --highway 20 SAME (every level and the highway's 20 km), renderhash SAME (thruston,
brands-snatch, highway), and renderhash on Thruston with each new car as the player car
(RAC3R_CAR: the Porch, the Seven, the Transfit, the trophy truck, the Civvic, the Defunder, the
Focust) SAME for all seven; every car's picture by the garage's painter (tools/scratch/_carsheet.mjs,
all 26 cars, the laptop) byte-identical. Not compared: the garage and menu screens as screens (they
draw over a live level: not repeatable) - the cars in them are the painter's pictures above.

THE 10 NEW CARS (owner-approved names 11-16; one switch and one hand-back each; src/newcars.ts):
1. PORCH 911 GT3 ARR (Porsche 911 GT3 R, 992): BUILT 11-16 behind ?porch=1 (FIX.porch; testlist
   'porch'), with a new class GT (sub GT3; fits Pre-Spun, Semi-Slick, Wet, the Pirrelly slicks).
   Real: 1,250 kg, ~416 kW flat six behind the rear axle, 9,250 rpm, 6-speed, RWD, 4,619 x 2,050
   mm, wheelbase 2,507, 30/68-18 / 31/71-18. EST (unpublished): 490 Nm, the ratios and final
   drive, Cd 0.45 x 2.1, 39 / 61, downforce ClA 2.1 (the GT3 RS's 409 kg at 200 km/h), mu 1.6.
   tools/newcar.mjs porch-gt3r (second PC; every step ran clean): top 280 km/h (real ~285 EST),
   0-100 3.0 s (none published), 100-0 30.6 m, grip 1.47 g at 60 km/h, 40-100 2.35 s; tyres all
   OK but the 80 s drift (too hot at 6 s, pop point at 20 s: section 7 fails on the base too);
   partcheck all 10 kinds OK; AI x6 Realish seed 7: Thruston 184 s, 0 incidents, laps 56.4-62.3 s
   (the Lamburghini 193 s, 1 incident); Sweaty Lamb (loose) 408 s, 15 incidents (14 offs, 1
   spin), laps 116.5-138.1 s (the Lamburghini 381 s, 16). Under ?underskin=1 its front lid shows
   the central radiator, its engine lid the flat six; the wing goes with the lid (carbits
   wingOnLid). PROOF, switch off (PC, base round82): worldhash (--highway 20), simhash, renderhash
   (thruston, brands-snatch, highway) SAME; switch on: simhash SAME (no level uses the car).
   QUESTIONS for the owner: the GT class (or ROAD / Sports), its tyres, the 992 (or the 991),
   the wing with the lid, the switch name, the stock livery (white, red roof and wing).
2. CATERPILLAR SEVEN (Caterham Seven 420R): BUILT 11-16 behind ?seven=1 (FIX.seven; testlist
   'seven'), ROAD / Sports. Real: 560 kg, Duratec 2.0 157 kW / 203 Nm in front, RWD (de Dion),
   wheelbase 2,225, 1,575 wide, 195/50 R15, no ABS / TC; 219 km/h, 0-60 mph 3.8 s. EST: the length
   (3,100), track 1.30, 7,800 rpm, the six-speed's ratios and final drive 4.1, 47 / 53, mu 1.36,
   Cd 0.7 x 1.25 m^2 (the area set to reach 219 km/h: 231 at 1.1). tools/newcar.mjs seven-420r
   (second PC, with &underskin=1; every step ran clean): top 224 km/h (real 219), 0-100 4.2 s
   (real ~3.9 EST from 0-60 3.8), 100-0 51.1 m (no ABS: full pedal locks, as the other no-ABS cars
   48-59 m), grip 1.23 g, 40-100 3.52 s, wheelspin on tarmac too, gravel power-on body slip 75 deg;
   tyres all OK but the 80 s drift (as the base); partcheck all 9 kinds OK; AI x6 Realish seed 7:
   Thruston 206 s, 2 incidents (2 offs), laps 61.8-74.0 s; Sweaty Lamb (loose) 515 s, 35
   incidents (28 offs, 7 spins), laps 138.5-176.3 s (the Lamburghini 381 s, 16; the Porch 408 s,
   15). FOUND (not changed): in that loose run AI #4 was given 4 laps, one of 31.8 s (the others
   ~145-176 s) - a lap counted short; not seen in the other cars' runs. Under ?underskin=1 its
   bonnet shows the four behind the nose cone's radiator, its wings the arms (rear: drive
   shafts). PROOF (PC, base round83): switch off worldhash (--highway 20), simhash, renderhash
   (thruston, brands-snatch, highway) SAME; switch on simhash SAME.
   QUESTIONS for the owner: the model (420R or another Seven), the exhaust's side (EST right),
   the stock look (aluminium, green nose and wings, yellow stripe); its front cycle wings are part
   of the body picture, so they do not turn with the wheels.
3. FJORD TRANSFIT (Ford Transit Mk8 290 L2 H2 FWD 2.0 EcoBlue 130 PS): BUILT 11-16 behind
   ?transfit=1 (FIX.transfit; testlist 'transfit'), drivable as ROAD / Van (a new type) and in the
   highway traffic. Real: 1,997 kg, 96 kW / 385 Nm across the front, FWD, 5,531 x 2,059 x 2,490 mm,
   wheelbase 3,300, track 1,503 / 1,486, 215/65 R15, ABS + ESC, top gear 2.30 overall (its 1,850 rpm
   at 100 km/h). EST: the torque band, 4,500 rpm, the lower ratios, Cd 0.37 x 4.4, 58 / 42, CG 0.75
   m, van tyres' grip mu 0.9 (at 1.1 it held 1.0 g, on its roll limit; at 0.9 0.82 g, a real van's
   ~0.78). TRAFFIC (ai/trafficCtx.ts VEH 2.4; a car not in the roster is left out, so switch off
   the mix is unchanged): it stands for all vans at 17 % of the picks, the vans' share of Great
   Britain's traffic (DfT 2023); tools/scratch/_trafficmix.mjs, 20 000 draws: 16.8 %, ~1 car in 6.
   tools/newcar.mjs transfit-van (second PC, with &underskin=1; every step ran, the crash picture on
   its retry): top 148 km/h (~155 EST), 0-100 14.1 s, 100-0 51.2 m, grip 0.82 g, 40-100 10.9 s;
   tyres all OK; partcheck all 10 kinds OK; AI x6 Thruston 273 s, 0 incidents, laps 83.6-99.2 s;
   Sweaty Lamb 560 s (the cap), 50 incidents of which 48 put-backs: from ~447 s the vans sit in
   first at full throttle on the gravel / sand, front wheels spinning, and give up again and again
   (the Chevelle there: 455 put-backs; the Golf and the V70 none) - FOUND, not changed.
   HIGHWAY TRAFFIC, switch off -> on (PC): trafficcheck (not in CI; 10 FAILs on the base) 10 -> 11:
   motorway pop-out fail gone; dual contacts 92 -> 66 steps, off the carriageway 6 825 -> 5 706;
   walled contacts 933 -> 1 127, off 12 666 -> 8 449, and one wreck (185 car-steps: a saloon into a
   hatch, no van; laptop run with the cars named); one contact with a van in the run (a van onto a
   slow saloon). hwracecheck (motorway, d2, 0.6, seed 4242): ALL OK both; racer-traffic contact 1
   -> 2 steps, racer-racer 372 -> 0, mean pace 115 -> 130 km/h (a different mix, different gaps).
   PROOF (PC, base round84): switch off worldhash, simhash (on its re-run: the first timed out on a
   cold page load), renderhash (thruston, brands-snatch, highway) SAME; switch on simhash DIFFERENT
   in highway-traffic only (the mix) - [sim].
   QUESTIONS for the owner: the model, the van share (17 %), a van paint mix (real ones mostly
   white; they take the cars' mix now), the long stop that comes with van grip, the exhaust side.
4. FJORD EFFING-150 TROPHY TRUCK (an open-class Ford F-150 trophy truck): BUILT 11-16 behind
   ?trophy=1 (FIX.trophy; testlist 'trophy'), OFF-ROAD / Trophy truck (a new type). Real (Auto
   Bild's track test): 850 PS, a 7.2 V8 set back, RWD, wheelbase 3.15, ~2.5 t, ~60 cm clearance on
   80-90 cm of travel. EST: 900 Nm, 6,500 rpm, a three-speed automatic (TH400) + 5.0, 5.6 x 2.35 m,
   track 2.0, 39 x 13.5 R17, Cd 0.6 x 3.2, 50 / 50, CG 0.95 m, springs 0.9 Hz, desert tyres mu 1.0
   (1.15 held 1.09 g on tarmac). tools/newcar.mjs effing-tt (second PC, &underskin=1): top 236 km/h
   (~225 EST), 0-100 6.7 s, 100-0 69.2 m (no ABS), grip 0.88 g, 40-100 5.5 s, gravel power-on
   body slip 63 deg; tyres all OK but the 80 s drift (as the base); partcheck all 9 kinds OK; AI
   x6 Thruston 246 s, 4 incidents, laps 73.1-90.8 s (#4 again given a 26.3 s lap, as on car 2);
   its LOOSE step on the Sahara stage FAILED (aifieldcheck, like stagecheck, cannot load a
   generated stage) - run on Sweaty Lamb instead: 560 s (the cap), 723 put-backs, 0-1 laps each;
   two trucks with no contact 74 put-backs; one alone laps (aidrivecheck 171.8 s, the Sport quattro
   121.3 s) - the bogging found on car 3 (the van, the Chevelle), worse: FOUND, not changed.
   ROUGH GROUND in the real game (tools/scratch/_rolljump.mjs, ?autopilot, 150 s real, PC):
   Sahara stage - the truck 1.41 km, top 87 km/h, 1 jump (0.22 s), landing x1.94, 0 rolls, 1
   put-back; the Sport quattro 2.04 km, top 118, 2 jumps (0.63 s), landing x2.60, 0 rolls. Deaf
   Valley single lane - the truck seed 1: 3.41 km, top 163, 1 jump (1.84 s), landing x2.60, 1 roll
   (reset); seed 2: 3.32 km, top 173, 2 jumps (1.82 s), x2.60, 2 rolls (one to its roof, both
   reset); the BMV M135i seed 1: 4.04 km, top 174, 2 jumps (0.37 s), x1.50, 0 rolls, 3 put-backs
   (seed 2 timed out on its page load, not re-run). PROOF (PC, base round85): switch off
   worldhash, simhash, renderhash (thruston, brands-snatch, highway) SAME; switch on simhash SAME.
   QUESTIONS for the owner: the open class (850 PS) or a Spec truck (525 hp); its estimated size
   and tyres; it rolled in each Deaf Valley run (1-2 in 150 s) - right for a tall truck?; its
   long name runs past the landscape garage's picker.
   GRIP UP (owner 11-16: "trophy trucks grip was a bit low ... both slightly, try loose mostly and
   a tiny rise on tarmac too"): its own factory set, desert tyres as the Dunflop All-Terrain
   (tarmac x0.98, gravel / dirt x1.12, grass / sand x1.15; it plough less), and mu 1.0 -> 1.07.
   tyrecheck peak lateral g (working): tarmac 0.89 -> 0.93 (+4.5 %), gravel 0.59 -> 0.70 (+19 %);
   steady grip at 60 km/h (tools/scratch/_surfgrip.mjs): tarmac 0.88 -> 1.00, gravel 0.66 -> 0.73,
   dirt 0.62 -> 0.69, grass 0.42 -> 0.52, sand 0.40 -> 0.47 - that sweep is coarse (it jumps: 0.88 up
   to mu 1.04, 1.02 at 1.05), and it is the garage's grip figure too (now 1.0 g); 0-100 6.7 -> 6.5
   s, 100-0 69.2 -> 66.1 m. PC, before -> after: Sweaty Lamb AI x6 (seed 7) - 560 s (the cap) both,
   resets 454 -> 111, laps 0-2 -> 2-3 each (one counted 1.2 s: the short-lap credit, known); the
   Sahara stage (seed 1) 1.39 -> 1.77 km, top 87 -> 94, 1 -> 0 put-backs, 0 rolls both; Deaf Valley
   seed 1 3.31 -> 3.69 km, top 181 -> 201, rolls 1 -> 2 (both onto the roof); seed 2 2.81 -> 2.46 km,
   top 157 -> 165, rolls 1 -> 2. Switch off and on: simhash SAME. QUESTIONS: the stock tyre (Pre-
   Spun no longer fits it, as the muscle car's and the tractor's own sets); it rolls a little
   more on Deaf Valley with the grip (2 a run, not 1).
5. HONDER CIVVIC TYPE ARR BTCC (Honda Civic Type R FK8 BTCC, NGTC 2018-21, before the hybrid):
   BUILT 11-16 behind ?civvic=1 (FIX.civvic; testlist 'civvic'), with a new class TOURING (sub
   BTCC; fits the GT class's tyres: Pre-Spun, Semi-Slick, Wet, the Pirrelly slicks - newcars.ts
   NEW_CLS_IDS). Real: 2.0 turbo four across the front, 350+ bhp (261 kW), FWD, Xtrac six-speed
   sequential, 1,280 kg with the driver, 4,557 x 1,875 mm (NGTC's width), wheelbase 2,700, Goodyear
   265/660 R18 slicks, no ABS / TC; 145-160 mph quoted at Thruxton, 0-60 mph ~4.0 s quoted for a
   BTCC car. EST: 450 Nm (3,500-5,500), 261 kW at 6,500, 7,000 rpm, the ratios and final drive
   3.0, Cd 0.40 x 2.1, 58 / 42, track 1.68, CG 0.45 m, downforce ClA 0.35 / 0.45, mu 1.5, springs
   2.4 Hz. tools/newcar.mjs civvic-btcc (second PC, &underskin=1; every step ran clean): top 249
   km/h (~250 EST), 0-100 4.7 s (~4.3 EST: front-drive, traction-limited off the line), 100-0
   46.5 m (no ABS), grip 1.39 g, 40-100 3.61 s, wheelspin on tarmac too, gravel power-on body slip
   4 deg; tyres all OK but the 80 s drift (as the base); partcheck all 10 kinds OK; AI x6 Realish
   seed 7: Thruston 197 s, 2 incidents (1 off, 1 spin), laps 59.1-69.9 s (the Porch 184 s, the
   Lamburghini 193 s); Sweaty Lamb (loose, aifieldcheck run apart) 439 s, 13 incidents (13 offs),
   laps 124.7-151.3 s (the Lamburghini 381 s, 16; the Porch 408 s, 15). Under ?underskin=1 its
   bonnet shows the four across behind the radiator; the wing goes with the tailgate (carbits
   wingOnLid). PROOF (PC, base round86): switch off worldhash (--highway 20), simhash, renderhash
   (thruston, brands-snatch, highway) SAME; switch on simhash SAME (no level uses the car).
   QUESTIONS for the owner: the TOURING class (or ROAD / Hatch) and its tyres (the real ones are
   Goodyear slicks: GOOD YEAH has none for it); the FK8 pre-hybrid (no hybrid boost: that would
   be a new mechanic); the stock look (white, a red roof, a black wing, splitter and mirrors; no
   sponsor livery); the side exit on the left (EST); the wing going with the tailgate (as the
   Porch) or able to break off alone; its long name wraps to three lines in the landscape
   garage's picker and pushes its "1 / 1" out of sight.
6. LEND ROVER DEFUNDER 110 (Land Rover Defender 110 Station Wagon 2.2 TDCi, 2012-16): BUILT 11-16
   behind ?defunder=1 (FIX.defunder; testlist 'defunder'), drivable as OFF-ROAD / 4x4 (a new type)
   and in the highway traffic. Real (Land Rover): the Puma 2.2 diesel four along the front, 90 kW
   at 3,500, 360 Nm at 2,000, six-speed manual 5.443 2.839 1.721 1.223 1.0 0.794, the transfer's
   high range 1.211 on 3.538 axles (4.285), permanent 4WD, 1,987 kg, 4,785 mm with the spare on the
   door x 1,790, wheelbase 2,794, 235/85 R16, ABS + traction control; 145 km/h, 0-100 15.8 s. EST:
   the torque band (2,000-2,400), 4,500 rpm, Cd 0.55 x 2.8, 52 / 48, track 1,486, CG 0.8 m, the
   all-terrain tyres' mu 0.85, springs 1.1 Hz; the low range not modelled (no new mechanic).
   TRAFFIC (ai/trafficCtx.ts VEH 0.4; left out with the switch off): it stands for the Land Rovers,
   ~3.4 % of the cars (1.1 M of GB's ~34 M licensed cars, DfT / DVLA licensing data via a tracker);
   tools/scratch/_trafficmix.mjs, 20 000 draws: 3.2 % of the picks alone (~1 car in 31), 2.6 % with
   the Transfit on too (~1 in 38; the vans 16.8 -> 16.3 %). tools/newcar.mjs defunder-110 (second
   PC, &underskin=1; every step ran, the crash picture on its retry): top 148 km/h (real 145), 0-100
   13.2 s (real 15.8: 16 % quick - not changed, a question), 100-0 53.7 m, grip 0.81 g (tyrecheck
   working: tarmac 0.77, gravel 0.52), 40-100 11.15 s, gravel power-on body slip 9 deg; tyres all OK;
   partcheck all 10 kinds OK; AI x6 Thruston 276 s, 1 incident, laps 84.1-99.7 s; Sweaty Lamb 519 s,
   6 incidents (4 offs, 2 spins), every car 3 laps, laps 160.8-178.7 s (no bogging, unlike the van
   and the truck). Rolled pictures rest on a side most (166 of 300; the Civvic 98). ROUGH GROUND
   (_rolljump.mjs, 150 s real, seed 1, PC): Sweaty Lamb - 1.88 km, top 81, 1 jump (0.43 s), x2.24,
   0 rolls (the V70 2.22 km, top 102, 1 jump 0.68 s, x2.60, 0 rolls); Deaf Valley - 3.56 km, top
   134, 0 jumps, 0 rolls, 1 put-back (the V70 3.66 km, top 170, 3 jumps, 1 roll to its side, 2
   put-backs). HIGHWAY TRAFFIC, switch off -> on (PC): hwracecheck (motorway, d2, 0.6, seed 4242)
   ALL OK both, racer-traffic contact 1 -> 61 steps, racer-racer 372 -> 15, mean pace 115 -> 120
   km/h; trafficcheck (not in CI) 10 FAILs both, but it does not repeat run to run (the same code
   twice: dual off the carriageway 2,701 and 14,383 car-steps) - with every car named (a copy with
   TFDBG fixed: its contact print threw on a car not in the list) no Defunder is in any contact,
   off-road or wreck line; switch on, walled: one wreck (a Golf and a V70 rolled). PROOF (PC, base
   round88): switch off worldhash (--highway 20), simhash, renderhash (thruston, brands-snatch,
   highway) SAME; switch on simhash DIFFERENT in highway-traffic only (the mix) - [sim].
   QUESTIONS for the owner: the classic Defender (to 2016) or the new one (2020 on); OFF-ROAD / 4x4
   or ROAD; its share (it stands for the Land Rovers, ~1 in 31); the 0-100 (13.2 s against 15.8:
   slower shifts or drivetrain losses would close it); the stock look (green, a white roof, black
   arches and bumper); the exhaust on the left (EST).
7. FJORD FOCUST ST (Ford Focus ST Mk4 2.3 EcoBoost 280 PS, 2019, six-speed manual, 5-door): BUILT
   11-16 behind ?focust=1 (FIX.focust; testlist 'focust'), drivable as ROAD / Hatch and in the
   highway traffic. Real (Ford; auto-data): the 2.3 turbo four across the front, 206 kW at 5,500,
   420 Nm at 3,000-4,000, FWD, 1,433 kg, 4,388 x 1,825 mm, wheelbase 2,700, track 1,567 / 1,556,
   235/35 R19, ratios 2-6 1.952 1.321 1.029 0.821 0.686, final drive 4.063, ABS + ESC; 250 km/h
   (limited), 0-100 5.7 s. EST: first gear 3.231 (the Mk3 ST's, the same box), 6,500 rpm, Cd 0.32 x
   2.25, 61 / 39, CG 0.53 m, mu 1.33, springs 1.5 Hz; its eLSD not modelled. TRAFFIC (VEH 0.37; left
   out with the switch off): it stands for the Focus, ~3 % of the cars (1.05 M of ~35 M, SMMT
   Motorparc 2023); _trafficmix.mjs, 20 000 draws: 2.9 % alone (~1 car in 34), 2.3 % with the
   Transfit and the Defunder on (the vans 16.0 %, the Defunder 2.7 %). tools/newcar.mjs focust-st
   (second PC, &underskin=1; every step ran, the racing photos on their retry): top 257 km/h (real
   250, limited: no limiter in the game), 0-100 5.5 s (5.7), 100-0 36.4 m, grip 1.24 g, 40-100 4.33
   s; tyres all OK; partcheck all 10 kinds OK; AI x6 Thruston 209 s, 0 incidents, laps 63.7-75.6 s
   (the Civvic 197 s); Sweaty Lamb (loose, run apart) 424 s, 9 incidents (5 offs, 3
   spins, 1 put-back), all 3 laps, laps 127.3-144.3 s. Launch (headless, the player's ramp, aids
   off): first spin 1.10 s (the Golf 0.90). HIGHWAY TRAFFIC, switch off -> on (PC): hwracecheck
   ALL OK both, racer-traffic 1 -> 0 steps, racer-racer 372 -> 0, mean pace 115 -> 137 km/h;
   trafficcheck (named copy; not in CI, does not repeat run to run) 10 -> 11 FAILs - no Focust in
   any contact, off-road or wreck line (switch on, walled: a Golf and a V70 rolled, as on car 6).
   PROOF (PC, base round92): switch off worldhash (--highway 20), simhash, renderhash (thruston,
   brands-snatch, highway) SAME; switch on simhash DIFFERENT in highway-traffic only (the mix) -
   [sim]. QUESTIONS for the owner: the Mk4 (2019 on) or the Mk3 ST (2012-18, 250 PS); the stock
   look (Ford Performance blue, a darker roof, black grille, spoiler and mirrors); its share (it
   stands for the whole Focus: ~1 car in 34).
LAUNCHES (owner 11-16 on the Civvic: "touring car not wheel spinning when pulling away seems
unlikely", both with and without TCS; option C: "if you are holding throttle off the start, you
will be revving up effectively off the start, like in real life"): BUILT 11-16 behind
?launchramp=1 (FIX.launchramp; testlist 'launchramp'). FOUND: the physics spins the Civvic's
fronts (headless, floored at once: from 0.16 s, for 5.1 s); the player's held-button ramp
(src/input.ts, 0.26 at once to full over 1.5 s) kept every car from spinning in its first ~1 s
(first spin: the Golf 0.90 s, the M135i 0.97, the Chevelle 1.20, the Civvic 1.37; the Mini never).
NOW: a throttle that goes down at a standstill (under 0.5 m/s) is full at once and stays full while
held; a press on the move ramps as before. REAL GAME (tools/scratch/_launchgame.mjs, the player's
own input path, a free start on Thruston, the first 3 s, off -> on; aids off / on): first spin -
the Civvic 1.4 -> 0.2 s (both), the Golf 0.9 -> 0.1, the M135i 1.0 -> 0.1, the Chevelle 1.2 -> 0.1,
the Sport quattro 1.2 -> 0.1; the Mini and the V70 no spin either way; km/h at 3 s, aids off / on:
the Civvic 42 / 51 -> 45 / 58, the Golf 41 / 44 both, the M135i 46 / 52 -> 43 / 50, the Chevelle 32 /
38 -> 29 / 38, the Mini 38 -> 47, the V70 58 -> 65, the S1 84 / 88 -> 88 / 89. START TYPES (the
Civvic, aids off): a standing grid (Thruston, 5 AI) or a stage start (Sweaty Lamb, 5 AI) with the
gas held through the countdown - the same either way (the ramp is full by the green: first spin
4.1 s / 4.0 s, the same 50 / 51 of 90 samples spinning); the gas let go in the countdown and pressed
at the green - first spin 5.6 -> 4.4 s (Thruston), 5.3 -> 4.3 s (Sweaty Lamb); the highway's rolling
start (the formation drives the car) - the same either way; a free start on Sweaty Lamb 1.1 -> 0.1
s; lift and press again at 30 km/h - the ramp the same either way (0.41, 0.56, 0.70, 0.85 at 0.3 s
steps). The AI is not touched (input.ts is the player's only); simhash, switch off and on, SAME
(PC; it drives the player with its own input). NOT TESTED: a RESET put-back that rolls on at
speed (by construction: it is over 0.5 m/s, so the ramp applies; a throttle held for 1.5 s is
full either way), a phone's touch pedal (the same path as the key), the walkthrough (no card:
not a new mechanic). QUESTION for the owner: a stab of the gas from rest is now full throttle,
so a gentle pull-away from rest is no longer possible on the button (the ramp was made for that,
11-02); right?

## PASSED 11-16 (owner: "A and b"; "pembreezy has messy fences but mostly good") - PEMBREEZY, the
circuit at half size and Pembreezy RX at full size, plain levels (was ?pembreezy=1), the fences tidied

PROOF (the three 11-16 passes together; the second PC, both sides there): the code before them
(6f01047a) with ?gpustat=1&hwtrips=1&pembreezy=1 (HWTRIPS=1 PEMBREEZY=1 for the node tools) against
the new code (497c9c30, 6c5d53af on round92) plain - simhash SAME (13 runs, plus drive runs on
Pembreezy and Pembreezy RX), worldhash --highway 20 SAME (every level and the highway's 20 km),
renderhash SAME (Pembreezy, Pembreezy RX, Thruston, the highway); tools/scratch/_hwtrips.mjs (160
km, the laptop) the same line for line (but the step timings); the report
(tools/scratch/_gpustat.mjs, day, 12 s, the laptop): the base with ?report=1&gpustat=1 and the new
with ?report=1 both post the 22 extra numbers (35 a frame) and the device's hints, phonereport
printing them.

  PEMBREEZY BUILT 11-16 behind ?pembreezy=1 (owner's answers 11-15: fail point both the gravel
  hairpin and the fast tarmac sweeper onto gravel; the real joker; coastal dressing; the circuit the
  National / BTCC lap, all tarmac, half size, one venue with the RX): pembreezy-venue.ts (Pembreezy
  Circuit, 1159 m in game, 2333 m mapped / 2343 real) and pembreezyrx-venue.ts (Pembreezy RX, full
  size, 2045 m in game, 2063 traced; gravel 1055-1629 m, 28 %; the joker round the outside of the
  gravel loop's right-hander, BRX 2022 clockwise "Hansen's"), one map download, one dressing, two
  builds (two scales). barriercheck OK and venueaudit clean on both. ENGINE: PEMBREEZY.
  OWNER QUESTIONS (11-16): the RX route (the map's classic lap is 2.06 km; BRX lists Pembrey's
  rallycross at 1400 m and the layout has changed since 2022 and runs both ways); the scale (the
  full-size RX is longer than the half-size circuit; one build needs one scale); the unraced circuit
  pieces left out of the RX build (as Croughed RX); a proper Welsh flag drawing (today the flag
  prop in white, green and red in turn); whether the foreign-weather rule covers Wales.
  OWNER 11-16 ("ok yes" to the recommendations): the classic clockwise RX lap as built; the scales
  as built (RX full, circuit half); the unraced circuit pieces left out of the RX; the plain Welsh
  flag (a dragon flag later); the dunes as placed; Wales is in the UK (no foreign weather); the tyre
  walls decided after the clean frame numbers.
  MESSY FENCES (owner 11-16: "pembreezy has messy fences but mostly good"): FOUND (tools/venueplan.mjs
  plans, now with the loose objects by kind; tools/scratch/_tyrechains.mjs; photos at the flat-out
  zoom 0.32, tools/scratch/_pbzshots.mjs ZOOM=): the map's tyre walls (19 lines round the circuit,
  15 in the RX build) were laid wherever mapped - on the RX the circuit's Speedway, Brooklands,
  outer south and paddock-side walls stood in open grass 44-121 m (median) from the raced road, one
  across the paddock; on the circuit the rallycross section's wall stood alone in the infield 45 m
  off; where the edge's own two rows run beside a mapped wall its stacks more than 1 m off them
  stood as a jagged fringe; and lone tyres and 3-13 m stubs were left where a road or the edge's
  rows cut a wall. FIX (VenueSpec.tidyTyres on both levels, world/venuetyres.ts; every other venue
  as before): a wall standing mostly more than 40 real m past every raced road's edge left out, its
  stacks within 3 m of the edge's rows left out, runs under 20 real m left out. MEASURED: tyre stacks
  circuit 1366 -> 1231 (chains 18 -> 11, lone tyres 3 -> 0), RX 2746 -> 1336 (the mapped walls kept
  round the raced road whole; the lone stacks left on the RX, 11, are the shared rallycross
  dressing's apex blocks squeezed by its bales - kit.ts rxDress, not changed). barriercheck OK,
  venueaudit nothing overlaps, propcheck clean on both; the menu thumbnails unchanged. Photos before /
  after (844x390, 390x844, zoom 0.32, and the plans) in the hand-back.
  BEFORE THE DEFAULT (the last worker's open checks, 11-16; the second PC, CHECK_PORT 8093):
  - FULL-FIELD RACES (tools/scratch/_pbzrace.mjs, 20 AI, 4 laps, your car on the racing AI as
    well): Pembreezy RX (rx-super) seed 1 / 2 - 20 of 20 AI finished both; AI off the road a
    median 32 / 29.5 s a race (max 53.6 / 95.9), put back 33 / 32 times (about half of them at lap
    1200-1300 m, the gravel right-hander and the joker's mouth: Hansen's), 4 / 8 rolls; YOUR car
    (the tool's own racing driver, which has no stuck put-back) stuck both times on the gravel -
    seed 1 at lap 1492 m 14.6 m off its centre, seed 2 at lap 1224 m 10 m off (the joker's mouth),
    not finished. Pembreezy Circuit (saloon-rwd) seed 1 / 2: your car finished both (4.8 / 0 s off);
    AI off a median 4.7 / 0.9 s, put back 3 / 1, 1 / 0 rolls; 8 / 10 AI on their last lap when
    the race closed (a 1.16 km lap). No page errors.
  - aijokercheck (the racing AI alone, rx-super, difficulty 4, seeds 1-5, the laptop): the joker
    branch found (357 points); one gate entry on 4 of 5 (seed 3, planned on lap 5, none: its
    progress jumped a lap on the joker loop and the 5-lap run ended before the gate - the same
    split laps as Holy Jeez's, 12.0 + 38.3 s, a tool artifact, not proven either way); off the
    road 18.4-34.9 s in 360-388 s (Holy Jeez 7.5-10.1 s in 234-239 s, Knobhill 5.4-6.9 in
    224-230 s, the same run).
  - CLEAN FRAME A/B (tools/framecheck.mjs, CPU x4, rx-super; the PC with nothing else running;
    our work a frame, median ms; A = Pembreezy RX before the tidy, B = after it, C = Croughed RX,
    D = Pembreezy RX with no mapped tyre walls, "leaveOut": ["tyres"] for this run only):
    | | A | B | C | D |
    |---|---|---|---|---|
    | 20 AI | 202.0, 219.3 | 208.3, 203.6 | 185.9, 200.3 | 190.4, 203.9 |
    | no AI | 38.3, 35.0 | 33.2, 31.5 | 22.8, 22.4 | 28.7, 16.3 |
    With 20 AI every run is in the PC's catch-up loop (12 steps a frame): the AI's cost, no level
    clearly apart. With no AI (the drawing): the tidy took ~4 ms off (A -> B), Pembreezy RX is
    ~10 ms a frame heavier than Croughed RX (B 32 vs C 23), the remaining mapped tyre walls ~3-4 ms
    of it (B 33.2 vs D 28.7; D's second run 16.3 painted 376 tiles to the others' ~900 - not a
    like run). (A 20-AI B run at 07:08 overlapped another job and is left out; another A run hung
    and was stopped.) THE OWNER DECIDES whether to thin the RX's remaining tyre walls.
  The switch ?pembreezy=1 removed with its test entry; both levels plain in TEST MODE (CIRCUITS,
  RALLYCROSS).

## PASSED 11-16 (owner: "A and b"; yes to "raise to a measured 2 in 12 ... a missed car stays left until the
next exit") - THE TRAFFIC'S TRIPS, the default (was ?hwtrips=1): leaving by the slips, fuel stops, joins
from the on-ramps, at the raised rolls; the old nearside-only fuel roll (trafficFuel.ts mayStopForFuel,
STOP_SHARE) deleted.

PROOF (the three 11-16 passes together; the second PC, both sides there): the code before them
(6f01047a) with ?gpustat=1&hwtrips=1&pembreezy=1 (HWTRIPS=1 PEMBREEZY=1 for the node tools) against
the new code (497c9c30, 6c5d53af on round92) plain - simhash SAME (13 runs, plus drive runs on
Pembreezy and Pembreezy RX), worldhash --highway 20 SAME (every level and the highway's 20 km),
renderhash SAME (Pembreezy, Pembreezy RX, Thruston, the highway); tools/scratch/_hwtrips.mjs (160
km, the laptop) the same line for line (but the step timings); the report
(tools/scratch/_gpustat.mjs, day, 12 s, the laptop): the base with ?report=1&gpustat=1 and the new
with ?report=1 both post the 22 extra numbers (35 a frame) and the device's hints, phonereport
printing them.

15. TRAFFIC (and unaggravated police) stop for fuel now and then and take slip roads (the petrol
    station stops exist, ai/trafficFuel.ts, 11-11: check how often); aggravated police as now.
    OWNER 11-15: 2 in 12 take the next slip road and leave; 5 in 40 pull into a fuel station;
    unaggravated police the same, chasing police never; traffic also joins from the on-ramps.
    FOUND (tools/scratch/_hwtrips.mjs, 20 km at 100 km/h x motorway / dual x countryside / Deaf
    Valley x seeds 4242 / 7, traffic 0.6, on the PC): today 13 of 136 cars of our way passing a
    roadside station pulled in (9.6 %: a 15 % roll for nearside-lane cars only), no police car
    ever; no car left by a slip or joined.
    BUILT behind `?hwtrips=1` (FIX.hwtrips; ai/trafficTrips.ts, ai/trafficPath.ts; testlist
    'hwtrips'; ENGINE.md THE TRAFFIC'S TRIPS): one roll per car per slip road (2 / 12) or station
    (5 / 40) 500 m ahead, in any lane; the car moves over to the nearside lane, indicates, takes a
    short / long slip to its gate or a junction's off-slip round the roundabout and on; out of sight
    it is put back as a new car. A car put back ahead now and then (2 / 12, where one is in reach)
    starts on a junction's on-slip or a side road's / services' end, gives way, merges. One car at
    a time pulls in at the pumps (two met there). No walkthrough card (nothing the player must do).
    MEASURED (switch on, the same 160 km): rolls at a slip 308, won 57 (18.5 %); of the cars
    passing a slip 35 of 284 left (12.3 %: traffic 25 / 224, police 10 / 60); 15 winners missed it
    (still not in the nearside lane 55 m before), the rest put back before they got there. Fuel: won
    17 of 147 rolls (11.6 %), pulled in 10 of 131 passing (7.6 %), 6 missed; police 0 of 27. Joins:
    4 placed, 3 merged in 12-14 s, 1 put back before merging, none held at the give-way. Paths
    checked headless (a forced junction exit: 27 m/s on the slip, ~4-5 m/s round the ring, out).
    Switch off: simhash highway-traffic / highway-ai SAME. Traffic step (node, PC) 263 -> 298 us
    mean (different chases each way); framecheck highway, PC x4 (in its catch-up loop, one run
    each): work median 39.4 -> 42.5 ms, frame median 83.3 both. Photos: tools/scratch/_trips/
    (exit, junction, join).
    RATES RAISED (owner 11-16: yes to "raise to a measured 2 in 12 ... a missed car stays left until the
    next exit"): the rolls LEAVE_ROLL 0.24, FUEL_ROLL 0.36 (were 2 / 12 and 5 / 40); a car that
    misses its slip stays in the nearside lane and goes for the next one (goForNextExit). MEASURED
    (_hwtrips, 480 km: motorway / dual x countryside / Deaf Valley x seeds 4242 / 7 / 11, 40 km
    each, traffic 0.6, the laptop): of the cars passing a slip 151 of 944 left (16.0 %: traffic
    118 / 765 = 15.4 %, police 33 / 179 = 18.4 %); rolls won 248 of 915, 17 carried on to the next
    slip, 17 dropped (a chase, a breakdown, a slip's line it could not meet); fuel 58 of 433 pulled
    in (13.4 %: traffic 40 / 363 = 11.0 %, police 18 / 70 = 25.7 %), won 164 of 414, 84 missed (not
    in the nearside lane in reach, or the pumps taken). The first try (0.19 / 0.21, 160 km): 14.2 %
    and 7.3 %. Joins 8, 6 merged, 2 held, 2 lost before merging. Traffic step 146-307 us (node).
    The same seed with the old rolls (motorway / countryside 11): touches with a car on a trip 22 ->
    329 - one cruising police car held ~5 m behind a car waiting in the nearside lane for its next
    slip for ~12 s (the count is pairs coming within 5 m, not crashes); all contact steps 3065 ->
    2190.

## PASSED 11-16 (owner: "A and b") - THE PHONE REPORT'S GPU AND LAYER NUMBERS, the default with every
`?report=1` (was ?gpustat=1); nothing runs without the report. The fences (one frame a second
made to wait) come with every report run now.

PROOF (the three 11-16 passes together; the second PC, both sides there): the code before them
(6f01047a) with ?gpustat=1&hwtrips=1&pembreezy=1 (HWTRIPS=1 PEMBREEZY=1 for the node tools) against
the new code (497c9c30, 6c5d53af on round92) plain - simhash SAME (13 runs, plus drive runs on
Pembreezy and Pembreezy RX), worldhash --highway 20 SAME (every level and the highway's 20 km),
renderhash SAME (Pembreezy, Pembreezy RX, Thruston, the highway); tools/scratch/_hwtrips.mjs (160
km, the laptop) the same line for line (but the step timings); the report
(tools/scratch/_gpustat.mjs, day, 12 s, the laptop): the base with ?report=1&gpustat=1 and the new
with ?report=1 both post the 22 extra numbers (35 a frame) and the device's hints, phonereport
printing them.

THE FRAME-DROP HUNT, PREP (JOB 3b; owner 11-15: "The frame rate drop needs to be chased down").
  KNOWN: the phone gives 53-92 frames/min over 20 ms on the highway zoomed out while our JS is
  ~7 ms; halving the ground uploads did not change it; the 11-13 build gives the same.
  BUILT behind `?gpustat=1` (FIX.gpustat, report only; ui/gpustat.ts, render/layerclock.ts,
  tools/phonereport.mjs; testlist 'gpustat'; ENGINE.md One frame): the GPU ground's WebGL timer
  where the browser has one, fences once a second (the GPU ground's finish and the 2D screen
  canvas's paint, each less the same fence with nothing queued), how late each frame's callback
  began, our whole work, every draw layer's ms, the props drawn, and the device's hints (timer,
  GPU name, battery, CPU pressure, visibility / focus, long tasks). NO THERMAL OR LOW-POWER API
  on iOS: the report's "capped at 30 fps" and the fences rising over a run are the only proxies.
  MEASURED (tools/scratch/_gpustat.mjs, the laptop: AMD Radeon iGPU via ANGLE D3D11, 440x738 dpr
  3, CPU x1, the highway on the autopilot zoomed out, traffic 0.6, 40 s each; medians, ms):
  | | work | draw | gpu (WebGL ground) | GL finish work | 2D paint work | night | blit | cars | rest |
  |---|---|---|---|---|---|---|---|---|---|
  | day | 7.6 | 4.2 | 0.9 | 6.6 | 7.3 | 0 | 0.6 | 0.6 | 1.7 |
  | night 0.9 | 7.4 | 4.6 | 0.8 | 7.5 | 6.9 | 0.7 | 0.6 | 0.7 | 1.5 |
  | rain 0.8 | 6.9 | 3.8 | 1.0 | 6.1 | 5.8 | 0.3 | 0.6 | 0.4 | 1.5 |
  | skip=world | 3.9 | 1.5 | 0.9 | 2.1 | 6.0 | 0 | 0.2 | 0.2 | 0.9 |
  (rest: draw less the named layers - the marks, the camera, the art buffer's clears; ground,
  deck, still, props, overhead, fx, rain each 0.0-0.2; HUD 0.6.) Skipping props, the cars, the
  night or the rain did not move the fences (2D paint 8.9-9.3 ms raw each). CANDIDATES: (1) the
  2D screen canvas's own paint, ~6 ms of GPU work a frame here whatever is drawn (the full-screen
  clear, blits and HUD at this size); (2) the world's 2D drawing on the GPU: GL finish work 6-7.5
  ms with the world, 2.1 without, while its CPU time is under 2 ms; (3) slow frames here are our
  JS (work 18-20 ms) begun late (5-6 ms: something ran before the frame - 4-8 long tasks, 0.5-1.3 s,
  in 40 s). THE PC (GTX 980 Ti via ANGLE, 4 cores, its browser in the services session - each
  frame's callback began ~10 ms late there; the same run): 2D paint work day 5.7, NIGHT 8.6, RAIN
  10.2 ms; GL finish work 1.0-1.3; the night layer's CPU 4.0 ms (5.4 in slow frames); slow frames
  day 3.3 %, night 47.8 %, rain 27.5 % - (4) the night layer and the rain add 2D paint there, and
  the night layer's CPU, on a slower CPU, is the biggest named slice. The phone's numbers decide;
  nothing is changed yet.
  Switch off: renderhash highway + thruston SAME (PC, against round80).

## PASSED 11-15 (owner: "Pass") - THE WAITING POLICE WAKE, the default (was ?hwparked=1); any driver with heat
wakes them, the 60 m witness kept.

14. PARKED POLICE wake when passed with a wanted level on.
    OWNER 11-15: wake when you pass within their sight with >= 1 star: pull out after ~1 s and join
    the chase; no stars = stay parked; SPEEDING PAST a parked police car with no stars GIVES A
    STAR, as a speed camera does ("hardly a new rule just it applied"); a walkthrough card.
    FOUND (tools/scratch/_parkedpolice.mjs, 8 km of motorway / dual, countryside / Deaf Valley,
    seeds 4242 / 7, on the PC): today a waiting car joins only while a star's chaser is OWED, at
    once and from up to 200 m ahead (joinBySight); held at 1 star with its chaser out, of 11
    waiting cars met 0 woke, 9 passed stayed put. Speeding past one at 130 km/h already gives a
    star (any police car within 30 m sees it): 11 of 11 passed, at a median 3.3-3.9 m.
    BUILT behind `?hwparked=1` (FIX.hwparked; ai/policeWake.ts wakeWaiting from trafficPolice.ts
    runChase; testlist 'hwparked'; ENGINE.md THE WAITING POLICE WAKE): a waiting car of our way
    that a driver with heat passes (level with it or past it, within its 200 m sight, on its
    level) pulls out 1 s later and joins the chase, up to the 3 chasers at most whatever the stars
    have sent; joinBySight leaves waiting cars to it (no more pulling out ahead of you); speeding
    past a waiting one is seen out to 60 m (a forecourt stands back), not only 30; a POLICE card in
    the highway rules (guide.ts, both the solo and the VS AI decks).
    MEASURED (the same runs, switch on): held at 1 star, of 12 waiting met 8 woke for you - 1.0 s
    after you drew level (one 0.4 s: its clock started by a speeding traffic car passing it first),
    you 8-23 m past it - 2 woke for another driver with heat, 0 passed stayed put; at 130 km/h a
    star from 20 of 20 passed (one 22 m off). Photos of the card: tools/scratch/_policecard/.

## PASSED 11-15 - BUG 9, THE AI'S SLIDES BY THE GROUND (owner: "bug 9a ai slide approved") and THE PACE
DIAL (owner, after tuning live: "You can remove the sliders now"), the default (were ?aislide=1,
?aipace=1); the live pause-menu dials removed, PACE kept in the setup's AI DRIVERS panel; the spin
mistakes left as built (inert); the presets settled (below). PROVED (the second PC, simhash):
round75 with ?aipace=1 = the PACE-default commit plain, SAME; round75 with ?aipace=1&aislide=1 =
the slides-default commit plain, SAME; then the presets on their own [sim] [look] commit.

9. AI SLOW ON SLIPPERY SURFACES (measure first: an AI change).
   OWNER 11-15 GO (one switch, after bug 10): "they don't seem to deviate from racing line even if
   it's quicker ... slowly drive the racing line even if taking a bit of curb is quicker ... don't
   slide into corners even as a mistake"; "Ai should slide more on ice but try and go fast still".
   Build: hold a slide at each surface's own best slip angle (on ice slide MORE, still fast); more
   corner speed off tarmac; use kerbs / other lines when quicker (check the line first); mistakes
   by skill. (Option A as first written - catching slides earlier on ice - was the wrong way.)
   MEASURED 11-15, NOTHING CHANGED (tools/scratch/_aislip.mjs: node, one top-difficulty AI alone,
   its flying lap; Thruston and Knobhill with their tarmac given the grip numbers of each surface -
   mu, peakK, longK, plough - so the line and the plan read that grip too; hatch-rwd, rally-4x4,
   rx-super, f2-rwd; the FAIR REFERENCE is the same AI with its plan's corner and brake factors
   (ai/line.ts K_CORNER 0.88, K_BRAKE 0.70) scaled x1.15 / x1.3 / x1.5, and the same AI with its
   slip-feel throttle lifts taken out (NOFEEL), each in the tool only):
   - AGAINST THE GRIP: a lap on each surface over the tarmac lap, against sqrt(mu ratio) (a lap
     held by the grip alone): the 4x4 and the RX car match it within 4 % on every surface, both
     tracks (gravel x1.19-1.22 vs 1.23, snow x1.69-1.73 vs 1.71, ice x2.58-2.72 vs 2.80). The 2WD
     cars lose more on loose ground: hatch snow x1.87-1.90, sand x1.61-1.62 (vs 1.31: sand's plough
     drag too), grass / mud +3-7 %; F2 snow x1.85-1.93, grass x1.54-1.58, sand x1.43-1.52, ice
     x3.20 at Thruston; wet and gravel within 3 % for all but the F2 in the wet (x1.19-1.27,
     vs 1.14).
   - THE PLAN IS NOT THE CAUSE: scaled x1.15-1.5 the AI is 0-9 % quicker and stays on the road,
     but by as much on TARMAC (Thruston 6-8 %, Knobhill 0-4.5 %) as on slippery ground; the 4x4 and
     RX car gain 0-6 % on gravel, ice or grass, mostly nothing (already 1.2-11 s a lap off the road
     there). Apexes at 0.72-1.02 of the plan on every surface, tarmac 0.79-0.93.
   - WHERE THE 2WD TIME GOES: below its own target with the throttle part-open on the slip feel
     (wheelspin, rear slip) - F2 Knobhill snow 38.5 s of a 71.6 s lap, sand 27.5 s; hatch Thruston
     snow 18.6 s, ice 94 s of 201 s (part throttle 66-77 % of an icy lap; tarmac 14-42 %) - and full
     throttle short of the target (traction: the physics). TAKING THE LIFTS OUT IS SLOWER: F2 snow
     -8..-16 %, sand -58..-82 %, grass -7..-13 % with more off the road; hatch -0.1..-2 % (on ice at
     Thruston it did not finish the lap); 4x4 / RX within 2.3 %. The lifts are right: the loss is
     the car's traction, not the driver.
   - ON ICE the slides grow: rear-slide catches 10-67 s a lap, off the road 3-17 s a lap (4x4, RX,
     F2), the hatch at Knobhill 15.6 s in one run (a spin). The driver's slide limits are fixed
     angles (ai/driverSteps.ts slideStep: understeer lift past 0.14-0.20 rad front slip, catch past
     0.18 rad rear) while each surface's tyre peaks at its own slip (surfaces.ts peakK: ice 0.70,
     tarmac 1.00, snow 2.00, sand 2.20, gravel 2.40).
   - NOT MEASURED: the real weather (rain's wetness, snow and ice laid in patches), the native loose
     levels (Sweaty Lamb, Slidden Hill, the stages), TCS on, contact, a human reference (the
     scripted demo driver is 34 % slower on tarmac and does not finish an icy lap: no reference).
   OPTIONS (none built; A and B leave the AI on tarmac unchanged by construction):
   - A. Slide limits by the ground's peak slip: the lift / catch angles x the surface's peakK over
     tarmac's (tarmac x1). Expected: fewer slides and offs on ice; later lifts on gravel, snow and
     sand. Risk: the AWD cars are already at the edge on loose ground. S.
   - B. A plan bonus off tarmac for 2WD cars only (K x1.1-1.15 where mu < 0.8): measured +2-9 % a
     lap, 0 off for the hatch and the F2. Risk: more offs in traffic; the 4x4 / RX gain nothing. S.
   - C. Nothing: the AI tracks the grip; the 2WD cars are traction-limited, as yours are.
   RECOMMENDATION: ask where it was seen (car, level, weather). A 2WD car on snow or sand: C (it is
   the car) or B; the AI losing it on ice: A first, measured with _aislip, then in a field.
   BUILT 11-15 behind ?aislide=1 (FIX.aislide, ai/driverSlide.ts; testlist 'aislide'; ENGINE.md
   THE AI'S SLIDES BY THE GROUND), the owner's GO in four steps, each measured with _aislip:
   1. HOLD A SLIDE: the tyre law now writes each axle's peak slip angle (car.t.aPeakR: tarmac
      ~0.12 rad, gravel ~0.19, sand ~0.16, wet / snow / ice the 0.10 floor); on ground under mu
      0.7 (not tarmac, wet or dry) a rear slide in a corner going the corner's way is held on the
      throttle at 1.25 x that (0.15-0.30 rad) - the loose hairpins' drift law, now any corner and
      every rear- or four-wheel-driven driver - with 2 m x sqrt(0.6 / mu) to the edge (ice ~4.5
      m); the catch, the understeer lift and the slip feel read the ground's peak too. TRIED: wet
      tarmac in it (mu 0.85 threshold) - off the road 7 -> 24 s over the runs, out; the 2 m edge
      on ice - off 48 -> 86 s, so the room grows as the grip falls.
   2. COMMIT OFF TARMAC: a 2WD car plans 1.12 x the corner grip on mu 0.25-0.7 (gravel, grass,
      sand, mud, snow). MEASURED alone: every car +1-3 % a lap; the 2WD cars no more offs, the
      AWD cars 1-3 s more off a lap on gravel and snow, every car more off on ice (65 vs 48 s) -
      so 2WD only, not ice.
   3. KERBS: the line did NOT use them - it kept its middle 1.6 m inside the road's edge and the
      kerbs lie outside the edge (render/kerbs.ts, halfW to halfW + 2.4 m). Now beside a kerb it
      may come to 0.6 m of the edge (~0.3 m of wheel on the kerb), and the driver's lateral clamp
      lets it. Tarmac circuits change: alone +0.6 % a lap, no offs.
   4. MISTAKES BY SKILL: there already were (ai/driverLane.ts: per corner, by the driver's own
      random stream, severity larger the lower the skill: late / early / throttle / lift).
      MEASURED before: of 90 at Realish and 200 at Mobile none spun or left the road on tarmac or
      gravel. Now while a 'late' or 'throttle' one runs the catch is x (1 + 1.5 x severity),
      nothing held, no understeer lift on a 'late' one, and both twice as big.
   MEASURED, all four on (the laptop - the second PC ran 5x slower beside the other worker's
   renderhash; _aislip, Thruston + Knobhill laid in each surface, one flying lap, top difficulty,
   traits seeds 1 and 2, per car class over 8 runs: lap off -> on, sliding s / lap, off s / lap):
   - gravel 2WD 58.4 -> 57.0 s (+2.6 %), sliding 2.8 -> 3.3, off 0.7 -> 0.9; AWD 57.3 -> 57.0
     (+0.6 %), 4.7 -> 6.8, 1.4 -> 1.6. sand 2WD +0.1 %, 4.0 -> 5.5, off 0; AWD +0.3 %, 5.8 ->
     7.8, 1.9 -> 2.4. grass 2WD 71.4 -> 70.6 (+1.1 %), off 1.5 -> 3.5 (5 -> 11 offs); AWD
     +0.6 %, off 4.8 -> 4.2. snow 2WD +1.0 %, 10.3 -> 12.7, off 0; AWD +0.9 %, 12.4 -> 13.8,
     1.5 -> 1.4. ice 2WD 140.8 -> 139.5 (+2.0 %, laps over 7: one unfinished before, none
     after), spins 8 -> 3, off 5.7 -> 7.2; AWD +0.3 %, off 7.6 -> 5.4. tarmac -0.1 % both
     (the kerbs; no offs), wet -0.2 / -0.6 %. No spins anywhere but ice.
   - BY SKILL (Realish, 5 drivers each, 3 laps, hatch + 4x4, both seeds, 120 runs a side):
     mistakes slid (rear past its peak 0.3 s+) tarmac 9 of 42 -> 17 of 43, gravel 10 of 42 ->
     22 of 41; still NO mistake spun or left the road on tarmac or gravel (one on ice, either
     side); gravel offs 2 -> 32 (1 -> 36 s over 40 runs: brushes past the edge), laps 1.5-1.7 %
     quicker; ice the same mess either way (spins 23 -> 27, unfinished 3 -> 5). The weakest
     drivers drew the fewest mistakes in these runs (their dice), so by-skill counts are thin.
   - THE HOLD ANGLE (owner: "see if greater angle speeds up lap times"; HOLD_K 1.25 built, 1.6
     and 2.0 tried with HOLD_MAX raised 0.30 -> 0.45 - at 1.6 gravel's hold sat on 0.30): laps
     within 0.3 s of 1.25 on every surface and class (gravel 2WD 57.0 / 57.1 / 57.1, AWD 57.0 /
     56.9 / 56.9; snow 2WD 84.1 / 84.0 / 84.2; ice 2WD 139.5 / 139.7 / 142.5, spins 3 / 3 / 6),
     sliding much the same (the hold only acts once the rear is past half the hold, and the
     cars rarely get the rear out that far on the throttle). A bigger angle does not speed them
     up. OWNER TO DECIDE the angle (1.25 kept).
   NOT MEASURED: a full field (contact), the real weather's patches, the native loose levels'
   own laps (Sweaty Lamb photographed only), mud.
   OWNER 11-15 (JOB 1b): hold angle 1.25 kept; the gravel-edge brushes fine (no change).
   MISTAKES THAT SPIN ("yes but rare-ish"): BUILT inside ?aislide=1 (driverSlide.ts spinChance):
   a 'late' / 'throttle' mistake spins with 0.25 x (1 - skill); never caught, the throttle held
   1.2 s past the apex, the wheel held 0.7 of the lock into the corner. MEASURED (_aislip, laps
   2-4, Thruston + Knobhill laid in tarmac and gravel, hatch-rwd + rally-4x4, Mobile + Realish,
   5 drivers x 2 seeds = 160 runs): mistakes meant to spin 21 (all at skill under 0.4, ~13 % of
   their 159 mistakes), SPINS 0 - the most a car turned from where it went in one was 0.14-0.32
   rad (hatch) and 0.31-0.66 rad (4x4; a spin counts past 1.22). Laps and offs as before (within
   0.3 s). So the cars do not spin from it; not forced further (asked).
   PACE DIAL + THE AI DRIVERS DIALS LIVE: BUILT behind ?aipace=1 (FIX.aipace; ai/tune.ts paceOf,
   game/aitune.ts, menu/aidrivers.ts showLiveDials; testlist 'aipace'; ENGINE THE AI DRIVERS DIALS
   LIVE): PACE x0.8 (0) .. x1 (0.5) .. x1.3 (1) on every driver's corner and braking grip; in the
   test-mode pause menu AI DRIVERS > moves all seven dials mid-race (photos tools/scratch/
   _aidials-*.png; _aidialshot: PACE 0.9 + SKILL 0.9 -> paceK 1.24, skill +0.4 on the field's
   cars, RESET back). MEASURED (_aislip AIPACE=1, ?aislide=1 on, Realish, 5 drivers, laps 2-3,
   mean lap s / offs over the 5 / s off; PACE 0.3, 0.5, 0.7, 0.9):
   - tarmac Thruston hatch 70.5 / 68.9 / 67.0 / 65.4, no offs; 4x4 64.5 / 62.6 / 60.1 / 58.2, no
     offs. Knobhill hatch 46.8 / 46.1 / 45.5 / 44.9, no offs; 4x4 43.5 / 42.3 / 41.3 / 40.4, offs
     0 / 1 / 3 / 4 (0 / 0.5 / 2.2 / 5.1 s).
   - gravel Thruston hatch 83.4 / 81.5 / 79.1 / 77.8, offs 0 / 3 / 4 / 16 (0 / 1.8 / 3.4 / 15.8 s);
     4x4 78.4 / 75.7 / 72.5 / 69.9, offs 7 / 6 / 6 / 18 (4.4 / 5.5 / 6.4 / 17.5 s). Knobhill hatch
     51.1 / 50.6 / 49.9 / 49.2, offs 0 / 1 / 4 / 4 (0 / 0.3 / 7.2 / 7.8 s); 4x4 47.9 / 46.6 / 45.3
     / 44.5, offs 1 / 0 / 4 / 11 (0.3 / 0 / 4.6 / 14.7 s).
   A starting point: 0.7 (x1.12) is 1-4 % a lap quicker than 0.5, a few more offs on gravel; 0.9
   (x1.24) 3-8 % quicker, still clean on tarmac for the hatch, 3-9x the time off on gravel. NOT
   MEASURED: a full field (contact), the highway, stages, the live dials' effect mid-race (only
   that the traits change).
   THE PRESETS SETTLED (owner 11-15, after tuning live; ai/tune.ts tuneOf): every difficulty's
   preset = its centre + 0.10 skill, + 0.03 risk, aggression and PACE - added to the presets, not
   the centre arrays (the centres are also the pace-by-skill reference). Skill / risk / aggression
   by difficulty, MOBILE .. REAL: 0.40 / 0.41 / 0.43, 0.50 / 0.47 / 0.48, REALISH 0.60 / 0.53 /
   0.53, RICH 0.70 / 0.59 / 0.58, REAL 0.80 / 0.65 / 0.63; PACE 0.53 (x1.02) on each; spread,
   defence, mistakes 0.5 as before. Nothing clamps (the highest is 0.80).
   MEASURED old presets -> new (slides and PACE the default on both sides; tools/aifieldcheck.mjs,
   node, 6 hatch-rwd AI with contact, 3 laps, seeds 7 / 3 / 11 summed; lap = the mean of laps 2-3;
   off = seconds off the road, all cars; incidents = well off + spins + big hits + resets; touches
   = contact events; run-ins = nose-to-tail touches):
   - Thruston Realish lap 67.54 -> 66.58 s (-1.4 %), off 12.6 -> 7.7 s, incidents 3 -> 1, touches
     114 -> 131, run-ins 105 -> 90; Real 64.01 -> 63.54 (-0.7 %), 8.1 -> 12.4 s, 3 -> 1, 259 ->
     130, 182 -> 106.
   - Brands Realish 79.66 -> 79.30 (-0.5 %), off 14.2 -> 21.8 s, incidents 6 -> 5, touches 342 ->
     333, run-ins 251 -> 230; Real 76.53 -> 75.68 (-1.1 %), 18.6 -> 59.0 s, 3 -> 10 (3 off, 5
     spins, 2 resets), 291 -> 548, 159 -> 332.
   - Sweaty Lamb Realish 149.04 -> 146.49 (-1.7 %), off 166.8 -> 61.8 s, incidents 30 -> 11,
     touches 358 -> 356, run-ins 207 -> 218; Real 144.14 -> 143.78 (-0.2 %), 72.2 -> 52.5 s, 7 ->
     7, 194 -> 352, 134 -> 219.
   - Slidden Hill Realish 52.83 -> 51.79 (-2.0 %), off 257.4 -> 255.6 s, incidents 37 -> 40,
     touches 246 -> 333, run-ins 93 -> 177; Real 50.59 -> 50.83 (+0.5 %), 237.2 -> 239.5 s, 37 ->
     40, 193 -> 41, 125 -> 22. (Its off seconds are as high on both sides; not looked into.)
   Real stays quicker than Realish everywhere. Touches swing hugely run to run on both sides (4 to
   432 in one run; Brands Real's new seed 7 alone is 432 of its 548 and 38 of its 59 s off), so at
   3 seeds the contact numbers are noise; the laps are the steadier read.
   PILE-UPS old -> new (tools/scratch/_pileups.mjs on the second PC, the real game, 19 AI, the
   default difficulty Realish, 240 s, seeds 1 + 2 summed; run-ins = touches into a stopped or much
   slower racer):
   - Brands: touches 214 -> 224, incidents 80 -> 92 (4.05 -> 4.63 per 10 km, 2.68 -> 2.43 touches
     each), run-ins 6 -> 27, at 15 km/h+ 80 -> 72, mean lap 86.95 -> 87.35 s, 78.1 -> 78.4 km/h.
     By seed: s1 82 -> 113 touches, run-ins 4 -> 13; s2 132 -> 111, 2 -> 14.
   - Knobhill RX: touches 227 -> 193, incidents 74 -> 59 (5.18 -> 4.01 per 10 km, 3.07 -> 3.27
     each), run-ins 44 -> 42, at 15 km/h+ 83 -> 50, mean lap 59.0 -> 56.8 s, 56.4 -> 58.2 km/h.
   (Offs are not in this tool: aifieldcheck above has them.)

## PASSED 11-15 (owner: "Pass") - THE SINGLE-LANE ROLLING-START FIX AND THE AI CRASH PUT-BACKS BY YOUR RESET'S
RULES, the default (were ?rollfix=1, ?aireset=1). Numbers: TODO 3a2 item 10 (rolling starts) and the AI extras' 2a note.

## PASSED 11-15 (owner: "Pass") - THE HIGHWAY CRASH-CUSHION BARRELS, the default (was ?hwbarrels=1): triangles
only before exposed LEADING barrier ends (reservation starts and ends, slip noses, roadside runs); the
single lane's ~3.6 a km, the barrels' own damage and the far-end triangles kept as built.

13. BARRELS (impact attenuators) at the ends of central reservations, walled edges and slip-road
    barriers, as in real life; infinite highways only. A barrel hit sprays water 2-6 squares.
    OWNER 11-15: water-filled clusters (~3-9) where a slip road leaves and at the ends of central
    reservation barriers; BLUE (#2b56b5) on the countryside, YELLOW on Deaf Valley; a hit LEAKS or
    POPS by how hard (a chance), water over 2-6 squares that dries; softer than the wall; back the
    next time the stretch streams in.
    BUILT behind `?hwbarrels=1` (FIX.hwbarrels; highway/cushions.ts, cones/coneCushion.ts,
    render/props/cushions.ts; testlist 'hwbarrels'; ENGINE.md THE HIGHWAYS' CRASH-CUSHION
    BARRELS). First build (a70e3253) put clusters of 3-9 at every slip's GORE (where the slip's
    gap to the road reached 3.6 m) and at the reservation barrier's ends. OWNER 11-15 (on the
    phone): the barrels work, the PLACEMENT is wrong - "placed just before the tips of the arm
    coat or the ends ... in little triangle formations or in like threes in front of it".
    WHY: the gore rule placed by the slip's gap, not by a barrier: _hwbarrelwhere.mjs sorted
    every gore cluster as FREE (no barrier within 2.5 m: 9-14 a road in 20 km, e.g. in the walled
    road's wall gap, i.e. "at a join"); every reservation cluster was already at an end.
    THEN a TRIANGLE 1-2-3 (rows 0.9 m apart, centred on the end, back row 0.15 m clear of it)
    only at the wall's nose after a leaving slip's gap and the reservation's ends (f733b4df).
    OWNER: "Ok better", but "It should cover barriers at the side too".
    NOW: the triangle before every EXPOSED LEADING barrier end - each ROADSIDE Armco (bends, a
    gorge's lip), wall or river parapet run's end that its side's traffic drives at (the left's
    start, the right's end: the far carriageway / the other lane), so the slip nose (the wall
    starting again after the gap) is one of them, never doubled; and the reservation's Jersey /
    Armco ends where it opens (its start for our traffic, its end for the far carriageway's).
    Exposed: no other barrier within 1 m (a join; a run carried into the next stretch - judged
    once that stretch is laid) and none between it and the road (a lip Armco 1.2 m behind the
    walled road's wall had triangles along the wall: now none). A row that would stand on
    tarmac, a barrier or a street light loses barrels (before a wall 1.2 m off the edge: 1-2-2).
    MEASURED (20 km each, seed as the game's): _hwbarrelwhere.mjs - every triangle at an end,
    every roadside one at a LEADING end (0 trailing, 0 alongside, 0 free); _hwbarrelcount.mjs
    triangles in 20 km (roadside + reservation) / barrels a km, countryside: motorway 9 + 6 /
    4.3, interstate 2 + 4 / 1.7, dual 27 + 1 / 8.3, walled 7 + 0 / 1.8, single lane 73 + 0 / 21.3
    (its many Armco bends, both sides); Deaf Valley 4 + 6 / 2.9, 4 + 4 / 2.4, 4 + 1 / 1.5,
    14 + 0 / 3.6, 4 + 0 / 1.2; 0 barrels on tarmac, a lane, a barrier, a light or litter.
    CRASH (_hwbarrelcrash.mjs, node, a hatch coasting into a triangle, 5 runs, km/h where the
    end stands, none in brackets): 50 -> 6-11 (38), 80 -> 12-25 (74), 120 -> 20-28 (116);
    popped 0-5, wet cells 1-12. IN THE GAME (_hwbarrelshots.mjs, motorway, the reservation's
    start at s 5580, a hatch let go 12 m before it): 60 km/h damage 0.82-0.88 with the
    triangle, 1.47 without (the first build's 3-barrel cluster: 0.84; at 90 km/h it 1.97, none
    2.22, the corners near their 1.0 cap). A median street light stands at that end: hit in both. Into
    the walled road's nose (1-2-2) at 90: 0.75-1.09. Barrels count as a heavy object's hit in
    damage.ts (as bales do), so a triangle alone costs some damage.
    worldhash --highway 20: off SAME, on DIFFERENT (highway only) [world][look]. Off, on the PC
    (a70e3253 vs round68): simhash SAME, renderhash --only highway SAME. FRAMES (_hwframes.mjs, the
    motorway at CPU x4, off / on / off / on): work median 67.9 / 29.6 / 31.1 / 61.6 ms - the
    laptop swinging 2x between runs whatever the switch; no difference seen.

## PASSED 11-15 (owner: "Chevron pass") - THE HIGHWAY CHEVRON BOARDS BY THE REAL-LIFE RULE, the default (was
?hwchevron=1; the old tight-bend rally board rule deleted).

12. CHEVRON SIGNS in the country highways' lay-bys; on Deaf Valley too, fewer.
    OWNER 11-15: the real-life rule - black-and-white boards on the OUTSIDE OF SHARP BENDS, not
    in lay-bys; fewer on Deaf Valley; they topple when hit like the rally boards.
    BUILT behind `?hwchevron=1` (FIX.hwchevron; highway/chevrons.ts; testlist 'hwchevron';
    ENGINE.md THE HIGHWAY'S CHEVRON BOARDS). THE RULE: UK Traffic Signs Manual ch. 4 (diagram
    515, "sharp changes in the direction of a road where a bend sign alone would not be a
    sufficient warning", outside of the bend, never before it); SHARP = tighter than two steps
    below the DMRB desirable minimum radius for the design speed: R 360 m on the motorways and
    the dual carriageway (120 km/h), R 255 m on the single lane (100 km/h). One board each 48 m
    of such a bend (Deaf Valley each 96 m), none within 20 m along of a lay-by or a station
    (a station's brand board stood over one). TODAY (off): the rally boards (black / yellow) on
    every bend tighter than R 650, none on Deaf Valley - and many in the lay-bys.
    MEASURED (tools/scratch/_hwchevroncount.mjs, 20 km of each road, seed as the game's), boards
    a km off -> on: motorway 6.3 -> 0.1, interstate 1.6 -> 0, dual 11.8 -> 1.7, single lane 14.3
    -> 2.1; Deaf Valley 0 -> motorway 0.3, interstate 0, dual 1.0, single lane 0.8. In a lay-by
    on their own side: dual 50 -> 0, single lane 74 -> 0. worldhash --highway 20: off SAME, on
    DIFFERENT (highway only) [world][look].

## PASSED 11-15 (owner: "Mini map Pass") - THE HIGHWAY MINIMAP EXTRAS, the default (was ?hwmap=1).

11. MINIMAP: fuel stations, exits / road splits / slip roads, police.
    OWNER 11-15: simple pixel icons - a small green pump; the slip road as a thin road line
    (sat-nav style); police blue dots within the minimap's range, flashing only with aggro.
    BUILT behind `?hwmap=1` (FIX.hwmap; hud/minimapHighway.ts; testlist 'hwmap'; ENGINE.md THE
    HIGHWAY'S MINIMAP EXTRAS). Roads drawn: the slips, the side road, a junction's slips,
    roundabouts and the roads on from them; NOT a plain road bridge's road (a crossing, not an
    exit), nor village streets, footpaths or railways. COST (second PC, x4 CPU, the motorway with the
    autopilot): the two calls 0.027 + 0.006 ms a frame (75 props, 8 lanes, 22 traffic cars in
    the stream); whole-frame work on that PC wanders 42-59 ms median run to run (a run with an
    ignored switch 58), so its A/B (on 42-56, off 47-50) shows nothing above that. Switch off:
    renderhash --only highway SAME (f845dc16). Photos: tools/scratch/_hwmapshots.mjs.

## PASSED 11-15 (owner: "Much better", "Yes") - STOPPED-CAR AVOIDANCE, ITS START FIX AND THE TWO GUARDS, the
default (was ?stopdodge=1). PROOF: round62 with ?stopdodge=1 vs the default - below.

    STOPPED-CAR AVOIDANCE (from its Deaf Valley trace; owner 11-15: "they should brake and try to
    dodge and then race pace asap again") + THE TWO GUARDS: BUILT behind ?stopdodge=1
    (FIX.stopdodge, ai/stopDodge.ts; testlist 'stopdodge'; ENGINE.md A STOPPED OR MUCH SLOWER CAR).
    TRACED (tools/scratch/_stopcar.mjs, a car stopped across the line; node, not deterministic - the
    same run gave 26-48 hits): the way round was planned off the line at the stopped car's point
    while the steering holds a place across the ROAD (where the line crosses the road the plan
    ended on the car); the swerve's brake trusted the plan, not where the car was, and once the
    plan looked clear the steering was a soft rejoin's; half a length short the stopped car "owned
    the line" and the car gave way to it at 0 m/s. BUILT: a car not racing ahead is read where it
    stands across the road; while my real body is in line with it the speed is capped to miss it
    braking at 0.7 of its full braking (stop short, or get across in time braking as it goes; never under
    3 m/s with a way round planned: held to a crawl a car never steered out), and going round is a
    move; clear of it, no cap; the judged room off by up to 20 % at skill 0. GUARDS: the
    wide-window read (node: a first drive at -4 ms steered NaN off, -0.865 on) and a recovery
    clearing a NaN wear (tools/scratch/_nanwear.mjs: [NaN,.2,.3,NaN] off, the start's wear on).
    MEASURED, A CAR STOPPED ACROSS THE LINE (tools/scratch/_stopsum.mjs, Thruston / Brands / Castle
    Kum, off -> on): one AI alone, 6 seeds x 4 laps: hits 614 -> 217, at 15 km/h+ 132 -> 6, closing
    speeds summed 7745 -> 1246 km/h, mean lap 76.5 -> 71.9 s, one run of 18 unfinished (Brands: the
    car went round, then beached); 6 AI, 3 seeds x 3 laps: hits 758 -> 503, 15 km/h+ 97 -> 22,
    6821 -> 3499 km/h summed, mean lap 68.9 -> 73.1 s (off, the stopped car was shoved 15-59 m off
    the line and stopped being in the way; on, 1-6 m: every lap meets it; queues behind it cost
    the time).
    MEASURED, PILE-UPS IN A FIELD (tools/scratch/_pileups.mjs: the real game, deterministic - the
    laptop and the second PC gave the same numbers; 240 s, seeds 1-3, off -> on; a touch = a new
    racer-racer body contact, an incident = touches within 3 s and 60 m):
    - Brands, 19 AI: touches per incident 3.21 -> 2.65, incidents per 10 km 3.31 -> 3.18, touches
      into a stopped / much slower racer 56 -> 12, at 15 km/h+ 109 -> 78, 5+-touch pile-ups 12 ->
      9; mean lap 89.0 -> 86.3 s.
    - Spa, 19 AI: 3.78 -> 2.69 each, 2.85 -> 3.24 per 10 km, into stopped 65 -> 38, 15 km/h+
      138 -> 84, 5+ 14 -> 14; lap 149.2 -> 149.1 s.
    - Knobhill RX, 19 AI: 3.18 -> 2.81 each, 4.88 -> 5.16 per 10 km, into stopped 70 -> 39, 15
      km/h+ 120 -> 93, 5+ 12 -> 11; lap 57.1 -> 56.7 s.
    - Deaf Valley (dual), 5 AI: 1.74 -> 2.03 each, 3.63 -> 3.41 per 10 km, into stopped 24 -> 31,
      15 km/h+ 42 -> 47, 5+ 1 -> 4; racer 107.4 -> 105.7 km/h. NOT BETTER there.
    - Twisty, 5 AI: 1.33 -> 1.43 each, 3.44 -> 2.08 per 10 km, into stopped 25 -> 16; 95.9 ->
      101.2 km/h.
    Of 27 touches into a stopped racer left at Knobhill (seed 3, on), 20 came in the first lap's
    jam at 3-15 km/h, most at the 3 m/s floor; the faster ones braking fully, too late.
    THE START (owner 11-15 on the phone: "Seems better tho overall", "hesitant on grid starts and
    maybe on highways too... Maybe adjust the start"): a car on the grid ahead, at rest or just
    pulling away, counted as stopped and held the next row to a crawl until its own getaway was
    read. FIXED within the switch: a car speeding up 1 m/s/s or more never counts; none at all in
    the 2 s from my own getaway; a slow car counts only under 3 m/s or under half the racing speed
    where it is (one braking for a corner is racing). MEASURED (tools/scratch/_gridstart.mjs, the
    laptop, deterministic; from the green: s to 100 m mean / last, the field's spread at 10 s;
    seeds 1, 2; off / first on / now):
    - Knobhill RX: 100 m 8.10 / 9.68 s, 7.82 / 8.67 off; 8.55 / 11.33, 8.08 / 11.30 first; 8.10 /
      9.68, 7.82 / 8.67 now (the same as off); spread 72, 44 m off; 104, 116 first; 72, 44 now.
      Time judging a stopped car in the first 3 s: 7.2 car-s first, 0 now.
    - Brands: 100 m 7.33 / 7.80, 7.38 / 8.07 off; 7.29 / 7.68, 7.42 / 7.97 first; 7.33 / 7.80,
      7.38 / 8.07 now. Deaf Valley (a standing start, 5 AI): the same in all three.
    RUN-INS AGAIN (_pileups, 240 s, seeds 1-3; off / first on / now): Brands touches per incident
    3.21 / 2.65 / 2.75, into a stopped racer 56 / 12 / 23, at 15 km/h+ 109 / 78 / 77, 5+ pile-ups
    12 / 9 / 12, lap 89.0 / 86.3 / 86.5 s; Knobhill RX 3.18 / 2.81 / 3.37, 70 / 39 / 53, 120 / 93 /
    107, 5+ 12 / 11 / 15, lap 57.1 / 56.7 / 57.5 s; Deaf Valley 1.74 / 2.03 / 1.60, 24 / 31 / 16,
    42 / 47 / 30, 5+ 1 / 4 / 1, 107.4 / 105.7 / 108.6 km/h. TRIED: the getaway and pulling-away
    rules without the racing-speed one: Brands 3.02 each, 15 km/h+ 122; Knobhill 2.75, 120 - no
    better, not kept. These fields swing 10-20 % between seeds: the start fix costs some of the
    first version's gain at Brands and Knobhill and gains on Deaf Valley.
    NOT MEASURED: Deaf Valley's remaining run-ins traced one by one, other difficulties, stages,
    the player's own car as the stopped one, wet / loose ground.

HIGHWAYS:

## PASSED 11-15 (owner: "Yes keep the fix") - THE GROUND AT THE ZOOM'S DENSITY + THE PC LOADING
DRAW-IN, the default (was ?tiledensity=1); THE HIGHWAY OFF-ROAD JERK closed with it

The old path deleted: FIX.tiledensity, the zoom-1-only draw (tiles.ts drawTilesInView), its
look-ahead and the loading screen's old ground stage (renderer.paintStartGround, tiles.ts
prepareAround); the density steps and the fly-in plan are the only path, its test entry removed.
PROOFS (the second PC, round57 2e859e08 WITH ?tiledensity=1 against the new code plain, both on the
same machine): renderhash --only highway,thruston,stadeprance SAME (83a096ee...; no plain hash
moved: no [look]); tools/scratch/_loadtiles.mjs, Stade de Prance and Spa at 2109x1250 dpr 1 and
440x738 dpr 3 (before -> after): uploads after the bar 0 -> 0, 0 -> 0, 28 -> 28, 6 -> 6; tiles
after the bar 17 -> 18, 11 -> 11, 45 -> 43, 26 -> 26; behind the bar the same tiles and uploads (346
/ 347, 64 / 65, 345 / 346, 69 / 70); the bar's time 1745 -> 1746, 933 -> 933, 3464 -> 3442, 2693 ->
2661 ms. tools/scratch/_zoomshots.mjs Thruston 1 -> 0.3 -> 1, 844x390 and 390x844, against
tools/shotdiff.mjs: 121 of 122 photos within the base's own run-to-run noise (0.03-0.42 % against
0.03-0.41 % base vs base; 844x390 zoom 0.346 on the way up 1.25-1.27 %, base vs base 1.24 %); the
122nd (844x390, zoom 0.319 on the way down: the coarse step's
first zoom) 1.08-1.10 % in three new-code runs - the coarse step drawn one sweep step later (its
whole view readied within the 6 frames a zoom, or not); with 12 frames a zoom it is 0.05 % (the
same picture). The step logic logged frame by frame (drawn step per frame, round57 / round60 with
the switch and the new code) switches at the same zooms in all three.
THE PHONE A/B (the owner, 11-15): the 11-13 build gave 66 frames a minute over 20 ms on the phone
today against 67 for today's build, so the highway jerk is the phone, not our code.
The items as they stood (history; "under test" there is now the default):

- THE GROUND AT THE ZOOM'S DENSITY + THE PC LOADING DRAW-IN (owner's friend 11-15, Windows Chrome
  2109x1250 dpr 1, Stade de Prance: "it did the loading bar ... then i saw all the tiles slowly
  draw in"; the foreman: the zoomed-out ground cost behind the highway jerk). BUILT behind
  `?tiledensity=1` (FIX.tiledensity; render/tilesSteps.ts, tilesDensity.ts; testlist 'tiledensity').
  CAUSE, MEASURED: every tile is painted at zoom 1 and shrunk by the GPU, so zoomed out at 0.30 the
  view needs ~11x the tiles, each painted and uploaded at full density. The fly-in of a small level
  starts above the tiles' hand-over zoom (Stade de Prance at 2109x1250: 0.315), so it draws tiles
  from its first frame; the loading screen had painted only the hand-over view round the car (558
  tiles) and uploaded none, so the first frame after the bar uploaded 304 at once (draw 109 ms on
  the phone report), and the tile cache's 200 could not hold the ~430-tile view, so it painted 4
  a frame for 2.6 s (tools/scratch/_loadtiles.mjs: 4 tiles + 4 uploads a frame, frames 1-80 after
  the bar). The photo strip after the bar (tools/scratch/_loadtiles.mjs SHOTS) shows the outer ring
  and the left loop missing at 0 ms off, all there on.
  THE BUILD: tiles at the coarsest of zoom 1 / 0.5 / 0.354 still as dense as the screen (zoom
  0.5-1 unchanged: zoom 1); a new step readied over the whole view, one paint and two uploads a
  frame, before it is drawn; the cache sized to the real screen; behind the bar every tile of the
  fly-in's path planned at the real screen, painted and uploaded.
  LOADING, BEFORE -> AFTER (laptop, x1, _loadtiles: the bar's time from the tap; tiles / uploads
  after the bar; the most uploads in one frame; the fly-in's worst frame):
  - Stade de Prance 2109x1250: bar 1821 -> 1827 ms; after it 468 tiles / 473 uploads -> 220 / 0;
    most uploads in a frame 304 -> 0; worst fly-in frame 263 -> 98 ms (strip runs, slowed by the
    photos; without photos 240 -> 70-98 ms).
  - Spa 2109x1250: bar 3367 -> 3314 ms; uploads after the bar 505 -> 28, most in a frame 332 -> 2;
    worst 278 -> 204 ms.
  - The owner's phone size 440x738 dpr 3: Stade de Prance bar 965 -> 1041 ms, Spa 2277 -> 2676 ms
    (one run each; the 24-run batch below has the phone sizes 0.06-0.6 s QUICKER); uploads after
    the bar 83-84 -> 0-6.
  - 24 runs (Stade de Prance, Thruston, Spa, the Llanfairsheepdip stage x 844x390, 390x844 dpr 3,
    1920x1080 and 2560x1440 at dpr 1 and 2): the most uploads in one frame after the bar 2-610 ->
    0-4 (the PC sizes 218-610 -> 2-4); the fly-in's worst frame on the PC sizes 169-1588 ->
    28-260 ms; the bar's time -1.4 to +0.08 s on the PC sizes, -0.6 to -0.02 s on the phone sizes.
  THE HIGHWAY, OFF -> ON (laptop x1, _hwoffroad, two 40 s runs each): ON THE ROAD tiles painted a
  second 31-33 -> 10-11, uploads 25-27 -> 7-8, frames with 6+ uploads 107-121 -> 1-3; OFF THE
  ROAD tiles 22 -> 7, uploads 18 -> 7, 6+ upload frames 74-77 -> 6. (The laptop's frame gaps
  do not show uploads: the phone judges.)
  THE LOOK (zoomcheck Thruston, CPU raster, the same world square across the zooms: change between
  neighbouring zooms 0.5-0.9 % off; on, the same down to 0.46, then 2.6 % at the 0 -> 0.5 step
  (0.46 -> 0.44) and 3.7 % at the 0.5 -> 0.354 step (0.34 -> 0.32): the thin white edge lines and
  the fine cracks on the tarmac drawn at the coarser density, no brightness flash. Real-browser
  sweep 1 -> 0.3 -> 1 (tools/scratch/_zoomshots.mjs, 844x390 and 390x844, photos looked at): off
  vs on at the same zoom differ 0-0.4 % at zoom 0.5-1 (the noise of a live scene), 0.4-2.4 % at
  0.3-0.48 (the edge lines and cracks; nothing missing, nothing moved).
  PROOFS (second PC, against round54 70e91a0a): renderhash --only highway,thruston SAME with
  the switch off; SAME with it on too (its captures never zoom out below 0.5: the coarse steps
  are proved by zoomcheck and the photos above, not by renderhash). simhash / worldhash not run
  (no simulation or level code touched).
- THE HIGHWAY OFF-ROAD JERK (owner 11-15: "seems jerky when off road on highways now ? 60 down to
  58 regularly"). `?tileahead=1` FAILED ON THE PHONE 11-15 (owner: "It seems worse on": 116
  frames a minute over 20 ms with it, 31 s, night, rain, against 53-92 earlier that day without;
  uploads 46 a second against ~31) and was REMOVED; the work goes on as `?tiledensity=1` (below).
  READ FROM THE PHONE (tools/phonereport.mjs and scratch readers, highway runs zoomed out, frames
  over 20 ms a minute after each run's first 600 frames, pauses left out): 11-12 17-30; 11-13
  40-48; 11-14 / 11-15 83-102 (11-15 11:54, hwdodge: 55). sim and draw ~4 + 3 ms, slow or not.
  Tiles and uploads a second the SAME on both sides (~30): not more ground built. What a slow
  frame FOLLOWS (the frame before it): 6+ texture uploads (a row of tiles scrolling into view at
  once - uploads come as 0 or 6+) 4.6-12 % slow on 11-14/15 (11-12/13: 0.7-2.1 %); a frame that
  painted 4 tiles (the view outran the look-ahead) 23-28 % (11-12/13: 2.8-18 %); a quiet frame
  (no tile, our JS <= 6 ms) 1.2-2.1 % (0.4-0.7 %). So EVERY kind of frame got about twice as
  likely to miss, the bursts most. Other levels vary by run more than by day (frames over
  20 ms, Spa: 11-12 0.40 %, 11-13 1.9-2.6 %, 11-14 noon 0.49 %, 11-14 evening 1.7-2.2 %). One
  11-13 highway run went 0.3 % -> 2.5-3.3 % in its 6th minute, sim 3 -> 5 ms and draw 2 -> 4 ms
  together (at the game's dawn): the same code, mid-run.
  WHAT CHANGED 11-13 -> 11-14: NOT FOUND. The ground code did not change in between (tiles.ts:
  trackCanvas and the loading screen's prepareAround only); perfpass, the loading screen,
  onestart, smoothfly and lap data went in. LAPTOP A/B, the 11-13 build (ec84b67d) against now,
  the same drive (tools/scratch/_hwoffroad.mjs, 440x738 dpr 3, seed 1, 40 s, two runs each):
  frames over twice the median work, x2 on the road 7.5 (crashed early) / 4.6 % vs 6.4 / 3.4 %,
  off the road 5.2 / 6.3 % vs 8.3 / 15.1 %; x4 mixed both ways; tiles and uploads a second
  alike. No difference above the run-to-run noise; the phone's own GPU and memory cannot be
  measured here.
  THE FIX (the bursts): the look-ahead box is centred 0.8 s of the car's motion ahead, its tiles
  kept on the GPU, and ONE tile a frame - the one nearest the ground about to scroll in - is
  painted and uploaded (or a painted one uploaded); nothing on a frame that painted in view.
  MEASURED (laptop, CPU x1, three 40 s runs each, off -> on): ON THE ROAD (~37 m/s, zoomed
  out) frames with 6+ uploads 186 / 148 / 163 -> 0 / 0 / 1, the most in a frame 17 -> 4-7,
  frames painting 2+ tiles 27-56 -> 3-7, uploads a second 32-38 -> 42-46 (every tile painted
  is uploaded now); OFF THE ROAD (~17 m/s) 6+ uploads 73-75 -> 1-2, the most 17-19 -> 10-12, 2+
  tiles 23-27 -> 14-15. The laptop's own frame gaps did not change (over 20 ms: on the road
  15-23 -> 17-26 a minute, off 9-12 -> 8-12: its GPU takes the uploads in its stride); the
  phone is the judge (&report=1). Alternate frames for the paint and the upload was tried:
  half the rate, the view outran it at 38 m/s (2+ tile frames 30 -> 96-142). PROOFS (second
  PC): renderhash --only highway,thruston against 22511d59 SAME with the switch off and SAME
  with it on (the same pixels in its stepped captures); simhash / worldhash not run (no
  simulation or level code touched).

## PASSED 11-15 (owner: "Pass for joker hud too") - THE JOKER LINE ON ITS OWN ROW, the default (was
?jokerrow=1; solo the joker stays on row 2, as built).

- THE JOKER LINE ON ITS OWN ROW (owner 11-15: "new line always so it never covers"). BUILT behind
  `?jokerrow=1` (FIX.jokerrow; hud/laps.ts lapJokerRowShown, hud/layout.ts; testlist 'jokerrow').
  MEASURED (tools/scratch/_jokerrowshots.mjs, Knobhill RX race, 3 AI, Edge): the lap panel's second
  row has 104 px between its insets, P2/4 takes 25.9; JOKER TAKEN ✓ (83.4 px) ran 5.4 px into it
  and +30 s EXTRA JOKER (84.0) 5.9 px, the rest clear by 6-27 px. The panel is the same 120 px at
  every screen size, so the overlap was the same in landscape. ON: with AI cars the panel is one
  13 px row taller (36 -> 49) and every joker line sits alone on the third row (shrunk to the
  panel's width if ever needed); what hangs under the panel (track gauge, FPS strip, cone tally,
  the ABS / TCS chips' clearance) moves down with it. Solo (no position) the joker keeps row two.

## PASSED 11-15 (owner: "Link seems good pass no more needed") - TODO 3a2 BUG 10, THE HIGHWAY
RACERS AND ONCOMING TRAFFIC, and THE HIGHWAY PUT-BACK; now the default

Was ?hwdodge=1 and ?hwputback=1 (ai/driverOncoming.ts, ai/driverTraffic.ts viewOf, game/ai.ts
roadCtx and stepAIStuck); both switches and their test entries removed; proved by the base with
both switches on against the new code plain (simhash, worldhash --highway 20, renderhash on the
highway: SAME; the second PC). What the pass changes (simhash, round 48 plain against it with
both switches): highway-ai and highway-traffic only, every circuit, stage and test run the same.
The item as it stood (history; "under test" there is now the default):

- OWNER 11-15 GO: options A + B only ("C would be too much"); "Over take when clear not when
  oncoming is there - driver skill can say it makes mistakes or miss judges tho". Police contact
  measuring: no. Plus ?hwputback=1: two racers put back onto one spot (approved).
- HIGHWAY AI NOT DODGING ONCOMING TRAFFIC: back on (owner 11-13). Before: "ai don't dodge
  properly", to measure what they miss (traffic, the player, wrecks); parked 11-10 ("let's leave
  it for now").
  MEASURED 11-15, NOTHING CHANGED (tools/scratch/_hwdodge.mjs: the real game, deterministic,
  nothing drawn, your car on ?autopilot, a highway race with 5 AI, 180 s, seeds 1 and 2; the
  twisty single carriageway at traffic 1.5 and 1.0, the motorway and Deaf Valley's dual
  carriageway at 1.5; every racer's body against every other car, a new touch = a hit; free drive
  has no racing AI - its speeders were not measured apart):
  - TWISTY (two-way): HEAD-ONS with oncoming traffic 3.3-9.7 per 10 racer-km (13, 7, 8, 18 hits
    in 17-23 km a run), 29 of 46 with the racer IN THE OTHER WAY'S LANE, 35 of 46 at over 15 m/s
    closing; near misses (2.5 m or less at over 15 m/s) 35-58 a run. The racers spend 22-33 % of
    their time in the other way's lane (the racing line uses the whole road). Standing cars and
    wrecks (many left by the head-ons) 6.1-12.3 hits per 10 km; police 7-22 (chases: who hit whom
    not split); same-way traffic 1.1-2.6; you 0.6-4.2.
  - MOTORWAY / DUAL: no oncoming (behind the median); same-way traffic 2.1-7.1 per 10 km, police
    3.4-9.1, you 1.4-3.0, standing 0-2.2, other racers 4.9-6.4.
  - WHAT IT SAW: 2.5-3 s before a head-on the oncoming car was OUTSIDE the window the driver reads
    cars in for 27 of 40 (100-180 m ahead and 8-70 m to the side: round a bend). That window
    (ai/driverTraffic.ts carsStep) is a box on the racer's own heading - |across| <= 8 m, ahead
    <= 8 m + closing x 2.6-3.8 s by skill - so on a twisty road a car round the next bend is not
    read until the bend opens out. 0.5-1 s before, most were braking (27 of 46) - too late at
    50-65 m/s closing.
  - WHAT IT DOES WITH ONE: an oncoming car is read as a slow car ahead (followAhead): it goes
    round it on the side nearest where it already is (so it can stay in the other way's lane)
    and brakes only when there is no time to swerve; nothing keeps it to its own side of a
    two-way road or stops it overtaking blind into a bend.
  - NOT TRACED: who started each police contact; the speeders in free drive; the other two-way
    roads (the twisty preset only).
  OPTIONS (none built; circuits must stay the same):
  - A. On the endless road read cars by their place along the road (the road frame's s / off, as
    the traffic does), not the heading box: an oncoming car round a bend read 2-3 s sooner. S-M.
  - B. On a two-way road, an oncoming car within ~4 s closing: the racer's target moves into its
    own lanes, and an overtake into the other lane needs that much clear road. M.
  - C. An oncoming car is passed on the racer's own side only (followAhead's side choice). S.
  RECOMMENDATION: A + C first (they reuse what is there), measured with _hwdodge against these
  numbers (head-ons, time in the other lane, the race's pace); B if head-ons stay above ~1 per 10
  km. Ask: may a racer still use the other lane to overtake on a clear straight?
  OWNER 11-15: A and B, not C ("Over take when clear not when oncoming is there - driver skill
  can say it makes mistakes or miss judges tho"). BUILT behind ?hwdodge=1 (FIX.hwdodge,
  ai/driverOncoming.ts; testlist 'hwdodge'): A - on the endless road the racers read cars by the
  road frames; B - on a two-way road the nearest oncoming car within 4 s of closing keeps the
  racer inside its own lanes (back over at a move's rate), and on its side it pulls out only with
  4 + 4 s clear; the judged time off by up to 35 % at skill 0 (the driver's own random stream),
  exact at skill 1. MEASURED (_hwdodge, the second PC, 180 s, seeds 1 and 2, off / on; the
  twisty single lane at traffic 1.5 and 1.0, the motorway, Deaf Valley's dual):
  - TWISTY HEAD-ONS 47 in 88.5 racer-km (5.3 per 10 km) -> 20 in 97.0 km (2.1): runs 10.4 -> 2.7,
    1.4 -> 3.6, 4.9 -> 2.3, 6.8 -> 0.6 per 10 km. NOT the target (well under 1). In the other
    way's lane 19-32 % of the time -> 8-16 %; kept to its side a quarter to two thirds of the
    time, over the middle line 5-10 % of that (up to 5.9 m: a slide wide in a bend or a car in the
    way, not traced). Near passes (2.5 m or less at over 15 m/s, lane-to-lane passing included)
    16-69 -> 52-132. PACE: racer-km in 180 s 88.5 -> 97.0 on the twisty runs (not crawling).
  - THE REST: Deaf Valley and the motorway have no oncoming cars in reach (behind the median),
    so only A applies: no head-ons either way; racer-on-racer hits on the dual 9.5 -> 12.6 and
    11.3 -> 22.4 per 10 km (seeds 1, 2), the motorway 1.2 -> 1.6 (seed 1, the run's last road
    timed out on the PC) and 11.2 -> 6.2. Police, same-way traffic and you: no clear change.
  - The remaining twisty head-ons: some with the racer well in its lane 1 s before and pushed
    or slid over in the last second, some at low closing speeds (a spun car) - not traced each.
  ?hwputback=1 (owner: "Two racers on highway fix approved"; FIX.hwputback, testlist
  'hwputback'): the off-road put-back through freeShoulderSpot. _stuckai hwtwisty (laptop, 180
  s): off - two racers put back in one step onto one spot (156.6 s, 1.6 m apart) and one onto a
  car (176.9 s); on - none from the off-road rule (the two injury put-backs near a car are not
  this rule).
- DEAF VALLEY'S RACER-ON-RACER RISE TRACED 11-15, NOTHING CHANGED (tools/scratch/_hwracerhits.mjs:
  each racer-on-racer touch counted once per pair, with both racers' road frames 1 / 0.5 / 0.2 s
  before; hits within 3 s of each other one INCIDENT; the second PC, the dual at traffic 1.5, 5
  AI, 180 s, seeds 1-9, off / on): INCIDENTS 72 in 252 racer-km (2.9 per 10 km) -> 66 in 238
  (2.8): no more crashes. Pair touches 119 (4.7) -> 143 (6.0): the rise is in the pile-ups' size
  (incidents of 5+ touches 3 -> 6; per seed 2.7-7.6 off, 0.8-10.9 on - noise-sized). Most
  follow-on touches are a racer running into a racer stopped ahead (under 3 m/s) that it had in
  its read window 1 s before - by the heading box AND the road box - and was not braking for 0.5
  s before, going round it: off 13 of 17 such touches, on 15 of 22. That failure is the same
  with the switch off: not caused by reading the cars by the road. Not fixed (an AI change: the
  owner decides).

## PASSED 11-15 (owner: "Ok pass") - THE FOREST BUILD LEAK, WANTED LEVEL LOST, WEATHER ON MOBILE,
THE MENU RACE NaN, THE RX WALKTHROUGH LINE; now the default (switches gone). PROOF: worldhash
--highway 20, round51 with all five on vs the default: every line SAME. simhash / renderhash
left to CI (no sim or drawn change: notices, a frame-time floor the tools never hit).

- RX WALKTHROUGH (owner 11-15: "maybe just say not all races have jokers and don't show the joker
  hud stuff when not needed"): BUILT behind `?rxguide=1` (guide.ts RULES.rx): " Not every
  rallycross has a joker." added to the first card. The joker HUD and steps ALREADY show only on a
  joker level (Croughed RX races as a lap race: the race walkthrough, no joker line). Photos
  tools/scratch/_rxguide-*.
- THE FOREST STAGE'S BUILD LEAK (owner 11-15: "Eww fix that issue Forrest building"). BUILT behind
  `?forestseed=1` (FIX.forestseed; testlist 'forestseed'; world/load.ts buildLevel, bounds.ts
  inStandardFloor). CAUSE: a level built on first use read the floor of the level set before it -
  kit.ts trackKit clear and rxDress free keep props and bales 5-6 m inside the live FLOOR - and the
  tape runs were numbered on from every level taped before. Not a random seed: the stage's own
  generator is seeded; Math.random seeded before each build changed nothing. MEASURED
  (tools/scratch/_buildorder.mjs: each of the 50 lazily built levels built in the standard world
  and again right after other levels, back to its stub between): OFF, 12 of 50 differ - the 8 set
  rally stages and the forest stage gain 7-26 trees at their edge after a big venue (forest 827 ->
  853 props after Spa or Croughed RX; 827 after Naffcar or Lab), Croughed RX gains 32-41 bales
  and stacks round Clervaux and Hawthorn (355 loose objects alone, 367 after Croughed, 387 after
  Thruston, 396 after Spa), and X Gayms and Holy Jeez only their tape ids. ON: 0 of 50 differ,
  after Spa, Naffcar, Croughed RX or the highway (a 100 km floor). The level is always the
  "built alone" one, so in the game: the stages lose the extra edge trees they had after a big
  menu-race track (the menu race picks a random circuit, oval or RX track, or the highway).
  CROUGHED RX KEEPS ITS BALES (owner rule "never change what's passed"): a rallycross venue's
  bales and tyre stacks are kept inside the level's OWN floor (rallycross-venue.ts passes
  level.floor to kit.ts rxDress), as the tape is: Croughed RX (546 m) 396 loose objects after
  every level (the standard 260 m world dropped 41 of them: 355). ON, MEASURED again: 0 of 50
  levels differ by build order (after Spa, Naffcar, the highway); Croughed RX, Holy Jeez and X
  Gayms after Spa, Naffcar, Croughed, Thruston: the same (396 / 545 / 585); every other lazily
  built level the same count as before. (In node the highway does not load: "after the
  highway" is after the level before it.) worldhash (LEVELS order): OFF SAME as round49
  (330cae71); ON against the old ?forestseed=1, only Croughed RX (cones 355 -> 396); ON against
  OFF, the tape ids on the tape levels and Croughed RX 367 -> 396 loose objects.
- OLD BANNERS, NO NEW ONES (owner 11-15: no new banners ever; "it should be clear from the game
  what's happening"). BUILT behind its own switch (testlist 'wantedlost', 'weathermobile'):
  - `?wantedlost=1` (FIX.wantedlost, game/police.ts): shaking off the police reads WANTED LEVEL
    LOST, not LOST THEM (CATCH THEM / CLOSING IN / PULLING AWAY are the racers'). FITS
    (tools/scratch/_noticeshots.mjs: the escape made by the game's own police step on the
    highway, the box measured as drawHudNotice lays it): 274 x 46 px, 285 px clear each side at
    844x390, 58 px at 390x844, over no HUD piece (LOST THEM: 165 px); photos looked at.
  - `?weathermobile=1` (FIX.weathermobile, game/loop.ts): the weather's notices only on the
    MOBILE difficulty (shared.aiDiff 0), the weather changing as before. MEASURED
    (tools/scratch/_weathernotice.mjs, laptop, Thruston, winter SEASON weather, 600 s, two seeds,
    MOBILE and REALISH): the weather's changes identical off and on (seed 1: rain at 264 s; seed
    2: snow at 219 s, rain at 566 s); notices OFF on both modes (RAIN STARTING; SNOW FALLING, RAIN
    STARTING), ON on MOBILE only, none on REALISH. Not photographed: the notice is the same line
    as before, its words unchanged.
  - PROOFS (every 11-15 switch here off - forestseed, wantedlost, weathermobile, menunan; the
    second PC against db2919a2, both before and after the menunan commit): simhash SAME (all 13
    runs); renderhash SAME on Thruston and the highway; worldhash --highway 20 SAME (laptop).
- THE MENU RACE'S NaN (TODO 4 WATCH 11-04, again 11-14 in menucheck at 390x844). FOUND AND FIXED
  behind `?menunan=1` (FIX.menunan, game/pacing.ts; testlist 'menunan').
  TRIPWIRE (tools/scratch/_menunan.mjs): the menu opened many times over five sizes, each frame
  the camera car's state and input in a ring, dumped when the game recovers a NaN. LAPTOP, 40
  races of 15 s: 4 froze (Dieatona Road, X Gayms, Anglesleazy National, Sillystone); the second PC,
  81 races: 8 froze (Castle Kum, Malarkey, Brands Indy, Croughed, Snotterton, Anglesleazy, the
  highway twice; every size, 844x390 too): each time the camera car's input steer NaN from the
  first frame, throttle 1, the car standing at its grid slot, recovered every step. CAUSE: the frame pacer returned a
  frame stamped before the last one as it is - NEGATIVE game time (the first frame can be: main.ts
  takes performance.now() after the frame began). The demo driver is driven with the frame's time
  (sim.ts demoInput; ?autopilot too): its clock went below 0, and ai/driverDrive.ts's 'wide'
  window test (state.t < (state.wideUntil || 0)) then read state.wide, never set: undefined, so
  its lateral target and steer were NaN (node: a first drive with -4 ms gives steer NaN; 0 ms and
  +16 ms do not). The NaN step left the car's tyre wear NaN, which no recovery clears, so it
  stayed frozen. FIX (a plain bug, the AI untouched): such a frame has 0 ms. Forced (_menunan
  AHEAD=30, the last frame time set 30 ms ahead): off, steer NaN for the next 6 frames, driver
  clock -0.41 s; on, steer finite, clock from 0. WITH THE SWITCH: laptop 0 of 40 races froze, the
  second PC 0 of 100 (off: 12 of 121, 10 %); menucheck with it OK at both sizes. simhash with
  ?menunan=1 SAME as without (the tools' stepped clock never stamps a frame early).
  NOT CHANGED (questions in the hand-over): the driver's wide-window test still reads an unset
  state.wide when its clock is negative (ai/ - not touched); a recovery does not clear a NaN tyre
  wear.

## PASSED 11-15 (owner: "Pass") - THE LOGO FADE: the boot bar's logo box empty until the logo has
come (asked for at high priority), then faded in over 150 ms; the words (RAC3R, the blue 3) only
after 3 s or if it fails. Was ?logofade=1 (index.html). Photos tools/scratch/_bootbar-logofade1-*.

## PASSED 11-15 (owner: "The rest is pass") - TODO 3a2's bugs and the boot bar; now the default

Each switch removed with its test entry; proved by the base with the switch on against the new
code plain (simhash, worldhash, renderhash the same).

- THE CAR NEVER UNDER THE HUD (was ?hudclear=1; render/hudclear.ts, hud/keepclear.ts). MEASURED
  (tools/scratch/_hudcover.mjs, 10 phone sizes x 9 runs): before, the car under the HUD on every
  upright phone on every highway (390x844: 12-21 % of the time, up to 85 % of the car hidden),
  mostly under the ABS / TCS chips and the pedals; with it never under a control, panel, pedal or
  the minimap in all 90 runs (only a moment under the passing overlays, by design). The push's
  speed changes at most 3 px / frame / frame: the car's largest per-frame move on screen 3.0-8.2
  px, as before.
- TYRE SMOKE BY EACH TYRE'S WINDOW, ONLY PAST GRIP (was ?tyresmoke=1; render/tyresmoke.ts; the
  owner: "there's still smoke coming from the front tyres a lot of the time when their shouldn't
  be"). The same rule for all four tyres: smoke only while the axle spins, locks or slides; the
  heat share from a quarter of the window's width below its top (stock 98.75 C) to 55 C over it; a
  locked or spinning tyre counts up to 30 C hotter. MEASURED (tools/scratch/_tyresmoke.mjs, every
  car): racing laps' fronts smoking 5-8 % -> 1 % of the time; a fast 1.1 g corner's fronts 20 % ->
  5 % (gripping ones none); burnouts, donuts, lock-ups and hot slides kept (-12 to +45 % of the
  puffs); Drift tyres smoke much less, Wet ones more on a dry road.
- THE BOOT BAR (was ?bootbar=1; index.html #bootbar, game/bootbar.ts; owner 11-14: "There's no
  loading bar when the game first loads"; 11-15: "should show the racer logo or at least the 3 as
  big and blue like the logo"). From the page's first paint the loading screen's pane: LOADING, the
  logo (until it loads RAC3R in words, the 3 big and blue, in the logo's box), the bar easing on the
  compositor through the code's download and build (paced by the last load), then the menu's first
  frame and fonts, then full, the blue flash and the fade. MEASURED (tools/scratch/_bootbar.mjs,
  cold page, 390x844, medians of 5): nothing in the load slower; the menu seen 0.49 s later at CPU
  x1 (the fill and the two blinks after the menu's own first frame), -0.06 s at x4, +0.74 s on a
  4G-like line; a fresh browser's first paint 44-108 ms with it (2.0-3.5 s and the boot screen
  never seen without). The logo and thumbnails not waited for (waiting made the menu later).
- RESETS NEVER AHEAD, NEVER ONTO A CAR, THE POLICE LEFT (was ?resetback=1; game/resetspot.ts).
  Every reset of yours (R / RESET, the endless road's guard, a big cut's put-back, the Lab's
  breadcrumbs): from the earlier of where the car left the road and where it is, never ahead; a
  car in the way (a racer; on the endless road a police car) - the next free spot 6 m further
  back; the police are not cleared. MEASURED (tools/scratch/_resetback.mjs, the real game): back
  down a run-off 30 m, RESET put you 24-25.5 m AHEAD before, now 4.5-6 m behind (Thruston, Knobhill
  RX, a stage, Sweaty Lamb); a reset onto an AI car landed on it every time before, now 6 m behind;
  the joker lane +21 m -> -4 / -12 m; the endless road's wrong-way guard +32..+35 m ahead on the
  motorway -> 6-8 m behind; a chasing police car at an R: cleared before, kept now.
- THE WRONG-WAY GUARD WAITS (was ?wrongway=1; highway.ts BACK_T 1.2 -> 4 s moving back down the
  road over 3 m/s, BACK_M 30 -> 50 m behind the furthest point). MEASURED, every car
  (tools/scratch/_wrongway.mjs): a U-turn from facing back runs back up to 1.45 s / 8.3 m; a
  head-on with the heaviest traffic car knocks a light car back up to 3.06 s / 35 m (the old guard
  fired on 15 of 19); reversing fired the old guard after 1.7-2.5 s / 7 m. In the real game
  (_wrongwaygame.mjs, 4 roads x 4 cars): none of those reset now; reversing on resets at 4.5-5.4 s,
  driving the wrong way at 3.7-5.2 s and 31-50 m back. tools/treadmillcheck.mjs (KNOWN-FAIL in the
  suite) still asks for its reverse to reset within 3 s: it failed that on 4 of 5 roads before.
- NO HIGHWAY RACE WON BY PULLING AWAY OFF THE ROAD (was ?offroadwin=1; ai/hwFlowStep.ts, the game's
  flow given highway.ts playerOutM). The getaway's 8 s count runs only while your car's middle is
  inside the road's edge (a lay-by, a forecourt and the side road are road; the verge, a slip road
  and the fields are not), from full each time you come back. MEASURED (tools/scratch/_offroadwin.mjs,
  a race with 2 AI, your car 400 m ahead at 45 m/s): before, won at 8.0 s on the verge (4 m out),
  in the band (12 m) and in the fields (30 m) on the motorway, twisty and Deaf Valley; now no win
  in 20 s off the road, won 8 s after coming back onto it. A race to a line or against the clock
  unchanged (off the road still counts there).

## PASSED 11-15 (owner: "Ok and no joker if it's not there in real life / The rest is pass") - THE NIGHT CANOPY CUT ON THE ENDLESS ROAD, THE EXIT PUNS, HOLY JEEZ FIRS, ROLLING STARTS, STUCK AI, CROUGHED RX; now the default

The switches ?nighthw=1, ?exitpuns=1, ?hjfirs=1, ?rollhold=1, ?stuckreset=1 and ?croughedrx=1
removed with their test entries and old paths. PROOF (laptop, the old code d783d413 with the five
switches on against the new code plain): simhash SAME (all 13 runs, and drive runs on Holy Jeez,
X Gayms and Slidden Hill); worldhash --highway 20 SAME on every level (Croughed RX the one line
added); the exit boards over 20 km of each countryside road type the same names (a throwaway node
walk as worldhash drives; worldhash's own 20 km of motorway passes none of the four). renderhash
(the second PC, both sides there) SAME on Knobhill RX, X Gayms, Holy Jeez, Slidden Hill,
Thruston, Stock Car, Dieatona, Naffcar and the highway by day, and on the highway and Holy Jeez
at night (night=0.94). Not run: renderhash on the other levels (none of their drawing changed;
simhash covers the race on them).

- NIGHT CANOPY CUT ON THE ENDLESS ROAD (owner 11-14 "I don't see why we wouldn't do it";
  render/canopystream.ts): the still lights worked out per stretch as the props stream. Laptop,
  night 0.94, 90 s: countryside fly-in 3 of 23 canopies darkened (all 23 before), in race at most
  5 of 5; a stretch walk at most 1.5 ms (11 walks); Deaf Valley no trees. renderhash highway at
  night off vs on SAME (by design: a canopy no light reaches is already exactly the dark).
- EXIT PUNS (owner 11-14 "Pun them"): the countryside highway's GOOLE, SCUNTHORPE, BRIGG and
  HOWDEN are GHOULE, SKUNKTHORPE, BRIGGADOON and HOWDY-DEN (highway/extras.ts SLIP_NAMES; NOTES'
  register).
- HOLY JEEZ MOSTLY FIRS (owner 11-14 "Yes, mostly firs"): a level's own share of firs
  (Level.firShare; render/trees.ts by each tree's seed, FIR_SHARE 0.4 without one); Holy Jeez
  0.85: 1 717 of its 2 022 trees firs (805 before), the rest leafy trees that colour in autumn
  and go bare in winter; the drawing and the night canopy cut follow it. renderhash: only Holy
  Jeez differs; worldhash: only its level field; simhash SAME.
- 3a2 BUG 7, ROLLING STARTS HOLD A SPEED (game/order.ts, ai/formation.ts): the formation's
  throttle was capped at 0.55, so a weak car fell out of its slot and the strong one behind ran
  into it (0-16 m/s at 0.55: RX Supercar 1.8 s, Mini 7.7). Now the pace rises at 2.5 m/s2 to
  16 m/s (6.4 s) for every car and each car's throttle is whatever holds its speed (up to 1).
  MEASURED (tools/scratch/_rollhold.mjs, the second PC, 5 AI of your class, 3 runs each, OLD /
  NEW): bumps before the green, ovals 3 of 18 / 0, Dieatona 2 of 9 / 0, highway 0 / 0; widest
  speed spread once moving, ovals 7.8 / 2.2 m/s, Dieatona 6.8 / 1.0, highway 4.5 / 2.2; the green
  on the ovals 9.1-9.9 s -> 11.0-11.3 s, Dieatona 10.1-11.0 -> 12.0-12.1 s, the highway 6.0 s as
  before. After the green nothing changed.
- 3a2 BUG 8, STUCK AI AND TRAFFIC (game/aistuck.ts, ai/trafficStep.ts): the old rule put an AI
  back after 3 s under 1 m/s or on its drive-outs' give-up, 4 m behind its last on-road point;
  it missed cars rocking on their drive-outs (10-15 s), cars bogged in the Sahara (20-31 s), put
  a stage's later starters back while still waiting at their start, and put back AHEAD (7 in the
  Sahara, +1 058 m) and onto other cars (1-3 a run); a highway wreck in view stayed (25.6-95 s).
  Now: STAYED within 5 m for 6 s or NO PROGRESS (under 4 m/s, no 3 m of race progress in 10 s),
  never while the start holds it, a crash plays out, it is QUEUED or PULLING AWAY; put back as
  your reset is (never ahead, the next free spot 6 m back). Traffic standing stuck 6 s goes, in
  view too, unless broken down, at a pump, a police car or queued. MEASURED
  (tools/scratch/_stuckai.mjs, 17 runs): no stuck spell over 10.3 s (old up to 31.1 s); no put-back
  ahead, onto a car or at a stage's start; traffic stuck in view at most 6.5 s (old 25.6 s). More
  put-backs in lap-1 pile-ups (first 45 s: Brands 12, old 1; Spa 5, old 2; Knobhill RX 5, old 3).
  The driver's `giveUp` flag stays (read by tools/aifieldcheck.mjs only).
- CROUGHED RX (Croft's rallycross, its own full-size level of the Croughed venue; built 11-15,
  questions answered 11-14): the Rallycross way carried with surface=gravel (BRX reports, aerial
  photographs); 1255 m, tarmac 0-520 m (the Clervaux run, Clervaux, Hawthorn, the chicane), gravel
  520-1255 m (59 %); the gravel hairpin at its real radius (12.8 m, minR 10); the grid two abreast
  on the Main Straight (21 slots); grass banks with catch fences, crowds, Union flags,
  hospitality units, transporters, a TV tower, boards (the big screen a LIVE board).
  THE JOKER: Croft ran none (BRX reports 2017, 2018); a hand-laid gravel loop had been built for
  the owner's question. Owner 11-15: "no joker if it's not there in real life" - REMOVED: its
  `extra` way and `joker` layout from tools/venues/croughedrx.json (the Rallycross way, split at
  the loop's two nodes into Rallycross 2 and 3, is one piece again: the same 1252 m real, the same
  points), `VenueSpec.joker`, and with it the lane, the gate and rule, the bales between it and
  the lap, the painted arrows, the island's Armco (5 barrier runs) and 144 tyres and bales;
  tools/scratch/_crxjoker.mjs. rallycross-venue.ts rallycrossLevel takes a venue with no joker
  (the dressing alone); every joker level is built as before (worldhash). The game reads
  LEVEL.joker as optional everywhere (menu, HUD, race flow, rules, AI, minimap): a joker-less
  level races as any lap - VS AI with its laps row (3), no PRACTICE / RX RACE row.
  CHECKS (11-15, no joker): barriercheck OK; propcheck all clear (51 levels); solidcheck OK;
  balecheck OK; venueaudit left with the two it had before (a farm road ending in its farmyard,
  mapped; a 6 m Armco run by the Back Straight) - the joker's Armco end and its 23 m island run
  gone; crestcheck no crest air (the hairpin's light bounce as with the joker); lapdriver's flying
  laps 0.0 s off (rally-4x4 67.2 s, rx-super 65.6, hatch-rwd 72.6, track-rwd 60.3), from the grid
  1.6-2.4 s off on the start lane as before; aijokercheck (the racing AI alone, 5 laps): no joker
  branch, no gate, laps 46.8-48.0 s, 0.0 s off, the start lane held to 0.3 m. THE REAL GAME (tools/scratch/_crxshots.mjs, 844x390
  and 390x844): the setup shows SOLO / VS AI, no RX RACE row; a 2-lap race with 20 AI, your car on
  the racing AI (seed 1, then 2): every car's laps counted - all 21 finished, then 17 with four
  on their second lap when the race closed - no penalty, no page error, the HUD LAP n/2 with no
  joker line; the return leg and the infield beside it photographed - bales and
  grass, no gravel lane, Armco, arrow or sign left. Menu thumbnail painted again (the loop gone).

## PASSED 11-14 (owner: "Pass all four") - THE LOADING SCREEN, THE RESTART FIX, THE SMOOTH FLY-IN, THE NIGHT FLY-IN; now the default

The switches ?loadscreen=1, ?onestart=1, ?smoothfly=1 and ?nightfly=1 removed with their test
entries. The owner's phone (reports 11-14, all four on): Spa's fly-in by day and at night at 16-17 ms
a frame with a hiccup or two (night was 230-320 ms a frame before the night fly-in); Le Manky and
Yas Marina at night the same; the picture sets and night pictures made and drawn every time, none
live. As recorded in TODO section 2:

- SMOOTH FLY-IN (owner 11-14 on ?loadscreen=1: "Still jerky after loading bar !?"). BUILT, behind
  `?smoothfly=1` (worker; ENGINE.md "One frame"), with or without `?loadscreen=1`.
  - MEASURED FIRST (tools/scratch/_flycost.mjs, the second PC, CPU x1, Spa, 20 AI, loading screen):
    the zoomed-out fly-in frames 117-133 ms apart, our drawing 97-124 ms of each; with ?skip=props
    67 ms, props and cones 13, also fence, barriers and deck 5. The whole-level picture is not the
    cost: the props (Spa's 8 000 trees) and loose objects (3 329 cones) drawn one by one.
  - BUILT: those still layers painted into pictures (and the over-the-cars props into a second),
    in sets along the fly-in's path up to zoom 0.1, 1.25x apart, at the art buffer's px a metre at
    each set's top zoom; drawn smoothed in their place; live from 0.1. Painted behind the loading
    screen (without it, on the fly-in's first frame); let go as the zoom passes them. Only while
    the start is armed and not green; never on the endless road.
  - FRAMES (PC, _flycost, the fly-in once shown, gap median / worst ms; off -> on): Spa x1 zoomed
    out 83 / 133 -> 17 / 33 (our drawing median 50 -> 5); Spa x4 567 / 667 -> 67 / 117 (the
    fly-in 6.5 s -> 1.8 s); Knobhill RX x1 17 / 34 -> 17 / 33 (drawing 11.8 -> 6.1); Knobhill RX x4
    133 / 167 -> 83 / 117. Without the loading screen, Spa x1: zoomed out 150 -> 33 median, one
    448 ms frame painting the sets (the level's own 2 s load frame comes first, both ways).
  - MEMORY: the sets are held during the fly-in only: Spa +23 MB at 844x390 (canvases 116 -> 139
    MB as the fly-in shows); let go as it zooms past them.
  - LOOK (tools/scratch/_flyshots.mjs, renderhash's raster, shotdiff): Spa 844x390 5-11 % of
    pixels differ in the pictured frames, Knobhill 3 %, all at item edges (the smoothed shrink);
    identical once live. Photos looked at: the same trees, stands, cones and cars.
  - THE PHONE (owner 11-14, ?smoothfly=1&loadscreen=1&onestart=1: "spa is still bad rest ok"): Spa's
    fly-ins 240-350 ms a frame, our JS 23-28 ms, as with the switch off: the sets were not drawn.
    Not reproduced in Chromium (laptop, 440x738 at dpr 3: 6 sets made and drawn; the art buffer is
    0.75 px a CSS px at any dpr, MAX_DPR 1.5, so dpr does not grow the pictures). Two WebKit causes
    fit and are now handled: a canvas refused for memory (iOS caps all canvases together; a null
    context threw in the first fly-in frame, then every frame drew live) and a canvas drawn into
    another copied again at each draw. Now (behind the same switch): the pictures are painted one
    at a time in ONE scratch canvas, each kept as an image bitmap, the canvas let go; all of a
    fly-in's pictures within 24 MB (past it, painted at fewer px a metre: softer), none over 2048
    px a side; a refused canvas or bitmap is noted, never thrown. ?report=1 posts flySets (sets,
    MB, frames drawn from a set, frames of a planned fly-in drawn live, why none) with the switch.
  - LAPTOP, dpr 3 (_flycost, loading screen, 20 AI; the zoomed-out fly-in frames, our drawing JS
    median, off -> on; sets / MB / frames from a set / live): Spa 440x738 62 -> 6.3 ms (gap median
    89 -> 18), 7 / 18.9 / 50 / 0; Le Manky 440x738 13.4 -> 3.6 (gap 36 -> 18), 11 / 24 / 61 / 0;
    Spa 390x844 4.6 ms, 7 / 19.1 / 60 / 0; Spa 844x390 5.3, 9 / 24 / 58 / 0; Le Manky 844x390 6.4,
    13 / 24 / 40 / 0; Spa 440x738 at dpr 2 9.6, 7 / 18.9 / 24 / 0. Canvases: they go back to the
    off level after the fly-in (Spa 440x738: 116.9 MB off, 116.9 on).
  - PHOTOS (dpr 3, 390x844 and 844x390, Spa and Le Manky, _flyshots): 1.7-11 % of pixels differ
    in the pictured frames, at item edges; looked at: the same. Without the loading screen the
    first frame or two are live while the bitmaps are made.
  - PROOFS (smoothfly2, laptop, against round29): simhash SAME off and with smoothfly=1.
  - PROOFS (PC, against round28): simhash SAME off and with smoothfly=1; worldhash SAME off;
    renderhash (Spa, Knobhill; ~3 min a level there, the rest left to CI) SAME off and with the
    switch (its captures start at 2 s, after the fly-in). _loadmenu (laptop, smoothfly=1) all OK.
  - NIGHT FLY-IN (owner's phone 11-14, Spa, 20 AI: by day 16-17 ms a frame from the sets; at
    night (dark 0.94) the same sets, our JS 5-6 ms, yet the zoomed-out frames 230-320 ms apart:
    the browser rasterising what the night layer asks for). BUILT, behind `?nightfly=1` (worker;
    ENGINE.md "One frame"):
    - MEASURED (laptop, tools/scratch/_nightcost.mjs, Spa 440x738 dpr 3, 20 AI, night 0.94,
      loading screen, smoothfly=1; per zoomed-out fly-in frame, median / most): the light map got
      1 582 / 2 246 canopy squares (the path filled twice) and 704 / 744 pictures drawn (pools,
      heads, event glows: rub-out and tint, the cars' glows and beams). The laptop's GPU (and its
      CPU raster, SOFT=1) hides the cost: gaps 18 ms either way; the counts are the evidence.
    - THE CANOPY CUT (asked first; `render/canopycut.ts`): a canopy no light reached is already
      exactly the dark, so only the canopies within reach of a light are traced - the still
      lights walked once per level, the moving ones (cars' beams and glows, sparks, trains,
      caravans, knocked lamps) each frame through the prop grid. GAME-WIDE: every level, in race and
      in the fly-in, every night frame (not the endless highway: its props stream, the whole list
      is walked as before). Spa's fly-in: 2 242 -> 99 squares a frame (96 % fewer); the pictures
      unchanged (744). Per level (tools/scratch/_canopycount.mjs, 440x738, the zoomed-out fly-in,
      darkened of on the map): Spa 87 of 2 154, Holy Jeez 49 / 325, Thruston 26 / 117, Cadwallop 24
      / 106, Dongington 21 / 108, Goodwoody 29 / 90, Nordschlep 27 / 97, Le Manky 9 / 108, Yas
      Marina 6 / 60, the rest under 100 on the map; in race at the grid 0-1 (few trees there).
    - THE NIGHT PICTURES (FLY-IN ONLY, with ?smoothfly=1; every level's fly-in): each set also holds the lamps' pools and heads and
      the still event lights, white (the rub-out) and tinted; the light map draws two pictures in
      place of them; cars, trains, caravans and the start lights stay live. Spa: 744 -> 122
      pictures a frame (2 of them the night pictures, the rest the 21 cars' glows and beams),
      squares 99. ?report=1 flySets: nightMade (Spa 14: 7 sets x 2), nightDrawn (= pictured),
      nightFailed, canopyCut.
    - MEMORY: the night pictures in their own 12 MB beside the sets' 24 (at the set's px a metre;
      at half, the beacons and boards went faint): Spa 440x738 18.8 -> 31 MB with the switch, Spa
      844x390 and Le Manky 24 -> 36; let go as the fly-in zooms past them, as the sets.
    - LOOK (_nightflyshots, dpr 3, the CPU raster, night 0.94, off vs on): Spa 440x738 0.08-0.27 %
      of pixels differ while pictured, 844x390 0.04-0.10 %; Le Manky 440x738 0.03-0.21 %, 844x390
      0.02-0.33 %; all at the lamps' pools, the gantry bar and the boards' edges (resampled);
      identical once live (the hand-over at zoom 0.1). Looked at: the same pools, beacons, boards,
      festoons and start lights.
    - PROOFS (laptop, against main dcbfb223 at night 0.94: renderhash --only, its cars driving):
      switch off SAME on spa, lemans, xgayms, gen-forest-medium-mixed-1001; switch on
      (smoothfly=1&nightfly=1) SAME on those and yasmarina, brands-snatch (its decks), moanaco,
      naffcar, knobhill, stage-sahara-sandpants, highway - 11 of 51; the rest left to CI (which
      runs by day). Under moving headlights (tools/scratch/_canopyproof.mjs, Spa, the player's car
      put by the densest clump of trees, lit, driving; 11-13 canopies on the map): off and on the
      same 4 capture hashes; with the cars left out of the cut (a deliberate break) all 4 differ.
    - SMOOTHFLY'S OWN BUG (fixed with ?smoothfly=1, coordinator 11-14): the owner's 11:00 Spa
      fly-in (session nqp6op, part 12) drew live, uncounted - a START with no AI by the look of it
      (sim 1 ms a frame after it vs 2-3 with 20): a solo practice has no start lights, so the field
      never counted as still and no set was planned. REPRODUCED (laptop, _nightcost, Spa by day, 0 AI,
      loading screen): main - 0 sets, pictured 0, live 0, the zoomed-out frames' JS 23.7 ms, gap 36;
      now - 7 sets, pictured 121, live 0, JS 2.9 ms, gap 18. The field now counts as still while the
      loading screen's fly-in holds the race (no step runs), and `live` counts every zoomed-out
      fly-in frame drawn live, with `liveWhy`.
    - SIMHASH (laptop, against main dcbfb223): SAME off and with smoothfly=1&nightfly=1.
- LOADING SCREEN (owner 11-14: "Spa on start up / restart seems slow af", "a loading screen there
  to hide it while it loads and then it can drop us in when it's ready", "the race should only start
  after loading is done and the player is in so we don't get dropped in midway thru a count down").
  BUILT, behind `?loadscreen=1` (worker, to review; ENGINE.md "One frame"):
  - Shown at once on START and RESTART (every level): the track's name and a progress bar.
  - Behind it: the level build, the 20 AI lined up, the cones stood up, and the ground round the
    grid painted. Then it fades into the race.
  - The FLY-IN (the whole track, then easing in to the car) plays only AFTER loading is done, in
    full (owner 11-14: "it's a cool asthetic that shows you the track too"). The order: loading
    screen, then the fly-in, then the player on the grid, then the countdown. Its whole-level picture
    is made behind the loading screen, not in the fly-in's first frame.
  - The COUNTDOWN starts only after the fly-in, with the player in.
  - MEASURE FIRST where start and restart time goes. Spa's cold build is 1.3-1.8 s of JS on the
    laptop at CPU x1 (loadtime: scenery 1.13 s, of it bushes 0.28, the edge 0.24, trees 0.21, roads
    0.21). A restart rebuilds nothing but resets 3 329 cones, lines up the field, draws the
    fly-in's whole-level picture and repaints the ground: time each in the browser. Fix anything
    redone needlessly as a real saving, not only hidden.
  - MEASURED (laptop, tools/scratch/_startload.mjs, 20 AI, switch off; ms from the tap): Spa START
    x1 - the call 1690 (setLevel 1463: buildLevel 1106, prepareLevel 357), the first frame 1943 (the
    fly-in's, before the field exists), the field lined up 2543 (spawnAI 338, the AI's line built on
    a level's first race), the fly-in over 4650, green 6904; RESTART x1 - the call 61 (cones reset 4,
    the fly-in picture 36, resetPuddles 20), field 390, fly-in over 2250, green 4396. At x4: START
    call 7776, field 11388, fly-in over 17884 (its 1.95 s at ~500 ms frames: the full field's sim runs
    under it), green 22258; RESTART field 1686, green 12315. Knobhill RX x1 START green 4319, RESTART
    4017; x4 8294 / 6653. Redone needlessly (now behind ?onestart=1, below): a START on a new level runs
    the restart twice (selectLevel's and launch's: two cones resets, two field line-ups, the first
    fly-in picture thrown away; Spa x1 ~70 ms, x4 ~320 ms); every RESTART repaints the fly-in's
    whole-level picture (Spa 36 ms x1, 144 ms x4) though the level has not changed.
  - TAP TO THE LIGHTS (laptop, 20 AI; ms from the tap: off = the first frame / the countdown begins
    / green; on = the screen / the screen gone and the fly-in begins / the countdown / green):
    Spa START x1 off 1943 / 2543 / 6904, on 3 / 2452 / 4483 / 8422; RESTART x1 off 196 / 390 /
    4396, on 1 / 471 / 2385 / 6368. Knobhill RX START x1 off 145 / 404 / 4319, on 2 / 470 / 2377 /
    6357; RESTART off 30 / 92 / 4017, on 2 / 375 / 2287 / 6255. At x4: Spa START off 8815 / 11388 /
    22258, on 12 / 11080 / 15793 / 23460; RESTART off 978 / 1686 / 12315, on 5 / 1243 / 5194 /
    12758. Knobhill START off 531 / 1673 / 8294, on 7 / 1522 / 3761 / 9542; RESTART off 111 / 431 /
    6653, on 3 / 427 / 2453 / 7372. Off, the lights count during the fly-in (and the field appears
    0.1-2.6 s into it); on, the full fly-in (1.95 s at x1) comes first, so green is ~2 s later at x1
    and 0.4-1.2 s later at x4 (the fly-in no longer runs the field's sim). The race from its first
    step is the same with the switch on (tools/scratch/_loadsimcmp.mjs: Thruston, Knobhill RX, Spa,
    SAME).

- NOTHING REDONE AT A START (owner 11-14 on the two redos above: "Yes, fix both"). BUILT, behind
  `?onestart=1` (worker; ENGINE.md "One frame"), with or without `?loadscreen=1`. PASSED 11-14
  (owner: "Pass all three"); its switch is removed with the smooth fly-in, which builds on it:
  - A START on a new level runs the restart ONCE (the launch's; the level switch's is skipped).
  - A RESTART reuses the fly-in's whole-level picture (render/flypicture.ts), painted again only
    when what it shows can differ: another level or layout, a rebuilt patch list, the scenery water
    (a pond frozen or thawed at the start), the screen's scale; the endless road's every time. It
    holds no weather, time of day, light or wear. tools/scratch/_flykeep.mjs walks those cases.
  - THE RACE: a launch that switches level drew the grid slot and the AI's cars (spawnAI) twice
    from Math.random and kept the second; now once, so the same seed gives another (equally
    random) slot and field. tools/scratch/_onestartcmp.mjs (laptop, 5 AI, 600 sim steps; lab >
    Thruston, Thruston > Knobhill RX, and with ?loadscreen=1 also Thruston > Spa): off 4 draws, on 2;
    the race differs from step 2 (another grid slot); with the stream moved on 2 draws first, SAME
    at every step in all five. simhash (PC) SAME off and with onestart=1 (its runs open the page on
    the level they launch: no level switch); worldhash SAME off and with ONESTART=1.
  - MEMORY: the kept picture is 2048 px wide: Spa 2048x3219 (25 MB), Le Manky 31 MB, Knobhill
    9 MB, held between races (it was let go after the fly-in); counted by the memory budget and
    dropped after the built levels when short.
  - PIXELS: renderhash (PC; Thruston, Spa, Grass Track, Holy Jeez, Sahara Sandpants, the highway;
    a level takes ~3 min there, all 51 ~2.5 h: CI's shards run the rest with the switch off) SAME
    off and with onestart=1 against round27. tools/scratch/_flypixels.mjs (PC, renderhash's raster):
    the launch's and the restart's fly-in frames (5, 45, 95 frames in), Spa and Grass Track, SAME
    off vs on. _loadmenu (laptop, Knobhill, ?loadscreen=1, with tools/scratch/_withquery.mjs for
    onestart=1): all OK off and on.
  - TIMES (PC, tools/scratch/_startload.mjs, 20 AI, ms; off -> on; Spa x1 run twice):
    Spa x1 START: the call 1787/1772 -> 1711/1711, the restart in it 156/166 -> 91/84, paintOverview
    (with the stand-in's 1024 px picture) 108/119 -> 66/59; first frame 2266/2242 -> 2092/2096;
    green 7396/7396 -> 7126/7115. RESTART: the call 70/81 -> 26/23 (the picture 47/58 -> none);
    first frame 353/374 -> 228/225; green 4835/4788 -> 4725/4739.
    Spa x4 START: the call 7761 -> 7403, the restart in it 650 -> 401, paintOverview 435 -> 285;
    first frame 9928 -> 9016; field 12929 -> 11820; green 26085 -> 24426. RESTART: the call 313 -> 99
    (the picture 155 -> none); first frame 1605 -> 948; green 14187 -> 14030.
    Knobhill RX x1 START: the call 60 -> 50, the restart in it 23 -> 13; first frame 157 -> 136; green
    4360 -> 4268. RESTART: the call 8 -> 3; first frame 50 -> 33; green 4029 -> 4039.
    Knobhill RX x4 START: the call 242 -> 216, the restart in it 99 -> 62; first frame 671 -> 610;
    green 10214 -> 10161. RESTART: the call 39 -> 13; first frame 227 -> 121; green 8271 -> 8227.
    With ?loadscreen=1 (Spa x1): START the restart 47 -> 25 (the screen already made the picture
    once), screen gone 2740 -> 2655, green 8960 -> 8924; RESTART the picture 46 -> none, but the
    screen's stages go a frame each and it stays 300 ms at least: gone 479 -> 494, green 6657 ->
    6690 (no gain seen there). Single runs: green at x4 moved more than the work saved (frames).
    Ground tiles painted during a RESTART varied (Spa x1 off 37 / 7, on 108 / 42): not explained.


## PASSED 11-14 (owner: "Pass on both") - BUGS 1 and 2: the front tyres warm from braking, a rolled car solid; now the default

The switches `?frontheat=1` and `?rollside=1` and their old paths removed (tyreheat.ts utilOf is
flexWork alone; rollbody.ts always closeRing). Old code with ?frontheat=1 against the new code: simhash SAME on all 13 runs
(its hash 441c130c...; it differs from main's, as the passed switch changes the tyre heat). As recorded in TODO 3a2:

1. FRONT TYRES DO NOT HEAT (seen on the F1 car, Test Lab; "they should heat up the same as rear
   tyres"). MEASURED (headless, aids off and on, tarmac, 18 C): Formula Won, 20 s full-lock circle
   fronts 37 / 51 C, rears 175 / 260; five stops from 60 m/s fronts 18 C for the first 6 s, 42 C at
   the end, rears 165 (throttle wheelspin). The hatch's fronts reach 110. Cause: a gripping axle
   warms only by cornering flex (physics/tyreheat.ts: braking force left out, and the work is read
   against the load, which downforce inflates), so a front that never locks or slides gets no
   braking heat and no smoke. Fix to agree: braking work warms a gripping axle; flex against the
   static load.
   BUILT 11-14 behind ?frontheat=1 (testlist 'frontheat'; the rule R1 the foreman chose, owner's
   aim "like real life"): the flex warm-up reads the brake pedal's force with the cornering force
   against the STATIC load, on a locked axle too (braking only; the handbrake left out), toward
   85 C as before; slip work (sliding, spin, lock, rolling scrub) unchanged and uncapped, so hard
   cornering still overheats a tyre as now. MEASURED (laptop, headless, every car, aids off/on):
   - tools/scratch/_frontheat.mjs, five hard stops (the phone's brake ramp) from up to 60 m/s,
     fronts must end >= 60 C: OLD FAILS 12 (aids on: hatch-rwd 37, saloon 33, wrz 45, estate 41,
     muscle 34, lambo 50, banger 53; aids off: 51-57), NEW PASSES all (lowest: saloon 62 aids on).
     The F1 (it locks its fronts at the brake's first bite) 76 -> 93.
   - _heatlaps.mjs (one racing AI, difficulty 4, laps 2-4): Thruston fronts 76-107 C, Spa 70-100 C,
     every car but the tractor; NEW within -5..+3 C of OLD, the same as two runs of one code (the
     lap runs are not repeatable to the degree: the drift car moves 5 C run to run).
   - _heatcases.mjs: launches and donuts within 1 C (FWD / 4WD fronts heat from wheelspin as
     before: donut hatch-fwd 126/61, Maxi 153/62, WRZ 119/75, rally 106/98, RX 121/94); ten stops
     ABS cars aids on 34-68 -> 62-78 C; 90 s arcs within 3 C, the Naffcar's limit arc aside (its
     rears 259 -> 121: on the limit the car stops sliding with warmer fronts).
   FINDING (left, foreman 11-14): the tractor's tyres stay under the window in racing (Thruston
   58 / 56 C, Spa 60 / 59) whatever the rule.
2. ROLLED CAR'S SIDE SEE-THROUGH (should be the paint, here light blue): which car to find.
   BUILT 11-14 behind ?rollside=1 (testlist 'rollside'). EVERY car, not one: a rolled body's
   cross-section (render/rollbody.ts, a superellipse) bunched its points at the corners, so on
   a boxy car's flat side and roof the picture rows between two far-apart points were left clear
   and the ground showed through as thin lines. Fix: points added along each straight of the
   outline, no more than 0.45 px apart (closeRing). MEASURED (tools/scratch/_rollholes.mjs, all
   19 cars x 12 roll angles, see-through pixels stock / light blue paint / damaged): off 11312 /
   11312 / 10670, worst the muscle car (200 a picture side-on), the Naffcar and the saloon;
   on 4 / 4 / 14 (single pixels between the F2's wing and tub, the damaged WRZ, Maxi and S13).
   Photos (game, Test Lab, held on its side, 844x390 and 390x844): the off ones show the white
   ground through the muscle car's and the hatch's sides; the on ones are solid paint.

## PASSED 11-14 (owner: "Pass all three") - THE LAP LENGTHS AS DATA and THE RALLY STAGES' THUMBNAILS, now the default

The switches `?lapdata=1` and `?stagethumbs=1` and their old paths removed (the menu always reads
laplengths.ts and the shipped stage thumbnails). The owner's phone (report 11-14, all switches on):
35 menu taps, 4 over 100 ms. The third passed then, `?onestart=1`, is made the default with the
smooth fly-in (its code is under that work). As recorded in TODO section 2:

MENU TAPS answered in 120-230 ms (six in one session). MEASURED (foreman, laptop CPU x4,
tools/scratch/_menutaps.mjs, every button two screens deep): the slowest open a TRACK LIST -
TEST MODE > ALL TRACKS 249 ms, > RALLY STAGES 240 ms; then STEERING CONTROLS 118, TEST MODE 114,
CREDITS 96, SETTINGS 80. Profiled (cold): ALL TRACKS' card list asks each venue's lap LENGTH
(menu/tracks.ts addLength -> category.ts lapOf -> venue.ts venueLap -> venueBuild -> traceLayout,
the whole trace: tracedRadii, maskKinks) - 3.6 s of the profile at x4, only to print a length.
Owner 11-14: "It should come from a pre measured set of data": BUILT (foreman) behind
`?lapdata=1` - world/levels/laplengths.ts from tools/laplengths.mjs (--check in runall); with
it no list's open takes a task over 50 ms at x4 (without: 2-3.4 s on the first list opened).
TEST MODE itself (foreman, profiled): the 9 rally stages had no shipped thumbnail (thumbs.mjs
and thumbcheck never added the stages), so its open BUILT each to paint one - 2.3 s at x4.
Owner 11-14 "Yes, fix it": BUILT behind `?stagethumbs=1` (0.04-0.05 s); thumbcheck now fails
on a stage without one. The settings / steering / credits screens' 80-120 ms is the menu
race behind them, no needless work found. PRE-BUILT TRACKS dropped (owner asked; measured:
15 MB gzipped for all, Spa 1.2 MB; the phone builds Spa in 0.2-0.3 s and works offline).


## PASSED 11-14 (owner: "Pass, fix drops next") - PERFPASS, the speed fixes, now the default

The switch `?perfpass=1` and the old paths deleted (the onLane walk, the whole-list cone step, the
whole-list night walks, the per-lamp head lists, the old canopy walk); the memory budget's canvas list
now also pruned as it grows (it only grew between level loads). Old code with PERFPASS=1 against the
new code: worldhash SAME on every level, simhash SAME (13 runs), renderhash at night SAME (Spa, X
Gayms). The owner's phone (reports 11-14): 60 fps on every track raced (dt median 17 ms; slow frames
0.2-0.6 % over thousands of frames). As recorded in TODO section 2:

PERFORMANCE AUDIT (owner 11-13: "we need to hit 60fps on every track on most devices - We must
have major inefficiencies in our raw code? Can we fix them and keep it within our rules and
working the same"): the worker measures every level (framecheck CPU x4 and x1, 20 AI, day and
night, and the menu view), the drawing per layer (drawload) and the per-frame CPU profile, and
ranks the inefficiencies. No code change until the owner picks; each fix then behind its own
switch, proven the same (renderhash / worldhash / simhash). The owner's phone (report 11-13):
the MENU judders on big tracks (X Gayms, Le Mans: 11-16 missed frames in 5 s, our JS 5-12 ms).
PERFPASS (owner 11-13: "Yes to all", "Give them all to me behind one switch"), behind ONE
switch `?perfpass=1`, a commit each, each proven the same (simhash on/off both seeds, worldhash,
renderhash at night, a deliberate break each):
1 onLane by a lane reach grid; 2 the loose objects sleep on an awake list; 3 the barrier clamp by
a segment grid; 4 the night layer (canopies by the prop grid, the season once a call, tree
kinds kept, the light props and caravans listed, off-map head glows skipped, no lists a lamp);
5 a memory budget (180 MB: least-played built levels go back to their stub before a new build).
Built and proven; handed to the foreman for the phone test. MEASURED with the switch on (fixed
framecheck, 20 AI, our JS work median ms off -> on): CPU x1 Spa 17.9 -> 14.7 day, 27.5 -> 15.0
night; Sillystone 28.7 -> 15.7, 24.4 -> 15.5; Le Manky no clear change (noise both ways). CPU x4
(still 12 steps a frame): Spa 388 -> 248, 351 -> 222; Sillystone 312 -> 166, 327 -> 198; Le
Manky 222 -> 228, 247 -> 185.
framecheck fixed first (it never started the race). The audit's findings (live race, 20 AI):
framecheck timed a frozen grid: every framecheck number before the fix was draw only.
CPU x1 median day / night ms: Sillystone 23.9 / 26.4, Brands Snatch 16.7 / 28.1, Spa 19.6 /
  16.7, Snoozuka 19.2 / 18.2; the menu view 3.5-7. CPU x4: every level spiralled to 12 sim
  steps a frame (137-344 ms); the menu view 80-127 ms.
The sim is 64-75 % of a frame: the AI 33-38 %, onLane 17.8 % (Spa) / 6.8 % (Snoozuka), the
  world clamps 10-12 %, the ground samples 10-11 %, the loose objects 8-10 %, the barrier clamp
  5-7 %; the night layer walks every prop (Spa: 8 000 trees) several times a frame.
Not in this pass: the ground-sample share, the AI index, car pictures, menu tiles, HUD text.
  The step cap (MAX_STEPS 12) stays as it is (owner: removed).
The memory budget: owner 11-13 "Yes" (iPhone browsers report no memory). The long-session
  leak run was offered and declined ("No").


## PASSED 11-14 (owner: "Ok pass") - HOLY JEEZ, the Holjes rallycross, now a normal level

The switch `?holyjeez=1` removed; worldhash of the old code with HOLYJEEZ=1 against the new code: SAME
on every level. The owner's phone (report 11-14, 20 AI, night): 21 761 frames, dt median 17 ms,
0.36 % slow. The answers and the build as recorded in TODO 3b:

HOLY JEEZ QUESTIONS ANSWERED (owner 11-13: "Yes"): the fail points are the big crest jump after
the start and the tight gravel hairpin at the top, both at their real size; the joker as the real
race runs it (once, at the gravel split); dressed with pine forest, the crowd on the hillside and
the campers and caravans of the summer race weekend. Time and weather: the world clock (NOTES).
The map: OSM has every piece tagged asphalt / gravel and the joker (4 pieces).
HOLY JEEZ BUILT, TO REVIEW (worker, ?holyjeez=1): traced at full size, the joker, the start
lane; the joker island's Armco joined at the nose (tidyEdge, evenEdge: no doubled run); the crest
hump moved onto the road (it stood 18 m off it: no car flew) - now airborne up to 0.9 s flat out;
the campers moved onto the map (they stood past its west edge), the crowd's bank 24 m nearer the
hill gravel, flags, a TV tower, the paddock's transporters; least radius 15.3 m, the top
hairpin 19.5 m (no minR); the thumbnail; the map's edge held 150 m past the top hairpin; the
grid along the start lane two abreast like every level's (owner 11-14: "Race grids arnt 3
abreast", "2 abreast, longer lane"): the lane run on 89 m back past the map's dead end, bending
east clear of the stand and the building (VenueSpec.startLane back, gridRoomM 162 m; every other
level's grid slot for slot the same) - 21 of 21 on the lane, the nearest tree 11 m from a car's
centre; the 20-AI race on both seeds (PC): no car off the road or stopped in the first 12 s after
the green, 20 of 21 finished. worldhash SAME (PC); venueaudit, barriercheck, propcheck OK (laptop). The numbers: TODO-DONE once passed; the worker's hand-back until then.

## PASSED 11-13 (owner: "Ok keep it / For fast loading") - the faster level build (fastbuild), now the default

The switch and the old code paths deleted; worldhash of the old code with FASTBUILD=1 against the new
code: SAME on every level. The owner's phone (report 11-13): Spa from LAUNCH to driving 0.31 / 0.20 s
with it, 0.18 s without - the phone builds a level far faster than CPU x4 predicted (10-12 s), so the
gain is for slower devices. The record as it stood under test:

- FASTBUILD (`?fastbuild=1`; the foreman's shape, owner "Ok"): a level builds faster, the same
  level. The venue builders' hottest questions (node --cpu-prof, Sillystone: distToLine 0.77 s, of
  it the edge's lane check 0.31 s, the roads' junction / join / bypass checks 0.34 s) ask the
  line's box first (venuegeo.ts isWithinLine / isBeyondLine: a line too far to be nearer skipped);
  the edge's two all-against-all questions use a grid (world/edgegrid.ts: withoutDoubles' used
  points, dropFacing's rim samples - the Nordschleife's 20 km rim, ~0.9 s); one building asked
  about alone is tested by its own cells (venuesite.ts inBuilding: a grid was built for each,
  ~0.15 s); a lone road's lookup straight (edgeClear). The same answers: worldhash with it on SAME
  on every level (and L.A. Lively loose, ?xgaymsloose=1); with it off worldhash SAME and
  renderhash (Sillystone, X Gayms) SAME. BUILD (node tools/loadtime.mjs, cold, off -> on, ms):
  Sillystone National 2063 -> 1191, Nordschleife 1871 -> 881, Sillystone 1813 -> 1117, Spa 1719
  -> 1293, Yas Marina 1078 -> 764, Dieatona 1024 -> 811, Suzuka 1014 -> 722, Le Manky 1006 ->
  627, Bathworst 996 -> 648, Monza 931 -> 681, Stade de Prance 934 -> 375, The Bird's Mess 909 ->
  398, X Gayms 481 -> 417; every level 32.3 -> 22.9 s (-29 %), none slower. IN THE BROWSER
  (tools/browserload.mjs, CPU x4, opening to drawn, off / on twice): Sillystone 13.3 / 13.2 ->
  10.6 / 10.7 s, Spa 12.1 / 12.1 -> 10.5 / 10.7, Nordschleife 12.2 / 12.0 -> 8.9 / 8.8, Yas
  Marina 9.9 / 10.2 -> 8.6 / 8.7, X Gayms 6.1 / 6.0 -> 5.8 / 5.7. MEMORY: the build's peak JS heap
  (node, young space 1 MB, two runs each) Sillystone 136 / 129 -> 73 / 67 MB, Spa 80 / 79 -> 70 /
  73, Nordschleife 93 / 94 -> 89 / 82; held after the build the same (41.6, 45.0, 52.1-52.2 MB):
  the grids are not kept. Browser (tools/scratch/_memprobe.mjs 20 60, Spa, Sillystone,
  Nordschleife, X Gayms, The Bird's Mess, Knobhill, with it on): canvases 79-112 MB, JS heap 62 ->
  97-99 MB flat after the third level (the foreman's run without it: 82-114, 63 -> ~100).
  WRONG: anything different on the track, a slower load, a crash or a reload.

## PASSED 11-13 (owner: "Loose layout is a pass") - X Gayms' loose layout (xgaymsloose), now the default

- X GAYMS LOOSER (`?xgaymsloose=1`; owner 11-13: "loosen up the track so it's more natural and
  unique and less boxy n precise"; the shape agreed): L.A. Lively re-laid from the same generator
  (`tools/scratch/_lalivelydata.mjs loose` -> venues/lalivelyloose.ts; the plain link's lalively.ts
  byte for byte as it was). Kept: the figure of eight, the bridge at 90 deg, the joker and its
  jump, the blocks, stands, flags, dressing. CORNERS (vertex turn, radius): out of the avenue a
  fast SWEEPER into the east lot (L61, r38) and up it (L29, r36); a corner that TIGHTENS onto the
  north street (L51 r28, then L52 r14); a KINK along it (R20, r30); the north corner (L97, r18);
  the south corner (R97, r24); the south street bending (L11, r150) to the start; into the west
  lot (R47, r26), a HAIRPIN (R153, r15), back across the lot (L56, r28) and the avenue's bend
  (R40, r40). 923 m (942), dirt 43 % (43). Moved: the offices west of the hairpin (-205,45 ->
  -228,72), two litter heaps, the transporters, the TV platform and the show cars (off the new
  line); nothing left out; least radius 10 m (VenueSpec.minR: the venues' 15.5 opened the
  hairpin across its own legs). CHECKS (on vs today's): lap rally-4x4 58.8 s (59.3), rx-super
  57.5 (58.0), 0 s off the road; worst kink 7.3 deg over 1.5 m (6.9), no fold, kerbside none
  too tight; crossingcheck OK; crossover 20 AI seeds 1 / 2: 0 on the wrong level (the flagged
  cars are the joker's branch, as today's); portal drives clean; barriercheck OK, propcheck
  nothing on a light; venueaudit 2 fold-backs at the strip's west end and 4 Armco ends by the
  joker (today's 3), sealing 20 escape blocks (17: all the joker's strip, as today's); free ends
  1 (2); portalflare 9-11 deg, no barrier in a wall; jokercost 3.9 s (5.1); aijokercheck 5
  seeds, one gate each (seed 3 never jokers, as today's); gap jump cleared from 60 km/h (the
  same); AI over it 20 AI seed 1 18 cleared / 2 short (17 / 3), seed 2 16 / 5 short / 2 no
  flight (19 / 1), none stuck. FRAMES (framecheck CPU x4, 20 AI, work median off / on / off /
  on): night 20.2 / 22.2 / 18.4 / 21.6 (frames over 33 ms 242 / 292 / 174 / 278), day 20.7 /
  13.3 / 14.4 / 17.5 - night about +2.5 ms both pairs; the CPU profile's loop is not slower
  (9.0 vs 9.2 s). Worldhash and renderhash with it off SAME.
  WRONG: a corner that still reads square, a kink or fold in the road, a car stuck, Armco ending
  in the open, anything on the road, the jump not cleared from 60 km/h.
  PASSED 11-13 (owner: "Loose layout is a pass"). ON THE PHONE (the owner's report, 11-13): 5.4
  min by day at 0.17 % slow frames, 2.6 min at night in snow at 0.04 % slow (draw 3 ms) - the
  night +2.5 ms measured on the laptop did not show on the phone; a 31 min session, 13 level
  visits, no reload. Now the default: the switch and the old layout deleted, the generator's
  one layout written to venues/lalively.ts.

## PASSED 11-13 (owner: "Pass") - the road in a crossover's cut (cutroad) and the joker arrows (jokerarrow), both now the default

Switches and their old paths deleted; the plain link draws and lays them as `?cutroad=1&jokerarrow=1`
did (worldhash SAME, renderhash xgayms SAME against the switches-on reference). The records as
they stood under test:

- THE ROAD IN A CROSSOVER'S CUT (`?cutroad=1`; owner 11-13 on X Gayms: "strange road terrain on
  tunnel cross over area", "very uniform and not like the rest of the track"). CAUSE: the open
  cut is the portal's ramp (8 m of each 9 m portal), and render/props/venueprops.ts drawTunnel
  painted it in five OPAQUE shades over the ground - the road's texture, wear and edge lines
  hidden down the whole cut, the first shade (#3b3e45) lighter than race tarmac (#2d303a): a step
  where the road met it. (The crossing's own wear and tyre marks were drawn over it already.) Now
  the race road's part of the ramp is darkened by black at 0 / 17 / 33 / 50 / 67 % (to the old
  darkest shade over race tarmac at the mouth), the floor beside the road to the walls in the old
  opaque shades. Every race-road crossover: X Gayms, The Bird's Mess, Stade de Prance, Wobbly,
  Snoozuka, Moanaco - all showed it (shots/cutroad, each cut both lanes and 30 m outside, day,
  night, wet, 844x390 and 390x844, off and on). Road tunnels and the pit tunnel unchanged.
  Renderhash with it off (those six levels) SAME, worldhash SAME. FRAMES (framecheck CPU x4, 20
  AI, night, barriercull and xgaymsprops on, work median off / on / off / on): X Gayms 20.6 /
  17.4 / 17.1 / 19.6, The Bird's Mess 19.3 / 19.7 / 20.0 / 19.5 - noise.
  WRONG: flat bands across the road in the cut, a step or seam where it starts, the lines or wear
  stopping at the cut, grass or pavement showing in it.

- JOKER ARROW (`?jokerarrow=1`; owner 11-13: "the first joker arrow is a bit wonky not pointing
  correctly", X Gayms): the arrow on the lap before the joker (slidden-hill.ts jokerApproach) is
  tilted 0.35 rad toward the joker's side - Slidden Hill's, where the joker leaves at an angle. On
  L.A. Lively the joker runs straight on (-90 deg) and the lap turns away, so the tilt aimed it at
  -70 deg, into the barrier beside the mouth. Now a venue joker's lap arrow points at the mouth's
  arrow (-97 deg there). The mouth's arrow (owner: "Can we tip the second arrow to remind you it
  is a corner tho") is tipped 0.35 rad toward the way the joker bends in its next 30 m (-90 ->
  -110 deg: L.A. Lively's turns left). Worldhash with it on: only xgayms differs (Knobhill and Slidden Hill keep
  their own).

## PASSED 11-13 (owner: "Ok pass") - barrier culling, X Gayms' dressing and its joker way clear, now the default

- JOKER WAY CLEAR (`?jokerclear=1`; owner 11-13: "Hay bales are blocking the entrance and exit
  of the joker", X Gayms): the corner bales (kit.ts rxDress) go round the lap's outside where no
  wall stands, and where the joker branches off a corner that outside is its way in or out. MEASURED
  (the joker lane's centreline, its half width 6.5 m + a bale's 0.8 m): 3 bales on L.A. Lively's
  lane, at (145.9, -116.1) 4.1 m off its centre, (143.8, -118.5) and (9.7, -118.5) at its edge.
  Now (world/levels/rallycross-venue.ts clearJokerLane) no loose object stands on a venue joker
  lane's road; the bales between the joker and the lap (laid 0.9 m or more clear of it) stay.
  Worldhash with it on: only xgayms differs (every other rallycross venue had none there).
  Shots: shots/jokermouth-before and -clear (tools/scratch/_jokermouthshots.mjs, AT=14,132).
- BARRIER CULLING BY STRETCH (`?barriercull=1`; owner 11-13: "sure"): render/props/fence.ts
  skipped a barrier only when its whole box was off screen, so X Gayms' 1723 m of Armco in 7 runs
  round whole blocks was stroked and posted every frame. Now each barrier is cut into ~30 m
  stretches with their own boxes; only those on screen are stroked (each run of them as one line)
  and posted (from the whole line's running distance). Pit wall and rock wall drawn whole.
  MEASURED (framecheck CPU x4, 20 AI, our work a frame, median, off / on / off / on; frames over
  33 ms): X Gayms night 22.8 / 18.7 / 22.2 / 17.0 (284 / 160 / 281 / 105), day 15.8 / 16.0 /
  14.1 / 14.7 (63 / 74 / 49 / 44); The Bird's Mess night 20.4 / 20.1 / 20.6 / 20.3, day 17.8 /
  17.2 / 17.8 / 17.3; Knobhill night 17.8 / 17.0 / 17.5 / 17.0, day 15.3 / 15.2 / 14.0 / 12.1;
  Nordschlep night 20.7 / 22.8 / 22.5 / 21.3, day 15.2 / 18.6 / 19.9 / 19.5 (noise both ways).
  CPU profile, X Gayms night: drawBarriers 468 -> 63 ms of a ~12 s run (5.3 -> 0.7 % of the loop).
  PIXELS: the same frame drawn off / on in one frozen page, 64 shots (X Gayms, The Bird's Mess,
  Dieatona, Le Manky; 844x390 and 390x844, two zooms): 37 identical, the rest differ on <= 0.25 %
  of pixels by at most 5 levels of 255 along rail edges (the browser's anti-aliasing of a shorter
  path: a plain canvas test stroking a line whole and only its on-screen part differs the same
  way); a deliberate fault (posts out of phase) differs by 140 levels. Renderhash (X Gayms, The
  Bird's Mess, Knobhill, Dieatona): the plain link SAME as the base; with the switch 15 of 20
  captures the same, 5 by that anti-aliasing. Worldhash with it on SAME.
  WRONG: a barrier missing, cut short or flickering at the screen edge, posts jumping, a gap or
  kink in a rail, a slower frame than without the switch.

- X GAYMS DRESSING (`?xgaymsprops=1`; owner 11-13: "Can we finish jazzing up the xgaymes like
  we did other stadiums"): L.A. Lively gets the stadiums' pass. EVEN EDGE (VenueSpec.evenEdge):
  free ends 2 -> 2 (both ends of the joker strip's U of Armco by the north corner, 7.8 m apart,
  the bales between: past the 6 m join), kink points 4 -> 5 (all where the north street's rail
  meets the joker's at its inside corner, an L by design), jog points 53 -> 49; the barriers by
  the jump moved 0.16 m at most. TUNNEL MOUTHS (portalflare): the south portal's runs had been
  tidied round its walls to the lintel corners (a 45 deg hook, the wall's end 1.2 m nearer the
  road than the run) - such a run now goes to the wall's mouth corner when no run ends there
  (portalflare.ts mouthFor; no stadium has one: worldhash SAME). Sharpest turn over the last 20 m
  74 / 46 / 61 / 61 -> 9 / 9 / 10 / 10 deg, 3.0-3.2 m from the walls (2.1-2.7), no barrier in a
  wall (portaltouch). DRESSING (the stadiums' kits, now tools/scratch/_dresskits.mjs, in orange,
  black and white): the paddock in the lot east of the convention hall (4 transporters, 2 team
  cars, flight cases, spare tyres, a motorhome with a car and bins), a TV camera platform west of
  the jump's stand, fans at its east end and at the start's stand's west end, 3 show cars in the
  infield; 15 props, 14 loose, none left out; one joker bale (-9, -102) is dropped by the eased
  Armco (the even edge keeps loose objects off it). CHECKS (on): barriercheck, propcheck (nothing
  on a light), crossingcheck, portal drives OK; venueaudit and sealing as with it off (3 Armco ends
  by a road; 17 escape blocks, the joker strip); lap rally-4x4 59.4 -> 59.3 s, rx-super 58.0 ->
  57.9; the gap jump (held speeds) the same; AI over it (20 AI, seeds 1-12) short landings 16 ->
  29, 9 of them one pile-up on seed 6 (seeds 7-12: 10 / 10). FRAMES (framecheck CPU x4, 20 AI,
  barriercull on both sides, work median off / on / off / on, then on / off / on / off): night
  17.2 / 19.4 / 16.7 / 22.1, 19.4 / 19.1 / 16.6 / 19.2; day 18.5 / 17.3 / 12.2 / 20.3, 16.7 /
  15.2 / 16.5 / 15.9 - about +1 ms, not consistent; profile drawProps +0.2 ms a frame.
  Worldhash with it off SAME (every level).
  WRONG: a kink or step in the Armco, an end meeting nothing, a wall end sticking out at a tunnel
  mouth, a prop on the road, a barrier, a lamp or a flag, a slower frame.
- HAY BALES (?jokerclear=1): owner 11-13 on the shots, "yes hay bales look better after your change".
  PASSED 11-13 (owner: "Ok pass"): all three the default, the switches and testlist entries gone.

## PASSED 11-13 (owner: "Pass") - X Gayms / L.A. Lively, now the default

- X GAYMS / L.A. LIVELY (`?xgayms=1`; owner 11-12: "the worker can move on to the next levels / tracks";
  testlist xgayms; TEST MODE > RALLYCROSS). The X Gayms rallycross course in the streets round an
  arena, laid by hand (tools/scratch/_lalivelydata.mjs; not traced): a 942 m figure of eight on the
  street grid, the north-south street UNDER the avenue at 90 deg (the stadiums' crossover system,
  spareM 1.5, clearM 3.5 - at 2.4 two corners by the south portal stayed open), tarmac streets and
  three dirt lots (43 % dirt, the dirt a piece's surface over the street, as every rallycross lap),
  concrete off the road. THE JOKER (the shared rule: once a race, 30 s): a dirt lane round the north
  lot's outside, 52 m longer, with the 16 m (52 ft) GAP JUMP on its straight - a 2 m kicker over
  10 m (terrain ramp, red lip), the gap, a 2 m landing deck (terrain table), each five pieces side
  by side so the whole road is the jump (one piece was full height only on the lane's middle: the
  AI, on its line, 0-3 of 20 cleared it). No new physics, no AI change. Its look: blocks round it
  (the arena, halls, offices, shops, a hotel, a parking deck, studios), bleachers at the start, the
  jump and the avenue with orange / black / white flags, 15 floodlight pylons, litter; the world's
  clock and weather (no eventHour). MEASURED: the jump held at a speed (tools/scratch/_gapjump.mjs,
  on the middle and 5 m off it) - rally-4x4 / rx-super clear from 60 km/h, hatch-fwd / muscle-rwd
  from 70; at 100 km/h 31-40 m (to the end of the landing's run down); short ones land 10-15 m
  past the lip, in the gap or on the landing's face: no damage, none stuck. The AI (20 cars on
  their last lap, tools/scratch/_aigapcheck.mjs): 19 / 19 / 19 of 20 cleared (seeds 1 / 2, and
  rx-super), landing 15-22 m past the lip, 1 / 0 / 1 short, none stuck. Joker cost (jokercost,
  the careful autodriver): 5.4-5.9 s (real ones ~1-2 s). lapdriver: rally-4x4 59.3 s, rx-super
  58.0 s, 0.0 s off. aijokercheck: 5 seeds, the gate once each. crossovercheck (20 AI, seeds 1 / 2):
  43 / 42 passes under, 43 / 45 over, 0 on the wrong level, 0 wall hits by the crossover; the 5 / 3
  cars it flags (progress jump 114-117 m) are joker cars (line index jump 147: the AI's joker
  branch) - the lap's nearest point skips along while a car is off on the joker. Portals 0.00 deg
  off their lane, 12 drives clean; crossingcheck, barriercheck, propcheck, solidcheck OK; sealing
  (_moseal FAR 25) 0 escapes but the joker's own run-off (the tool reads distance off the lap
  only); venueaudit: 3 Armco ends by a road - the noses between the joker and the lap. Frames
  (framecheck CPU x4, 20 AI, our work a frame, median; Knobhill RX the same session): day 13.0
  (12.5), night 17.5 (16.1); frames over 33 ms at night 122 / 570 (66). Worldhash with the switch
  off: SAME.
  ROUND 2 (owner 11-12: "Nah it's fine" to the joker's cost; "street lamps please"; the night cost
  "yes", look into it): STREET LAMPS - the lamp plan's street lights along every straight of the
  lap (Level.streetLamps, world/lampplan.ts: the start straight's rule run round the whole lap,
  every 34 m, the sides in turn, none where the road bends) - 22 on L.A. Lively, 12.5-16.5 m off
  the road's centre behind the barriers (their arms 10 m off it at the nearest), with the 15
  pylons and 6 plan floodlights; propcheck: nothing on a light. NIGHT COST, MEASURED (framecheck
  CPU x4, 20 AI, our work a frame, median, Knobhill back to back; this session's laptop slower
  than the first round's): before the lamps night 25.7 / 26.0 (Knobhill 19.8 / 21.3), frames over
  33 ms 398 / 429 (253 / 292); day 20.4 / 21.5 (17.9 / 17.2). After: night 23.6 / 23.8 (19.4 /
  20.6), over 33 ms 355 / 355 (238 / 265); day 20.9 / 21.3 (16.6 / 17.1) - the lamps cost
  nothing measurable. THE CAUSE IS THE BARRIERS' DRAWING: with ?skip=barriers X Gayms is 19.9 at
  night, 16.1 by day (Knobhill's), and the profile has drawBarriers at 4.5 % of the loop (Knobhill
  0). Its 1723 m of Armco (1234 points, a post every 2 m) lies in 7 runs, each round a whole block
  - render/props/fence.ts culls a barrier only when its whole box is off the screen, so all of it
  is stroked and posted every frame (The Bird's Mess: 1016 m, skip=barriers saves 0.9 ms). Shared
  rendering code: not changed - a question for the owner (cull by stretch, which every venue
  would gain from).
  PASSED 11-13 (owner: "Pass"): the default, the switch and testlist entry gone.

## PASSED 11-12 (owner: "Pass") - menu pictures fill in (thumbfill) and lights clear of tyres (tyrelights), both now the default

- THUMBFILL (`?thumbfill=1`; owner 11-12, a photo of TEST MODE with half the category pictures
  missing, "This seems to happen when loading menu?"; testlist thumbfill): the 52 shipped track
  thumbnails are read one by one in the background after the page opens (menu/thumbfiles.ts), and
  a screen opened before they arrived showed only what had come - and stayed so. Now each missing
  one holds its place and is drawn in as it arrives (menu/tracks.ts addThumb, whenThumbArrives).
  WRONG: a card still without its picture after a few seconds, a jump as one arrives.

- TYRELIGHTS (`?tyrelights=1`; owner 11-12: "Tyres placed over lights on birds mess and probs
  others check please"; testlist tyrelights). Every level's lights (its own floodlight pylons and
  the lamp plan's) checked by drawn footprint (a pylon 1.2 m round, a street light's post 0.3 m)
  against every loose object (the level's and the corner floodlights' tyre rings) and every other
  light - tools/propcheck.mjs now does it on every level. FOUND: The Bird's Mess - the lamp plan's
  corner floodlight (inside the west sweeper) stood 3.2 m from one of the stadium's own pylons, its
  ring of tyres over that pylon's base (2 stacks); Naffcar - a plan floodlight 6 m from one of the
  level's own pylons (no tyres, two lights side by side). Every other level clear. THE CAUSE: a
  level's own pylons are props, not solids, so the lamp plan never saw them. Now (world/
  lampplan.ts nearOwnPylon) a planned light keeps LAMP_APART_M (8 m) off them: The Bird's Mess's
  corner light moved to 11.2 m off the pylon, Naffcar's plan light off its pylon. MEASURED
  (propcheck, every level): with the switch off and ?birdsmess=1 2 things on a light (the check
  fires), with ?tyrelights=1 0; with every switch off 0 (Naffcar's pair is 6 m apart, not on each
  other's footprint). Worldhash with every switch off SAME. WRONG: a tyre or prop over a light's
  base, two lights side by side, a corner floodlight without its tyre ring.

## PASSED 11-12 (owner: "That's all pass") - The Bird's Mess (birdsmess) and the stadium dressing (stadiumprops), both now the default

- STADIUMPROPS (`?stadiumprops=1`; owner 11-12: "All stadiums could be jazzed up with some props
  etc; bird mess also has some slightly messy Armco / fences"; testlist stadiumprops; Wobbly,
  Stade de Prance, The Bird's Mess). THE BARRIERS: where a stadium's two lanes run apart (the
  corners either side of the crossover, the inner lane 32 m in, not 20) the Armco between them
  zig-zagged between the two lanes' rims (0.5-1.5 m), and two runs there stopped 2-3 m short of the
  run beside them (The Bird's Mess and Stade de Prance, by the lens east / west of the
  crossover). Now (VenueSpec.evenEdge, world/stadiumtidy.ts) each Armco run and catch fence is
  eased (Taubin smoothing: a wave under ~10 m damped, a bend's radius kept, no point moved more
  than 0.8 m, the points by a portal and the ends fixed) and each free end carried on to the run
  beside it (cut back first where it ran in beside it, so nothing doubles; the run met split
  there, a joint). MEASURED (tools/scratch/_barrierends.mjs): free ends 2 / 2 / 0 -> 0 / 0 / 0,
  kink points (over 25 deg) 3 / 10 / 7 -> 0 / 5 / 3 (Bird's Mess / Stade de Prance / Wobbly).
  THE TUNNEL MOUTHS (owner 11-12 on The Bird's Mess: "Armco are close to the tunnel too and a bit
  messy still"; all three alike): each run's end was carried to the mouth's wall corner in a hook -
  3-5 m square across from the run (the run between the lanes turning 44-70 deg at once toward the
  lens), and six ran 0.11-0.25 m into a wall over 1.0-1.4 m. Now (world/portalflare.ts) a run's
  last stretch is laid along the road out of the mouth: the corner's own offset for 3 m (in line
  with the wall), then eased to the run's offset (smoothstep, ending where the run lies along the
  road within tan 17 deg, else at most tan 48 deg - a short run into the lens). MEASURED
  (tools/scratch/_portalflare.mjs, the 12 mouth ends): the sharpest turn over the last 20 m, the
  worst four, 70 / 44 / 61 / 26 -> 15 / 24 / 10 / 12 deg (all 12: 2-26, one - The Bird's Mess
  portal 2's run between the lanes - 12 -> 26 as it now curves round); every run 3-20 m back
  3.0-3.2 m from the walls (was 1.7-2.7); portaltouch: no barrier inside a wall (was 0.11-0.25 m
  in), the length within 0.3 m of a wall 1.0-1.4 -> 0.3-0.4 m, at the corner itself; kink points
  (whole level) 0 / 5 / 3 -> 3 / 6 / 4, the tapers' ends; portal drives (centre, +-5, +-6 m)
  clean, sealing 0 escapes, barriercheck, venueaudit (nothing overlaps), crossingcheck OK on all
  three; worldhash with the switch off SAME.
  THE DRESSING, each stadium its own (the generator's DRESS kits of existing kinds, laid after the
  boards and kept 2.5 m off them and 1.5 m off every barrier - VenueSpec.dress, world/
  venuebowl.ts): Wobbly (red, blue, white; all in the infield - its apron between the catch
  fence and the flags is a few metres) transporters, the podium and its crowd, show cars, a TV
  camera platform, cones; Stade de Prance (blue, white, red) a paddock (two transporters, cars,
  flight cases, spare tyres) and a row of transporters on the long north apron, a TV camera
  platform, a motorhome with its bins, fans, show cars in the infield, cones, tyres; The Bird's
  Mess (red, gold) transporters, a paddock, a motorhome, a TV camera platform, a red steel
  sculpture, show cars, fans, bins. Nothing inside the catch fence, nothing over the track.
  FRAMES (framecheck, CPU x4, 20 AI; our work a frame, median, switch off -> on; frame median
  35-36 ms in every run): Wobbly day 30.9 -> 33.6, again (on first) 29.9 -> 29.6; night 37.2 ->
  35.3. Stade de Prance day 23.7 -> 24.6; night 25.1 -> 28.5, again (on first) 23.9 -> 27.8. The
  Bird's Mess day 29.1 -> 29.0; night 36.7 -> 35.5. Stade's night is the one pair slower both
  times (+3.5 ms); its CPU profile is the same on and off (drawImage 14.0 / 14.3%, no dressing
  painter in the top 25) and drawload counts less drawing with it on (off-screen rects 929 -> 820,
  screen strokes 197 -> 177) - not found; the laptop's tile cost this session 7-9 ms (4 ms earlier).
  Worldhash with the switch off: SAME (every level, and The Bird's Mess with
  ?birdsmess=1). Checks with it on: barriercheck, propcheck, venueaudit (nothing overlaps),
  sealing 0 escapes, portal drives (centre, +-5, +-6 m) clean, crossingcheck OK on all three.
  WRONG: an Armco run with a kink or a step, an end that meets nothing, a prop on a fence, over
  the track or hiding the line, a board moved, a lower frame rate.

- BIRDSMESS (`?birdsmess=1`; TEST MODE > RALLYCROSS; testlist birdsmess). THE BIRD'S MESS, the ROC
  track in the Bird's Nest (Beijing 2009), from the shared generator (tools/scratch/_rocdata.mjs
  birdsmess; close to, not traced - no plan supplied): 1015 m, a fat egg in a near-elliptical bowl
  (superellipse power 2.15): a sweeping south-east, a tight north-east hairpin, the north side
  pinched in (the lap's one bend the other way), a tighter north-west, one long west sweeper; the
  crossover a straight X west of the south straight's middle (spareM 1.5 / clearM 2.4, the lane
  gap 32 m there, as the others). Tarmac, gravel on both lanes' east end (the start straight and
  the hairpin), the pitch grass. A NIGHT RACE (Level.eventHour 22, when the setup's TIME is LIVE)
  under 17 floodlight pylons round both lanes (16 m off, every 55 m) plus the lamp plan's 3. ITS
  OWN DRESSING: red seats (VenueSpec.bowlLook), the roof ring a steel lattice (both outside the
  catch fence, nothing over the track), red and gold flags, the Nest's criss-cross mown into the
  pitch, litter heaps behind the barriers (tyres, pallets, barrels, a tarp: VenueSpec.litter),
  13 boards (the register's names, HEAD-TO-HEADBUTT, THE BIRD'S MESS). MEASURED: the portals
  0.13 / 1.41 deg off their lane, centred; 20 edge drives at 15 m/s (centre, +-5, +-6 m) 0 hits
  (at +-6.5 m 3 snag, as Stade de Prance's); sealing 0 escapes; barriercheck, propcheck,
  venueaudit (nothing overlaps), solidcheck OK; crossovercheck 20 AI x 120 s, two seeds: 0 cars
  on the wrong level, 76 / 83 passes; lapdriver 71.6 s, 0 m off; a real race with 20 AI (two
  seeds) 57-61 s winners, no errors. Frame (CPU x4, 20 AI, night): work median 30.5 / 30.2 ms
  against Stade de Prance's 28.5 / 28.8 (frame median 35.5 both; the pools' drawImage +1.5% of
  the profile); with carcull + carcache 18.0 ms frame median. Worldhash with the switch off:
  SAME. WRONG: a stretch of road too dark to read, anything over the track or a car, a car on
  the road touching a portal, a way off the lanes.

## PASSED 11-12 (owner: "The rest is pass") - the tunnel lights (coverlight)

- LIGHTS IN A SLATTED TUNNEL (owner 11-12: "lights seem to turn off in tunnels they shouldn't";
  testlist tunnellights): measured at night (tools/scratch/_tunnellights.mjs, headlights on,
  stopped on the road, in the first cut, under the cover, in the last cut) in every tunnel kind:
  the stadium crossovers, Snoozuka's crossover and its four road tunnels (the highway's side-road
  underpass is the same straight tunnel) light their open cuts and hide the car and its lamps
  under the whole cover - right. Moanaco's tunnel, covered in slats with gaps the car is seen
  through, put out every lamp of a car under it (render/light.ts: underground, no beams and no
  glows). Now a car's lamps are hidden only under a cover that hides the whole stretch; under
  slats they light, clipped off the slats (clipToCut). MEASURED (Moanaco, under the slats): the
  tail-light glow 31.2 -> 37.3 and the road ahead 37.7 -> 40.1 (brightness); Snoozuka's 20 stops
  the same within 2. WRONG: a car seen between the slats with its lamps out, light on a slat or
  through a solid cover.
  FAILED 11-12 ("Lights show thru the side of tunnels tho / on top monaco"): a car OUTSIDE the
  tunnel was never clipped - on the road before the mouth its headlights ran on over the slats
  (tools/scratch/_tunnelleak.mjs: the car stopped, a photo lamps off and lamps on, the difference
  is its light). COVERLIGHT (`?coverlight=1`): a car not in a tunnel has its light clipped off
  every slat of a slatted cover within its light's reach (render/coverlight.ts clipOffCovers; one
  box test per cover out of reach). The photo before the mouth: the beam stops at the slats, the
  open cut before them still lit. And (owner 11-12, a photo: "still happening on the side of
  moanaco tunnel") a car IN the tunnel turned toward a wall lit slat-shaped patches past it: its
  clip was one even-odd path of the walls and the slats, and a slat's end out past a wall was
  inside the slat and outside the walls - so lit. Now the walls are clipped first, then the slats
  off that (render/light.ts clipToCut). The photo turned 0.9 rad at five stops: the beam ends at
  the wall. And a car in a bent tunnel's last cut lit nothing past its mouth (tools/lightleak.mjs:
  0% of the road ahead lit) - the straight ones' open ground past each mouth was missing: now
  from each mouth's own line out (render/coverlight.ts traceMouthOpen): 100%. lightleak on Moanaco
  (the tunnel, both footbridges; 45 stops): 0 leaks with the switch, 6 without. WRONG as above,
  and light on the slats from a car approaching, leaving or beside the tunnel, or past its side,
  or the road ahead dark as a car leaves the tunnel.
  And (owner 11-12, a photo of The Bird's Mess: "Lights don't show in tunnel ... surely we can
  make it work n look like real life") a car under a straight tunnel's whole cover put every lamp
  out (render/light.ts lampsHidden), so under a stadium crossover's short bridge it lit nothing,
  not even the road past the far mouth. Now its light is never put out, only clipped
  (clipToCut: off the cover, out of both mouths and into the open cuts) - as a real tunnel seen
  from above. lightleak gains DARK (a car in a tunnel lighting almost none of the open road 4-28 m
  ahead) and a 6 m band past a tunnel's walls (a barrier 25 m off flagged as a leak before).

## PASSED 11-12 (owner: "mostly pass"; the slatted tunnel's lights failed, still open) - the
performance round and the stadium crossovers

- CARCACHE (`?carcache=1`; ROUND 5's performance pass, owner 11-12 "Ok" to the plan; testlist
  carcache): with a grid of open-wheelers the cars' painting was 28% of a frame and their
  suspension arms, a pixel at a time, half of that (MEASURED, Spa 20 AI, CPU x4, CDP profile).
  Each wheel's fixed arms (the arms, a driven wheel's shaft and joints) painted once per car type
  and stamped; only the track rod drawn live (render/cars.ts stampFixedArms). MEASURED: the arms
  951 -> 528 ms of a 10 s profile; our work a frame 29.4 / 28.5 -> 25.9 / 25.8 ms (median, two
  runs each), p95 43 -> 39 ms. The pixels: the same where the car's picture sits on whole pixel
  blocks; at zooms where the arms fall half a pixel off them the stamp draws them crisp where
  fillRect blurred their edges (0.007% of a frame's pixels, renderhash with RAC3R_CAR=track-rwd).
  WRONG: arms missing or misplaced, not turning with the steering, a lower frame rate.

- TEXTURE WARM-UP NEVER ENDED (the same pass; a fix, no switch, no look - CI's renderhash on every
  level is its proof; no testlist entry, nothing to see): the texture cache held 24 of the 27
  surfaces, so the idle warm-up evicted what it painted and repainted one every 60 ms all session
  (render/textures.ts createTextureCache: its capacity now every surface's). MEASURED, Spa at CPU
  x4: the warm-up 1371 -> 288 ms of a 10 s profile (its last textures, then done); with
  ?carcull=1, frame median 34.7 -> 18.1 ms, frames over 33 ms 290 -> 237 of 570. Watch the phone
  report's "slow with GPU uploads" on the next run: some were these repaints.

- CARCULL (`?carcull=1`; the same pass; testlist carcull): what the "AI cost" of a full grid
  really was - not the AI's driving (outside the profile's top 40) but its cars' drawing: every
  AI car's picture painted afresh each frame, the ones off the view too (highway traffic was
  culled, the AI was not; CDP profile, test track 20 AI, CPU x4: the cars' drawing 3.9 s of an
  8.2 s loop). An AI car more than 12 m off the view is not drawn (render/screen.ts
  forEachDrawnCar isNearView). MEASURED, Spa 20 AI, CPU x4: our work a frame 29.3 -> 19.9 ms
  (median), p95 42.0 -> 31.6 ms. The pixels: renderhash SAME (Spa, Thruston) once a car's lamps
  have their own random numbers (render/carlamps.ts lampRandom; before, a car's first lamp read
  took the looks' shared stream, so a car not drawn shifted every later puff - Spa's dust only,
  shotdiff 0.3-1.1%). That stream of its own is on for everyone: the puffs' random numbers moved
  ([look], no change in kind). WRONG: an AI car popping in at the screen's edge, a car's lamps or
  wheels odd as it comes into view.

- STADIUM CROSSOVERS, ROOM AT THE PORTALS (owner 11-12: "the tunnel still just touches some
  barriers"; testlist stadeprancebarriers; Stade de Prance and Wobbly): a car on a road's edge
  met the end of a portal's wall (the cut 0.6 m wider than the road) and the barrier at a lintel's
  corner (1.05 m past the bridge road's edge). The cut now 1.5 m wider each side, the lintels
  2.4 m further out (VenueSpec.crossover spareM / clearM; Snoozuka unchanged), the lane gap at
  the crossover 32 m; each barrier meets a portal at its wall's inner mouth corner (flared in) or
  its lintel corner, no connector or V left beside a wall. MEASURED: the walls 8.56-8.65 m from
  the road under's centre (2.1 m past its edge), the lintel corners 2.49 m past the bridge road's
  edge; 24 drives at 15 m/s (centre, +-5 m) and 16 at +-6 m clean on both; portals 0.14-1.76 deg
  off their lane; sealing 0 escapes; worldhash: only the two stadiums change. WRONG: a car on the
  road touching a portal or its Armco, Armco across a portal, a gap or pocket by a portal.

## PASSED 11-12 (owner: "All / Pass") - the 11-11 test round

Every switch below made the default and deleted 11-12 (roadparity, bridgecars, railbridges,
roadtunnels, wobbly, stadeprance, police, trainlights, moveover, roadrage, stationstops), the
old paths gone; the tunnel light fix, police livery and the stadium rework passed with them.

- POLICE (`?police=1`; Highway to Hull, any road, traffic on; ROUND 4 of the owner's list, design
  agreed 11-11). Police cars are traffic cars (BMV 3 Serious / Volvoh V70 Arr, white, a roof light
  bar), cruising either way or waiting at the roadside (a forecourt, a lay-by, the hard shoulder).
  HEAT 0-3 small yellow stars over the LIGHTS row: a speed camera, over 70 mph within 30 m of one
  (100 mph: 2), flashing the lights / an unsignalled lane change within 60 m of one, a crash near
  one, a pile-up. Each star sends a chaser (the racing AI, you its target, harder each star, up to
  170 / 200 / 230 km/h). LOST THEM: no chaser within 200 m for 10 s. BUSTED: a chaser within 1 m
  while you are under 2 m/s for 3 s - the card, the fine ("TEST MODE: NOT CHARGED"), the police
  gone, a reset. No siren sound yet. MEASURED: a camera at 140 km/h - 1 star, a chaser within 30 m
  11 s later; 1 / 2 / 3 stars - 1 / 2 / 3 chasers within 40 m in 10-14 s; stopped, BUSTED 4.2-5.8 s
  after; lost 10-17 s after the last sighting; no BACK TO THE ROAD left after a bust; switch off
  identical. WRONG: stars for nothing, no chase, chasers stuck or flying, an unfair BUSTED, never
  escaping. Owner 11-11: "police seem good".
  ANY LAW BREAKER (owner 11-11 "they should target AI / anyone who's breaking the rules", "pursue
  the closest law breaker"; ai/policeHeat.ts stepHeats, ai/trafficPolice.ts pickTarget): every
  driver has its own heat by the same rules - you, the AI rivals, the traffic (speeders, quicker
  drivers, a crasher; the camera and police-due are yours only; a crash counts against the one
  moving into the other); each star anyone gains sends a chaser (3 at most), and each chaser goes
  after the closest driver with heat on its level, looked at again every 2 s (a new one only when
  under 3/4 of the distance); one ahead of its stopped target, out of sight, is sent round behind
  it; a ram eases off once touching (it shoved a braking rival on at 35-49 km/h). Busted: an AI
  rival held 6 s on the brakes, then its own reset; a traffic driver put away; you as before - only
  your chasers go. Your stars, LOST THEM and BUSTED are yours only. MEASURED (_police.mjs PART=
  others, you clean on the shoulder): a rival past a police car at 140-150 km/h - its 1 star, yours
  0, the chaser after the rival; pulled over, BUSTED 17 s later and held; a speeder past one at
  170 km/h - its 2 stars, yours 0, 2 chasers after it (not caught: it outran them); a rival 40 m
  ahead and a traffic car 233 m ahead, 1 star each - both chasers after the rival (the first 150 m
  from it, 356 m from the other); your own scenarios unchanged (camera 1 star, chase 1-3 chasers
  within 40 m in 10-13 s, BUSTED 5-7 s after stopping, lost 10 s after the last sighting). WRONG:
  police chasing you when someone nearer broke the rules, you getting stars for what a rival did,
  an AI never let go after a bust, a chaser flicking between two.
  MORE LIGHTS (owner 11-11 "slightly brighter / bigger reach and more lights - some on the front
  grille / back window"; render/lightbar.ts, light.ts): while chasing, the bar's lit half brighter
  (a white core) with a small blue halo by day, two blue flashers in the grille and two in the back
  window flashing against the bar's side; at night each glows - the bar's reach 4 -> 7 m, a
  flasher's 2.6 m. Photographed chasing, day and night, 844x390 and 390x844. WRONG: lights while
  cruising or waiting, flashers off the grille / back window, a glow on a car not chasing.
- ROADPARITY (`?roadparity=1`; Highway to Hull, the WALLED and DEAF VALLEY roads). Every endless
  road built alike, only the look apart: the road dressed 320 m behind its end so a junction is laid
  ahead; junctions on the walled road (the wall open at the slips); Deaf Valley's exits, services,
  bridges and junctions by the countryside's rules (the rock walls open where they pass, only a
  gorge keeps them off). MEASURED (10 km, 2 seeds): Deaf Valley exits 1-4 (countryside 1-3),
  services 2-3 (3), bridges 5-6 (3-6); the junction drive 11 of 11, 0 resets. WRONG: a slip into
  rock or a wall, a junction where a wall stands, things popping in ahead.
- BRIDGECARS (`?bridgecars=1`; Highway to Hull, traffic on). Two real traffic cars a road bridge,
  up its left lane, over the deck, round a turning place and back; asleep past 300 m. MEASURED
  (90 s by 7 bridges): each car over the deck 3 times, 17-47 km/h, never stuck, none rolled. WRONG:
  cars stuck, off the bridge road, flying, popping in close, lag.
- RAILBRIDGES (`?railbridges=1`; Highway to Hull, rail bridges and Deaf Valley's trestles). Drivable
  along the track (a 7 m deck on ballast - not a road: BACK TO THE ROAD counts on it); the train
  hits you (placed by the world's sim clock; a car hit carried at 80 % of its speed). MEASURED: over
  and off both ways, 0 wall hits; a car stopped on the deck kicked 17.6 m/s by a freight, 25.6 by a
  passenger train. WRONG: stuck on it, the train passing through you or not hitting you, no
  countdown on it.
- ROADTUNNELS (`?roadtunnels=1`; Highway to Hull, a third of the road bridges). A road under the
  motorway instead of over it, a portal each side. MEASURED (crossingcheck, 4 roads): through both
  ways, 0 wall hits, no way in from the side. WRONG: seen while under the motorway, stuck in a
  portal, a way in from the side.
- WOBBLY (`?wobbly=1`; TEST MODE > RALLYCROSS). Wobbly Stadium, the Race of Champions track at
  Wembley (2007-08): two lanes interwoven round the bowl, one crossover bridge, at full size (~800
  m in a ~210 x 170 m bowl; NOTES: A STADIUM TRACK IS BUILT AT FULL SIZE); a lap, then VS AI.
  WRONG: a car seen under the bridge, a way off the lanes, a car stuck at the crossover.
- STADEPRANCE (`?stadeprance=1`; TEST MODE > RALLYCROSS). Stade de Prance, the ROC track in Paris
  (2004-06), from the same generator (tools/scratch/_rocdata.mjs): 966 m, an oval bowl with a roof
  ring, gravel on both lanes' west hairpin. WRONG: as Wobbly.
- THE STADIUMS REWORKED 11-11 (both switches; owner: "a bit bland", "soften up the track layout",
  "the starting format is wrong", "tunnel cuts thru an Armco", "tunnels and edges misaligned"):
  the ROC START (Level.splitStart: you and the rival side by side on the two lanes, each timed
  over 1 full lap from its own line, the podium on time; TEST MODE defaults 1 rival, 1 lap, both
  adjustable); every corner its own (radius, leaning sides, a kink or double apex; Wobbly 772 m,
  Stade de Prance 951 m); ~900 tyre stacks a level, 15 boards, flags; the crossover's portals
  along the road (world/venuecross.ts, as Moanaco's bent tunnel - Snoozuka moved 0.03 m) and the
  parapets' Armco stopped at the portals (Snoozuka's too). MEASURED (_rocrace.mjs): the cars 20 m
  apart at the lights, each timed over one lap (Wobbly 45-46 s, Stade de Prance 56-58 s); sealing
  0 escapes; crossingcheck OK on Snoozuka, Brands, Moanaco, both stadiums. WRONG: the rival not
  alongside at the lights, a lap ending early or late, Armco across a portal, a gap in the fence,
  a tyre or board on the road. THEN (owner 11-11: start "on the gravel facing the same way but on
  different lanes where they race back to their start line"; "a test menu option like other rally
  cross events", "pressing this button should auto set" 2 cars): the start line on the outer lane's
  gravel (Wobbly the north straight, Stade de Prance the south-west), the rival's line painted on
  the inner lane's gravel alongside (world/splitstart.ts; the same way, Wobbly 20 m apart, Stade de Prance 30 m);
  setup's
  PRACTICE / HEAD-TO-HEADBUTT · 1 LAP row (the event sets 1 rival and 1 lap, both still
  adjustable). MEASURED (_rocrace.mjs): the cars 20 m apart side by side on the gravel, Wobbly
  46.39 / 46.54 s, Stade de Prance 56.87 / 56.96 s, each one lap back to its own line.
  THE CROSSOVER FIXED 11-11 (owner: "the tunnel is wonky now"; branch foreman/portals): a
  straight X - two straight diagonals 25 deg off the lanes, the inner lane 30 m in along that
  straight, the underpass straight from mouth to mouth (NOTES: A STADIUM'S CROSSOVER IS A
  STRAIGHT X); the abutment slats gone, every barrier end by a portal carried on to its wall
  corner. Wobbly 782 m, Stade de Prance 949 m. MEASURED (tools/scratch/_portalcheck.mjs): the 4
  portals 0.05-0.45 deg off their lane at the mouth, centred (0.00 m); 24 drives at 15 m/s
  through the tunnel both ways and along the bridge road's edges, 0 hits; sealing 0 escapes.
  WRONG: a portal askew of its lane or opening onto grass, Armco sticking out past a portal, a
  car caught on a portal's corner.

- POLICE LIVERY (in ?police=1; owner 11-11 "police liveries / hi-vis strips ... like real cars";
  render/carsprite.ts paintPolice): the Battenberg check (blue / fluorescent yellow) down both
  flanks and across the bonnet's and boot's edges, a hi-vis strip, a white roof with a roof number
  (the digits ~3 px on a phone: a number panel, not readable), the light bar ahead of it.
- TRAINLIGHTS (`?trainlights=1`; owner 11-11 "Do trains have lights at night?"; render/eventglows.ts
  trainLights): at night a rail bridge's train throws a headlight pool ~16 m up the track, its
  windows lit warm (strong: WINDOW in eventglows.ts); Deaf Valley's freight a headlight and a dim
  cab. WRONG: no lights, lights off the train, lights by day.
- TUNNEL LIGHT (a fix, no switch; owner 11-11 "tunnels still show lights thru the edges"; render/
  light.ts clipToCut): a car in a tunnel lights only its own cut - no light on the portal walls,
  lintel, slats or the ground over it (Brands, Moanaco photographed before / after); driving out its
  beam still spreads ahead. Seen, not fixed: in a highway road tunnel (?roadtunnels=1) a car's beam
  does not show at all (likely under the motorway's dark).

- MOVEOVER (`?moveover=1`; owner 11-11 "Can traffic move over for police", "flashing a traffic AI
  [to] encourage them but not guarantee them to move over"; ai/trafficYield.ts through trafficLane.ts
  chooseLane): a car of our way with a chasing police car (its lights on) closing up behind it in
  its lane within 90 m moves a lane left (signalling, clear for the whole move) or, in the nearside
  lane, edges 1.6 m toward the hard shoulder (where it is 2 m or more), its left indicator on, and
  goes nowhere to its right meanwhile; the other way is unaffected. You flashing your lights at the
  car ahead of you in your lane within 60 m: a 50 % chance it does the same for 8 s (it eases to
  85 % of its speed to drop in behind a car alongside); one that cannot (no lane, a car alongside)
  does not. MEASURED (tools/scratch/_police.mjs PART=traffic4, you up the shoulder at 150 km/h, 2
  stars): 8 cars had a chaser closing in their lane - 4 moved a lane left (6-53 m ahead of it) and
  3 edged to the shoulder; switch off, the same run: 3 moved left (keeping left), 0 edged. 30 cars
  flashed from 30 m behind in the middle lane: asked 12; at traffic 0.6 1 moved over, 11 had a car
  alongside on their left all the way; at traffic 0.3 3 of 12 moved over (9 boxed in). WRONG: cars
  moving right into the police, cutting into a car, every flashed car obeying.
- ROADRAGE (`?roadrage=1`; owner 11-11 "flashing the same car multiple times make them act like
  police no lights ... they are angry"; ai/trafficYield.ts noteFlash, ai/trafficPolice.ts makeAngry
  / stepAngry): the same car flashed 3 times inside 20 s gets angry for 30-45 s - the police's chase
  driver at its wheel (the racing AI, you its target, tailgating, ramming at 2 stars' closing speed)
  with no lights or livery, its headlights (their beams at night, a white halo by day) and brake
  lights flashing together; then it calms down and drives on as traffic (or out of 200 m it gives
  up). It is no police car to the heat (it gives no stars, cannot bust you; its rams are not your
  offence). MEASURED (_police.mjs): flashes ignored, ignored, angry; angry 44 s, within 10 m of you
  41 s, touching 35 s, then calm; your stars 0 -> 0. WRONG: anger after one flash, never calming,
  stars from it alone.
- STATIONSTOPS (`?stationstops=1`; owner 11-11 "Can traffic use petrol stations"; ai/trafficFuel.ts,
  the breakdowns' TrafficBroke / roadside road / PARKED): a nearside car of our way 70-170 m short
  of a roadside station (a lay-by's, Deaf Valley's LAST GASP - not a services', behind its side
  road) stops there 15 % of its passes: left indicator, slows to 29 km/h by the forecourt, eased
  across it, stops level with the pumps at the canopy's road-side edge (5.2 m in from the station's
  middle - under the canopy a car is hidden), 10-20 s, then pulls out once the nearside lane is
  clear 70 m back (right indicator); 25 % of the cars put back ahead by a station are already at
  its pumps. MEASURED (_police.mjs, you at 54 km/h, 10 km each): dual 0 stops, twisty 2, Deaf
  Valley motorway 3 (8-9 s at the pumps; one hurt doing it) - a stop you have passed is put back
  out of sight before it finishes (as any car behind you); at the 2.6 m-in stop before, on the dual
  one put there was 19 s at the pumps, pulled out and back in its lane. In the real game (a car put
  at the pumps, tools/scratch/_traffic4shots.mjs WHAT=pumps): waited, then pulled out indicating
  right; photographed at the pumps (half under the canopy) and pulling out. WRONG: stopping in the road, into the pumps, pulling out into a car.

## The old TODO.md header (superseded 11-11)

# RAC3R - open work

New session? Read `CLAUDE.md`, then `NOTES.md`, then this file. Open items only: finished work is in
the git history (this file was swept on 2026-10-19: every finished entry deleted; the owner's
decisions and the measured lessons live in `NOTES.md`). `docs/archive/handover-2026-11-08.md` is the
last handover, written on request.

## CHAMPIONSHIPS - PLAN AGREED 11-09 (owner: "F1 / Gt / Maybe btcc not dtm", "Sst it is then",
"Dakar ok", "Wrc ok", "we forgot rally cross", "your suggested working order for this is fine")

[The plan's full wording as agreed - the record. The open items are in TODO.md OPEN 3b / 3c;
MOANACO passed 11-11 (the default); WOBBLY and STADE DE PRANCE are under test (TODO.md
UNDER TEST).]

The venue helper builds the tracks one at a time, each behind its own switch (the brief:
docs/archive/handover-2026-11-08.md); the main session reviews each and merges it. Names agreed with the
owner before they ship (proposed below).
1. F1: Sillystone (have), Monaco (Moanaco), Spa (Spa-Frankenchumps), Monza (Monzarella), Suzuka
   (Snoozuka), Yas Marina (Yass Marina). GT: Nurburgring (Nerdburgring, the Nordschleife as the
   "Nordschlep"), Le Mans (Le Manky, the "Mulsanity" straight), Spa, Bathurst (Bathworst), the
   Dieatona road course (have); Dubai (Dubious Autodrome) a possible extra. BTCC: the UK venues
   we have (Brands, Donington, Thruxton, Oulton, Croft, Snetterton, Knockhill, Silverstone) - no
   new tracks. ORDER: Spa, Monza (the simplest), then SIMPLE versions of the long ones (the
   Nordschleife ~10 km, Le Mans ~7 km at 1/2) for the owner to test on the phone first, Monaco
   (streets, walls, the tunnel) last. MOANACO built 11-11 by the venue helper
   (levels/moanaco-venue.ts; paved, its parks, street trees): PASSED 11-11, the default.
2. WRC: one famous stage per rally remade from the map data as the venues are (Col de Turini,
   Ouninpohja, Sardinia, Safari, Acropolis; Sweaty Lamb is Wales).
3. DAKAR: open desert, checkpoint gates, other racers, Deaf Valley's terrain; short stages (3-6
   min). NO EXTRA HAZARDS (owner 11-09: "jsut what's there terrain cactus other racers ect rocks
   surfaces ect is dangerous enough"). Navigation proposed: normal - a big arrow at the screen's
   edge to the next checkpoint, its distance; hard - the compass bearing and distance only, read in
   the pause menu as a road book (the owner's idea); a missed checkpoint a time penalty.
   NAVIGATION DECIDED (owner 11-10): a MAP in the pause menu - a pixel-art map of the area, as a
   real one would be but not exact, looking like a BOOK (the book's surface textured with our
   terrain look); like a real map and unclear: NO "you are here", only landmarks, rock features and
   the like; a procedural stage's map spawned from the SAME SEED as the stage, so they match. And a
   small pixel-art COMPASS on screen for those levels / events. ("ask any questions when we come to
   do it".)
4. SST (Stadium Super Trucks): "keep it simple 5-10 tracks and a couple different trucks with
   different specs"; a mix of tracks (street circuits, our circuits, stadium) with jump ramps
   (world/flipramps.ts exists).
5. RALLYCROSS: the RX tracks and cars we have (Knobhill RX, Slidden Hill; the Fjord Fiester RX)
   plus more (owner 11-09: "is there not more uk rally cross tracks ?", "I thought America had some
   stadium ones with jumps tunnels ect ?"): UK - Pembrey, Croft's RX layout (on the Croughed
   venue), Blyton; the US stadium / Nitro RX style - gap jumps over the track, crossovers on a
   bridge (both systems exist); a World RX one or two (Holjes). Names to agree.
   NEW TRACKS (owner 11-10: "Yes and some head to head swap over tracks ! Tarmac and
   dirt / gravel like other rally cross stuff I've seen. Discuss"): the old stages stay as they are
   ("keep the originals"); new ones from the map (Pembrey, Blyton) and a stadium one, plus a
   HEAD-TO-HEAD SWAP-OVER track - two parallel lanes that cross on a bridge so each car runs both,
   mixed tarmac and gravel. AGREED 11-10 (owner: "Side by side ace make them all or at least 4+",
   "tarmac plus dirt x games make 52 gap version", "Make the stadiums that were around the tracks
   if we can creative license allowed", the event HEAD-TO-HEADBUTT, "wobbly is great"):
   - the Race of Champions stadium format: two interwoven lanes side by side joined by one
     crossover bridge, so each car covers both - ONE path crossing itself (Snoozuka's crossover
     system: world/trackunder.ts), the two cars started half a path apart, side by side; tarmac
     with gravel in the same places on both lanes. 1v1 heats (best of three, a knockout bracket)
     AND a 4-car race round the whole path. The stadium round it (stands, the bowl), creative
     licence allowed. WOBBLY STADIUM first (Wembley, ROC 2007-08: BUILT 11-11 behind ?wobbly=1 -
     the track and the stadium, raced as a lap / VS AI; the 1v1 heats and the bracket a game mode to
     agree with the owner first); STADE DE PRANCE next (Paris, ROC 2004-06: BUILT 11-11 behind
     ?stadeprance=1 - an oval bowl with a roof ring, from the same shared generator); then 3+ more
     ROC stadiums (NAMES APPROVED 11-10: The Bird's Mess 2009, Accordion Stadium
     2025, Dusseldork Arena 2010-11). Built by the venue helper, reviewed by the foreman, passed by
     the owner.
   - X GAMES RALLYCROSS, Los Angeles 2012: tarmac and dirt round the streets, the joker's 52 ft
     (16 m) dirt-to-dirt GAP JUMP (terrain ramps: the game's airtime and landings). Names approved
     11-10: X GAYMS (the owner's), the course L.A. LIVELY.
   - THE WEMBLEY STOCK CAR TRACK (owner 11-10: "add the Wembley stock car arena too ... it can size
     match with the current stock car circuit or relative if it's bigger irl"): the old Wembley's
     speedway track round the pitch, 345 m real (378 yd: Wembley Lions, Wikipedia), stock cars there
     from 1955 - smaller than our Stock Car oval (551 m), so built at its size (Wembley's shape, a
     ~550 m lap), in the old stadium's bowl (its twin towers): OLD WOBBLY (approved 11-10).
6. DEMOLITION DERBY (owner 11-10: "Demolition derby levels classic tarmac circle - and we can reuse
   stock car tracks ect for that too"): a classic tarmac circle arena, and a derby mode on the stock
   car tracks (Stock Car, Grass Track, the Wembley oval). Questions when we come to it (the AI
   ramming, how a car is out, the winner).
CARS: talk to the owner once the tracks are done (trucks, a Dakar car / truck).

## THE OWNER'S LIST (11-10: "Add this to the todo and work thru it logically") - in this order

[Rounds 1-3 passed or dropped, except 12c's PARITY, R3, R4 and R5 - under test, short entries
in TODO.md UNDER TEST; round 4 (police) under test; round 5 open - in TODO.md OPEN 3a. The Deaf
Valley exit names (12b) are a question in TODO.md.]

ROUND 1, QUICK FIXES (each behind its own switch, one test link) - BUILT 11-10; owner "1-7 pass"
(11-10): 1-5 the default (switches deleted); 6 passed on the old version - its fix, 6b and 6c
under one more look (PASSED 11-11, the default):
1. Goodwoody renamed BAD WOOD ("Rename goodwoody to bad wood"). ?badwood=1 (the id stays).
2. The HUD on by itself where the difficulty allows it ("Hud should be on automatically if it can
   be on for that difficulty level"). ?hudon=1: the minimap, progress bar, track temperature
   and tyre / damage diagram on by default in every mode (REAL still locks the minimap and the
   gauge off); the earlier choices start afresh once. Shot: RICH, a fresh device, all on.
3. A reset puts the hazard lights on for 3 s ("resets ... should put hazards on for 3 seconds").
   ?resethazard=1 (game/resethazard.ts; the player's and an AI car's reset): 2999 ms after a reset,
   off at 3.6 s.
4. The steering stick's area size in the control settings, today's size the least ("start size of
   the steering stick area should be a thing so user can increase that - current size should be
   minimum"). ?sticksize=1: STICK SIZE in STEERING CONTROLS, 38 px (today's, OFF) to 76 px.
5. Bushes: no terrain look on them - drawn on top, working the same ("Don't apply terrain to bushes
   it's making them look weird"). ?bushflat=1: a bush's shade cells unshaded (render/glshade.ts,
   world/wear.ts bushAt) - shot on Killder's steepest bush: its colours kept, not washed pale.
6. Traffic both ways from ONE density slider, even amounts each way ("not enough cars on my side of
   the road and too many on the oncoming side"). ONE slider already - each way PER_LANE x
   lanes; your way's cars were put back 300-470 m ahead and, at about your speed, kept out of
   sight ahead. ?trafficeven=1: put back 140-300 m ahead, and a third of those you pass come back
   from behind as faster drivers (125-150 km/h: owner "can cars on my side come up behind me
   still", "I want them too like a real road"). MEASURED (tools/scratch/_trafficsides.mjs, traffic
   0.6, cars within 300 m): a single carriageway yours 1.9 -> 2.3-2.6 (the other way 3.2-3.3), the
   dual 5.3-5.5 -> 6.6-6.7 (5.7); at 90 km/h on the dual 3.9 -> 4.7.
   FIXED 11-10 (the "come up behind" part did not work: a car put back behind you, out of sight,
   went again the next step - at 90 km/h 0-1 came past in 90 s): every car of your way is dealt
   its driver as it joins (ai/trafficKinds.ts: cruising, a fifth quicker at 125-150 km/h), put back
   behind you when it is faster than you (and kept while it catches you up), ahead when slower;
   one pulling away out of sight past 400 m is put back where you will meet it; a quicker driver
   keeps its speed through lane changes. At ~74 km/h on the motorway 16 came past in 120 s. A
   single carriageway's traffic still queues behind you (it does not use the other lane).
   PASSED 11-11 (owner: "Ok pass"): the default, switch deleted.
   6b. SPEEDERS (owner 11-10: "can we make a small % of the traffic speed and get in the way ect",
   "They can jsut adopt the racing ai I guess"): BUILT 11-10 behind ?speeders=1 (ai/
   trafficSpeeder.ts): 1 in 15 of your way's cars, the racing AI at its wheel near a real car, held
   at 150-180 km/h, weaving and cutting in; out of sight carried with quick lane changes, either
   side, tailgating. Owner: "speeders can crash ... check they do dodge too" - on the motorway the
   ones seen passed clean; on the twisty two-way road the two seen both crashed (the road's own
   wrecks the same with or without them: 5 / 4 / 6 in 120 s).
   PASSED 11-11 (owner: "Ok pass"): the default, switch deleted.
   6c. BREAKDOWNS ("pull into hard shoulders if they have an issue ect haha"): BUILT 11-10 behind
   ?breakdowns=1 (ai/trafficBreak.ts): a nearside car now and then indicates, slows, pulls onto the
   hard shoulder (the verge where a reset would find room, on a road without one) and stops,
   hazards on; 1 in 25 put back ahead already stopped there; it waits for you. Motorway, 6.2 km:
   3 seen (2 pulling over, 1 stopped).
   PASSED 11-11 (owner: "Ok pass"): the default, switch deleted.
7. Still traffic goes after a while, and after a bad crash it waits ~10 s then is removed ("so it
   doesn't block roads"). Built behind ?trafficclear=1 (a still wreck gone even in view after
   10 s, any other still car after 15 s) - DROPPED 11-10 before the test (owner: "let's roll back
   the traffic clear rule I like it keep it how it was"): still traffic goes once out of view, as
   before.
ROUND 2, DEAF VALLEY:
8. Resets between lay-bys "seem to sometimes set on a road" - meant, or a fault? Find out.
9. More reset spots ("not many lay-bys and it's quite hard to make progress"): lay-bys more often,
   half on / half off the verge where there is little room.
   8-9 BUILT 11-10 behind ?vergereset=1 (highway/vergeback.ts): the cause - a reset went to the
   last lay-by behind however far, and with none left in the road's window to the shoulder's
   offset, inside the lane's edge (the "set on a road"); and back to the same lay-by each time
   (MEASURED, tools/scratch/_vergespots.mjs, a reset every 6 s: all 20 to the lay-by 87 m back).
   Now a lay-by within 40 m behind, else the verge where you are (the car clear off the road where
   there is no barrier, rock or drop, half on where there is not; 10 m further back each try, up
   to 150 m), else a lay-by within 150 m; Deaf Valley's lay-bys every 160-260 m (was 250-400).
   30 resets: 26 off the road, 3 half on, 1 in a lay-by; median 4 m back, most 41. Along the high
   road's gorge Armco there is no verge: a lay-by or the lane's edge there.
   PASSED 11-11 (owner: "Ok pass"): the default, switch deleted.
10. The junk: "not seeing much road side junk ... never seen a cow skull" (a skull is ~5 CSS px at
    speed: its size?); cactus in patches too, and more single ones spread out.
    BUILT 11-10 behind ?desertmore=1 (owner, on the way: "Junk levels should be controlled by the
    slider in test menu and should be consistent across levels", "Obviously split by asthetic
    still"): Deaf Valley had no share of the shared litter (highway/dress.ts skipped it) and its own
    junk fixed - MEASURED, tools/scratch/_junkcount.mjs, on screen a km: crates 0.2-0.8, drums
    0-0.6, tyres 1.4-1.5, shacks 0-0.4; the countryside's litter 84 a km. Now the shared litter
    there too, in the desert's kinds (highway/litter.ts desertLitter: a cone a skull / drum /
    crate, a bin a drum, a sandbag a crate, a tarp a pallet; no chevrons or cone tapers; none where
    the ground is not clear), and its own heaps, shacks, wrecks and skulls by the slider too: 88-90
    a km at LITTER 1, none at 0, ~205 at 3. Cactus patches (4-9 round a spot) and far singles.
    Skull size: owner "Skulls are fine as they are". Then (owner: "The slider should affect the
    amount of junk cactus / cow skulls and barrels", "Seems like you mixed up the two types of road
    litter ... Cow skulls cactus and barrels burnt out cars should only be for Death Valley ... tyres
    no wheel inside / And tarps barrels pallets tyres (with wheel as we have now) ect / To be country
    side litter"): every cactus by the slider too; the desert's litter skulls, oil drums and BARE
    tyres only (no pallets, tarps, boxes, crates); the countryside's as it was. Through the menu
    (tools/scratch/_littermenu.mjs): Deaf Valley OFF 0, 1.0x 164, 3.0x 399; the countryside 11 /
    102 / 198 (its litter worked; Deaf Valley's had no slider on the plain link).
    Owner 11-11 ("too many barrels not enough cactus on certain floor types", the rock's edge "has
    colour jutting thru the face - it should be one object"): the shared litter landed on the rock
    walls' bands (MEASURED, tools/scratch/_desertmix.mjs, 6 km: 52 - 19 drums, 22 tyres, 11 skulls);
    now none behind a face (0). Drums one pick in four (was one in two), the dunes the open
    desert's patches too, a barrel cactus at a canyon wall's foot: canyon cacti 59 -> 122 (junk
    85 -> 67), dunes 42 -> 86 (junk 68 -> 91), drums 228 -> 101 in all.
    Then (owner 11-11, a photo: "square colouring coming past rock face edge"): the rock look's
    pieces were 16 m rectangles along the ROAD; where a wall flares off at a canyon's end, or bends,
    one end stood out past the face. Now each lies along the face, set back to its deepest point
    over the piece, its length kept to the face (canyon.ts rockGround). MEASURED (tools/scratch/
    _rockoverhang.mjs, 5 km): corners past the face, off the rock, by > 0.5 m - twisty and motorway
    many, worst 5.0 m -> none; within 0.15 m for 95 % (was 3.0 m). The plain link (the look is the
    default).
    PASSED 11-11 (owner: "Ok pass"): the default, switch deleted.
ROUND 3, THE OTHER HIGHWAYS:
11. Petrol stations on the other highway levels, reset spots too. BUILT 11-11 behind ?hwstations=1
    (highway/stations.ts, laybys.ts, extras.ts): on the dual carriageway (our side) and the single
    lane (both sides, staggered) a lay-by now and then is a ROADSIDE STATION - 28 m deep on
    concrete, the shop, two pumps under the canopy in its brand's colours (world/stationbrands.ts:
    SHALL, SMELL, ESS-NO, GULP, TAXACO), its board before it - every 2-3 km; a reset past one goes
    to its forecourt's front. On the motorway, the interstate and the walled road a SERVICES every
    4-5 km (WELCOME BRAKE, ROADTHIEF, EXTORTION): the slip signs with its name, the side road past
    a station and the services hall (the wall round it). The guard counts a forecourt and a yard
    as road. MEASURED (tools/scratch/_stations.mjs): dual 5 stations in 8.9 km, single lane 3 in
    4 km, motorway services at 1.4 / 5.8 / 10.3 km, walled 1.4 / 6.4 / 10.9; nothing standing on a
    lot; photos driving and still (STILL=1).
    PASSED 11-11 (owner: "Ok pass"): the default, switch deleted.
12. Lamps on the central reservation. Owner 11-10: services with their own slip road on the
    motorways "yeah", the names "perfect" (SHALL, SMELL, ESS-NO, GULP, TAXACO; WELCOME BRAKE,
    ROADTHIEF, EXTORTION), the reservation's lamps "Instead" of the verge ones. BUILT 11-10 behind
    ?medianlamps=1 (highway/roadlamps.ts layReservationLamps, world/lamps.ts twin heads): on a road
    with a central reservation a twin-arm column every 68 m in its middle (on the barrier where
    there is one), an arm and head over each carriageway - each side a pool every 68 m as before,
    half the posts; the verges dark. Motorway: 27 lamps loaded, all twin; photos day and night.
    PASSED 11-11 (owner: "Ok pass"): the default, switch deleted.
12b. Deaf Valley's motorways (owner 11-11: "No lamppost of Death Valley motorways exits ?", then
    "it should be built similarly"): they had no lamps, slips, bridges or services (dress.ts dressed
    the theme on its own). BUILT 11-11 behind ?desertroads=1 (highway/dress.ts layDesertExtras,
    extras.ts isOpenGround): a road with a central reservation there gets the motorway's slips,
    bridges and services (with ?hwstations=1) only where the ground is open - desert or dunes from
    100 m before to 560 m after, never a canyon wall or a gorge; no rivers, no side roads; the exits
    named SADWATER, FURNACE CREAK, STOVEPIPE HELLS, ZABRISKIE POINTLESS, DEVIL'S GOLF CORSE, LAST
    CHANCE (REALLY), NOTHING FOR 200 MI, HULL (STILL NOT) (names to approve); the reservation's
    twin columns with ?medianlamps=1. MEASURED (tools/scratch/_desertroads.mjs, motorway 10 km):
    services at 3.1 / 7.9 km, an exit at 7.4, bridges 4.6 (rail), 6.8 (foot), 8.4 / 10.9 (road),
    170 lamps; nothing on a slip's tarmac, no lane in a rock (0). Photos day and night.
    The bridges in the desert's look (owner 11-11: "different looking bridges and train bridges ...
    to match the Death Valley asthetic"; chose the timber trestle, and "No footbridges there"):
    road bridges sun-bleached sand concrete, rusted railings, dusty pickups; rail bridges an old
    timber trestle (bents, ties, two rails) with a freight train, a locomotive and 6-9 wagons;
    footbridges and rivers road bridges instead (render/props/bridges.ts BRIDGE_LOOKS, look
    'desert'). Photographed: the trestle at 4.6 km, a road bridge at 6.8.
    Then (owner 11-11: on Deaf Valley roads "none at all" - bridges, stations): the twisty canyon
    road (the default) had none - only a road with a central reservation got them. Now every road
    there, as the countryside's have them (lamps still only in a reservation). MEASURED
    (_desertroads.mjs, 10 km): twisty 2 exits, 2 road bridges, 3 LAST GASP stations; the first
    stations come at ~2.8 km and the first bridge at 4.5-6.5 km (only on open ground).
    PASSED 11-11 (owner: "Ok pass"): the default, switch deleted.
12c. THE HIGHWAY'S BRIDGES AND TUNNELS WORK (owner 11-11: "Those bridges look trash make sure they
    work too like all bridges and tunnels should"; chose: exits lead up to them, real traffic over
    them, rail bridges drivable, road tunnels too), in rounds:
    R1 road bridges drivable - BUILT 11-11 behind ?drivebridges=1 (highway/bridgeways.ts, extras.ts,
       cuts.ts): the venue bridge (world/crossings.ts, render/props/venueprops.ts - ramps, deck,
       walls, its look; Deaf Valley's in sand concrete, CONCRETE pal 'desert'); its approach roads
       lined up with the deck's road; the crossings in slots kept as the road streams (a dropped
       bridge's slot goes to the next). A car on a deck counts as on a lane (no BACK TO THE ROAD)
       and not as going the wrong way; loose objects (litter, cones) meet only cars on the ground
       (cones/coneStep.ts - a car on a deck stopped on the verge's litter below it). The painted
       cars over road bridges are gone with it (R3 brings real ones). MEASURED (tools/crossingcheck
       .mjs highway [road] [scenery]): countryside motorway 2 bridges, Deaf Valley motorway and
       twisty, countryside twisty - on / off both ways, the walls hold, none on from the side, a
       car beneath stays on the ground: all OK; Brands' 3 still OK. In the game (_bridgeshot.mjs):
       up the ramp, over, off the far end at 108 km/h; photos day, both sizes, both sceneries.
       PASSED 11-11 (owner: "Ok pass"): the default, switch deleted.
    LIGHTS ON A DECK (owner 11-11, photos of a car on a bridge at night - its beam cut off at the
       deck's edge, no glow): the night layer put the dark back over every deck after EVERY car's
       light, the car on it too. Now the ground's cars' first, the dark over the decks, then the
       decks' cars' beams and glows (render/light.ts paintUnderDecks, isOnLevel). The plain game
       (a fix). Photographed (tools/scratch/_decknight.mjs, Brands, night 0.9): before the beam from
       the deck's edge and no tail glow; now from the lamps, the tail red; a car beneath still dark.
       PASSED 11-11 (owner: "Ok pass"): its test entry deleted.
    DEAF VALLEY'S BRIDGES TOO RARE (owner 11-11: "Didn't see a single bridge on Death Valley dual
       carriage way after 5km"): a bridge waited for the exits' 660 m of open ground and the
       countryside's 900 m bend radius. Now 60 m of open ground either side and a 500 m radius
       there (extras.ts BRIDGE_OPEN_M, DESERT_BRIDGE_RADIUS_M). MEASURED (tools/scratch/
       _hwextras.mjs, every road, 2 seeds, 10 km): Deaf Valley first bridge 4.6-9.3 km (twice none)
       -> 1.4-3.9, 0-4 -> 4-6 a road, the longest gap 3.9 km; the countryside unchanged (1.0-3.6,
       4-6); crossingcheck all OK, nothing on a slip.
       PASSED 11-11 (owner: "Ok pass", with 12b): the default, switch deleted.
    R2 JUNCTIONS - PASSED 11-11 (owner: "ok pass"): the default, switch deleted. Built (owner: "Roundabouts", "A few", past them EXIT
       TAKEN as now; highway/junctions.ts, ringgeo.ts, extras.ts buildJunction): about one road
       bridge in four (a roll owed to the next that fits) is a dumbbell junction - an off-slip 120 m
       before it up to a roundabout on its road past the left ramp (12 m of straight between them),
       an on-slip down 120 m after, a second roundabout past the far ramp; laid back over the road
       just dressed (the road ahead is not built), its ground cleared of lamps, props (by their
       size: a butte) and litter (game/sim.ts culls what was streamed). Not on the walled road
       (its wall is built). Off the motorway on a lane, or 16 m out, the wrong-way check rests.
       MEASURED (tools/scratch/_junctions.mjs, 12 km, every road): 0-3 a road (none on the walled),
       nothing on a slip or ring, no ring over the motorway; _junctiondrive.mjs (off-slip, round,
       over, round, back, on-slip) on 11 junctions over both sceneries and seeds: all 38 points, 0
       resets. Photos countryside and Deaf Valley.
    [UNDER TEST 11-11 from here to round 4: roadparity, bridgecars, railbridges, roadtunnels -
    the short entries in TODO.md UNDER TEST.]
    PARITY - BUILT 11-11 behind ?roadparity=1 (owner: "Walled levels should work the similar as
       possible to other highway levels", Deaf Valley "both types should work the same just have
       a asthetic difference"): the road dressed 80 points (320 m) behind its newest (highway.ts
       dressLag), so a junction is laid AHEAD where it falls due, before the walls, rock and lamps
       there; junctions on the walled road (the wall open at the slips); Deaf Valley's exits,
       services, bridges and junctions by the countryside's rules - only a gorge on their side keeps
       them off - the rock walls open where they pass (canyon.ts isWallOpen: gapL / gapR / sideOff).
       MEASURED (_hwextras.mjs, 10 km, 2 seeds): Deaf Valley exits 1-4 (countryside 1-3), services
       2-3 (3), bridges 5-6 (3-6); _junctions.mjs: junctions on every road incl. Deaf Valley's
       walled, nothing on them; _junctiondrive.mjs (a careful driver: 6 m/s on rings and ramps -
       faster, the desert's sand beside the bridge road slides you into a ramp wall): 11 of 11 all
       38 points, 0 resets. Switch off: identical to the plain game.
    R3 BRIDGE TRAFFIC - BUILT 11-11 behind ?bridgecars=1 (ai/trafficBridge.ts): two real traffic
       cars a road bridge, a loop up its left lane, over the deck, round a turning place in the
       country and back (round a junction's rings), the autopilot at the wheel through the
       traffic's physics (trafficPhys.ts drivePhysics), asleep past 300 m; in the traffic's live
       list (drawn, collided). MEASURED (tools/scratch/_bridgecars.mjs, 90 s by a bridge): 7 bridges
       (plain, junctions, Deaf Valley, walled, dual, twisty) - each car over the deck 3 times,
       17-47 km/h, never stuck, none rolled. Photographed one on the deck beside you.
    R4 RAIL BRIDGES - BUILT 11-11 behind ?railbridges=1 (world/trains.ts, worldclock.ts,
       crossings.ts railCrossing / meetTrain, highway/bridgeways.ts): a rail bridge a crossing along
       its track - its 7 m deck between walls, on ballast (crossinggeo.ts deckSurface), ramps up from
       its ballast approaches - not a road: the off-road guard's countdown runs on it (owner 11-11: "train
       tracks are not road ... the back to the road timer should still come up"); its train placed
       by the world's sim clock (advanced once a physics step, game/sim.ts), one function for the
       drawing and the physics; a car its cars overlap is put beside them and carried at 80 % of
       the train's speed (the speed change is the hit's damage). MEASURED (tools/scratch/
       _railbridge.mjs): over and off both ways, 0 wall hits; a car stopped on the deck met by a
       freight (Deaf Valley) kicked 17.6 m/s and carried 70 m, by a passenger train 25.6 m/s, 35-52
       m. The train's drawing the same with the switch off. Photographed a car on a rail ramp.
    R5 ROAD TUNNELS - BUILT 11-11 behind ?roadtunnels=1 (highway/extras.ts buildUnderpass,
       bridgeways.ts): a third of the plain road bridges a road under the motorway instead - a
       portal each side 3 m past the edge (the wall's on the walled road), facing, paired by `pair`:
       the venues' drivable tunnel (world/crossings.ts tunnelCrossing), its approaches as a
       bridge's. MEASURED (tools/crossingcheck.mjs, WANT=tunnel highway ...): countryside motorway
       and walled, Deaf Valley motorway and twisty - through both ways 0 wall hits, the walls hold,
       none in from the side, a car on the motorway over it stays on the ground: all OK. Photos:
       the portals either side, the car hidden under the motorway.
[UNDER TEST 11-11: police - the short entry in TODO.md UNDER TEST; the siren is a question there.]
ROUND 4, POLICE ON THE HIGHWAYS (a design to agree first): waiting in lay-bys and petrol stations,
    cruising as traffic either side; they chase you / try to crash into you after: speeding past a
    speed camera nearby (that raises the chance they come; otherwise random), crashing, flashing
    your lights, changing lane without indicating; speeding hard raises the chance; a big pile-up
    brings them. A police car too damaged goes, until the next random one ("to keep it chill").
    DESIGN AGREED 11-11 (owner): caught = boxed in and stopped for 3 s -> BUSTED, a fine as the
    speed camera's (none in Test Mode), then a reset; escape = out of sight ~10 s and they give
    up; a heat level of 1-3 small YELLOW STARS above the lights / indicator buttons, filled by the
    triggers, setting how many come and how hard they ram; no name on the cars, just blues and
    twos (blue roof lights, siren; a visual twin for the siren); the chase driver is the racing AI
    with the player as its target ("for now": may be made more aggressive later).
    MORE AGREED 11-11 (owner): EVERY highway road, both sceneries; 1 / 2 / 3 police cars at 1 / 2 /
    3 stars, ramming harder each star. Over 70 mph (113 km/h) raises the chance one spawns in the
    next 500 m - so does setting off a speed camera; a speed camera catching you is 1 star, and so
    is speeding within 30 m of a police car. After BUSTED (the fine paid, none in Test Mode): back on
    the road at the nearest safe spot ahead as a reset, the car mended, the heat cleared, the
    police gone. Wobbly Stadium's ROC heats / bracket: later, after police.
    BUILT 11-11 behind ?police=1 (ai/trafficPolice.ts, ai/policeHeat.ts, game/police.ts,
       render/lightbar.ts, hud/heat.ts): police cars ARE traffic cars (BMV 3 Serious / Volvoh V70
       Arr, white, a roof light bar - dark blue while cruising or waiting, flashing left / right
       while chasing, a blue glow at night); dealt now and then as cars are put back, either way,
       and every 400 m you drive a 35 % chance (70 % while due) of one of ours placed ahead out of
       sight - half of those waiting at the roadside (beside a station's canopy, in a lay-by, else
       the hard shoulder / verge) until you pass. HEAT 0-3 stars (tiny yellow stars over the
       LIGHTS row; a blue light flashing behind them while a chaser sees you = the siren's twin):
       a camera >= 1; over 70 mph within 30 m of a police car >= 1, over 100 mph >= 2; flashing
       the lights / an unsignalled lane change within 60 m of one >= 1 (not +1: in a chase every
       swerve would add up); a crash into a car there +1; a pile-up you were in (3 cars hurt in
       6 s) +1. Over 70 mph and a camera make police due for the next 500 m. Each star gained
       sends a chaser (one in sight joins, else one from 110-170 m behind, out of view) - the
       racing AI with you as its target (it does not dodge you; within 30 m, the way clear, it
       steers at its seat - behind, your left, your right - closing 3 / 6 / 10 m/s faster than you
       at 1 / 2 / 3 stars; a slow car it creeps up to and holds against); up to 170 / 200 /
       230 km/h. ESCAPE: no chaser within 200 m on your level for 10 s -> LOST THEM, they give up.
       BUSTED: a chaser within 1 m (box to box) while you are under 2 m/s for 3 s -> the BUSTED
       card (landscape centred under the buttons, portrait under the top-right column), a fine
       $500 / 1000 / 2000 shown "TEST MODE: NOT CHARGED", every police car gone, the heat cleared,
       a normal reset (doReset: mended, our hard shoulder / a lay-by - behind you, as the R key);
       the notice line cleared, and (with the switch) every reset clears the off-road guard's
       memory (highway.ts rehome: its time, warning, exit taken, last distance out, speed back
       in). MEASURED (tools/scratch/_policebust.mjs, a bust 12 m off the road): before, BACK TO
       THE ROAD 10 shown in 20 of 30 samples over the 3 s after the reset (a stale notice - the
       guard's own warning was already clear); after, 0 of 30.
       A police car too damaged (or rolled) for 2 s is gone. NO SIREN SOUND (pending the owner).
       MEASURED (tools/scratch/_police.mjs; scenarios on the countryside motorway, seed 4242):
       camera at 140 km/h -> 1 star, a chaser in sight at once, within 30 m 11.0 s later;
       past a police car at 130 km/h -> 1 star, at 175 km/h -> 2; unsignalled lane change beside
       one -> 1, signalled -> 0; lights on/off in 0.4 s by one -> 1, on then off 3 s later -> 0;
       1 / 2 / 3 stars -> 1 / 2 / 3 chasers, all within 40 m at 10.6 / 10.5 / 14.2 s, your damage
       after 30 s 0.01 / 0.04 / 0.68; stopped with 2 stars (95 km/h) BUSTED 4.2 s after, with 3
       (130 km/h) 5.8 s after, the police all gone; at 260 km/h up the hard shoulder LOST THEM
       10-17 s after the last sighting; a wrecked chaser gone 2.0 s later. In the real game (the
       autopilot, 4 runs) BUSTED in 3 within 45 s of stopping, the 4th just after. SURVEY (5 km at 95 km/h
       on every road, both sceneries, 2 seeds): 1-14 police cars met within 150 m a run (one every
       0.4-5 km; the most oncoming, cruising), ours waiting 0-4 a run (hard shoulder, lay-by /
       verge; never on a forecourt in these 100 km - stations are 2-3 km apart); at that legal
       speed stars came only from the driver's own unsignalled lane changes or crashes near one
       (8 runs of 20), every one lost again. Photographed (tools/scratch/
       _policeshots.mjs, 844x390 and 390x844, day and ?night=0.9): the bar unlit and chasing, the
       night glow, 1 and 3 stars, a chase, the BUSTED card. Switch off: _hwextras.mjs 10 identical
       to main, simhash SAME.
ROUND 5, LOADING AND SPEED: open - moved to TODO.md OPEN 3a.

## NEXT - ORDER AGREED 11-07 (owner: "ok let's do 1. first and proceed in this order")

[All passed or superseded. Open leftovers, in TODO.md: Brands' GP-loop kerbs, the studio name,
objcheck at Killder, the fuller Nordschlep / Le Manky, Fartmoor, the wooden-fence reservation;
questions: the black wire fence, Dongington's catch fence. The early ROLLS lines are answered
by the later ROLLS entry (passed 11-08); the NEXT VENUES all passed 11-09 (git 3195055,
a0e20b1); the Le Manky fences NEXT by THE WORLD CIRCUITS' FENCES (passed 11-10).]

1. EVERY CIRCUIT AS ITS REAL VENUE AT 1/2 OF REAL SIZE (owner 11-07, round 2: "let's make all tracks
   1/2 size ... about the right time for a lap"; the old circuits were 0.45-0.47, Thruston 0.32).
   Brands, the pilot (GP + Indy one venue), PASSED 11-08: the default, the old build deleted. Then
   every track the same way (rally stages in, ovals made real, test levels stay, lap counts kept).
   Owner 11-07: real boundaries, roads, grandstands, pits, parking, surroundings - "one track like
   the real thing that can be modified simply", "the same decorations for both" layouts, "logical
   realistic", "keep our art style". ONE VENUE per circuit: every road piece exists every time, a
   layout is the ordered list of pieces it races (the rest closed by tyres at the junctions), one
   set of scenery for every layout. Source: OpenStreetMap (tools/osmvenue.mjs -> world/levels/
   venues/*.ts, real metres; the Brands OSM loops read 1929 / 3900 m vs the official 1944 / 3916 m)
   checked against the MSV venue map (art/ref/bh-indy-msv.png) and Wikipedia.
   ROUND 1 (3/4) owner verdict: "quite broken" - a road through the first trap, black wire fences,
   gaps in the barriers, bridges that made no sense, a messy trap behind the pits, doubled
   floodlights in tyre rings. ROUND 2 (was under test 11-07; passed - see NOTES/git) (world/venue.ts, venuegeo.ts, venueedge.ts,
   venuescenery.ts; levels/brands-venue.ts): GP 1959 m, Indy 970 m; the map stepped back from the
   road by the game road's extra width (makePlacer) so real gaps hold; a SEALED EDGE - one Armco
   line each side of every layout road (behind the real traps, 5 m past the edge elsewhere, never
   past a bend's radius on its inside), open only at the pit lane's ends and a layout's junctions,
   flared smooth ends; two tyre rows only in front of Armco behind a trap; the CATCH FENCE (new
   kind, light posts + mesh, weaker than Armco: dents from 1.5 m/s, tears ~77 km/h square) behind
   the Armco at the stands and banks; NO wire fences; the real traps / paddocks / car parks as
   shaped ground (Zone.poly: physics, tile painting, natural edge blending); bridges along the road
   they carry at the real angle, approaches beyond the deck; tunnel portals (new prop) where the
   real tunnels pass under the track; service roads only outside the edge and joined up; parked
   cars (new prop) in the car parks, race trucks in rows in the paddocks; pit lane lines (paint
   kind 'line'); 5 grandstands, 16 buildings, garages, marshal posts behind the Armco, boards on
   it. The corner floodlights are placed before the lap pylons on every level (the 2.6 m double at
   Brands, 3.1 m at Slidden Hill). Long barriers are skipped by their box in collision.
   Checks: barriercheck all OK both layouts, propcheck clear, no floodlight doubles, worldhash SAME
   off. Shots: tools/scratch/_venueshots.mjs <level> "" "dist,x:y,..." (ZOOM, VIEW, WAIT env).
   On pass: delete the old Brands build, then the next track. Not yet: kerbs on the closed GP loop.
   ROUND 3 (owner 11-07): Armco as the old Brands had it, slightly more - behind traps, before hazards
   (buildings, bridge decks, portals, another stretch of track) - a catch fence INSTEAD where
   spectators are (never both), open run-off elsewhere ("running off into the trees is good
   gameplay"); trucks / parked cars only where they fit (no building, road or pit apron); closing
   tyre rows clear of the raced road; a smoother pit lane; boards behind their rail; roads that go
   somewhere (tools/venueaudit.mjs: overlaps + dead ends - clean on both layouts); bridge and
   tunnel roads joined smoothly (world/venuejoin.ts). NEXT (owner OK 11-07, asked again 11-08):
   DRIVABLE BRIDGES AND TUNNELS as one layer system - a car on a deck or in a tunnel stays on that
   level until it leaves by an end: parapets / tunnel walls hold it, the deck's tarmac underfoot, no
   contact with the cars on the track, no marks or smoke on the track, no lap counted, drawn above
   the track (deck) or hidden under it (tunnel).
   BUILT 11-08 behind ?crossings=1 (world/crossings.ts, crossinggeo.ts; tools/crossingcheck.mjs:
   both Brands layouts all OK - on at one end, held by the walls, off at the other; a ground car
   cannot get on from the side; a car on the track below stays on the ground). (Was under test; passed - see NOTES/git.)
   ROUND 2 (owner 11-08: "snap" at the ends, "no transparent car", marks on decks/ramps): the
   bridge's ramps drawn under the cars (deck over), a tunnel car hidden only under the ground (no
   faint car), each crossing's own marks layer (marks.ts).
   ROUND 3 (owner 11-08: "the rest is a pass"): the footpath tunnel drivable (a mouth needs room to
   drive out: it runs on under Cooper Straight, 103 m), the ways rise / dip as terrain, smoke under
   decks, a lying tyre driven over only by a tractor-high car. Then (owner: "water can drip up thru
   the tunnels", "should work like any other surface") a crossing has its own ground (world/
   deckwear.ts): leaks and glass land there, not on the track beneath. ALL PASSED 11-08: the
   default, the switch gone.
   CATCH FENCES round 3 (owner: "still too strong ... catch n drag"): tear from ~40 km/h, grab a
   sliding car (0.6 kept a step), a tear tangles and drags the car 1 s. PASSED 11-08.
   CRASH BENCH (owner 11-08: 20 cars at 120 mph into a 3 x 100 tyre wall on Armco; "keep working
   into in the future ... drop no less than like 40 fps" - THE TARGET: 40 fps at the worst on the
   owner's phone, the gameplay unchanged): FESTIVAL OF SPLAT
   (world/levels/crashbench.ts; ?level=crash-bench) and tools/crashbench.mjs (same scene, timed,
   seeded fingerprint). Found: 94 % of a step in the loose objects - every moving object paired
   with every other (~900 burst tyres: ~400 000 pairs a step). Exact fixes (fingerprint the same):
   the box reject first, a crowd (>64 movers) paired through a grid - the impact's second 59 -> 15
   ms a step, worst 84 -> 29 (desktop). ROUND 2 (11-08, exact, fingerprint f3d8ec4d the same): the
   crowd's indices sorted as numbers (a typed array: the compare function was 12 % of a step);
   searched in cells of the reach + 0.5 m, a mover refiled when pushed > 0.25 m (exact by
   construction - the old fixed 2.5 m allowance searched ~16x the area: ~35 000 pairs a step for
   ~1 000 near enough); a barrier's segments boxed in runs of 8 and met by the reach a touch needs,
   not the cars' 4 m pad. Back to back on the desktop, the impact's second: median 13.7 -> 6.9 ms a
   step, p95 22 -> 10.7, worst 26-37 -> 14-17; loose objects ~60 % of it, the 20 cars' own physics
   ~2 ms. Tried, no gain: a distance test before each car's hitByCar. DRAWING (11-08, the real
   game on the laptop at phone size: tools/scratch/_benchreport.mjs, _benchprof.mjs): through the
   impact 5-14 fps, sim 45-97 ms and draw 28-95 ms a frame (a slow frame takes up to 12 steps the
   next). NOT the ~1000 loose objects (~4 % of the impact's CPU; ~2 ms a frame once settled) but
   the dented cars' pictures, made again at each damage step, each reading its sprite back from
   the GPU (getImageData 22 % of the impact's CPU). Now each sprite is read once and a dented
   sprite's own pixels kept (render/spritepixels.ts): 22 -> 9.7 %, every picture the same as
   drawn (tools/scratch/_spritework.mjs: 285 dented / lost-part / rolled pictures). Left: the
   first read of each car's clean sprites (~5 %), each thrown part's picture (~4 %).
   PASSED 11-08 (owner: "ok pass"). THE PHONE (3 runs, &report=1, 440x751 Safari): the impact's
   worst half second 40-43 fps, then 56-60 with ~950 tyres down; the impact itself ~6 frames over
   0.25 s at 36-51 ms - sim 12-22 ms (4-6 steps, ~3 ms a step: twice the laptop), draw 9-26 ms
   (4 normally; the first frame paints 9 ground tiles as the camera zooms in). Two hitches before
   the crash in every run: ~150 ms at 0.6 s (the texture warm-up, warmMs 143) and 72-102 ms at the
   restart (zoomed out to 0.8 px/m, GPU uploads, our JS 15-25 ms). ROUND 3 (11-08, exact): each
   car's clean sprite and its rolled faces made when it is first drawn and read one a frame
   (render/spritepixels.ts readSoon / readNextSprite, game/loop.ts) - read backs in the impact
   22 % (round 1) -> 7.6 -> 3.6 % of its CPU (laptop profile), every picture the same. Left there:
   the thrown parts' pictures (~3 %). PASSED 11-08 (owner: "much better"; phone, 1 run): the
   impact's worst half second 49 fps (was 40-43), 5 frames over 25 ms (6-10), worst 44 ms
   (45-51). PASSED + DEFAULT 11-08 (owner: "crash bench approved pass seems to stay above 40fps
   or better and seems better / unaffected damage crash wise"): burstcap (a stack holds together
   while 400+ loose objects move), tyresleep (a tyre sliding flat stops at 0.25 m/s), stackvary
   (stacks 1-4 high by where they stand, a burst by chance - none under 2.5 m/s, sure from 9 -
   throwing its own tyres, its height as its shadow: render/stackshadow.ts); switches deleted.
   Crash bench load (objects moving, summed over the impact's first 2 s, 4 seeds) -11 / -31 /
   -15 %, all three -44 %. objcheck counts bursts over 40 tries (12 m/s 40/40, 6 m/s 19/40, 2 m/s
   0/40). Also: objcheck fails on main too (Killder: 6 of 1118 objects at rest move
   at load).
   ROLLS (owner 11-08, later): the rolling crash relook - check which way a car rolls from an
   impact ("sometimes it seems to roll the wrong way"), and whether a car can roll over things
   (tyres, fences).
   CI (owner 11-08: "30 mins is too long", OK to the plan): no checks job on a push to main (the
   branch's run covers the same commit), the screen checks only when screens change, no doubled
   verify (.github/workflows/checks.yml).
   PERFORMANCE CHECK 11-08 (CPU x4 lap, tools/framecheck.mjs): Brands work median 12.7 ms, p95
   24-29 (Thruston 13.2 / 23.0; Castle Kum 24.4 / 39.1 - the heaviest, older); crossings on: no
   measurable cost. Fixed: Brands was built at page load (7.3 s of level import here, now 0.85 s).
   CATCH FENCES (owner 11-08): tear from ~63 km/h square (was ~77) and SHRED (armcodent.ts) - PASSED
   11-08, with the crash parts' drive-over chance by ground clearance.
   TALL FENCES PASSED + DEFAULT 11-08 (owner: "chain link fences should be tall ... can't of
   objects passing over it"): no loose object hops a catch fence or a building, even one already
   hopping a low barrier (cones/coneWalls.ts TALL); Armco still hopped (tyrewallcheck: 0/80 over a
   catch fence, ~30 % over Armco).
   START CRASHES (owner 11-08: "cars crash on start too much ... wide close to the pit wall / dirt";
   "the fix should come from adjusting the racing line there" - a start-lane rule was tried and
   dropped): PASSED + DEFAULT 11-08 - the racing line leaves an edge with a barrier within 3.5 m of
   it (no run-off) 2.5 m more room (ai/line.ts wallLimits). tools/scratch/_startcrash.mjs (20 AI on
   the game's grid, 3 seeds): Castle Kum venue wall hits 23 -> 10, hard car hits 31 -> 8; old level
   31 -> 7, 38 -> 11. Alone: Slidden Hill 56.3 -> 49.1 s, Stock Car 26.7 -> 23.5 s, the rest within
   0.3 s. Checked 11-08: the cars a spread field puts off the road 100-150 m past Castle Kum's
   line are wheels over the INSIDE of a ~100-130 m bend (grass, no barrier; a lone AI laps it
   clean) - not crashes; left as it is (owner OK).
   ROLLS (owner 11-08: "sometimes it seems to roll the wrong way"; tools/scratch/_rollway.mjs): a
   hard side hit always rolled a car away from the impact - right when struck, wrong when it slid
   into the thing (into Armco: away 46 of 46). PASSED + DEFAULT 11-08 (owner: "cars seem to roll
   the right way now"): a car sliding more than 2 m/s into what it hit trips over toward it and
   carries half that speed on (damage.ts sideKick, roll.ts carryOver) - into Armco toward 45 of
   45; T-boned still away. PASSED + DEFAULT 11-08 (owner: "roll over" pass): a car rolling
   faster than 5 rad/s goes over Armco, the wire fence and loose objects up to 60 kg, never a catch
   fence, wall, pit wall or building (physics/tumble.ts).
   THE ROLLED CAR AS A BODY (owner 11-08 on the F1 + Micra test: "looks like a pass mostly",
   "make sure all cars are done and it's on main"): DEFAULT 11-08 for every car, the old box of
   faces deleted (render/cardamage.ts sideSprite / underSprite / rolledFaces). render/rollbody.ts:
   each column a cross-section in the real roof line (render/carprofile.ts), 12 pictures a turn
   in bands, the livery from the car's own top sprite on its sides, damage carried; a slight blur
   and whoosh arcs over the body fading with the spin; at most one body made a frame (11-24 ms on
   the laptop, tools/scratch/_rollbody.mjs). physics/rollshape.ts: spin kept by roundness, a dig
   by sharpness, the chance to rest on a side (F1 / F2 3 %, Huracan 10 %, 300 rolls: F1 10, F2 1,
   Huracan 15 on a side). An open car rolling sheds its wings and sidepods and may lose wheels
   (world/debris.ts openRollParts, physics/openwheel.ts rollRipWheels). For the owner's check
   on the phone: the colours, the whoosh, a hitch as a roll starts.
   CASTLE KUM (renamed from Castle Cum, owner 11-08) PASSED 11-08 with its round after the pass:
   the fence audit (catch fence only Folly - Quarry, 336 m; Armco on OSM's rails elsewhere), the
   control tower with its cab and mast and the red marshals' tower by the line, both to scale;
   Brands' Armco joins its catch fence without a flare (owner: "looks ok to me", "castle Kum is
   pass").
   OWNER RULE (11-07): never the black wire / rope fence ('fence' barrier) - the old levels still
   use it (Thruston): replace as each gets its venue pass.
   CASTLE KUM VENUE (levels/castle-cum-venue.ts, OSM data
   venues/castle-cum.ts; the venue helper): the 1999 layout, 1485 m (real 2977), the old lines at
   the Esses / Bobbies closed by tyres, no gravel traps (real: grass to tyre walls - spec.tyreWalls
   at Quarry + Tower), catch fences on the banks, no bridge or tunnel over the track (real), the
   skid pan kept (spec.pads). No wire fence. Owner 11-08: no footbridge where none is real; the
   edge "like the real track where possible" - Armco where the real rails are (spec.followRails,
   data.rails from OSM + spec.railsSeen from aerials), the old lines inside the edge. PASSED 11-08
   (owner: "castle cum pass"): the default, the old build, its switch and traced-map credit gone.
   Then (owner 11-08): the control tower (OSM's, 14 x 8 m) drawn as the tower prop with its cab
   and mast, the red marshals' tower by the line (spec.landmarks, to scale); the FENCE AUDIT ("caged
   in on straights"): a catch fence only where a source shows one (Folly - Avon Rise - Quarry, 336
   m), Armco on the real rails at the Esses and Dean Straight (bank fenced: false); a barrier end
   keeps 4 m off the pit lane; Brands' Armco no longer flares across a catch fence (one end).
   (Was under test; passed - see NOTES/git.)
   CREDITS PASSED 11-08 (menu/credits.ts, on the main menu): "made by G"; the owner wants a studio
   name (a parody pun) - to be picked. Add a line there with anything else the game takes.
2. NEW UK TRACKS at that scale (Snetterton, Donington Park, + Silverstone / Oulton Park) - names
   agreed first. ORDER (owner 11-08): Castle Kum's venue passes -> SNETTERTON next, as SNOTTERTON
   (owner 11-08) -> then back to converting the old levels (Thruston, Knobhill, ...).
   SNOTTERTON BUILT 11-08 behind ?snotterton=1 (levels/snotterton-venue.ts, OSM data in
   venues/snotterton.ts; the venue helper): the 300 / 200 / 100 one venue, 2389 / 1600 / 785 m (real
   4779 / 3219 / 1577), the 100 run anticlockwise by Firmans; spec.starts (the 100 by Tyrrells),
   spec.minR 11 (the real hairpins), a warp widening Firmans; one barrier on the midline between a
   road's close stretches; stands, banks, the bridge over Bentley Straight. PASSED + DEFAULT 11-08
   (owner: "snotterton looks like a straight pass"); left as built: the open grass edges (OSM maps no
   barriers there), the 100's start by Tyrrells, Brands without the new no-flare-back rule.
   THRUSTON VENUE BUILT 11-08 behind ?thrustonvenue=1 (levels/thruston-venue.ts, OSM data in
   venues/thruston.ts; the venue helper): 1892 m (real 3793, OSM 3771), the airfield inside (OSM
   runways, taxiways, apron as zones; the hangars), the tunnel under the start straight, the pits,
   the grandstands at Club, the viewing banks (the BARC visitor guide), the skid pan. PASSED +
   DEFAULT 11-10 (owner: "the 4 things waiting all approved"): the old thruston.ts and its
   traced-map credit gone.
   ROUND 2 (owner 11-08: "lost some features the original had", "aeroplanes and stuff around the
   edges"): six light aircraft on the grass aircraft stands (OSM parking positions; the old level's
   colours, a Cessna's 11 m span at 1/2), the race trucks on the Main Apron (the paddock), the
   hedgerow trees along the real hedges (the west side's, as the old woods).
   DIEATONA BUILT 11-08 behind ?dieatona=1 (levels/dieatona-venue.ts, OSM data in venues/dieatona.ts;
   the venue helper): the 2.5-mile tri-oval (2016 m) and the road course (2883 m) one venue, the real
   banking (31 / 18 / 3 deg, camber sections with a fixed side), the SAFER wall, Lake Lloyd (scenery
   water), the turn 1 and turn 4 tunnels, the frontstretch stands, rolling start, a mown skull in the
   tri-oval grass. PASSED + DEFAULT 11-10 (owner: "all approved"); the old Naffcar Speedway stays
   as the classic.
   (Owner 11-10 on the rallycross stages: "keep the originals they are great / no rebuild for
   them" - the rebuilt Knobhill rallycross below is gone, the old level stays; Knobhill Circuit
   stays behind ?knobhillvenue=1.)
   KNOBHILL VENUE BUILT 11-09 behind ?knobhillvenue=1 (levels/knobhill-venue.ts, OSM data in
   venues/knobhill.ts; the venue helper): the rallycross as the Knobhill level (686 m, OSM 1384 real:
   the real gravel through the infield from Leslie's to Hislop's, 40 % loose; the real joker round
   Taylor's hairpin, the lap cutting up the escape road) and the International circuit as
   Knobhill Circuit (988 m, real 2039). Venue system: a loose race piece's dirt sector, spec.joker.
   Knobhill Circuit PASSED + DEFAULT 11-10 (owner: "all approved"); the old knobhill.ts STAYS as
   the rallycross (owner 11-10: "keep the originals").
   SLIDDEN HILL VENUE (built 11-09 behind ?sliddenhillvenue=1) REVERTED 11-09 (owner: "Looks messed
   up revert to what we had before and leave the tracks as the are now"): the old slidden-hill.ts
   stays. NO MORE CONVERSIONS of the old levels (owner 11-09 on the ovals: "don't touch ovals
   then"; the rally stages too): the venue helper moves onto NEW tracks ("Move the helper onto new
   tracks") - Donington Park next from this list, as DONGINGTON PARK (owner 11-09: "Can we call it
   dongington"; id 'dongington').
   TEST MODE LAYOUTS PASSED + DEFAULT 11-09 (owner: "Menu layout pass"): a venue with more than one
   layout in a category is one card (Level.venue), then its layouts, then the setup; BACK from the
   setup returns to the layouts (menu/tracks.ts showLayoutList; tools/scratch/_layoutshot.mjs).
   The Test Track is listed under TEST GROUNDS (owner 11-09: "The test track should go with other
   test tracks"; category.ts menuCatOf - still lit and rained on as a circuit).
   DONGINGTON PARK BUILT 11-09 behind ?dongington=1 (levels/dongington-venue.ts, OSM data in
   venues/dongington.ts; the venue helper; the owner picked the name): the GP (2010 m, real 4020) and
   the National (1599 m, real 3149) one venue, venue: 'Dongington Park' (one card);
   Armco on OSM's rails, the four real tunnels, the Hollywood grandstand, the pit garages, the valley
   down Craner to the Old Hairpin (EU-DEM heights). PASSED + DEFAULT 11-09 (owner: "Donnington is
   pass"); left as built: the catch fence in front of the Hollywood grandstand (no source shows it;
   asked, no answer yet). NEXT: Silverstone (working name Sillystone, ?sillystone=1).
   SILLYSTONE BUILT 11-09 behind ?sillystone=1 (levels/sillystone-venue.ts, OSM data in
   venues/sillystone.ts; the venue helper; working name, one constant): the GP (Arena, 2946 m, real
   5891) and the National (1321 m, real 2639) one venue; both pit lanes (the Wing's, its entry cut
   inside Club laid as mapped: spec.pitCuts; the National pits'), the Wing as the garages, 32 stands,
   the bridges / footbridges / tunnels OSM maps, the Stowe circuit closed in the infield. The
   International not built (its links mapped as estimates). PASSED + DEFAULT 11-09 (owner:
   "Otherwise it's a pass" - everything on the round's link).
   OULTON PORK BUILT 11-09 behind ?oultonpork=1 (levels/oultonpork-venue.ts, OSM data in
   venues/oultonpork.ts; the venue helper): the International, the Island and the Fosters (as
   FROSTERS: Foster's is a lager brand) one venue. PASSED + DEFAULT 11-09 (owner: "Pass for oulton
   pork"). ITS REAL ARMCO (owner: "Yes do those all"): traced from aerial photos by the helper
   (levels/oultonpork-venue.ts OP_RAILS, Old Hall's outside a tyre wall at its real place), PASSED
   + DEFAULT 11-09.
   START CRASHES (owner 11-09: "a lot of crashes on silver stone"), PASSED + DEFAULT 11-09: the
   pit wall back to 5 m by a bend, the gantry's far leg behind the edge, catch fences set back to
   10 m, street lights only along the straight 6-12 m out (NOTES: nothing solid nearer the road
   than its run-off). The grid left as it is (the back of the grid's hits were the lamps: 47 -> 2
   in the first 5 s of 21 starts). LAP LENGTHS on the TEST MODE cards, PASSED + DEFAULT 11-09.
   NEXT VENUES (owner 11-09: "Yes do those all"; the helper, one at a time behind a switch):
   CADWALLOP PARK (Cadwell, built behind ?cadwallop=1), MALARKEY PARK (Mallory), ANGLESLEAZY
   (Anglesey), GOODWOODY (Goodwood), CROUGHED (Croft, the owner's name).
   WORLD CIRCUITS (owner 11-09, through the foreman: the F1 and GT seasons will use them; the
   helper, one at a time behind a switch): SPA-FRANKENCHUMPS (Spa-Francorchamps), then MONZARELLA
   (Monza). SPA-FRANKENCHUMPS BUILT 11-09 behind ?spa=1 (levels/spa-venue.ts, OSM data in
   venues/spa.ts; the venue helper): the GP circuit, 3484 m (real 7004, OSM 7002), the start under
   the gantry, the F1 pit lane (its exit loop inside La Source cut: it joins before La Source), the
   circuit's barriers (OSM walls and guard rails) followed, 19 gravel traps, 4 drivable tunnels
   (the start straight, Raidillon, Blanchimont, Paul Frere), the grandstands, paddocks and car
   parks, EU-DEM heights as 14 hills (Eau Rouge 392 m up to Malmedy 470, down to Paul Frere 365).
   PASSED + DEFAULT 11-09 (owner: Spa passed; the pit exit before La Source is fine; the names
   FRANKENCHUMPS and 'WORLD CIRCUIT · GP' kept). Left out: the support pit lane, the motorcycle
   chicane, the Ster and Malmedy tunnels. Then (owner 11-09: yes to a per-venue tree count): the
   Ardennes forest behind ?spaforest=1 - 8000 trees (spec.trees; the other venues keep 260). CPU x4 frame work in the
   forest (tools/scratch/_framecheckat.mjs, Kemmel / Pouhon / Blanchimont) 12.5-13.7 -> 16.7-17.6
   ms: every prop was tested twice a frame for the screen (render/props.ts). FIXED 11-10 (owner:
   "Ok"): render/propgrid.ts files the props by 32 m cell, a frame tests the cells round the
   screen - forest work median 16.9-17.0 -> 12.8-12.9 ms, p95 28.8-29.1 -> 22.5-22.9, the same
   as without the forest (13.0-13.7); identical pixels (renderhash, and _renderhashat.mjs at the
   three corners in the forest). PASSED + DEFAULT 11-10 (owner: "123 all pass").
   WORLD CIRCUITS (owner 11-09: "categorise stuff") PASSED + DEFAULT 11-10 (passed with the
   Nordschleife's link): a TEST MODE category for the world championship circuits
   (Spa-Frankenchumps, Monzarella, the Nordschlep) - the menu listing only (category.ts
   LISTED_UNDER), still circuits by kind (lamps, weather, the menu race).
   MONZARELLA PASSED + DEFAULT 11-10 (owner: "123 all pass"; built 11-09, levels/monza-venue.ts, OSM data in venues/monza.ts; the
   venue helper): the GP circuit, 2889 m (real 5793, OSM 5801), the start at the head of the grid,
   the pit lane, OSM's gravel traps (mapped as sand: tools/venues/monza.json "traps"), barriers
   both sides all round (the aerial photographs; OSM maps only the pit straight's rails), catch
   fences at its many grandstands, 2 drivable tunnels under the pit straight, 3 footbridges, the
   Junior link closed by tyres, EU-DEM heights as two hills (181 m at the Parabolica to 199 at the
   Lesmos). Left out: the old banked oval (its north banking crosses the circuit on a race-width
   bridge), the Pirelli ruins, the escape road and the motorcycle chicane at the first chicane, two
   tunnels whose far roads are not kept. With it (venuescenery.ts): one bridge a
   crossing - a footbridge's stairs mapped as bridges stood a second deck on Monza's, and at
   Sillystone two footbridges stood on the road bridge by the Wing (now the road bridge alone).
   NERDBURGRING NORDSCHLEP (the Nurburgring Nordschleife) PASSED + DEFAULT 11-10 (owner: "Mean pass
   but it's incredibly long haha 7min lap") as a SIMPLE first build (owner 11-09: the long tracks simple first, to try the frame rate and the feel;
   levels/nordschlep-venue.ts, OSM data in venues/nordschlep.ts; the venue helper): the lap, 10420 m
   (real 20832, OSM 20772), its barriers all round (OSM's guard rails, walls and fences), the woods
   at 260 trees, a grid at T13, EU-DEM heights as 70 hills (340-629 m); no pit lane, roads,
   buildings or stands (tools/venues/nordschlep.json leaveOut), no GP circuit yet. The Karussell's
   legs warped apart. MEASURED: build 2.1 s (node), the AI line 1.3 s on its first car (Spa 0.3),
   JS heap 66-69 MB with 10 AI (Spa 49-54), CPU x4 work p95 78-83 ms against Spa's 46 - the
   kerbs drawn lap-long on every tile (NOTES); a lap 476 s for the scripted driver. KERB AND PROP
   SPEED-UPS 11-10 (owner: "Ok" - identical pixels): render/kerbs.ts (each kerb's teeth found once,
   a kerb off the tile skipped: 1502 teeth a tile -> 21) and render/propgrid.ts; CPU x4 work at
   2000 / 5000 / 8000 m, alternated with main: p95 47.2-48.5 -> 28.1-29.5 ms, worst 74-107 ->
   49-73, the kerbs 14 % of the profile -> under 0.4. Renderhash SAME (Spa, the Nordschlep, Brands,
   the highway, a forest stage).
   LE MANKY BUILT 11-10 behind ?lemans=1 as a SIMPLE first build (owner 11-10: the long tracks
   simple first; levels/lemans-venue.ts, OSM data in venues/lemans.ts; the venue helper): the
   Circuit de la Sarthe's 24-hour lap, 6812 m (real 13626, OSM 13627) with the Mulsanne
   chicanes, mostly over closed public road (the D338, D140, D139: tools/venues/lemans.json
   "roadRace", new in osmvenue.mjs, opt-in), its barriers (the walls and fences OSM maps beside
   the track, followed), the woods at 260 trees, a grid on the start straight, EU-DEM heights as 25
   hills (44 m at the Virage du Karting to 83 m at the Dunlop bridge); no pit lane, roads,
   buildings or stands, no Bugatti circuit. Listed under WORLD CIRCUITS ('WORLD CIRCUIT · 24
   MINUTES', owner 11-10: "world circuit 24minutes lol"). MEASURED: build 0.9 s (node), the AI line 0.5 s on its first car, JS heap 59-62 MB
   with 10 AI, CPU x4 work median 11.5-11.8 ms, p95 24.2-29.6 (the Nordschlep 28.0-28.5, Spa
   23.3-23.4), a lap 252 s for the scripted driver. Open run-off (no OSM wall within reach) at
   the Dunlop curve, the Esses, Tertre Rouge's exit, before the first chicane, Mulsanne,
   Indianapolis's approach, the Porsche curves and Maison Blanche. PASSED + DEFAULT 11-10
   (owner: "Pass"). Next (owner 11-10): fences at the open run-off, "wooden fences or chain link
   fences and mix it up so it's not always Armco" - the world circuits have a lot of Armco.
   SNOOZUKA BUILT 11-10 (was behind ?suzuka=1) (the name confirmed by the owner 11-10;
   levels/suzuka-venue.ts, OSM data in venues/suzuka.ts; the venue helper): the Suzuka Circuit as a
   FULL venue, 2904 m (real 5807, OSM 5813) - the pit lane, OSM's gravel traps (mapped as sand),
   barriers both sides all round (a line 10 real m off each side from the aerial photographs, as
   Monzarella's, with OSM's walls and fences), grandstands and catch fences, the access tunnels,
   the woods at 260 trees, boards (DUNFLOP, PIRRELLY, GOOD YEAH, SNOOZUKA), SRTM heights as 20
   hills (EU-DEM is Europe only; credited). THE CROSSOVER: the Degner-to-hairpin leg in a cut
   and under the back straight, the race road's own underpass (NOTES: A ROAD THAT CROSSES
   ITSELF). MEASURED: build 3.5 s (node), the AI line 0.3-0.4 s on its first car, JS heap 52-57
   MB with 10 AI, CPU x4 work median 13.7-16.8 ms, p95 28.7-29.7 (Spa 13.6-15.5 / 22.7-26.5),
   three 20-car starts (seeds 7 / 8 / 9): barrier hits 0 / 0 / 0, hard car hits 1 / 5 / 5; a lap
   137 s for the scripted driver. PASSED + DEFAULT 11-10 (owner: "Snoozuka is a pass").
   THE WORLD CIRCUITS' FENCES 11-10 (was behind ?fences=1) (owner 11-10: "maybe use wooden fences or
   chain link fences and mix it up so it's not always Armco", "mostly Armco is ok if the track is
   like that irl just mix it up a bit"; world/venuefences.ts, VenueSpec.mixFences on Spa,
   Monzarella, the Nordschlep, Le Manky, Snoozuka): every rail a world circuit followed was built
   as Armco whatever the map calls it (real m, both sides: Spa walls 10.1 km, fences 2.9, guard
   rail 0.8; the Nordschleife guard rail 41.2, fences 11.7; Le Mans walls 23.8, fences 5.4) -> a
   mapped fence nearest the track a chain link fence where it stands (no trap or tyre wall
   there), the open run-off a wooden fence set back to 15 m past the edge; walls and guard rails
   stay Armco. MEASURED (tools/scratch/_fencemix.mjs): Spa Armco 93 -> 75 %, chain link 7 -> 25;
   Le Manky Armco 100 -> 87 %, chain link 2, wood 10, open run-off 9.5 -> 0.3 % of the sides; the
   Nordschlep 100 -> 99 % Armco (its fences stand behind the guard rail); Monzarella as before.
   Switch off: worldhash SAME, simhash SAME. barriercheck all OK. 20-car starts (seeds 7-9) at Le
   Manky and Spa the same either way (no barrier reached); Le Manky CPU x4 work median 12.6 ->
   12.3 ms, p95 27.1 -> 26.4. A fence gives where Armco holds: wood from ~20 km/h, chain link
   tears and drags (world/armcodent.ts). PASSED + DEFAULT 11-10 (owner: "As are fences").
   SHIPPED THUMBNAILS 11-10 (owner: "Yes"): the first TEST MODE tap after an update painted every
   track's thumbnail (a light build each) - MEASURED, tools/scratch/_menuload.mjs on the laptop: 37 s
   before the 11-10 venues, 49-64 s with them, Spa alone 6.5 s; CI's menucheck timed out on it. Now
   tools/thumbs.mjs paints them once into assets/thumbs (46, 1.6 MB), the menu reads them in the
   background (menu/thumbfiles.ts) and paints only a level without one; the per-version saved cache
   (thumbcache.ts, the bundle fingerprint) gone. After: the tap 0.8-1.0 s (CPU x4 5.1), the menu up
   2.5-5.7 s as before (3.0-5.1); menucheck passes both sizes; tools/thumbcheck.mjs in the suite.
   THE GROUND COVERS COMPACT 11-10 (owner: "Yass please"): a merged cover's cells as grid coordinates in
   typed arrays, its rim / ground lookups / filing as indices, each cover's cells the same (its unused
   rim gone) - MEASURED (tools/scratch/_coverheap.mjs, Yass Marina, forced GC): JS heap 47.8 -> 33.5 MB,
   156 249 cells either way; CPU x4 work the same (median 13.4 / 13.5 ms).
   TIDIER VENUES (the overlap fixes: tyre walls in two neat rows, nothing piled up) PASSED 11-10
   (owner: "Rider walls pass"; on the plain link since 11-09, its test list entry gone).
   YASS MARINA BUILT 11-10 (was behind ?yasmarina=1; the name approved 11-10; levels/yasmarina-venue.ts,
   OSM data in venues/yasmarina.ts; the venue helper): the Yas Marina Circuit's 2021 GP lap as a
   FULL venue, 2632 m (real 5281, OSM 5303) - the pit lane with its EXIT IN A TUNNEL under the
   first corner, drivable (the lane runs on round the corner's outside, down a cut, under the
   track and up inside it to rejoin; NOTES: A PIT LANE THAT RUNS ON), the W hotel's bridge over the
   track (a footbridge: its stair towers 14.5 m off the centre, no solid on the road), the marina's
   water, barriers both sides all round (a line 10 real m off each side from the aerial
   photographs, with OSM's walls: Armco 73 %, catch fence 27 %, wood 0, open run-off 5.3 % of the
   sides), grandstands with catch fences (the North Grandstand round the hairpin as its three
   parts), boards (PIRRELLY, FIRESTONED, GOOD YEAH, YASS MARINA), SRTM heights as 3 hills (a flat
   island; credited). OSM maps no gravel traps beside the lap (asphalt run-off). MEASURED: build
   3.7-4.0 s (node), the AI line 0.24-0.29 s on its first car, JS heap 67-71 MB with 10 AI (Spa
   55-59), CPU x4 work median 11.4-12.8 ms, p95 34.9-35.1 (Spa 14.5-23.5 / 26.9-42.7, its second
   round slow throughout), three 20-car starts (seeds 7 / 8 / 9): barrier hits 2 / 2 / 0 (at the
   first corner, 1-4 m/s), hard car hits 3 / 5 / 1; a lap 126 s for the scripted driver; the pit
   lane end to end at 30 km/h touching nothing (tools/scratch/_pitdrive.mjs). Left as the map has
   them (venueaudit notes): a road carried off at the map's reach ends 30 m short of the level's
   bounds (venueroads.ts carryOff takes the bounds before venueBounds adds its margin), a spur
   joined along its road, a footpath tunnel's road beside the pit exit, 8-9 m between the pit wall
   and the Armco where the pit roads leave the track. The marina's water costs heap and tile paints
   (NOTES: A BIG WATER IS HUNDREDS OF THOUSANDS OF CELLS) - the cover cells filed by place
   (owner 11-10: "Yes"; render/ground/covers.ts: work p95 32-34 -> 26-29 ms). PASSED + DEFAULT
   11-10 (owner: "all pass, except on the first corner, the tunnel and arm code seem to interact
   ... give them both a bit more space"): the pit tunnel's way in 4 m further out, its way out 2 m -
   the Armco 2.2 m off the way in (was 0.5 into it), 3.4 m off its road (0.3); the pit lane driven
   end to end at 30 km/h, crossingcheck / barriercheck / propcheck all OK.
   BATHWORST PASSED 11-11 (owner: "Ok pass"): the default, switch deleted.
   BATHWORST BUILT 11-10 behind ?bathurst=1 (the name approved 11-10; levels/bathurst-venue.ts, OSM
   data in venues/bathurst.ts; the venue helper): the Mount Panorama Circuit as a FULL venue, 3107
   m (real 6213, OSM 6204) - a public road raced ("roadRace", as Le Manky's): Pit Straight, Hell
   Corner, UP Mountain Straight, Griffins Bend, The Cutting, Reid Park, Sulman Park, McPhillamy
   Park, Skyline, DOWN the Esses, The Dipper, Forrest's Elbow, Conrod Straight, The Chase, Murray's
   Corner. SRTM heights as 40 hills (rms 1.4 m on the lap): 698 m on Pit Straight to 875 m over
   Skyline, 87.7 m in the game (the same slopes: The Cutting 12-17 %, the Esses' drop 20 %). The
   pit lane and pits inside Pit Straight (mapped as two service roads, traced again as the pit
   lane; laid as mapped round Hell Corner: pitCuts), the grid by the pit straight's footbridge,
   OSM's walls and fences followed with the walls hard by the road (runoffM 3; NOTES: A WALL AT THE
   REAL ROAD'S EDGE, A VENUE'S OWN RUN-OFF), OSM's sand as traps, its grandstands with catch
   fences, the footbridges over Pit Straight and Conrod, boards (DUNFLOP, PIRRELLY, BATHWORST, GOOD
   YEAH, FIRESTONED); listed under WORLD CIRCUITS ('WORLD CIRCUIT · MOUNTAIN'). MEASURED: the edge
   (tools/scratch/_fencemix.mjs) Armco 94 %, catch fence 5 %, wood 1 %, open run-off 2.1 % of the
   sides (OSM maps concrete walls nearly all round; mixFences keeps a wall Armco); the crests: the
   careful driver leaves the ground in 1 of the 19 cars (the drift S13, 0.08 s at 211 km/h on
   Mountain Straight; crestcheck); the sharpest crests Skyline 111 m and The Cutting 97 m (game
   radius: weightless at 119 / 111 km/h; the careful driver 61-75 / 63-87 km/h); build 2.3-3.2 s
   (node), the AI line 0.27-0.35 s on its first car, JS heap 52-55 MB with 10 AI (Spa 56-60), CPU
   x4 work median 12.5-15.4 ms, p95 25.8-32.2 (Spa 14.8-17.7 / 27.7-33.1); three 20-car starts
   (seeds 7 / 8 / 9): barrier hits 0 / 1 / 2, hard car hits 1 / 8 / 7; a 300 s 20-car race (~2
   laps): barrier hits 16, hard car hits 22, off the road 28 (Spa 8 / 17 / 32); a lap 137 s for the
   scripted driver. venueaudit notes: two roads ending a few m short of what they meet (a paddock's
   corner, the map's edge), a road beside another for 26 m, two crossings with no junction.
3. ROLLING LOOK - smoother than the dice flip on the same physics; mockup first.
4. SIDE DRAFTING (Naffcar first) PASSED + DEFAULT 11-08 (owner: "Pass"): physics/wake.ts part 5 - a nose
   alongside a car's rear quarter, up to +20 % drag on it and -6 % on the car alongside, gone by 1.2 m
   between the doors, by how much the car's flanks catch the air (Naffcar 1 .. F1 0.15);
   tools/scratch/_sidedraft.mjs. Next: the Naffcar extras (air brakes, aero upgrades, Dieatona).
   FIX 11-09 (owner: "woosh marks next to the car when I'm parked still"): a still car sat in the
   wake of cars driving off ahead (a 23 % tow, so the tow cue's streaks) and pulled at a passing
   car's tail; now the tow, the push and the side draft act only between cars at DRAFT_V (43 km/h)
   or more, and a car in the air or alone is reset to none (tools/scratch/_wakestill.mjs: parked
   0.771 -> 1.000; the moving tow 0.705 and side draft 1.129 / 0.961 unchanged).
5. ONCOMING TRAFFIC (owner 11-09: "give all levels an apposing road with oncoming traffic"),
   PASSED + DEFAULT 11-09 on the motorway, interstate, dual carriageway and walled roads: the other
   carriageway past a central barrier (highway/road.ts laneGeo, traffic TrafficCar.dir). NEXT
   (owner 11-09): the central reservation varied by road and at random - a JERSEY barrier that
   flips a car hit fast, Armco, chain link, a wooden fence; Deaf Valley's single carriageway both
   ways (owner: "they can crash when passing it's ok").
   MORE HIGHWAY FLAVOURS (owner 11-08: the current roadside is COUNTRYSIDE; then CANYON - "Death
   Valley", as DEAF VALLEY - and FARTMOOR, a super country lane with crossroads and traffic):
   DEAF VALLEY PASSED + DEFAULT 11-09 (owner: "Ok Death Valley pass maybe more cactus in the desert";
   the desert's cacti x1.5 again; the switch gone; the countryside's random biomes and the rolling
   car's fall / slope with it). NEXT: its traffic (owner: "traffic doesn't seem to work?" - off on
   the canyon road until it can come the other way: round 2). Was: round 1 behind ?canyon=1 (passed - see NOTES/git) (highway/canyon.ts: rock walls, cactus, open desert;
   round 2 oncoming traffic, round 3 crests and dips). 11-09 (owner): a THEME of Highway to Hull
   ("should come under highway levels and be a theme choice": presets.ts HW_THEMES); on gravel
   with sand / dirt patches ("leave colour of surfaces alone"); ROUND 1b (highway/desertplan.ts):
   CANYON 500 m (owner: "slightly less frequent / shorter sections"), the HIGH road 800 m - a ledge
   with a gorge one side or both made of TERRAIN (owner: "no high edges jsut a drop ... use terrain
   to make it genuinely slopped": highway/gorge.ts through level.roadside -> world/terrain.ts,
   the road lookup reaching 50 m; Armco on half the falling sides), windier (R 40-90 bends), then
   OPEN DESERT 900 m - straighter ("some straight road sections too": 65 % straight, 712 m the
   longest), a dry wash or a rise beside the road; rock formations (buttes, hoodoos, arches:
   world/formations.ts); cacti loose, snapping into spiny pulp with a high puncture chance.
   physics/steepground.ts: ground steeper than ~56 deg ahead is a wall (an impact), a landing
   after airtime faster than 13 m/s crashes (and may tumble); a rolling car falls to the ground
   and feels the slope (roll.ts rollFall / slopePull). tools/scratch/_gorgefall.mjs (40 / 70 /
   110 km/h over an open lip: all end in the gorge, damaged), _canyonshot, _gorgeprofile,
   _canyonroad. simhash SAME on every run (the rolling fall / slope behind ?canyon=1 too).
   ROUND 1c 11-09 (owner): the stretches in a RANDOM order and lengths from the road's seed
   ("endless roads should cycle randomly": desertplan.ts; the countryside's biomes too, dress.ts,
   ?canyon=1), DUNES ("sand dunes yeah": ridges with slip faces) and rolling ground ("more varied
   and random terrain"), patches parallel to the road and blended ("speckles and fade": streamed
   edge squares, world/load.ts), a landing no longer tumbles you ("shouldn't automatically make you
   roll"), twice the cacti, rusted-out cars, cattle skulls, road signs, the LAST GASP gas station
   (its apron tapering in and out off the road). The highway AI holds back grip by a falling edge
   (ai/roadLine.ts EDGE_GRIP: the autopilot had drifted into a gorge at 170 km/h; now 2.5 m worst
   off the centre line). simhash SAME. Tumbleweed: later (cost). Brands Indy's garage barrier on a lane
   (item 6): clear since the venue rebuild (barriercheck all OK 11-08).
   DEAF VALLEY'S JUNK 11-10 behind ?desertjunk=1 (owner 11-09: "Burned-out cars, Crates and oil
   drums, Tumbleweed, Old tyres and a shack"): heaps of crates and drums, old tyres, tin shacks,
   tumbleweed on the breeze. FIX 11-10 (owner: "Not seeing cow skulls or tumble weed", "I don't
   think it's their look I jsut didn't see them"): MEASURED, tools/scratch/_junkseen.mjs (2 min
   on each road, traffic): 0.8-1.6 skulls and 1.1-1.4 tumbleweed on screen a km, 1.4-2 s each,
   0-0.5 tumbleweed a km on the road in front of the car (woken 140 m off, most crossed behind it)
   -> three times the tumbleweed, nearer the road, each woken in time to be on the road 50 m
   ahead of the car that comes (its lead: m to the road's middle over the breeze across it), and
   a skull by the verge as often again: 4.6-5.0 skulls and 5.2-6.1 tumbleweed on screen a km,
   3.3-4.6 a km on the road ahead. 52 fps (51 before). A skull is ~5 CSS px wide at speed (the
   ground's speckles' size); the owner keeps its look. Owner 11-10: "Ok Death Valley is better"
   and "cow skulls should be collidable objects with a puncture risk": with the switch the skulls
   are loose objects (cones/coneConsts.ts DEBRIS skull, 8 kg), knocked and broken at the first
   hit into bone shards; a hit has a pallet's chance at a tyre (15 %: its horns), a second on the
   shards 5 % (pallet nails 3, cactus spines 15). MEASURED (tools/scratch/_skullhit.mjs, at 20
   m/s from 15 m, three runs of 30): of the cars that reached a skull all but one broke it (the
   rest never came within 2 m - the rough ground threw them), a tyre went on 6 of 47 broken (13 %);
   _desertjunk.mjs switch off: skulls 0.95 a km as before; worldhash (and the highway) SAME, simhash
   SAME. PASSED + DEFAULT 11-10 (owner: "they can straight pass no need for me to test"): the
   junk, the tumbleweed and the loose skulls always; the skull prop and its drawer gone.
   THE ROCK'S TERRAIN LOOK (owner 11-10: "Can we give everything the terrain look like the canyon ...
   the rock would benefit - although it should still be a wall"; mockup "pass"): the band behind
   each rock wall's face laid as ground in a red rock look (render/ground/art.ts redrock: stones,
   grain, faint strata streaks; highway/canyon.ts rockGround), its back blended into the desert as
   the patches are; the wall still the wall (its face's shadow, lip, soft strata; the flat fill
   gone). PASSED + DEFAULT 11-10.
6. SMALL: Brands Snatch Indy's garage barrier on a lane (barriercheck); the highway AI dodging (owner
   "let's leave it for now").
- WATCH: an AI F1 field spins more since the real aero passed (12 races: incidents 56 -> 92, spins
  14 -> 37 - the brakes, no ABS, locked by a full pedal: look at the AI's braking on a car without
  ABS when it comes up); once, the menu race on the highway sat still (cars at 0 km/h) - not
  reproduced in 3 more runs.

## OWNER 11-07 - ORDER AGREED (owner: "1. ok 2. ok 3 ok")

[All passed or superseded (the 3/4-size rework by the 1/2-size venues; the rolling look by the
rolled car as a body, 11-08). Open leftovers, in TODO.md: coloured springs, antennas / CB radio,
the Naffcar extras, multiplayer's left-behind rule, the highway AI's dodging (parked).]

1. DONE 11-07: the GitHub `checks` workflow (below, Tools that are wrong).
2. PASSED + DEFAULT 11-07 (owner: "pass"): R7 ?menurand - the menu race on a random circuit / oval / rallycross track
   each time (never the one just raced), the highway (a random road type) one time in five
   (game/menuflow.ts menuLevel). tools/scratch/_menurand.mjs, 10 visits: 8 tracks, the highway
   twice (interstate, dual), every camera car + 4 AI driving, the menu open in 0-165 ms, no errors.
   + a random FIELD of 5-20 cars (owner: "does the menu race vary the ai amount 5-20 randomly? if so
   pass"; ?menuai=N still sets it): _menucount.mjs 20 visits 5..20 cars, all spawned; _menurand.mjs
   14-20 cars, all moving, frames 17.7 ms (95 % under 18.5) on the laptop. Owner tests for lag.
   + the camera car on ANY grid slot, even odds (owner: "is grid position randomised too for the
   menu?" - it was always pole; game/grid.ts drawGridSlot): _menucount.mjs 20 visits P1..P20.
   + behind the menu the highway is framed as a circuit (owner: "for the menu race the observed car
   is off set too much"): no road-ahead lead there (render/camera.ts, CamState.menuView) - the car
   in the middle, not 3/4 down (_menurand-2 / -5 shots).
3. DECIDED 11-07 (owner: "ok approved"; "no just all levels 3/4 size please"): Brands Snatch Indy
   was built to scale as two test levels (?indyscale, commits 58bfa07..b2af16d, then removed): the
   traced map calibrated to the real 1944 m lap (the map's scale bar read 1.2 % short: 0.660 real m
   a px), the hills' reach and height scaled with it (same slopes). The owner tried the road width
   to scale too (the real Indy 9 m -> 9 / 6.75 m): "maybe the previous widths were better" - KEEP
   13 m. Picked: 3/4 OF REAL LENGTH, the 13 m road. Measured at 3/4 (10 AI, 90 s): 85 km/h vs
   70 today, off the track 6.6 %, 56 fps.
- NEXT BIG ONE (owner 11-07): REWORK EVERY LEVEL TO 3/4 OF REAL SIZE, the 13 m road - every track
  with a real counterpart (Thruston, Castle Kum, Brands Snatch GP + Indy, Knobhill, Slidden Hill,
  the ovals by their real ones), each calibrated to its real lap length (as the Indy: the map's
  scale bar can be off), the hills scaled with it. Today 0.41-0.48 of real, so about 1.6-1.8x
  bigger: Brands GP ~2.9 km a lap, about 0.6 x 1 km. AND CHECK + ADJUST THE COSMETICS (owner:
  "check and adjust the cosmetic buildings etc all fit and scale nicely too"): buildings,
  grandstands, pits and garages, bridges, gravel traps, tyre walls / Armco, marshal posts, trees
  and bushes - placed by map pixel today, so they move with the map but keep their size; check
  each fits (barriercheck, propcheck, the dropped-props list) and looks right in phone shots. The
  world machinery for big levels is there (the floor rectangle, the windowed tyre-mark layer);
  watch load time, memory (~6 GB laptop, the phone), the overview picture cap (OVERVIEW_MAX_PX),
  bush / tree counts, lap times and the AI on each. One level at a time, each behind a switch.
  Plan with the owner before starting (a big job).
- NEW UK TRACKS (owner 11-07), at 3/4 of real size with the 13 m road: SNETTERTON, DONINGTON PARK,
  and "a couple other well known uk tracks" - suggest SILVERSTONE and OULTON PARK (or CADWELL
  PARK). Each traced from a real map, a PARODY PUN name agreed with the owner first (NOTES: silly
  names - not one we already have).
4. PASSED + DEFAULT 11-07 (owner: "ok pass"; carpaint, carlooks, carreal - switches and old
   paths deleted; ?f1aero passed later - see below): CARS (mockup first): every car LOOKS LIKE ITS REAL COUNTERPART - rework any that do not
   (owner: "reworking any cars that don't look like their real counter part"); a THIRD colour;
   EVERY car has at least TWO decoratable parts; RIM COLOUR ("so we know it was yours when you
   crash haha"); the AI liveries use them so a 20-car field all differ. Garage paint.
   MOCKUP 11-07 (waiting for the owner): https://claude.ai/artifact/4JLNiDzANWjesxFyx98FtK - a live
   paint shop (one row of part buttons BODY / SECOND / THIRD / RIMS + one palette), the zone test
   (tools/scratch/_carzones.mjs: body red, trim green - the second colour shows on 6 cars, barely on
   5, NOT AT ALL on 8: Golf, M135i, 3 Series, V70, Fastrac, Naffcar (its blue is fixed), Lambo,
   Autograss Special), the looks audit (redraw: Golf + M135i (one shared body), quattro S1, F1, F2,
   Naffcar (the Chevelle body), Micra R1, Autograss Special; small fix: 3 Series bonnet, Fiesta RX
   wings), and the second / third part of each car. tools/scratch/_carsheet.mjs: the sheet.
   OWNER 11-07: "the original paint shop layout was fine - only the car selected"; the audit "seems
   accurate"; "make sure all cars have clearly paintable 2nd parts and some 3rd"; rims + gold and
   chrome; "can chrome and gold be for every colour body second n 3rd too ... a colour swatch the
   line below". STAGE 1 (was under test 11-07; passed - see NOTES/git) (?carpaint): the paint shop as before + THIRD and RIMS
   rows, chrome + gold below the 16 on every row, rims STOCK; every car's second part is a big one
   (mostly the roof; zone test _carzones.mjs ... carpaint=1), a third on all; stock colours keep
   each car's look (carpaint.ts PAINT_STOCK; off vs on sheet _stock-offon.png same); AI fields
   get a third colour and rims by slot; simhash SAME off. STAGE 2 next: the redraws (Golf, M135i,
   quattro S1, F1, F2, Naffcar, Micra R1, Autograss Special; 3 Series bonnet, Fiesta RX wing).
   RIMS (owner 11-07: "the top of the tyre shouldn't be coloured ... the thing that should be
   coloured by rim colour is when your wheel comes off ... laying flat"; "different rims? spoke
   patterns"): under ?carpaint a mounted wheel shows only its tread; a torn-off wheel lying flat
   shows its rim colour and SPOKES (render/wheelface.ts; owner: "I'm ok with our current steel
   look but just some others is good too; tyres should be round like they are now" - STEEL is the
   loose tyre exactly as it was, its rim ring in the rim colour; five, mesh, split, dish inside the
   same rim;
   _spokesheet.mjs, _loosewheel.mjs); the paint shop has a SPOKES row and a picture of the wheel
   lying loose; the AI get a pattern by slot.
   STAGE 2 (was under test 11-07; passed - see NOTES/git) (?carlooks, with ?carpaint): the redraws in render/carlooks.ts - Golf
   (short bonnet, C-pillars, GTI line), M135i (long bonnet, kidneys), quattro S1 E2 (vents,
   blisters, splitter, wing), F1 / F2 (full-width wings, thin nose, coke-bottle sidepods, halo),
   Next Gen (bonnet panel, sticker lamps, spoiler), Micra R1 (round, oval lamps), the autograss
   buggy (open frame, cage, engine out back); 3 Series bonnet two clean lines; Fiesta RX wing
   deeper. Same sizes (physics boxes). Old vs new: _looks.png. simhash SAME off.
   ROUND 2 (owner 11-07: "F1 cars look a bit strange and shouldn't their tyres be wider? vehicles
   tyres / rims should be realistic along with tyre profile"; "rims should be a choice next to
   tyres on the menu"; "should the gold be rounder"; a reference picture of a pixel F1): the F1 / F2
   redrawn after the reference on a sprite as wide as the front tyres (arched front wing, the
   nose in the accent, suspension arms, fat sidepods over the floor with the cockpit at their
   front, engine-cover accent lines, diffuser, rear wing); EVERY CAR'S TYRES at their REAL width
   and diameter, front and rear apart (carpaint.ts TYRE_LOOK - drawing only, the physics' wheelR
   untouched); a loose wheel at its real tyre + rim size (the sidewall profile its own), the hub
   and hole ROUND; RIMS is its own garage screen next to TYRES (colour + spokes + the wheel shown
   lying loose), the paint shop back to BODY / SECOND / THIRD + number.
   ROUND 3 (owner 11-07: "make f1 cars look better more like modern f1 cars realistic ... realistic
   tyres / wheel weight ... also grip, downforce ... make sure any emitted bumper or wheel is
   correct too"): CRASH PARTS (?carlooks, drawing only - world/debris.ts partLook): a bumper as wide
   as its car; an open-wheeler sheds its FRONT WING (track + 0.3 m), REAR WING (1 m) or a SIDEPOD
   panel in its colours; a rolling loose wheel at its real diameter and width (_partshot.mjs).
   F1 PHYSICS AUDIT (tools/scratch/_f1grip.mjs) - PLAN SHOWN TO THE OWNER, waiting: ours 4.4 m long,
   wheelbase 2.9, track 1.85 (real 2022: ~5.6 m, 3.6, ~1.6 - the stubby look is the physics box);
   braking 1.8-2.3 g (real ~4-5 g at speed); downforce = weight at 200 km/h (real ~1.5x there);
   cornering 2.9 g at 200, 3.7 at 250, 4.7 at 300 km/h (real ~4-5 g in fast corners); wheel
   inertia scales with car mass (F1 15 kg an axle at the tread - about real).
   OWNER "yes" + "make sure all cars get the same attention": (was under test; passed - see NOTES/git) ?carreal (carreal.ts) - every
   car at its real size where it was off > ~3 % (Golf 4.27 x 1.80, wb 2.63, 62 % front; M135i 4.33,
   wb 2.69; Chevelle 5.01 x 1.93, wb 2.845; S1 E2 wb 2.224; V70 wb 2.755; Next Gen 2.0 wide, track
   1.67; Micra 3.72 x 1.66; tracks of the 3 Series, WRX, S13); F1 5.6 m, wb 3.6, track 1.62, ClA 5.6
   (40/60), brakes 6 g, wheels 27 kg an axle; F2 5.22, wb 3.135, ClA 3.6, 5 g, 24 kg. The Fastrac
   not checked (no sure figures). MEASURED _f1grip: F1 braking (best pedal) 1.7 / 2.4 / 4.3 g at 80 /
   200 / 300 km/h (was 1.8 / 2.0 / 2.2), cornering 3.2 / 4.2 / 4.9 g at 200 / 250 / 300 (2.9 / 3.7 /
   4.7); no ABS (as the real car) - full pedal locks (1.3 g at 80). FIELDS (aifieldsuite d2, 12
   races): F1 incidents 56 -> 111 (seeds 7,3,11) and 55 -> 83 (5,19,23), hits 14 -> 40; Golf 22 ->
   35. Split: the size alone 133, the aero + brakes + wheels alone 114; not the brakes (old limit:
   114); not stale carstats (re-measured: F1 gripG 1.83 -> 1.87). LIKELY ROOT: the tracks are
   0.41-0.48 of real, so a real-size car is ~2x too big for them (the 3/4 track rework). Owner to
   decide: wait for the tracks, ship and accept, or dig into the AI.
   PASSED + DEFAULT 11-07 ?f1aero (owner: "I think f1 aero passed - it's realistic enough unless the
   numbers disagree"): re-measured at the cars' own size - F1 braking 3.0 / 4.3 g at 200 / 300 km/h
   (was 2.0 / 2.2), cornering 3.1 / 4.8 g (2.9 / 4.7); AI F1 fields incidents 56 -> 92 (spins).
   OWNER: "stop - the cars need to match the sizes they were ish but in proportional shape to size,
   or it'll change too much". ?carreal is now DRAWING ONLY: each car drawn in its real car's
   proportions at its own length (render/cars.ts drawnSpec, carreal.ts realShape), the physics as
   it was (CARREAL=1 simhash SAME), the tyres drawn to the same scale. (The real shape in the
   physics, tried: F1 56 -> 90 incidents - its track 1.85 -> 1.27 m; Chevelle 30 -> 46; Golf 22 ->
   20.) ?f1aero apart: the F1 / F2 real downforce, brakes, wheel weight (carreal.ts F1_AERO).
   CRASH PARTS round 2 (owner, a shot of an F1 with its wing still on beside the bar it shed: "the
   emitted part ... doesn't match what's on the car ... the emitted parts can be damaged slightly"):
   a thrown part is CUT FROM ITS CAR'S OWN SPRITE (render/carparts.ts: bumper / wing / panel, an
   open-wheeler's front wing / rear wing / sidepod) - its shape, paint and accents - chipped at the
   edges, scuffed, dented, sometimes bent (seeded); the car is drawn WITHOUT it from then on (a
   closed car's bare structure, an open-wheeler's part gone) until a repair (_partshot.mjs).
   AFTER THE PASS (owner: "do all cars have vehicle accurate bumpers / pieces to emit?"; "seems like
   golf etc wasn't emitting"): the same rule for every car (damage by the speed change, not the
   car - _parttest.mjs: no part under ~8 m/s, ~0.9 a head-on hit at 12 m/s, always at 18); a real
   Golf crash at 22 m/s (_crashparts.mjs) shed its front bumper - thrown ahead under the car hit,
   a 3-4 px strip in body colour, easy to miss: bumpers now cut 5 px deep (~0.3 m, the lamps in
   it); the autograss buggy sheds its nose / side pods as an open car (its wing / panel cuts were
   empty; _partsheet.mjs). WISHBONES ("don't line up or move with steering on f1 / f2"): drawn
   with the wheels now (render/cars.ts drawWishbones) - two arms from the chassis to each hub, the
   front track rods turning with the wheel (_steershot.mjs).
   PASSED + DEFAULT 11-07 (owner: "parts coming off pass"): ?partsoff (owner: "can they have a chance to come off in smaller knocks but keep
   it low and if it comes off it shouldn't be on the car also"): a corner hit of 0.08-0.3 knocks
   its part off up to 6 % of the time (world/debris.ts SMALL_P; _parttest: dv 5 m/s 0-3 %, 8 m/s
   5-10 %, was 0; 12+ as before); a lost part is CLEARED from the car, only a dark structure
   line on its inner edge (render/carparts.ts atInner; _lostsheet.mjs).
   + (owner: "doors should be drawn laying flat when emitted ... like all parts, other than
   wheels"): a closed car's thrown part is drawn LYING FLAT on its face at its real size
   (render/carparts.ts flatPart: a bumper as wide as the car with its lamps, grille / tail lamps and
   plate - a muscle car's chrome, a stock car's steel; a wing with its wheel arch and indicator; a
   door with its window frame, crease, handle, pinstripe); an open car's (F1 wings, pods, the
   buggy's nose) stays cut from the sprite - seen from above it is lying flat; the damage lighter
   (chips 8 %, dents 4 %); _flatsheet.mjs.
   NEXT TO DISCUSS (owner: "can worse crashes have a chance to emit more parts like exhaust and
   engine blocks and any others you think are good - discuss first; they should all be accurate to
   the vehicle"; then "your choice sounds good - how about wishbones and suspension struts too?
   size / their sharpness ... how likely they are to cause punctures"). PASSED + DEFAULT 11-07 ?bigparts:
   carbits.ts (each car's exhaust pipes + layout, bonnet, boot lid or spoiler, engine place +
   cylinders + layout); world/debris.ts bigParts - a BIG_HIT (0.5+) end-on corner: bonnet 14 %,
   exhaust 17 %, boot / spoiler 12 % (both corners: ~2x a crash), a side hit a mirror 12 %, the
   engine only from 0.8 at its own end 4 %; a wheel off takes a strut 40 % / wishbone 25 % (an open
   car two wishbones 60 / 25 %). _bittest.mjs (100 hits, Golf): 50 km/h front bonnet 28, rear
   exhaust 40 / boot 20; 80 km/h engine 10. Masses / sizes (cones/coneConsts.ts DEBRIS: engine 140
   kg), punctures by sharpness (physics/punctures.ts: run over a wishbone 14 %, strut 10 %, engine
   12 %, spoiler 6 %, bonnet / boot 3 %, mirror 2 %). Drawn: the bonnet / boot / spoiler cut from
   the sprite (they lie flat); the exhaust, mirror, wishbone, strut, engine drawn for the car
   (render/carparts.ts drawnBit); the car shows the bay, an engine in it unless gone, the wing
   left out by its painter (spec.noWing), mirror and pipes gone. _bitsheet.mjs, _crashparts.mjs.
   + ROLLS (owner: "maybe rolling increases the chance for all parts as it's a hectic crash"): each
   time the body meets the ground (damage.ts hitRoll) the face that hit sheds what it carries
   (world/debris.ts rollParts: a side - its mirror, doors, wings, the spoiler; the roof - the boot
   lid / spoiler, mirrors, bonnet, exhaust; back on the wheels - bumpers, exhaust, rarely the
   engine), the harder the likelier. _rolltest.mjs, a Golf, a 1-turn roll from 8 rad/s, per 100
   rolls: mirror 93, door 66, wing 45, boot 21, bumper 21, exhaust 15, bonnet 10, engine 1.
   (Wheels still come off as before - owner: "I see them upon more testing".)
   11-07 later (owner: "front wishbones etc don't link up to the body on f1 car? no drive shafts
   either; can drive shafts also be an object that can come out"): the open cars' arms meet the
   NOSE at the front axle and the GEARBOX at the rear (they started at the sidepods' width, in mid-
   air), the buggy has them too, DRIVE SHAFTS to the driven wheels (render/cars.ts drawWishbones:
   by spec.drive); a driven wheel torn off may throw its drive shaft (50 %: world/debris.ts
   wheelBits; 8 kg, puncture 6 % run over, drawn with its CV boots). ROLL SPARKS ("if they land on
   their wheels again they can continue sparking - check it can't spark on soft surfaces even if
   rolling"): car.sparks cleared when the roll ends back on the wheels (only a reset did), none
   while on its wheels mid-tumble, the ground read under the car (was the surface it tipped over
   on): _rollspark.mjs - 0 sparking steps on grass, 0 after landing. HIGHWAY BALES ("I hit one and
   it was hard"): PASSED + DEFAULT 11-07 (owner: "nice flip that") - loose objects as everywhere else (highway/fields.ts
   addBale; were solid props): _hwbale.mjs, a 90 km/h hit bursts one into straw. MENU HIGHWAY TRAFFIC ("no traffic on menu highway
   races?"): on - it was left out when the menu raced only circuits (game/session.ts).

Then, to work through when it fits (owner 11-07, not ordered):
- HIGHWAY LINE: "does the ai need a racing line on highway? if not can we get rid of it - it's
  causing all the ai to swarm to the centre upon start". READ: the highway line (ai/roadLine.ts)
  is the carriageway's MIDDLE; since lineback (passed 11-07) every line the gap picker tries pays
  LINE_COST 3 a m off it (ai/gapPick.ts placeCost), and the rejoin steers back to it - so the
  grid is drawn to the middle. Likely fix (one AI): on a road with no fast line (a straight
  carriageway, every lane as quick) the line costs nothing anywhere on the road - measure the
  start (_rollhw.mjs) and weavecheck / pacesuite first. Ask before building.
  PASSED + DEFAULT 11-07 (owner: "lanes pass too") ?hwlanes (owner "carry on"): a line may have LANES (ai/roadLine.ts: the highway's
  lane centres) - every lane as good as the line: a driver KEEPS ITS LANE (driverLane.ts laneStep:
  no blend onto the middle at the start; held while it goes round a car - a lane read mid-move ran
  away with the move, weavecheck 0 -> 4 hits - then the nearest lane, the move folded in), the gap
  picker's line cost from the nearest lane (gapPick.ts placeCost). _hwstart.mjs (9 AI, 2 runs):
  8-12 s after the green, within 1.5 m of the middle 31-44 % -> 11-21 %, spread 2.0-2.5 -> 3.2-3.4 m;
  weavecheck 0 = 0; pacesuite (deterministic): racer contact 714 -> 409, racer-traffic 2 -> 103 -
  8 of 9 races near clean, ONE pile-up (seed 77 d2: rr 402, rt 80) has nearly all of it (off: rr
  spread over 5 races); passes 3.4 -> 4.7 / km, mean 128 -> 129 km/h.
- HIGHWAY TOO EASY: "ai don't dodge properly" - find out what they miss (traffic, the player,
  wrecks) with a measure first.
- MORE HIGHWAY FLAVOURS once the above is worked out.
- ONLINE MULTIPLAYER (with I): a player too far behind is LEFT BEHIND (the endless road would grow
  past memory) - a hard limit by time or distance; the place at that limit is the result (first
  out of a 10-car race = 10th).
- COLOURED SPRINGS AND DAMPERS with the SUSPENSION UPGRADE (owner 11-07: "can upgraded suspension
  have different colour springs and dampers - when we do that"): the upgrade's brand colours on
  the strut a wheel throws (render/carparts.ts flatStrut) - with the upgrade system.
- ANTENNAS + A CB RADIO (owner 11-07: "the subtle accents make a huge difference to the players eye -
  even a few pixels can hint at things like antenna - maybe cars should have antenna? bolt on push
  to talk cb radio as an upgrade? ... talk to me about it when it comes to sound"): a few-pixel
  antenna on the cars that have one (roof / wing whip, a rally car's), and a bolt-on CB radio
  UPGRADE with push-to-talk - DISCUSS WITH THE OWNER when the sound work (G) comes up.
- ROLLING LOOK (owner 11-07: "a discussion about how cars look when rolling / if they are actually
  3d or not? I assume not - if not their animation when rolling needs to look more smooth and less
  dice roll but still work that way underneath"): NOT 3D - a rolled car is drawn as flat FACES
  (top / side / underside, render/cardamage.ts rolledFaces + drawFaces) picked and squashed by the
  roll angle, so it flips face to face like a die. DISCUSS: smoother in-betweens (more faces / a
  continuous squash and shade by the angle, the side face growing as the top shrinks) on the same
  roll physics underneath (roll.ts). Mockup / plan with the owner first.
- SIDE DRAFTING ("especially for naffcar"): the wake (physics/wake.ts) beside a car, not only
  behind it. With it the Naffcar extras from the roadmap (docs/specs/roadmap-2026-10-03.md G):
  active AIR BRAKES / cowl flaps, aero parts as upgrades; and DIEATONA (below).
  ROOF FLAPS (physics/roofflaps.ts: two plates up on the Naffcar's roof when it travels
  backwards fast, their drag) PASSED + DEFAULT 11-10 (owner: "the 4 things waiting all approved").

## Where we are (2026-11-04)

[All passed, or tried and not kept. Open leftovers, in TODO.md: the agreed garage, sound, story,
ideas and watches; the binned HUD text branch is a question there.]

- DEFAULT 11-04 (owner: "lean hud pass"; the car list, TUNE panel - and src/tune.ts, its data - CLEAR, their
  keys and the guide's CAR + TRACK step deleted): hudlean (owner: "remove any in game tuning so no car changing once
  a race has started remove the button / list also remove tune and clear tyre marks - pause
  restart and reset can stay") - no car / level chip, no TUNE, no CLEAR, nor their keys (c, l,
  1-5, [ ]); the RESTART row takes the top-left on a phone (hud/layout.ts). uicheck with it: HUD
  reachable, no overlaps at 6 sizes (its car-chip tap test skipped under the switch).
- TRIED 11-04, NOT kept: ?aiclear, the unified clearest line (owner "yes": check the corner line on
  arrival for oil / glass, loose objects, lamp posts AND stopped cars; apex shifts, then moves across
  the whole corner of 1.5 / 2.5 m, up to 0.8 m past the edge). _stopcar.mjs, 9 runs: off 412 hits,
  apex shifts only 409 (no gain), with the moves across 578 (WORSE). The last-moment dodge (R5)
  already does the stopped car better: a line chosen on arrival is wrong once the car is shoved,
  and a whole-corner move runs the line where it should not. Owner to say how to go on.
- PASSED + DEFAULT 11-07 (owner: "make those tweaks and then it's a pass", with ?lineback / ?onroad):
  ROUND 3 - ON THE TRACK the soft rejoin again (owner: the 8 deg return "correct[s] on track a bit
  aggressively to the racing line and cause[s] crashes ... softer when on track so they keep their
  natural line finding"); OFF IT the angle grows 3 deg a second off, 8 -> 14 deg ("the longer they
  are off the track the harder they try"). Longest trip 4-5 -> 3.6-3.8 s (20 AI, dry x2, rain);
  fields 2 x 24 races: incidents 117 = 117, passes 366 -> 398, contact 309 -> 311 s (seed noise:
  one set 65 vs 57, the other 52 vs 60). ?rejoinfast ROUND 2 (owner: "I think the return to track is too soft still";
  "they drive wide for the most the next straight"; "steering harder the further away ... a great
  idea"). The off-track-only 3.5 m cap is replaced by ONE rule: come back AT AN ANGLE, as a racer
  does - the cap aims the car 8 deg across its line, never more than the gap left (ai/rejoin.ts
  RETURN_ANGLE), on the track or off it. A cap growing with the gap (0.5 m a m) asked more turn than
  the grip has (full lock, lifting); 6 deg left 10 s trips on the grass; 10 deg cut back across the
  pack (7-10 spins, 58-62 km/h). 8 deg (real game, stock car oval, 20 AI, 3 runs): 68-72 km/h, 3-5
  spins, racing off the track 1.4-2.6 %, the longest trip 4-5 s; circuit fields incidents 54 ->
  49, contact 69 -> 59 s, passes 95 = 95. First-corner spins in the rain (owner): not reproduced -
  rain 0.8, 20 AI, diff 2: 0 spins at the first corner in 3 runs.
- PASSED + DEFAULT 11-07 (owner: "puddle rule seemed to work fine - that can pass"): ?wetrace - owner: "ai shouldn't avoid water / puddles tho, they seem to
  actively steer and slow to avoid? they should dodge at speed and remain racing, maybe ideally
  avoiding water if they can but without slowing too much"; "in rain they should look for dry
  lines forming / stay on the track even if covered in water, just a soft / attempted dodge of
  water is ok"; "keep it simple - simple rules to create complex behaviour". CAUSE (read): the
  racing line is made once at the start from a grip map that saw the puddles there (its surface
  bias is for dirt vs tarmac), so it went round them; the speed plan re-read the grip at every
  change of water and braked for each puddle on the line. RULE: standing water is not planned
  round - the line and the speed plan read the (damp) ground under a puddle (ai/line.ts lineMu);
  the driver's feel for grip handles the slip; the damp stays in, so the racing line (driven
  dry first) is the drying line; a puddle on a corner's line is a hazard like oil and glass - the
  corner line moves off it if a way is free (ai/cornerLine.ts). MEASURED (real game, Thruston,
  ?rain=0.8, 6 AI, 2 runs each): off, the AI never touched a puddle (0-0.8 % of their time);
  planning 0 / 30 / 60 / 100 % of a puddle's grip loss all gave 73-76 km/h and 3-8 % off the
  track (the rain's own) - so none (the simplest).
- PASSED + DEFAULT 11-07 (with ?rejoinfast): ?onroad (with ?lineback) - owner, with a photo of grooves worn in the
  grass of the stock car oval "after 1 lap", 21 cars: "still loads of cars driving wide". THE
  FULL GRID was the difference (tests had 6 AI). MEASURED in the REAL GAME (tools/scratch/
  _ovalfield.mjs: rolling start, player on autopilot, 20 AI, diff 2): AI off the track 5.8 % of
  the time (6 AI: 0.3 %), 19 % in the 10 s after the green, up to 25 m past the edge. Rule (owner
  OK): past the track's edge only round a car stopped or crawling (< half my speed) - a racing car
  is passed on the track or followed (ai/driverTraffic.ts offTrackOk). With ?lineback&onroad:
  3.5 % (peak 8.4 %, furthest ~10 m). STILL OPEN: the rest is the post-green CRUSH at the first
  bend - cars jam to ~8 m/s and some drift far off their target (a trace: target ~3 m off the
  line, the car 7 -> 17 m off, into the infield) and then recover slowly across the grass
  (spun / pointing the wrong way). tools/scratch/_wide.mjs ROLL=1 recreates it in node (TRACE=<car>,
  FREELOG=<reason>).
  ROUND 2 (owner 11-05: "still seems like ai is racing wide off the track on stock car ... full
  grid or not it shouldn't happen"; "they should get back to the track smoothly but quickly like a
  real racer"): photos (tools/scratch/_ovalshot.mjs) show the groove INSIDE the inner kerbs; the
  real-game log (_ovalfield.mjs OFFLOG=1: each off-track car's state) found (a) after a MISTAKE a
  car drove along the grass 5-11 m out for 10 s up to 29 m/s - the soft rejoin cap (0.7-1.2 m)
  barely closed it; (b) ?onroad let the field past the edge if a crawling car was ANYWHERE ahead
  (after a first-bend crash: everyone). Now ?rejoinfast: past the edge the rejoin cap is 3.5 m
  (ai/rejoin.ts REJOIN_OFF) - the look before pulling on still holds it for a car arriving; and
  ?onroad counts a crawling car only IN MY WAY (driverTraffic.ts MARGIN_WAY). MEASURED (real game,
  20 AI, "racing off the track" = past the edge above 10 m/s): plain 3.6 %, lineback+onroad 1.7 /
  3.8 %, + rejoinfast 1.2 / 1.0 %; longest trip on the grass 5.8 s plain, 6.4 / 16.2 s ->
  4.4 / 2.0 s. Fields: incidents 55 -> 56, passes 92 -> 95. Highway: weavecheck 0; pacesuite 0
  bad, racer contact 714 (lineback alone 58, plain 186) - FROM ?onroad (racers no longer use the
  verge round each other), traffic contact 2 - told the owner.
- PASSED + DEFAULT 11-07 (with ?rejoinfast): ?lineback - owner: "some ai seem to drive very wide around the outside
  of the track? especially noticeable on stockcar track"; "no going 10m wide seems wild".
  MEASURED (tools/scratch/_wide.mjs: a field on the stock car oval; share of the race off the
  line, why): a lone car is > 2 m off 2 % of the time, a field 14-33 %. Two causes: (1) the gap
  picker had nothing saying the racing line is quicker - round a pack it took the free line by
  the outside wall, then kept it (its commit bonus) while any car was in reading distance; (2) an
  attack round the outside aimed 1 m inside the far edge - 10-11 m off an inside line. Fix:
  every line the picker tries pays LINE_COST 3 a m off the racing line (ai/gapPick.ts
  placeCost), and an attack aims BESIDE the car attacked (ALONG_GAP + 0.3 m), no wider than
  that edge (ai/driverLane.ts attackAim). 4 seeds: by the wall (> 8 m) 2.8 -> 1.9 % of the time;
  2-4 m off goes up (racing side by side in an attack). Fields (4 tracks x 3 seeds): incidents
  57 -> 42, contact 48 -> 49 s, passes 87 -> 100. Highway: weavecheck 0; pacesuite 130.7 km/h,
  racer contact 186 -> 58, traffic 99 -> 51. TRIED, NOT kept: the gap picker going round only
  cars I close on (> 1 m/s slower) - the highway's racer contact 186 -> 1196.
- PASSED + DEFAULT 11-04 (owner: "pass both", with ?oneai / ?brakeread): ?hwshare (AI rework R8 stage 1, one AI; owner "ok") - the highway driver
  gets the circuit driver's reflexes: the foot that feathers wheelspin (ai/driverFoot.ts, now any
  driver) and the road read ahead by skill, 2.6 .. 3.8 s (was 3.2 for all; weaver.ts look).
  pacesuite (9 races): mean 129.2 -> 131.2 km/h, contacts / off-road the same, 0 bad; weavecheck
  45 scenarios: 0 hits, 0 spins either way. STAGE 2 (one steering law) TRIED 11-04, NOT kept -
  no single setting works on both: the highway's law with a speed-blended aim (heading < 20 m/s,
  course > 35) kept circuit laps as quick but highway races got 3x the racer contact (99 -> 305);
  the course aim everywhere kept the highway as it was but circuit fields got 28-68 % more
  incidents (Realish 113 -> 144, Real 103 -> 173). Patch kept: tools/scratch/_oneai-stage2.patch
  + _oneai-steerLaw.ts. Owner to say (one law needs more work, or the steering stays per road).
- PASSED + DEFAULT 11-04 (owner: "ok pass both"; formation starts "pass"): ?oneai (AI rework R8 stages 2-4, one AI; with ?hwshare). DONE ON THE FLIP: the weaver (ai/weaver*.ts, 790 lines) and game.start.drv deleted; driveOut moved to ai/driveOut.ts; the old car look (dodge.ts lookAhead 0.8 .. 2.1 s) replaced by the gap look (2.6 .. 3.8 s); switches hwshare / oneai / brakeread gone - the circuit
  driver drives the highway: the circuit's steering law (ai/steerLaw.ts), a line down the middle
  of the lanes made per road piece and smoothed (ai/roadLine.ts), and GAP SPOTTING for every
  driver (ai/gapPick.ts: lines across the room scored by free road ahead, read 2.6 .. 3.8 s by
  skill; round on the road first; boxed in -> late braking, 90 % planned). MEASURED: weavecheck
  45 scenarios 0 hits at diff 2 and 4 (the circuit driver alone: 29-30); pacesuite 9 races
  130.0 km/h (stage 1 131.2), 0 bad, 0 off-road; circuit fields (4 tracks x 3 seeds, diff 4)
  incidents 67 -> 29, contact 126 -> 45 s, passes 115 -> 101 (off runs vary 96-118). Tried and
  NOT kept (weavecheck repeats exactly: 13 -> 18 hits): more room with closing speed, a
  lane-changing traffic car's target lane, no swerving past a car alongside. On a pass: delete
  the weaver's steering / speed / lines (one system), the switch and the hwshare / oneai paths.
  HIGHWAY ROLLING START (owner 11-04 on the test: "rolling starts seem not to hold formation on
  highways"): the race driver ignored the hold and raced for its line before the green - cars
  strayed up to 5 m off their grid lanes and 9.6 m out of place (tools/scratch/_rollhw.mjs). Now
  the circuit's formation (ai/formation.ts) runs the highway too, read along the road: lane drift
  <= 0.08 m (the old highway AI 0.24), place slip <= 4.8 m (the same as before - 6 s is too short
  to settle every launch). On a pass also delete game.start.drv (the highway's old start driver).
  THEN (owner: "can we fix that"): one car ran 4.5 m into the next slot mid-launch - every car aimed
  at the pace from a standstill, so a driver with more power (traits.power) launched harder at the
  same throttle. Now the field keeps station on the POLE's own speed (the pole aims at the pace):
  closest pair 0.71 -> 3.3-3.5 m (old game 2.3-3.1), place slip <= 0.2 m; circuit rolling starts
  (_rollstart.mjs naffcar / stock-car) unchanged, closest 4.06 / 3.66 m (was 3.89 / 3.68).
- PASSED + DEFAULT 11-04 (owner: "ok pass both"): ?brakeread - owner: AI "crash into the back of me
  coming into a corner a little too often", "don't seem to be great at avoiding even on highest
  difficulty can we ramp that more", "ai should dodge here n over take". CAUSE (tools/scratch/
  _reartest.mjs: a careful lead - the bench driver, braking early as a careful player does - with 3
  AI behind): following assumed the car ahead slows as the AI itself would there (its own profile),
  so behind an early braker it arrived 4.3 m/s too fast with 0.93 brake on. Now each driver READS
  the car ahead's braking (its slowing, differenced over 0.1 s), half of it at skill 0 .. all of it
  at skill 1, and - only where there is no way round (sitting behind, or boxed in) - keeps a speed
  it can still match it by (ai/dodge.ts readBraking / matchSpeed); with a side free it still goes
  round. MEASURED rear test (3 tracks x diff 2/4 x 2 seeds): nose-tail touches 389 -> 200, hard
  (> 3 m/s) 6 -> 7 (those are swerves begun too late, not following); fields incidents 64 -> 48,
  contact 48 -> 37 s, passes 94 = 94; highway unchanged (weavecheck 0, pacesuite 0 bad).
- PASSED 11-04 (owner: "that seems way better pass both"), now the default, switches deleted:
  ?halfcar - racing's overlap rule (owner: "if a car
  has the lead (half a car) over another car they have the priority on racing line and the car
  behind even if it's side by side still yields to it"): half a car or more ahead keeps its line
  (no chopping across: it holds where it is if its line closes on the other); the car behind,
  its line across the leader, drops 0.5 m/s under it to tuck in behind; truly side by side as
  before (both keep 2.4 m, the inside gets the corner). Fields (4 tracks x 3 seeds, diff 4):
  incidents 62 -> 40, contact 50 -> 72 s, passes 119 -> 94 (noisy).
  ?rejoinlook - look before pulling on (owner: "make cars look before pulling onto the track"; "yes
  mirror check"): a car at / past the edge coming in by > 1 m holds its place on the edge until no
  car on the track arrives within 1.5 s (the gap picker's mirror) or sits alongside on the lines it
  would cross (ai/gapPick.ts rejoinClear). Fields: incidents 44 -> 49, contact 64 -> 42 s, passes
  122 -> 145 (noisy; rejoins are rare there). Highway with both: weavecheck 0 hits d2/d4;
  pacesuite 129.8 km/h, 0 bad, 0 off-road, rr 347 -> 186, rt 393 -> 99.
- AI ORDER (owner 11-04): R6 SKIPPED ("doesn't seem like an issue anymore"), R8 one AI
  DONE 11-04 (passed, default); NEXT R7 (a menu race on a random track, a chance of the highway) -
  ask before building. R4 part 2 (felt
  grip) not needed (measured); weak-driver OVERDRIVE declined - "only push up crashes", not unless
  the owner says. Always get permission before building. DEFAULT 11-04 (owner: "mark jump pass for now unless I see it
  again" - WATCH for it): markjump (owner: "a rim mark appeared after I reset my car / on soft
  surfaces like it shouldn't", a phone shot) - MEASURED (_resetmark.mjs, _aireset.mjs): the player's
  RESET draws nothing after (rims cleared, 0 stamps, 0 cells worn, also with two tyres on the rim);
  an AI RESET (game/ai.ts aiReset) stroked each wheel's mark from its old spot to its new one -
  36 m across the grass (39 stamps in 0.3 s after, 22 with the guard). marks.ts stampWheel: a
  wheel that moves > 3 m in a step starts a new mark (the wear's own guard, wear.ts). The brown
  square under a car that ran off on a rim is its DIG (rims wear soft ground 3x, passed 11-03).
- DEFAULT 11-04 (owner: "ok pass"): dodgefar (owner: "nudge up dodging? so drivers look and swerve slightly
  further ahead but still a gradient with skill"; "make them avoid lamppost too in case they end up
  off track") - cars read 0.8 (skill 0) .. 2.1 s (skill 1) ahead (was 0.6 .. 1.6), loose objects
  0.3 s further (ai/dodge.ts); standing lamp posts within 45 m join each AI's obstacles (game/ai.ts)
  and are steered round off the road too (driverTraffic.ts offRoadSkip). MEASURED: stopped car (9
  runs) 413 -> 346 hits; fields (6 seeds) Realish incidents 102 -> 85, Real 138 -> 115, passes
  228 -> 210 / 268 -> 219; lamps knocked down (15 AI x 90 s, Thruston + Brands + Castle Kum) 6 -> 3.
  Off-track dodging: round a car in the way the AI may use 0.8 m past the edge, 2.5 m round a
  stopped / slow one (driverTraffic.ts WIDE / WIDE_SLOW). NEXT (owner "yes"): one line choice per
  corner clear of everything (oil, glass, cones, tyres, stopped cars, posts), wide / just off the
  edge if needed, the fastest clear one, by skill.
- DEFAULT 11-04 (owner: "test passed"): ailook (owner: "the different way approach sounds like a good idea") -
  on arriving at a corner a driver checks the line it chose through it for fresh oil / glass (its
  middle and wheels) and takes the nearest earlier / later apex (b +-0.3, +-0.6) that misses it;
  a weak driver may not see it (half the time at skill 0); once a corner, a few dozen map reads.
  MEASURED (_oilline.mjs, 9 runs): on the oil 46.3 -> 36.6 s (Thruston 14.3 -> 8.0, Castle Kum
  13.8 -> 8.6, Brands 18.2 -> 20.0: no near line misses it there); off-road 17.2 -> 19.0 s. Tries up
  to +-1.2 ran Brands wide (2-3 -> 10-11 s off-road): kept to +-0.6. On the oil the AI already
  slows (its plan's grip) and its foot / slide control manage it (owner asked; felt grip needless).
- DEFAULT 11-04 (owner: "pass and yes please" - the next step wanted): ailines (owner: AI should not all follow one line; vary by corner and
  lap, pros consistent; "keep it computationally cheap") - ai/cornerLine.ts: through each corner
  a driver holds the racing line SHIFTED ALONG the track by b (late +, early -; 20 m at b = 1,
  tapering to the corner's ends); b = its habit for that corner (spread 0.15 skill 1 .. 0.9 skill
  0, a good driver leaning late for a car with power over grip) + a fresh draw each arrival (0.14
  .. 0.73). A sideways nudge was tried first: the road clamped it (the line is by the edge in,
  at the apex and out). Cost: a lookup + a cosine a step (the windows once per line). MEASURED
  (_lines.mjs ghosts, Thruston 6 x 5 laps): spread between drivers 15 m either side of the apex
  0.10 -> 0.26 m; lap to lap 0.05 m (skill 0.92) .. 0.12-0.25 m (weaker); laps +-0.2 s. Fields (6
  seeds): Mobile incidents 75 -> 72, Realish 116 -> 115.
  TRIED 11-04 and NOT kept (owner: "yes please" to both; tools/scratch/_oilline.mjs, _lines.mjs):
  (1) a line round FRESH OIL / GLASS (wear cells read along the line ahead, handed to the loose-
  object step-round): 4 versions, every one put the field on the oil MORE (9 runs 44.9 -> 62.8 s)
  - a cell at a time stepped onto the next cell, a circle round a long patch sent it across the
  road through it, a swerve judged on the swerved line let go into it; a different way needed
  (owner to say). The AI already SLOWS for oil on its line (its grip map). (2) THE NEXT CORNER (a
  late apex before a long straight, earlier before a short one): no change, +-0.1 s every driver
  on 3 circuits - the racing line is built from the whole lap and already allows for it.
- DEFAULT 11-04 (owner: "they seem to dodge better at harder
  difficulty to me so pass"): aidodge (AI rework R5; owner: skilled drivers avoid collisions more;
  "do improved dodging first or it's going to increase crashes") - MEASURED (_stopcar.mjs: a car
  stopped across the racing line past the tightest corner, 6 AI x 3 laps): 11-34 hits at 50-90
  km/h, the most skilled driver no better (4-14). Causes: a car was a POINT (~2.1 m kept from its
  centre); one 1.1 s look-ahead for all against a 2.5 m/s swerve; no braking to make the swerve;
  and the ATTACK logic picked the stopped car as a car to pass and drove into it at racing pace.
  Now (ai/dodge.ts): a car's real size across my path, 0.6 (skill 0) .. 1.6 s (skill 1) ahead,
  braking until the swerve fits, a stopped / crawling car never an attack or cover target. Hits
  Thruston 11 -> 10, Brands 34 -> 8, Castle Kum 32 -> 20; the skilled driver 0 / 1 / 1. Fields (6
  seeds): Realish incidents 103 -> 106, Real 113 -> 99 (noise both ways). NEXT (owner): lines by
  driver and corner (habits, a fresh choice per corner for traffic / hazards / the next corner,
  skill = consistency), CHEAP.
- DEFAULT 11-04 (owner: "both seems like pass"): aigrip (AI rework R4 part 1, A9 icy starts) - MEASURED
  (_icestart.mjs, Thruston, ice laid over the grid, 6 cars): the AI held full throttle - a muscle
  car's rears spun at 32 m/s at 0.3 m/s, 3-10 m in 10 s, still 9-13 s (reset after 3); then its
  slide FEEL (a slip angle, noise at a crawl) shut the throttle and DRIVE OUT reversed it on the
  ice. Now: the foot feathers GROSS spin (ai/driverFoot.ts: 2.5 m/s + 2 x (1 - skill) let through,
  or 25-60 % of road speed), the feel waits for 4 m/s, and drive-out and the game's stuck reset
  call a car going forwards and gaining 0.08 m/s TRYING. Muscle 5-14 m, hatches 14-33 m (stuck
  ones 1 -> 14, 0 -> 23); dry launches muscle 99-113 -> 107-122 m, hatch same; RX races (rally,
  Knobhill + Slidden, 3 seeds) same or 0.2-2 s faster. ROUND 2 (owner: "shouldn't ai especially
  more skilled ones realise the slip and feather the throttle? like players have to"): on GRIPPY
  ground the foot holds 12 % (skill 1) .. 37 % (skill 0) of road speed, loose still 25-60 %:
  muscle at Brands exit spin 2.9 -> 2.3 m/s (peak 9.9 -> 7.1), 76.9 -> 75.5 s a lap; Mobile
  driver 4.9 -> 2.9 m/s, Real 3.5 -> 1.9 (worse drivers spin more, react later - owner OK); RX
  races and icy starts the same. Part 2 (B3 felt grip) MEASURED 11-04
  (_feltgrip.mjs: a lone AI with its tyre grip x0.85 / x0.7 / x0.8 it does not know about) - no
  problem to fix: Thruston 46.8 -> 47.2 / 49.2 s, Brands 72 -> 73.5 s, never off, no spins (its
  slide / understeer feedback catches it); the grip it plans by is what is drawn (covers). ON HOLD
  - owner to discuss (weak drivers over-driving on purpose would be a behaviour choice, not a fix).
- DEFAULT 11-04 (owner: "both seems like pass"): puffroom (owner: "smoke dust and other things still seem to pop out /
  vanish sometimes? can we make that cost less / increase the budget?") - MEASURED Knobhill 60 s
  (_puffwatch, _fxpools): 5 AI never filled the 640 puff pool; 19 AI sat at 640 and cut 1796-3781
  puffs short, and filled the 400 crash chips (830 vanished ON SCREEN). Now (render/fxroom.ts):
  puffs 1600 and drawn for less (one transform a pass, the colour set on change, off-screen
  undrawn); chips 1200, a full pool drops the farthest chip, faded over 1 s if on screen. 19 AI:
  puffs cut short 0; chips vanishing on screen 830 -> 21. Draw ms at CPU x4: 49.3 -> 47.0 median,
  64.7 -> 53.1 p95 (cheaper with more on screen).
- DEFAULT 11-04 (owner: "okay pass"): aibands (owner: "ok" to: difficulty drives skill, risk and aggression
  together; the sliders out of the player's setup) - presets RISK 0.38 .. 0.5 .. 0.62 and
  AGGRESSION 0.40 .. 0.5 .. 0.60, Mobile .. Realish .. Real (ai/tune.ts); in a field a driver
  0.1 skill above the centre takes +0.03 risk (ai/traits.ts SKILL_RISK), the crash cost of risk
  still on the weak; AI DRIVERS only with ?dev (menu/setup.ts aiPanel). Fields 6 seeds: Mobile
  incidents 67 -> 70, passes 243 -> 256; Real 83 -> 94 (Naffcar 24 -> 46), passes 156 -> 150.
- WATCH (11-04, seen once in 4 menucheck runs, 844x390, the MENU DEMO car hatch-rwd stuck at
  v 0.0): "[car sim] car state went bad - recovered with a reset. Cause: vehicle: non-finite
  state [x] = NaN {vLong: NaN, vLat: NaN, slipF: NaN, slipR: 0, FzF: 6989.6}" x3. Not seen on
  the commit before nor on 3 reruns; the game recovered it. New - find the cause if it comes back.
- OWNER 11-04 on the AI DRIVERS sliders: "maybe I don't need the sliders, leave em for now and
  discuss how it works with me ... maybe I'll ask you to remove them as we don't need normal
  players having this control". Also: "worse drivers might take risks but not be able to
  control the car and crash; skilled drivers would take more risks maybe but control the car,
  crash less and overtake more" - to discuss (the presets move only SKILL today).
- DEFAULT 11-04 (owner: "ok pass"; the panel kept for now - owner: "leave em for now and
  discuss how it works with me ... maybe I'll ask you to remove them"): aisliders (AI rework R3 + K15; the owner's OK'd mockup, "leave it as
  is and let me test") - test setup AI DRIVERS > (menu/aidrivers.ts): the five difficulties as
  presets (CUSTOM once a dial moves), six field dials (ai/tune.ts: skill, spread, risk,
  aggression, defence, mistakes), the field's skill strip, RESET, BACK; remembered
  (carsim.aitune). Per driver (ai/traits.ts tunedTraits): RISK (persona + chance round the
  dial) -> braking grip K_BRAKE + 0.1 x (risk - 0.5), pace +3 % a unit, mistakes x (1 + 1.2 x
  (risk - 0.5) x (1 - skill)) - a risky weak driver crashes more, a skilled one hardly (owner:
  "higher skill drivers ... faster and more aggressive and still not crash too much"); SKILL ->
  pace +6 % a unit over the difficulty's centre, aggression +0.2 a unit, a weak driver's power
  down to 0.95 at skill 0 (owner: "keep it but not that extreme"). Presets alone ~ as before
  (fields 6 seeds: Realish incidents 88 -> 86, Real 78 -> 89, noise). "AI should try to avoid
  crashing, especially high skilled" -> R5.
- DEFAULT 11-04 (owner: "pass"): jokerflow (owner: "some cars still turn slow for jokers tho rather
  than flowing in / out naturally") - the joker branch was the lane's CENTRELINE glued to the
  line: R 19 m kink in (AI 85 -> 32 km/h), R 18-26 m out (34-41 km/h where the line runs 70-80),
  though Knobhill's lane is 12 m wide. Now its own minimum-curvature line in the road + lane, ends
  tangent (ai/branchline.ts), 50 m in / 60 m out to blend: tightest R ~36 m, in 92 -> 59 km/h,
  rejoin plan 43 -> 104 km/h. Joker lap cost (aijokercheck, 3 seeds): Knobhill +6.5 -> +3.2 s,
  Slidden +4.4 -> +2.0 s; gates still 1; Knobhill off-road 6.0 -> 4.6 s a race.
- OWNER 11-04: "Highway and circuit ai should be the same ai" - ONE driver (today: the circuit
  driver, ai/driverDrive.ts, and the highway's weaver, ai/weaver*.ts, behind one createAIDriver).
  Added to the AI plan as R8 - owner 11-04: "work in order" (last, after R7).
- DEFAULT 11-04 (owner: "ok pass"): aiweave (AI rework R2, the weave fix; ai/rejoin.ts) - no scripted
  wander; a car off its target and not making a move (dodge / attack / cover) rejoins SOFTLY
  (the steering's lateral error capped 1.2 m skill 0 .. 0.7 m skill 1); the bends ahead are
  taken for where the car really is and will be, never for its own mistake. MEASURED
  (_rejoin.mjs, lone car knocked 3 m aside at 6 places): distance lost Thruston 36.5 -> 10.1 m,
  Brands 28.9 -> 16.7; steer peaks 0.3-0.55 -> 0.06-0.44; swing past the line up to 1.9 m ->
  ~0 (one mid-corner knock at Brands 1.4 m). Lone laps same. Fields (12 seeds x 4 circuits):
  Mobile incidents 171 -> 143, contact 755 -> 609 s, passes 551 -> 425; Realish incidents 173
  -> 172, contact 501 -> 463 s, passes 367 -> 370; best laps same (Real not finished: the run
  was stopped for low memory). Field runs are NOT deterministic - use 12+ seeds.
- DEFAULT 11-04 (owner: "quiet bridge pass"): bhquiet - Brands Snatch's two road bridges carry no traffic (owner: the
  cars "vanish when off the bridge / looks fake"; render/props/bridges.ts prop.quiet).
- DEFAULT 11-04 (owner: "mostly good ... generally ok"; switches and old paths deleted;
  highway pacesuite with it: mean 125.2 -> 126.7 km/h, racer contact 383 -> 342, no wrecks):
  aireact (AI rework R1) - an AI thinks every 1/60 s (skill 1) .. 1/30 s
  (skill 0), staggered; pedals glide between thinks, the HANDS steer every step onto the line the
  last think chose (holding / gliding the steering lost 0.5-0.8 s a lap at Naffcar; hands: none).
  Lone car laps same; 4 circuits x 6 seeds x 3 difficulties: best laps within noise, contact /
  incidents / passes noise both ways. 20 AI, CPU x4 (_aiprof): thinking 3.3 -> 2.1 ms a step,
  sim 14.0 -> 12.3 ms a step. ?skillband (owner 11-04) - skill centred by difficulty, Mobile 0.3
  .. Realish 0.5 (default, unchanged) .. Real 0.7, spread by persona + chance (Mobile 0.04-0.72,
  Real 0.44-1.00); Mobile incidents 70 -> 91 (6 seeds), Real same (12 seeds). Owner 11-04: "maybe
  more skilled drivers can avoid collisions even more" -> R5 (dodging by skill). Tools:
  tools/scratch/_reactab.mjs (TOGGLE=, SEEDS=), _skills.mjs, _aiprof Q=.
- DEFAULT 11-03 (owner: pass; every switch and old path deleted, each proved against its tested
  switch - simhash SAME, menucheck, phone shots): REAL CARS (every car on its real counterpart,
  parody names, best-launch 0-100 in the garage); smokelinger, aidust, puffpool (smoke / dust no
  longer evicted early); jokerhint; pit garages solid all round; muscle tyres (fit by class AND
  rim; the Chevvy on Good Yeah Polyglass GT; Micky Tomson ET Streat, BF Goodwrench Radial T/A);
  Castle Kum's DUNFLOP footbridge; Brands Snatch's bridges (Hailwood Hill footbridge, two GP road
  bridges); THE PIXEL MENUS (the owner's logo + "A DRIVING SANDBOX", logo colours, pixel-art
  shaded buttons, ember = locked in, electric-blue blink on press, Silkscreen / Press Start 2P /
  VT323 with one set of digits, landscape a finger in from the notch); THE TEST GARAGE (main
  menu STORY / TEST MODE / SETTINGS; test setup names SELECTED CAR above GARAGE and keeps its
  choices; SELECT locks a car in; TRY + BUY (greyed) in the shops; stock + the tried difference
  in ember); up to 10 AI (a - / + ticker, ten liveries); K12 MUD (rain leaves packed dirt wet
  dirt, mud ploughs 0.35 / thick 0.9, mud tyres plough less, The Rough Patch mud + thick mud
  hills); RESET puts the car all four wheels on the road; BELLY drag (ground clearance in mud /
  sand / ruts, world/belly.ts); the tractor on FIRESTONED Field Luggers and 4WD like the real
  Fastrac.
- DEFAULT 11-03 late (owner: "no issues"): UP TO 20 AI (ai20: MAX_AI 20, twenty liveries),
  aifast (resting loose objects skipped, smoke skips far cars), aisafe (an AI reset mid-step no
  longer throws on joker tracks: _p null in stepAIJoker / recoverAI). Owner's phone (report):
  Thruston 20 AI ~3.5 min sim 2 / draw 2 ms a frame, 0.22 % slow; Knobhill 20 AI at night ~3.7
  min, 0.04 % slow, no reload. The ONE reload (Knobhill, before aisafe: the browser dropped the
  tab, a fresh page) did not come back; laptop at the phone's size (_memprobe) found no leak
  (canvases ~90 MB + JS 35 MB, flat). Owner waived simhash for this round; plain link checked
  with 20 AI, no page errors.
- THE AI REWORK design: docs/specs/ai-rework.md (rounds R0-R7) - owner OK 11-04; R0, R1, R2 done; R3 next (mockup first).
- DEFAULT 11-04 (owner: "Pass"; switches and old paths deleted): drycover - oil / glass / radiator drips never DRAWN
  on a dry track (render/glfield.ts draw skipped the whole field with no weather cover; the
  cells were there and slippery; leaks themselves fine: _leakwatch 4 radiators / 21 cars a min,
  resets mend them - owner: keep). rimsoft - a rim or hub (no tyre) laid tyre marks and
  ordinary wear on soft ground: now no mark, and it DIGS (owner: "degrade soft surfaces faster")
  3 passes a cell - _rimwear: 12 of 12 cells worn a grade vs tyres 5 of 14 (was 1 of 11).
  bushmark - the bush surface's long-grass mark stamped the marks layer OVER standing bushes
  (_bushshot: 676 -> 536 stamps). leafpop - a car BODY ploughing into a bush (owner: the
  body, not the wheels) throws leaf pixels: over the cars while high, then under (render only).
- NEXT (owner order 11-03; 11-03 late: "let's work on AI only"): 1 the AI REWORK (design first,
  agreed before building; GOAL: 20 cars in a race without performance issues, PHONE first, laptop
  too. MEASURED 11-03 late (_aiprof): NO 20-car jump - ~0.15 ms a car a physics step, linear; the
  17.5 ms was the catch-up loop on a flat-out laptop; see the design page); 2 the UPGRADE SYSTEM with the agreed garage
  (below); 3 SOUND (ask about every sound first); 4 STORY (its garage, money, BUY & FIT, "buy
  what you last tested" with tick / untick).
- OWNER IDEAS / WAITING (not ordered yet): SPARKS ON BARE RIMS (a wheel spinning on its rim
  throws sparks by its own speed, the normal spark look once it rolls); TRACK REALISM for every
  circuit (each against its real map + photos, a gap list and screenshots first - Brands
  Snatch's bridges done); CARS LOOK LIKE THEIR REAL COUNTERPARTS (next time we do vehicles or
  visuals); MORE VEHICLES (e.g. an M3 as its own car); SUSPENSION TRAVEL (with the suspension
  upgrade: bottoming out, and it takes clearance in mud - world/belly.ts).
- OWNER 11-03 late, AFTER THE AI: BRANDS SNATCH INDY AT REAL SCALE and at 3/4 scale (two test
  levels: the track surface to scale + AI to race, no full scenery; the circuits are 0.41-0.48 of
  real so their corners are tighter than real - "the full size might be too big still but who
  knows"; needs the world / tyre-mark layer bigger than the shared 520 m). CAR COLOURS: every
  vehicle gets a SECOND and maybe a THIRD colour, changeable in the garage paint (and the AI
  liveries use them, so a 20-car field all differ) - mockup first.
- THE AGREED GARAGE (owner 11-03, mockup "RAC3R Menu Redesign"; MENU REDESIGN just below): the menu
  look is DONE (default); the garage LAYOUT (upgrade bars heading each section, a stat opens its
  upgrade screen, TOUGHNESS, TRAVEL, the units chip) comes with the upgrade system; TEST garage
  TRY vs STORY garage BUY, test wear never reaches story, paint costs in story.

- MENU REDESIGN (owner 11-03, the agreed design; the look is DONE, the garage part comes with the
  upgrade system): LOGO = the owner's own image (pixel shard letters,
  burst, electric blue 3) with its sub line changed to "A DRIVING SANDBOX" in the same chunky
  pixel type. COLOURS = the logo's: near-black, ember red to orange for actions, burnt brown edges,
  electric blue (the 3) for selected / better. NO smooth gradients: buttons PIXEL-ART SHADED (flat
  middle for the words, light top-left bevel, dark bottom-right, 2 px checker dither between shades,
  a few highlight pixels). TYPE: headers / buttons Silkscreen + Press Start 2P (bigger: buttons
  17 px, titles 22 px); stats, numbers and small labels VT323 (18-21 px); ONE set of digits
  (EVERY number in the pixel header face Silkscreen - stat values too - so a 4 is always the
  same 4 and nothing sits off its line; owner 11-03). GARAGE: the upgradeable
  parts' level bars head the sections they apply to (Engine, Drivetrain, Suspension, Body,
  Quality; "also" where two parts move a stat); tap a stat or section -> its upgrade screen
  (levels, now vs that level, gains, price); TOUGHNESS (new, Body: how easily the car is hurt, per
  car from its real build - F1 easy, Volvo / tractor hard, realistic at both ends; measured from a
  50 km/h wall hit); TRAVEL (new: a suspension travel limit - bottoming out, owner: ok); UNITS one
  game-wide setting, a KM/H / MPH chip in the garage and the speedo tap. Every number measured.
- The plain link is the approved game. DEFAULT 10-24 / 10-25 (owner
  "all pass"; every switch and old path deleted, each proved SAME against the tested switch):
  highway street lights L4b + the solid grid; traffic seated when woken, the Sandbox puddles,
  meltwater, ice cracks (E); reversing lights; event lighting F; car lamps that flicker then
  settle by damage; wooden marshal huts that smash; hot brake glow (builds over ~3 hard stops,
  handbrake heats the rears, cold again on RESTART / RESET as the tyres); trees D part 1
  (trunk-only solid, canopies over the cars and dark at night, seasons, firs, weather snow).
  Earlier 10-24: A1-A13 fixes, grass G1, mud M1.
- TYPESCRIPT CONVERSION: DONE 11-03 (src/ is all TypeScript; Queue 2).
- ORDER (owner 10-25): 1 BUSHES (D part 2) - DEFAULT 10-25 (owner: pass); 2 car systems C
  (design + mockup approved 10-25; ROUND 1 - C1 + C2, metal on ground, stingers, highway
  hedges, sparks, crash sparks, flip ramp - DEFAULT 10-25 (owner: all pass); round 2
  C3-C5 DEFAULT 10-25 (owner: pass); C6 oil DEFAULT 10-25 (owner: all pass); C7 debris
  DEFAULT 10-26; C8 post hits, C9 armco dents, C10 open wheels DEFAULT 10-26 - C DONE);
  3 the wearcheck rewrite - DONE 10-26 (tools only, all OK).
  Then (owner to order): the driving ROOT
  FIX for real ABS (owner: "abs is needed to be fixed so yes"), AI rework B (design first),
  sound + settings G, Story + upgrades H, new levels (Dieatona), multiplayer I.
- BINNED 10-25 (owner: "park em : bin em"): the HUD text fix (branch experiment/hudtext - its
  remote delete needs the owner's OK in auto mode) and the GPU ground phase C. The 10-04 car
  feedback is out of date (owner): dropped.
- itch.io: build #2201136 (10-24, before the A fixes); push only when the owner says.
- TIDY-UP done 10-24: the hand-placed 'wet' covers staticCovers dropped are deleted from Test
  Track, Grass Track and Stock Car. The Sandbox (a test level) KEEPS its two sample puddles
  (owner; default 10-24).
- CI: `verify` is the gate for main; the `checks` job compares each push with its parent (a
  commit that changes behaviour on purpose fails it by design).
- The laptop has ~6 GB: ONE heavy browser tool at a time; a full renderhash runs in 4 parts.
- Refs (gitignored): rac3r-wt2/tools and rac3r-wt/tools hold .worldhash / .simhash /
  .renderhash saved on main be32466 (renderhash re-saved 10-24 in 4 parts).

## OWNER LIST 2026-11-01 (digested; ORDER AGREED: bugs round -> 1 DRIVING ROOT FIX -> 2 AI B)

[All passed (K9: the numbers with K10, the colours with the 11-07 car paint; K13's realism dials
passed 11-02, core/fixes.ts). Open leftovers, in TODO.md: K16 driver names; ideas K14, K19, K20.]

Owner 11-01: "focus on 1 (driving root fix, real ABS) and then 2 (AI rework B)". Code checked for
each bug below (suspect = read in the code, not yet reproduced; every fix reproduced first).

BUGS (S-M each; ONE test round before the root fix - owner 11-01: OK)
- K1 [DEFAULT 11-02, owner: pass] WET TRAILS ON DRY-LOOKING TARMAC (after snow / ice, or damp with no rain). CAUSE (code):
  world/wet.ts buildDamp gives any hard ground the wet mark from dampness 0.3 up; damp lasts
  after the rain stops and meltwater sets it to 0.88-1.0 (coverfield.ts setMeltSoak). OWNER
  RULE: a wet trail only in a PUDDLE or while it is RAINING; elsewhere normal rubber marks.
  Grip of damp ground unchanged (look only). S. OWNER 11-01: only HEAVY rain lays trails on
  damp ground; light rain / drizzle: only puddles. BUILT ?heavywet=1 (marks.ts markOf, rain
  0.7+): soaked track, no rain / light 0.45 / heavy 1 - trail share 1/1/1 off, 0/0/1 on.
  RAIN AND TYRES (owner asked): yes - wet ground cools tyres (damp coolK up to 0.18, a puddle
  0.20, physics/tyreheat.ts groundCool); falling rain has no extra term. No change unless asked.
- K2 [DEFAULT 11-02, owner: pass] MENU RACE: the camera car never resets for damage. CAUSE (code): game/sim.ts demoInput
  resets it only when stopped 3 s or 30 m astray, and without a repair; the menu's AI rivals
  already use the race rule (game/ai.ts stepAIInjury). Fix: the camera car uses that same rule
  (one system). S. BUILT ?menureset=1 (game/sim.ts demoInput): wrecked -> reset + mended.
- K3 AI SLOW DOWN AND WEAVE (Thruston and others; the menu race runs on Thruston). LEADS:
  Thruston's racing line has a seam (a 1.385 m segment and a turn spike at its last point,
  tools/scratch/_lineseam.mjs, 10-24); the off-line corner slow-down (ai/driverDrive.ts: a car
  inside the line slows by sqrt((R - x) / R)) and the scripted wander. Reproduce on every
  circuit, fix the cause; anything rooted in line-following goes into B. S-M.
  FOUND 11-02 (owner: check the line / subtrack for sharp awkward turns and objects;
  tools/scratch/_lineaudit.mjs, _seamdrive.mjs): (1) LAP SEAM - subtrack.ts resamplePath
  leaves a stub last segment (lap not a multiple of 1.5 m: Killder 0.07 m, Sweaty Lamb 0.44,
  Castle Kum 0.46, Slidden 0.83, Thruston 1.39); line.ts smoothLine assumes even spacing and
  kinks the line there (R 0.6 m Killder): a lone AI brakes 11 -> 5 m/s at Killder's line,
  28.5 -> 24 at Castle Kum's (target 50 just past it). (2) CENTRELINE KINKS the 8 m-arc rMin
  check misses: Thruston 222 m (R 7 in a 46 m bend), Brands Indy 271 m; line kinks Castle Kum
  583, Knobhill 739, Test Track 679 / 724. (3) OBJECTS: none on any racing line; cones /
  tyre stacks 1.6-2.6 m off it (Test Track, Sandbox, Sweaty Lamb 558-591 m) count only for a
  car off its line. PLAN (asked): even resample (step = lap / round(lap / 1.5)) + a short-arc
  kink pass in traceTrack, behind a switch, then re-audit and a field run.
  DEFAULT 11-02 (owner: "evenlap pass"). BUILT ?evenlap=1 (world/subtrack.ts resampleEven + maskKinks: 3 m-arc R < 30 and < 0.6 x
  the 8 m R; read as core/fixes.ts loads - the circuits trace at import): audit 0 kinks / seams
  on all 8 traced circuits; a lone AI over the line Killder 6.1 -> 17.4 m/s, Castle Kum 24.3 ->
  31.8. 5-AI field swings off the line a lap (noisy, cars on cars): Thruston 5.6 -> 4.5, Castle
  Cum 7.2 -> 8.3. OVALS (owner: weaves before the start / finish): no seam or kink (built from
  apexes, not traced); a lone AI holds its line (no reversals); field swings ~1-2 a lap, 3/4
  round other cars, spread round the lap, not at the line (_ovalswing.mjs); the rolling start
  holds columns within 1 m. NOTE for B: Naffcar has no racecraft corners (bends R 85 > CORNER_R
  70): tow passes only.
- K4 [DEFAULT 11-02, owner: pass] TYRE MARKS FADE IN RANDOM SQUARE CHUNKS. CAUSE (code): marks.ts fadeBlocks halves one
  hashed eighth-by-eighth block of the marks layer every 0.5 s - blocks, not age. WANTED: oldest
  first, newest last, no patches. Plan: each mark remembers when it was laid and fades by its
  age (same ~2-3 min life); design + cost measured first. M. OWNER 11-01: oldest first, SMALL
  bits at a time (not the big panels), same life. BUILT ?markage=1 (marks.ts fadeAged: 16 px
  cells ~3.8 m, newest mark's age; fade from 90 s, 5 steps of 12 s): skid A at 0 s, B at 60 s -
  A 60/22/0 % at 90/120/150 s while B stays 100 %, then B; cost 0.28 ms a game second.
  ROUND 2 (owner 11-02: "better but still a bit chunky"): 8 px cells (~1.9 m), 16 steps of 15 %
  every 4 s from 90 s (gone ~2.6 min): A 85/62/38/28/17/12/0 % every 10 s; 1.1 ms a game second.
- K5 [DEFAULT 11-02, owner: pass] TREES AT NIGHT: a lighter edge round the canopy. Suspects: render/light.ts puts the dark
  back over each canopy as one square (render/trees.ts traceCanopies) while the drawn canopy is
  offset squares + a shadow offset down-right, and the light map's scaling softens the edge.
  Night photo first, fix the cause. S. CAUSE: the two fills' part-covered edge px came out
  less dark than both (rim 154 vs grass 131, canopy 69). BUILT ?treenight=1: the canopy squares
  on whole light-map px (render/trees.ts) - edge now 131 -> 98 -> 69, no rim.
- K6 [DEFAULT 11-02, owner: pass] HIGHWAY: snow the AI drove over ahead (off screen) is fresh again when you get there.
  SUSPECT (code): world/wear.ts pruneWear (each highway rebuild) drops any cell whose ground
  layers no longer equal cell.orig - weather snow comes from the cover field, not layersAt, so
  AI-made cells may be dropped as "changed". Reproduce, then fix at the cause. S-M. CAUSE
  CONFIRMED: getCell keeps the ground UNDER a field cover as orig, the prune compared the cover:
  every cell under weather snow / water went at each rebuild. BUILT ?hwsnow=1 (wear.ts
  groundOrig): snow highway, 3 AI - cells 410 -> 151 in 5 s off; grow 40 -> 1266 on.
- K7 [DEFAULT 11-02, owner: pass] A LOST WHEEL can still leak, burst, go to the rim and wear. CAUSE (code): only
  openwheel.ts and tyreheat.ts check car.wheelOff; tyrepressure.ts, punctures.ts, tyrewear.ts,
  metalscrape.ts (rim), bushes / debris / stingers do not. OWNER: a hub may spark on hard
  ground; nothing else can happen to a wheel that is gone; the car still takes damage. S. BUILT
  ?wheelgone=1 (world/wheels.ts wheelGone at tyrepressure / tyrewear / metalscrape / marks /
  HUD): wheel off + burst asked, 20 s - off: leaks, wears; on: full, no wear, hub sparks.

FEATURES
- K8 [DEFAULT 11-02, owner: pass] MENU RACE camera car = the player's car (the garage choice / last used), not the fixed
  hatch-rwd (main.ts DEMO_CAR). Its paint / number too. S. BUILT ?menucar=1 (menuflow.js
  enterMenu: profile.active + its livery).
- K9 AI CARS get their race NUMBER painted on (the garage's paint + number system) and brighter,
  more varied colours (look change: mockup first). S-M.
- K10 [DEFAULT 11-02, owner: pass] RANDOM AI NUMBERS (not 1, 2, 3 ...): unique per event, never the player's, the same on the
  car and on the scoreboard / results. S. OWNER 11-01: a driver KEEPS their number across
  events (Story); TEST MODE deals random numbers each event. BUILT ?ainumbers=1 (grid.js
  aiNumbers; also K9's painted number - spec.num): 6 deals all unique, never your #7.
- K11 [DEFAULT 11-03: up to 10 AI, a ticker; 20 is the AI rework goal] UP TO 10 AI: setAI caps at 5 (main.ts). Measure first: AI ms per car (laptop profile) and a
  phone ?report=1 race at 10; grid slots on the shortest tracks. M. Owner to decide on numbers.

- K16 DRIVER NAMES: every AI racer gets a name (parody puns, the NOTES rule), shown with the
  number on the scoreboard / results; the PLAYER can set their own name in settings, with the
  usual safeguarding (no swearing, slurs or racism; a word filter that also catches spaced /
  leetspeak spellings). Where it shows and where the setting lives (no SETTINGS screen yet - G):
  proposal / mockup first. S-M.

- K17 [DEFAULT 11-02, owner: pass] HUD FLASHES "like crazy" driving off the track (owner 11-02, new). Not reproduced on the
  laptop at first. Owner: test link only, after damage, off road. FIXED in ?wheelgone: with a
  wheel off marks.ts lists 3 wheels, particles.ts picked wheels[rand*4] -> undefined.spray threw
  every few frames on loose ground, the frame died before the HUD (tools/scratch/_hudflash2.mjs:
  3 flashes + page errors -> 0). Spray now picks from the list's length.
- K18 MENU RACE ON A RANDOM TRACK each time, or the last track raced - highway levels too
  (owner 11-02). Today fixed to Thruston (main.ts DEMO_LEVEL); the highway needs its own AI
  (weaver / hwFlow) and the camera car's driver there. M. Which: random, last, or a mix - ask.
- K19 STORMS + LIGHTNING (owner idea 11-02): a weather kind above heavy rain - flashes lighting
  the night layer for a frame or two, darker sky, gusts (rain angle), thunder later (sounds: ask
  first). Design + Safari cost first. M.
- K20 HEAT SHIMMER, subtle (owner idea 11-02): hot / superhot days, a faint wobble over hot
  tarmac in the distance. Needs a per-frame screen distortion - a WebGL pass or a cheap 2D
  approximation; measure the phone cost first (Safari holds frames). M, maybe L.

FOLDED INTO 1 - THE DRIVING ROOT FIX (wheel spin as real state; plan first, then build)
- DEFAULT 11-02 (owner: "pass"; old law, ABS cap and switch deleted, simhash SAME against main
  c47623c with ?wheelspin=1). BUILT ?wheelspin=1 (11-02, owner: "ok"; physics/wheelspin.ts): each axle's wheel speed is state
  (engine, brakes, tyre; 4 substeps, implicit), ONE combined slip law (kappa / alpha over their
  peaks -> the lateral curve's shape; pure cornering = the old curve), ABS that dumps / snaps /
  creeps (rear on its whole slip: EBD), AWD centre coupling, rev limiter + revs off the driven
  wheels. tools/scratch/_rootbench.mjs, all 19 cars, off -> on: ABS pulses 0 -> 9-18 a s; swerve
  under full ABS (0.05 lock) 0.1 -> 3.5-9.7 m, body slip 1-3 deg, locked 0-0.3 m; ABS stop 2-5 %
  shorter than locked (was = locked); launch / top within ~10 % (AWD mud same after the
  coupling); judder (max accel step) 3-12 -> 1-5; hbcheck means within 6 deg, same BACK count;
  lone AI laps within 0.5 s; +1.2 us a car step. OPEN for the owner: threshold braking still no
  better than locking (the roster's brake bias 0.82 front locks the front first - K13); light
  cars slide more braking hard into a turn (0.2 lock: Mini 44 deg body slip); ABS marks faint
  dashes (6 % of a stop past 2.2 m/s slip). carstats re-measured and committed 11-02 (owner OK).
- Real ABS (A10): pulsing, staggered marks, steering kept, shorter stops than locked.
- K12 [DEFAULT 11-03, owner: pass - see Where we are] MUD HILLS: some cars barely climb rallycross hills; stopped / reset in wet mud they cannot
  pull away. Measure each car's climb and launch on wet mud vs real figures; with real wheel
  spin, traction on loose ground comes from the tyre law, not a patch.
- K13 GRIP / SPEED / TORQUE / STEERING REALISM: a measured balance pass against real figures
  (0-100, braking g, cornering g, top speed per car); drifting a little is OK but the OWNER
  TUNES how far (a table of the measured gaps first, owner picks).
  MEASURED 11-02 (tools/scratch/_k13.mjs brakes + grip at 60 / 150, _k13b.mjs power / circle;
  table sent to the owner): road cars corner 1.33-1.57 g (real 0.8-1.1); several engines far
  above real (muscle 1653 hp vs ~450, Naffcar 2438 vs ~670, tractor 1441 vs ~350, Lambo 1078 vs
  610), top speed held by extra drag; front brake share 0.70-0.86 makes the best pedal = locked
  (at 0.65: 1-9 m shorter, single-seaters 35 -> 26 m, threshold braking pays); a locked stop
  only ~4 % longer than ABS (real 15-30 %); top speeds mostly within 10 %; turning circles 7-10 m
  (real 10-12). Six dials offered (A keep / B halfway / C real): brake balance, locked grip,
  tyre grip, power, top speed, turning circle; my picks C, C, B, C outliers, follows, A. Each
  picked dial to be built as a numeric test switch (0 = now, 1 = real) for the owner to tune.
  BUILT 11-02 (realism.ts; all off simhash SAME). At 1 / 1 / 0.5 / 1: locked stop ~20 % longer
  than ABS (was 4 %), ABS 32-41 m, road cars 1.1-1.3 g, hatch 0-100 6.8 s, muscle 5.3, Mini 9.9,
  Lambo top 344; brakecheck BACK 12 -> 5 (Naffcar / F1 rotate more, none backwards);
  aidrivecheck pro laps 8-14 % slower, no time off the road (Naffcar was off 2 s before).
  The muscle car still tops out at 205 (its gearing; real 250).
- K14 LOOSE-GROUND SIDE GRIP (owner idea): turning / drifting on gravel and sand (dirt a bit)
  builds a berm of loose stuff against the tyre's sidewall - lateral grip that grows with the
  slide instead of pure sliding. To DISCUSS: a slip-dependent "plough" side force (the surfaces
  already carry plough / rough), scaled by surface and depth (dig.ts dents).

FOLDED INTO 2 - AI REWORK B (design agreed first)
- K15 TEST MODE AI SLIDERS: one per behaviour axis - skill, risk, pace, line precision, mistake
  (crash) chance, aggression, defence, anything else the AI uses. OWNER: a slider raises the whole
  field's chance but a better driver keeps a lower one (slider x the driver's own multiplier) -
  how it works now and what is best to be discussed with the owner first.
  HOW IT WORKS NOW (ai/traits.ts): a difficulty is the field's centre (pace, lineQ, wander,
  mistake, slip); each AI gets a personality (quick / steady / aggressive / defensive / balanced)
  and a skill 0-1 that scales wander, mistakes and slip (x1.4 at skill 0 .. x0.6 at skill 1) and
  nudges lineQ and precision. Wander is a SCRIPTED sine drift off the line, and lineQ pulls the
  target towards the track's middle - deviation is drawn, not earned.
  OWNER OBSERVATION: off the line the AI slows to get back on it. WANTED: go fast, follow the
  line SOFTLY from wherever they are; deviation only as a RESULT (low skill, mis-braking, too
  fast, a crash, a less than optimal line) - emergent behaviour from simple rules. Fits B1-B3.
  OWNER 11-01: KEEP what we have, adjust it - NOT a total rebuild. Each racer may have its own
  idea of the ideal line, and it may change to overtake, to block, or for the surface.

## Queue (the owner orders it)

[All done. Tech debt left, in TODO.md: the two Surface types, JokerRule.estCost, carstats, the
thick mud edge lines (the joker hint was fixed by jokerhint, passed 11-03).]

ORDER (owner 10-24): 4 mud M1, 5 grass G1, 3 HUD text fix, 6 highway lamps, THEN the TypeScript
conversion (2). Anything new is written in TypeScript; a .js file a feature changes substantially
is converted first in its own commit, proved SAME, then changed (owner: "1.a is ok").

2. TYPESCRIPT CONVERSION (owner: approved; "wait until I say I'm about to sleep, then do as much
   as you can over night"; after the clean-up, so no dead code is converted): the 57 remaining
   .js files (~14k lines), converted in place with types, proved SAME (worldhash, simhash,
   renderhash) batch by batch: 1 small leaf files (testlist, menu style / widgets, cone
   constants, presets, profile, state), 2 cones, 3 HUD, 4 menus, 5 highway, 6 game flow (loop,
   sim, session, ai, menuflow, controls, rules, order, grid), 7 top level (main, audio, guide,
   stagegen, marks, input, damage, roll, carstats, raceflow, contact, tune). New modules are .ts
   already (NOTES).
   OVERNIGHT 11-02/03 (owner: "work thru as much type script conversion as possible"): DONE and on
   main, each batch proved against main 10a3f89 (simhash SAME, worldhash SAME, renderhash SAME on
   test-track / knobhill / highway where it draws; menucheck / uicheck / inputcheck / garage
   where it applies): batch 1 (13 leaf files), 2 cones (6), 3 HUD (7), 4 menus (4), 5b input,
   roll, raceflow, 5c audio, guide, carstats (the generator writes typed TS), marks, the
   highway (7) - 44 files.
   11-03: marks, stagegen, then the GAME FLOW (state, grid, controls, rules, order, ai, loop,
   menuflow, session, sim) + main.ts - DONE: src/ is all TypeScript (no .js left). game/state.ts
   types the Game and the shared variables; proved simhash SAME, worldhash SAME, renderhash SAME
   (test-track / knobhill / highway), menucheck / inputcheck / settingscheck / uicheck /
   bundlecheck ok. One system on the way: one tape Streamer type (vehicle.ts; was three).
   LEFT for the types (not behaviour): two Surface types (cars.ts, world/types.ts) and the
   renderer's / HUD's car shapes are narrower than the traffic's and the highway flow's - loop.ts
   hands them the game with a cast. One car type later.
   FOUND on the way (behaviour kept, for the owner): the joker turn-off hint on the lap panel
   never shows (hud/laps.ts: no joker arrow carries its track distance d); JokerRule.estCost is
   read but never set (an unfinished car's joker always costs 5 s); carstats are a little stale
   (a re-measure moves 6 numbers by 0.1 since the 11-03 physics passes).
3. HUD TEXT FIX - BINNED 10-25 (owner). Measured 10-24: no clear gain on the laptop (bitmap
   stamps slower, the font set once within noise).
4. MUD M1 - DONE, the default 10-24 (world/levelmud.ts, fieldblocks.ts): mud thickens only
   damp (dig.ts wearHolds; 6 dry passes: 0/100 thicken, was 100/100); a level's own mud and thick
   mud get wear cells at an event's start and dry as worn mud does, in patches by the water
   catch; each piece (zone, patch, lane, road sector) steps when all its cells have, which takes
   its sub-cell edge with it; a speck with no cell centre dries on its own timer; pieces put back
   at the next start. Every circuit level dries fully (20 C: ~8 min). Cost: none measured
   (framecheck sandbox alternating on / off: same tiles and frames). OPEN: the HIGHWAY's ploughed
   fields need up to ~15 000 cells loaded (6 fields, 3.4 ha; tools/scratch/_hwplough.mjs) -
   per-cell drying there costs every rebuild (pruneWear walks the cells) and every tile paint
   (render/ground/wear.ts walks the cells); options to the owner. Thick mud road stretches keep
   their white edge lines (road.ts strokeRibbonEdge omits dirt / mud / grass, not thick mud).
   Round 2 (owner 10-24): a piece counts only cells of its own surface (the bowling alley's mud
   lane waited on the thick mud lane next to it: edges 458 s -> 207 s at 30 C) and steps at
   90 % of its cells; worn DIRT goes to mud by a chance falling with heat (25 % at 10 C -> 3 %
   at 40 C) and to gravel by one rising with heat (0 at 25 C -> 25 % at 45 C), damp ground
   towards always mud (dig.ts wornDirtTo); drying mud makes the AI read the grip again.
   APPROVED 10-24 (owner: "all pass", highway too) and the DEFAULT: the switch, the old 25 %
   dry-dirt rule, the HOT weather-kind bake (wet.ts wornTo) and the fixed drying need DELETED.
   Round 3: the HIGHWAY's ploughed fields dry in random blocks (world/fieldblocks.ts: a seeded
   random split, 8-24 blocks a field, each its own timer; zoneAt looks inside a field only):
   a field streams in as dry as the dry spell so far (rain resets it), a dried block drives as
   dirt and is drawn paler (art.ts ploughDry, one GPU patch over the field). Highway 12 km at
   40 C: rebuilds 1.8 ms mean on and off; 412 dried-block samples all drive as dirt.
5. GRASS G1 (approved): short grass told apart from grass (identical today: same art, mu 0.47) -
   a lighter, drier mown look, tighter stripes, no blades, dirt patches ~4 -> 10 % (own random
   stream: existing patches unchanged), mu 0.46, peak a touch earlier, ~20 % less drag; grass
   gets a sparse fine blade layer. Photos first, behind its own switch. DEFAULT (owner: pass,
   10-24): short grass a pale striped lawn (owner: "not different enough" -> option A: base
   #a8bc70, 2.5 m stripes, a dry fleck; extra dirt 6 % on its own stream, blend.ts; mu 0.46,
   peakK 1.15, rough 0.011); grass a sparse layer of fine blades (_grassshots.mjs).
6. HIGHWAY LAMPS L4b (owner: "yes I want them"; street lights ALTERNATING sides, not paired):
   lamps streamed with the road (spawn ahead, cull behind, like highway/litter.ts) and a spatial
   grid for the clamp (solidClamp walks every lamp per car per step: fine at ~30 a level, not at
   hundreds). DEFAULT (owner: pass, 10-24; the ?hwlamps switch deleted):
   highway/roadlamps.ts lays one street light every 34 m on alternating sides (each side every
   68 m), 2.5 m off the edge, arm over the edge (the circuits' lamp); a spot not clear (side road
   on the left, slip / bridge / river keep-outs, gantry legs, signs) is left dark. ~55 loaded at
   once; same damage / pools / glows as every lamp. MEASURED (_hwlamps.mjs, 3-4 km per road
   type): gaps 32-36 m, 68 m where one is skipped; 0 posts within 1 m of a solid or 0.5 m of a
   barrier. The SOLID GRID (world/solidgrid.ts, core/cellgrid.ts - the cover index and bump grid
   moved onto the same helper) is ON (identical answers): the highway's solidClamp 4.3 ->
   0.3 us a car-step with ~250 solids, lamps included.

## OWNER LIST 2026-10-24 (digested; ORDER AGREED 10-24 - answers folded in below)

[A-F done. G sound + settings, H upgrades, I multiplayer moved to TODO.md OPEN 3d; Q9's car
mud / dust and wet sheen are small items there.]

Sizes S / M / L / XL. "Exists" = already in the game, so the item extends it (one system).

A. FIXES AND CHECKS (S-M each; first, they change what is already there)
- A1 Light at dawn / dusk snaps in: blend smoothly through sunrise / sunset colours
  (world/daylight.ts); weather changes gradual too. S-M. DEFAULT (owner: all pass) (10-24): CAUSE - under
  cloud / rain the dark's colour switched from blue-black to the sunset / sunrise colour in one
  step at the golden hour's edge (heavy rain: 26/255 of overlay in one frame; clear: hidden by
  darkness 0). Now blended (< 1/255 a real s in any weather), cloud mutes the glow; rain / snow
  ease in two stages (a shower 0.03 at 2 s, was 0.125). Probes: _skysnap.mjs, _rainease.mjs.
- A2 Head / tail lights shine through bridges: the night layer's beams are cut under decks
  (glow at the edge, never through). S-M. DEFAULT (owner: all pass) (10-24): render/lightdecks.ts; the
  cars' beams / glows rubbed out, the dark put back over bridge / footbridge decks, then the
  lamps' pools (above) - order unchanged with no deck on screen. Gantries (open trusses) pass.
- A3 Rolling / grid starts: cars (the player too) weave oddly, crash before the race starts or
  start off their slot - find the cause (session.js grid / rolling start). S-M. DEFAULT
  (owner: all pass) (10-24): CAUSE - the circuit AI ignored "hold station" (only the highway's used
  it): each AI raced its own line capped at the pace; the player's car was driven to the
  centreline. MEASURED (_rollstart.mjs, both ovals, 5 AI): contact before the green in every run
  (-1.5 m box gap), cars 5 m off their column -> none in 4 runs, closest 3.6 m, all within 1 m
  of their column. ai/formation.ts: one scripted driver per car along its grid column, closing
  on its slot behind the pole. Standing starts were already held (brakes, no steer).
- A4 AI wiggle near the start / finish on the oval and stock car: likely the racing line's seam
  where the lap closes (ai/line.ts). S. MEASURED 10-24: NOT the seam (the ovals' lines are
  smooth where the lap closes; a lone AI never reverses steer there); after lap 1 the line zone
  is no different from the far side (Naffcar swing 3.1 vs 3.7 m, stock car 6.1 vs 6.8 m) - the
  wiggle was the rolling start's release: A3. (Thruston's line HAS a small seam: a 1.385 m
  segment and a turn spike at the last point - _lineseam.mjs; not reported, harmless so far.)
- A5 Mont Brakefade's corner ice does not melt (a generated stage's ice covers, stagegen.ts) - and
  owner: weather only, no level-drawn snow / ice / packed snow (scenery water stays). Check one
  system (the cover field). Snow-themed stages then need the weather to be snowy: PROPOSED their
  theme biases the weather odds instead. M. DEFAULT (owner: all pass) (10-24): race tracks and stages
  lose drawn snow / ice (puddles already went with the weather); test levels keep their samples
  (owner); snow stages: road from the seed (tarmac / gravel / dirt, world/stageweather.ts) on
  grass, snow x4 likelier, air -5 C, snow lying deep when cold; every stage layout identical
  (_stagelayout.mjs); scenery water (the forest ford, highway rivers) never dries, can freeze.
- A6 Rain too slippery: damp ground a small grip loss, puddles the real one (less for wet tyres,
  as now); fewer, smaller puddles; water evaporates slowly even in rain. Measure before / after.
  S-M. DEFAULT (owner: all pass) (10-24): MEASURED before: damp tarmac x tyre wet factor left soft
  track tyres 51 % of dry grip; Castle Kum soaked +15-22 % lap time; heavy rain flooded 98 % of
  the race surface. Now damp takes 40 % of the loss (soft tyres 80 %; laps +5-7 %, rain tyres
  still fastest), water rises to a ceiling by rain (heavy 22 %, light 9 % of the surface),
  evaporates at 1/5 rate while raining. Probes: _rainlap.mjs, _coverfield.mjs (RAINGRIP=1).
- A7 Wear faster under wheelspin / locked brakes on EVERY surface (exists for some: slidewear);
  rolling at the normal rate - check each surface's path. S. CHECKED 10-24, no change: every
  surface wears through passCell and a wheel slipping > 4 m/s counts twice (locked 81-93 % of a
  stop, handbrake 100 %, wheelspin the spinning ~30 % of a launch; rolling normal); tarmac /
  concrete have nothing to wear to (_spinwear.mjs). Owner: keep x2. CLOSED.
- A8 Handbrake / harsh braking / sliding heat the rear tyres a little (tyre heat exists). S.
  DEFAULT (owner: all pass) (10-24): a locked axle's slide work x2 into its tyres (it saturated):
  straight handbrake 1.5 s from 54 km/h rears +4.5 -> +9.1 C, fronts +0.6 (= rolling); a
  handbrake TURN fronts +4.8 = cornering work (owner: fronts heat only by turning - they do).
  Hard stops are ABS-capped (not "locked"): fronts +5.5 C already.
- A9 AI on icy starts cannot pull away and get reset: part of B (a traction-limited launch; the
  reset tells "trying, wheels spinning" from "stuck"). S.
- A10 ABS does not behave like real ABS: today it is an ideal limiter (physics/tyres.ts ABS_K caps
  each axle just under grip) - it never pulses, so no staggered marks. Real ABS needs the wheel
  spin speed as real state = the DRIVING "ROOT FIX" below (L, ask first). Then: pulsing,
  staggered marks, steering kept, shorter stops than locked.
- A11 HIGHWAY: PULLING AWAY shows sometimes when you are NOT in first place (owner 10-24). Its
  rule (ai/hwFlow.ts dueKind) is "every rival behind you and off screen"; suspects: a running
  clock surviving GRACE (2 s) after you are passed, a rival missing from the list (wrecked /
  reset), the road distance sOf. Reproduce first, then fix the cause. S. DEFAULT (owner: test
  pass, 10-24):
  CAUSE (scripted, tools/scratch/_pullaway.mjs): a rival with no road frame - reset (one step)
  or off the road - read as -Infinity, behind you; and the 2 s GRACE (meant for CATCH THEM at
  the screen edge) kept PULLING AWAY up after a rival passed. PULLING AWAY while not first:
  passed 2 s, rival crashed ahead 3.25 s, rival reset ahead 2 s -> 0 in all; leading as before.
- A12 TRAFFIC (and maybe the AI everywhere) glitches into a lane: changes lane / shuffles
  sideways into it (owner 10-24). Reproduce and find the cause (highway traffic lane following;
  then check the circuit AI for the same). S-M. DEFAULT (owner: test pass, 10-24): CAUSE (_laneshuffle.mjs, traffic 1.5,
  180 s, undamaged cars): a traffic car handed back from driven to carried - in view too - was
  put straight onto its old lane's line, 1-6 m sideways in one step (3-4 in 3 min; lane-change
  aborts 0-1, not the cause; racing AI is never carried). Now it carries on from where it is, in
  the nearest lane, drifting onto the line at the lane-change speed: 0 handover jumps.
- A13 PUNCTURES too easy, e.g. driving on grass, even on the wrong tyres - real-life balance
  (owner 10-24); more testing suggests HITTING OBJECTS. Today: a burst from heat / wear
  (physics/tyrewear.ts), a hard crash (damage.ts PUNCT_HIT), debris one flat 4 % per hit over
  3 m/s whatever it is (DEBRIS_CHANCE; splinters 1 %). WANTED: a puncture chance PER OBJECT
  KIND by what it is - tyres, tarps, cones ~none; pallets, broken glass, sign posts higher.
  Measure today's puncture sources on a grass run first (which one fires). One table, used
  later by C2 / C7 (glass) and D (bushes). S-M. DEFAULT (owner: pass, 10-24; table approved): CAUSE
  (_puncturehit.mjs) - a hit losing 40 km/h+ punctured ~50 % whatever was hit (the grass ovals'
  tyre walls as concrete); smaller hits never. physics/punctures.ts: the clamps, car contacts
  and loose objects note what was hit; the big-hit chance by kind (tyre walls / bales / cones
  5 %, cars / armco / bins 25-28 %, walls / trees 35 %, posts / signs / pallets 50 %); debris
  runs and pallet nails their own (pallet 15 %, nails 3 %/s). AI runs 6 min: 0 punctures.

B. AI REWORK (L) - architecture to agree first. EXISTS: the racing line, 5 difficulties as a
centre with a spread, personalities (quick / tidy / aggressive / defensive), mistake chance per
corner, wander off the line, racecraft (attack, tow pass, give room, cover), resets.
- B1 One SKILL number per driver (0-1) drives the existing knobs (pace, line use, wander,
  mistakes) and a top-speed loss for low skill (5-10 mph max, through the mods seam). Test
  mode: random, biased by difficulty. Story: by class and event, rising through a class, easing
  at the start of the next; old classes keep their own limits.
- B2 A separate RISK draw per driver (faster entries, later braking, wider lines) - the
  existing aggression made explicit.
- B3 Surface awareness OUT, FELT GRIP IN (proposed): no map of the grip ahead; each driver keeps a
  running sense of grip from what its tyres feel (slip vs force, as a person does) and brakes
  for corners by it, plus seeing a hazard (visible ice / water / snow ahead) with confidence by
  skill. They slide, catch it or crash naturally; they do not crawl. Cheap (one number per car).
- B4 Never wait: if blocked, go round; if not, push through slower; reverse out after a few s;
  reset only when really stuck. Highway racers not lane-bound (traffic stays lane-bound);
  indicators when changing lane (the car lamps exist).
- B5 Dodge objects / barriers / cars / players: one short look-ahead probe on the existing
  spatial grids per car per step (cost measured first).
- B6 Budget: measure the AI's ms per car now (profile) and keep it at or below that.

C. CAR SYSTEMS + DAMAGE (L; one chain - extend damage.ts, no second damage model)
- C1 Car systems state: tyres (pressure, puncture, flat, rim), radiator (water, leak), engine
  (temperature, oil, pressure, brief power loss), drivetrain (grinding). Shown only by what is
  seen / heard: NO written banners (owner rule, see Q2).
- C2 Punctures: a flat that looks flat (bulging, wider), to the rim if driven on (sparks, worse
  grip), drag on that wheel, a sudden pull at the moment it goes, a puff of air / dust (sound
  later). See Q1.
- C3 Radiator + engine temperature: a thermostat holds the engine at its temperature (real
  behaviour); airflow by speed, air temperature, rain, water and mud splashes cool it (hot days
  heat it); a damaged radiator leaks (water left on the track - the tyres' water, one water
  system); it overheats only when the water is nearly gone. Oil leak -> pressure light -> seize.
- C4 Speedo warning lights: engine temperature, oil pressure (greyed on cars without them).
- C5 Exhaust smoke: pretty and minimal, from each car's exhaust spot, more with throttle, more in
  the cold, little or none in the heat; darker puffs / backfire for a power loss.
- C6 Oil from crashes (bigger crash = more likely; spray if it rolls): a NEW cover in the existing
  cover / wear-cell system (not weather): drops like rain, small specks joining into puddles;
  soaked up by sand / gravel / dirt / mud / long grass; slippery on short grass and hard ground;
  never evaporates; oily tyres for 1-5 s after (tyre state); oily marks mildly slippery while on
  them; a black / purple sheen look.
  DEFAULT 10-25 (owner: "all pass"; the ?oil switch deleted). Owner after the mockup
  (claude.ai/artifact/DGC5z9Sjmk38frzgM6Zg9p): too much detail - oil ACTS LIKE WATER (one cover
  in the wear cells, whole cells, no amounts / specks), the agreed slip (~1/3 of dry), drawn LIKE
  ICE BUT PURPLE (pixel sheen); NO oily tyres / marks - instead a puddle driven through spreads a
  little the way the wheel went; water spreads oil 50:50 a second. world/oil.ts (spills,
  generations, drive-through and water spreading), wet.ts oilSurface, glfield kind 5 / OIL_CODE.
  Sources: a cracked sump drips ~20 cells (engineheat.ts), a hit of 0.2+ damage spills 1-4 cells
  (likelier the bigger), a rollover impact 25 %. Soaks into sand, gravel, dirt, mud, thick mud,
  long grass, bushes, traps; never dries, rain never washes it. MEASURED (_oil.mjs, _oilgrip.mjs,
  Castle Kum): oil racetarmac mu 0.350 (dry 1.060); the car on it reads 'oil'; one oil cell in a
  ring of water spread 1 -> 7 in 5 s -> 10 (generations stop it); sump at 25 km/h: 19 cells;
  20 head-on 70 km/h hits spilled 6 times (9 cells); autopilot 90 s through a 9-cell spill
  9 -> 10 (it spreads slightly); 0 page errors. Photos 844x390 / 390x844.
- C7 Debris: a bumper / wing / panel from where the car was hit, in the car's own colours, as a
  contactable object (the cones / props system); glass only from cars with glass: thrown a bit,
  tiny sparkling specks, higher puncture chance, cleared in one pass.
  OWNER ANSWERS 10-25: a part comes off at ~0.3 damage on a corner (~40 km/h), likelier the
  bigger the hit; the car's own look stays as is (dents enough, may revisit); parts STAY all
  race, capped, the OLDEST FADES first; glass "sounds great" - it should change colour /
  sparkle gently as the view moves. PLAN (mockup claude.ai/artifact/EbunhqrdHDfzWT6F5o2KBf,
  APPROVED by the owner 10-25) - DEFAULT 10-26 (owner: "all pass"; the ?debris switch deleted).
  OWNER TWEAKS 10-26 - DEFAULT 10-26 (owner: "pass"; both switches deleted):
  ?glasspop=1 - a glass puncture pops (a burst) 15 % of the time (400 passes: 35 slow + 5 pops;
  off 48 slow, 0 pops); ?oilwear=1 - when oil would spread (driven through, beside water) it
  spreads 75 %, the cell wears away 25 % (50 crash spills x 20 passes: 53 cells, 13 of 50
  originals left; off 100 cells, 50 left). Switch off: simhash SAME.
  MEASURED (_debris.mjs, Castle Kum): 12 hits from 50 km/h (mended between) knocked off 15 parts
  (6 bumpers - one an end - 6 panels, 3 wings) and laid 12 glass cells; 30 parts -> the oldest
  6 faded, 24 left; glass swept by the first tyre over it, the fronts picking up slow leaks
  (59 passes in 12 s: both fronts leaking); 0 page errors; switch off simhash SAME. world/pass.ts
  is the one "wheel making this pass" note (oil's direction, glass's tyre). Built as planned: parts through the wheelSpawn path (damage.ts queue ->
  game/sim.ts game.cones.add) as DEBRIS kinds bumper (exists) + new wing / panel with the car's
  paint (cone.col) and trim; a fade on the oldest past the cap (render/objects.ts alpha).
  Glass a wear-cell cover 'glass' like oil (world/oil.ts pattern; GPU field kind 6 with
  camera-dependent glints), thrown round the hit corner, a pass clears it with a puncture
  chance (physics/punctures.ts); no glass from the track car, banger, grass-track car.
  Behind ?debris=1.
- C8 Penetration: small hard objects (lamp posts) hit harder at speed; flat barriers do not.
  MEASURED 10-26 (tools/scratch/_c8measure.mjs, hatch into a Castle Kum street light / a tree):
  the flat rule reads damage off the speed CHANGE, so a street light that snaps (from ~47 km/h,
  the car keeps 65 %) did 1.44 total at 45 km/h but 0.18 at 50 (0.68 at 100); and the spot hit
  was ignored (centre and 0.6 m off identical). OWNER 10-26: P1 one curve by closing speed, the
  post still snaps; P2 damage where it struck - street lights and TREE TRUNKS only (floodlight
  pylons: wide base, flat rule); P3 a post square on the nose hits the radiator harder; no V dent.
  BUILT behind ?posthit=1 (physics/posthit.ts; barriers.ts clampToSolid notes, damage.ts hit
  takes): off-centre hit corner 30 / 50 / 80 km/h = 0.21 / 0.54 / 1.00 (centre: both fronts 0.13
  / 0.32 / 0.69). That is LIGHTER than a wall below ~70 km/h (tree today 50 km/h: 0.78 both
  fronts), so ?posthit=hard counts it as a wall's bounce: hit corner 0.58 / 1.00 / 1.00, never
  lighter than a wall. DEFAULT 10-26 (owner: "=1 seems best"; ?posthit and =hard deleted).
- C9 Armco dents (barrier segments deform). M.
  MEASURED 10-26 (tools/scratch/_c9measure.mjs, hatch into Castle Kum's longest armco run):
  armco was a concrete wall - square on 30 / 50 / 80 km/h = 0.21 / 0.77 / 2.23 total, bounced
  back at ~17 %; it never moved or remembered a hit. OWNER 10-26: softer "but only a bit" and
  dents; very fast hits can tear it; posts / paint scuffs only if easy (not done: the posts
  follow the bowed rail already); the arena's edge fence left out; build, photograph, test.
  BUILT behind ?armcodent=1 (world/armcodent.ts; barriers.ts clamp, fence.ts draws the gaps,
  RESTART straightens: barriers.ts resetTrackside): a hit INTO the rail bows it back (0.04 m per
  m/s over 3 m/s, up to 0.8 m, 3 m each side, points every 0.5 m), a second hit deepens it; one
  that would take it past 1.1 m tears a 4 m gap (square on from ~115 km/h at the rail) and the
  car goes through losing 40 % of its speed into it; bounce 0.2 (a wall's 0.3) and 0.9 of the
  damage. _c9shots.mjs (bare rail, from 3 m): 50 / 80 / 120 km/h = 0.36 m / 0.69 m / torn 4.3 m;
  80 twice 0.79 m; RESTART straight. Damage 30 / 50 / 80 km/h = 0.16 / 0.67 / 2.12, bounce ~12 %.
  DEFAULT 10-26 (owner: "pass"; ?armcodent deleted).
- WATER DRAGGED BY THE TYRES (owner 10-26, a C6 oil tweak): standing water driven through
  spreads as oil does - a 25 % chance a pass; then 50:50 (owner) it runs into the next cell the
  way the wheel went or the cell's water is used up; each spread a generation weaker (3).
  world/waterdrag.ts (wear.ts passCell); DEFAULT 10-26 (owner: "pass"; ?waterspread deleted).
  MEASURED (_waterdrag.mjs, 20 one-cell puddles on Castle Kum tarmac, a wheel down each line a
  round): before - 20 wet to round 2, all cleared at round 3 (3 passes); now - 19 / 20 / 5 / 3 /
  1 / 0 wet, reaching 2 cells (3 m) ahead.
- C10 Open-wheel cars: exposed wheels collide with other cars (today they pass through), can be
  ripped off in a hard hit. M.
  FOUND 10-26 (code): only the F1 (track-rwd) and F2 (f2-rwd) have wheels outside the body box
  (box 1.30 m wide, wheels 2.17 m across); every collision tested the box only. OWNER 10-26:
  wheels hit everything (cars, walls, posts, trees, cones); wheel to wheel a HARD KICK (owner to
  test); rip-off from ~40 km/h; build then photograph.
  BUILT behind ?openwheel=1 (physics/openwheel.ts; contact.ts carContacts -> wheelContacts,
  barriers.ts wheel edges + wheel boxes vs solids, cones/coneCar.ts wheelsContact, damage.ts
  wheelImpact): each exposed wheel a tyre box (r 0.33 m); wheel on body bounce 0.25, wheel on
  wheel 0.6 with 1.5x the spin; a hit into a wheel rips it off by chance 30 % at 40 km/h -> every
  time at 80 km/h, and 60 % of the hit lands on that corner. MEASURED (_c10.mjs, the game's own
  collision code, two F1s at 120 Hz): side by side they touch at 2.17 m (was 1.30 m); a front
  wheel into a leader's rear wheel at +5 m/s spins the follower 1.12 rad/s, speeds traded; along
  armco the centre keeps 1.45 m (was 1.10); a lone wheel into a tree trunk 20 tries: 30 km/h
  0 ripped, 40 km/h 5, 60 / 80 km/h 20 (a trunk strike - C8 post - wrecks the corner, which
  loses its wheel by the old rule anyway). Photo _c10shots.mjs: wheel off, 0 page errors.
  DEFAULT 10-26 (owner: "pass"; ?openwheel deleted). CAR SYSTEMS C (C1-C10) DONE.
- (bushes moved to D, with the trees)
- DESIGN AGREED 10-25 (mockup claude.ai/artifact/BozNYQLMm4FpspU9SsrXAc; answers in NOTES):
  ROUND 1 ?flats=1 - C1 tyre pressure (physics/tyrepressure.ts) replaces the puncture flag's
  effect: a burst (big hit, heat) flat in ~0.5 s with a sharp pull and a puff; debris / nails /
  bush leak over 10-30 s; grip 1 -> 0.7 flat -> 0.45 rim, pull and drag by pressure; ~1 km flat
  (sooner cornering) to the rim. Look progressive by pressure (render/tyrelook.ts), HUD ring
  amber / red / silver, no written PUNCTURE notice under the switch. METAL ON HARD GROUND
  (owner, world/metalscrape.ts): a rim or a rolled body sparks, a rim scores a line, each new
  cell a small chance race tarmac -> tarmac -> broken (concrete, kerbs, Lab left alone).
  DEFAULT 10-25 (owner: pass): the ?flats / ?hedges switches, the car.punct flag (its 0.7 axle
  rule, the pale wheel block, the HUD white ring) and the written PUNCTURE notice DELETED; a
  puncture is a leak (physics/tyrepressure.ts isPunctured). Test list EMPTY.
  STINGER (owner, to test the flats): tyre spikes on the Lab and Test Track (world/stingers.ts).
  HIGHWAY HEDGES (owner 10-25: "highways should have bushes around farmers fields"):
  highway/hedges.ts, one continuous hedge of square bushes round each field's border (owner:
  "can that whole line around the field be a bush"), streamed with the field.
  RIM BY CHANCE (owner: "so all tyres don't degrade at the exact same moment"): a Weibull
  wear-out over the metres run flat - 10 % by ~550 m, half by ~1 km, 90 % by ~1.5 km.
  FIXES 10-25 (owner): wet trails left on dry tarmac - CAUSE: every wheel's mark and spray came
  off car.surface, one sample between the rear wheels (leaving a puddle the fronts laid trail on
  dry tarmac; a puddle under one side gave all four); now each wheel's own ground (wear.ts
  stepWear car.wheelSurf). A lost wheel's tyre reads 0 C (tyreheat.ts), its axle's heat grip
  from the other tyre (tyres.ts axleHeatGrip). SPARKS (owner: "I don't see sparks"; light at
  night; hard ground only): 0.4 m, dense, carried at ~half the car's speed, faded over their own
  life (they were never above 40 % opaque); then (owner: more random, small, fling off and fade)
  0.1-0.2 m flecks flung back and out in a random fan, in bursts, cooling white -> orange; then
  (owner: not seen, more / glow, under the car) drawn on the SCREEN canvas over the road and under
  the cars (in the art buffer every spark was one art pixel), streaks with a halo, the night's
  light map opening the dark along them (no glow patch beside the rim); brake glow off while rolled;
  then (owner: too high quality, slightly too many, fade too even) pixel squares on the art grid
  with a short trail and a dim halo square, ~200 a second from a rim, each its own fade curve +
  flicker; a warm flickering glow per sparking wheel / body in
  the night light map (render/light.ts drawSparkGlows); hard surfaces only (tarmac, race tarmac,
  broken, concrete, kerb, lab floor, wet tarmac). Drawing has its own random stream (fxRandom).
  GLOWS OFF THE BODYWORK (owner): brake glow orange -> deep red the hotter (owner), 0.45 m, centred 0.3 m
  outside the tyre; a rim's spark glow 0.45 m outside its tyre, a sliding body's behind it.
  FLIP RAMP - DEFAULT 10-25 (owner: pass; switch deleted) (owner: an angled armco end that can flip a vehicle, near the Lab's spike
  strip, to test rolling / sliding sparks): world/flipramps.ts (roll.ts tripCheck asks it),
  render/flipramps.ts. 5 m x 0.6 m rising to 0.8 m; one side's wheels up it at 7+ m/s roll the car.
  SPARKS while crash rolling too (owner), flung behind the way the car MOVES (sliding / rolling),
  hard ground only (roll.ts car.sparks: any roll phase at 3+ m/s on hard ground).
  CRASH SPARKS - DEFAULT 10-25 (owner: all pass; switch deleted; 70 %, over 25 mph, on the way the
  car went into the hit) (owner: big metal-on-metal crashes spark from the impact zone, like
  paint): physics/punctures.ts hitIsMetal (cars, armco, fences, posts, gantries ...), damage.ts
  marks the hit, render/particles.ts throws a burst from the hurt corner (likelier, bigger the
  harder).
  ROUND 2 ?engine=1 - C3 radiator + engine temperature (seizes ~10 s at 130 C), C4 speedo lights
  (every car), C5 exhaust smoke; the grey nose smoke replaced by steam / engine smoke.
  DEFAULT 10-25 (owner: pass; the ?engine switch and the old grey nose smoke of a bent front
  (wreck.smoke, particles.ts DSMOKE) DELETED; lift-off pops near the redline YES): physics/engineheat.ts, hud/enginelights.ts,
  render/enginesmoke.ts. MEASURED
  (tools/scratch/_engine.mjs): a full radiator holds 87-90 C in every case (a flat-out crawl at
  40 C 89.5); cracked, race driving: empty in 240 / 74 / 40 s (hit 0.15 / 0.35 / 0.6), then 105 C
  +20 s, 115 C +34 s, 130 C +73 s, seized +83 s; coasting from 120 C cools (92 C after 5 min);
  sump cracked: oil light at 48 s, seized at 70 s. THE LEAK IS WATER (owner: the same liquid
  as the rain, behaving the same, more the worse the leak): a radiator's water lands as ~60 wear
  cells of the tyres' water (puddles.ts rules: grip, clearing, drying, black ice; the field's
  look), one every ~23 m at race pace for a fast leak, ~140 m for a slow one; pools when
  stopped. Real game (_engineshots.mjs, Castle Kum autopilot, fast leak): empty 40 s, 115 C
  100 s, seized 172 s; an AI seized, reset and came back mended; 0 page errors.. NEXT: C6 oil (design first).

D. TREES, BUSHES + SEASONS (M). BUSHES: pass-through, heavy drag, wear to long grass, minor
damage by chance (less with speed), a fairly high puncture chance (needs C2). TREES: canopy
drawn ABOVE cars (drive under), only the trunk solid; leaves change
colour / fall with the global season (bare in deep winter); evergreens / firs keep theirs; a few
tree types; snow settles on trees from the weather, not level art.

E. SURFACES (S-M each): gravel -> sand by chance when dry, more when hot (the dig rules); ice
cracks when driven (semi-random, spreading over connected ice; cracked ice melts and wears
faster); snow / ice / packed snow melt to water with a chance by surface (check what exists).
GRAVEL -> SAND DEFAULT (owner: all pass) (10-24, world/dig.ts): a dry pass 2 % at 15 C and below to
10 % at 40 C (damp sand still turns back to gravel at 10 %).
DEFAULT 10-24 (owner: "all pass"; switches deleted; owner answers: cracked ice MORE grip and degrades faster; melt = the weather
melting ice and snow should leave water):
- MELTWATER (coverfield.ts, weather.ts setMeltSoak). CAUSE (_meltwater.mjs, Castle Kum, a
  full coat in a dry spell): drying ran with the melt and ate it - snow left 0-3 % of the
  surface wet, ice at 5 C none. Now all meltwater stays, a melting coat dries as slowly as rain
  and runs off above heavy rain's ceiling, the track's damp rises as in a 0.25 drizzle while it
  melts: snow / ice leave water on ~22 % (heavy rain's), damp 0.88-1.0, dry off after.
- ICE CRACKS (world/icecrack.ts; glfield codes 11-14): a pass cracks ice 0.08 (-15 C) .. 0.2
  (0 C) x 0.5-1.5; a cell from crack 0.35 spreads to a neighbour at 0.6 of its crack (stops ~3
  cells, 4.8 m out: _icecrack.mjs); grip x1.5 at a full crack (mu 0.12 -> 0.18); breaks through
  in 2 passes not 4, chance x2, scrubs in half the slide, melts x2. MEASURED 12 passes on the
  Lab sheet: 0 C line ice left 21/27 off -> 3/27 on; 3 C 7/27 -> 0/27; -5 C no break either way.
  Fixed ice (frozen scenery water) does not crack. Photos: _icecrackshots.mjs.

F. LIGHTING (M): circuits and rallycross lit (public-road stages street lights; closed stages
none); event lighting at starts / finishes / busy corners; floodlights off the racing line with a
ring of tyres (e.g. inside Knobhill's top-left corner). IDEAS for the owner: festoon / fairy
lights on grandstands and marquees, pit-lane lamps, glowing marshal posts, lit advertising
boards, a start-gantry light bar, warm caravan windows in camping areas. Damaged lights:
flicker, then by chance (by damage) recover or die.
OWNER PICKS 10-25 (mockup claude.ai/artifact/D6k1bE4NDseZdr27dZBuCM): F1 corner floodlights on a
ring of tyres - drawn with the EXISTING tyre-stack and floodlight-pylon art (mockup was "a bit
off"); F2 start gantry light bar AND the start lights glowing; F3 festoon lights MULTI-COLOURED;
F5 marshal post beacons YES and the marshal boxes WOODEN and DESTRUCTIBLE; F6 boards BACKLIT;
F7 caravans: top-down, so NO visible windows - light spilling out round the sides only; F8
knocked lights flicker then recover or die: yes; F9 street lights on generated stages that pass
buildings, Sweaty Lamb / Killder stay dark: yes. F4 pit-lane lamps: yes. Owner added: rally
stages get multi-coloured fairy lights too; HOT BRAKE GLOW (Q9) next.
DEFAULT 10-25 (owner: all pass; fairy lights moved off the road, board halo faint - owner
note: trees glowing near boards is the tree layering, fixed with the trees rework D; switch
deleted): render/eventglows.ts
(boards, marshal beacons, festoons, gantry bar + start lights, pits, caravans, stage fairy
lights), world/lampplan.ts (corner floodlights + tyre rings via cones.ts, villages, fairy
strings), world/lamps.ts settleLamp (3-8 s, dies 15 % + 70 % of lost light). Photos:
_eventlightshots.mjs. Switch off: simhash SAME. TO DO after: F5b WOODEN marshal boxes,
destructible (?woodmarshal=1).
ROUND 2 DEFAULT 10-25 (owner: all pass; switches deleted): car lamps (render/carlamps.ts: a
hit flickers 3-8 s, then steady or dead by damage), wooden marshal huts (world/marshalbox.ts:
smash at 8 m/s, pallets thrown, beacon out), hot brakes (render/brakeglow.ts: heat builds over
~3 hard stops; the handbrake heats the rears; cold again on a reset, as the tyres), trees
(world/treetrunks.ts trunk-only solid; render/trees.ts seasons, firs, weather snow, canopies
overhead and dark at night). TS conversion ON HOLD.
BUSHES (D part 2) DEFAULT 10-25 (owner: pass; the ?bushes switch deleted): the 'bush' surface
(surfaces.ts: brush drag ~ speed, physics/tyres.ts; mu 0.48, brush 2.6, plough 0.8), laid as
square ground patches by world/bushplan.ts from each level's plan (world/levels/bushes.ts: rally
close to the road, rallycross off the verges, circuits well back + at the foot of trees,
sample beds on the test
levels), flattened to long grass by passes (wear.ts BASE_WEAR); a wheel entering a bush cell may
puncture (0.8 %) or dent that corner by speed (world/bushes.ts, damage.ts bushScratch). Look
(owner: square pixel art like the trees, own shades of green): art.ts addBushLooks (holly, olive
gorse, blue-green; their colours are in the tiles' palette), ground/bushes.ts.
Round 2 (owner): drag 2.6, a light dent, puncture 0.8 %; leaf TUFTS drawn over the cars
(render/bushtufts.ts, the overhead pass under the canopies; gone where the bush is flattened).
MEASURED (_bushes.mjs): a clump costs 21-35 km/h more than grass at 54-126 km/h. Levels: Castle
Cum, Brands Snatch GP / Indy, Knobhill, Killder, Sweaty Lamb, the forest and alpine stages (set
+ generated), Lab, Rough Patch, Test Track, Sandbox. Not on snow / desert themes, ovals or the
highway.

G. SOUND + SETTINGS: open - moved to TODO.md OPEN 3d.

H. UPGRADES + GARAGE + TYRE PRESSURE: open - moved to TODO.md OPEN 3d.

I. MULTIPLAYER: open - moved to TODO.md OPEN 3d.

ANSWERED 10-24: Q1 drag, yes. Q2 banners = a setting (above). Q3 yes. Q4 felt grip yes. Q5
above. Q6 = A3. Q7 TypeScript conversion first, yes. Q8 later, with numbers. Q9 all four ideas
and the lighting ideas approved (to build in their groups). Multiplayer: no rush; talk it through
in detail when we get there. Upgrades: questions as we go, approval first.
THE QUESTIONS AS ASKED: Q1 at the puncture "increase grip drastically" - did you mean drag (a puncture
loses grip)? Q2 no banners: also WRONG WAY / OFF THE MOTORWAY / reset messages, or only events
like weather and punctures? Q3 OK that snow stages are snowy only by weather (theme biases it)?
Q4 OK with felt grip for the AI (B3)? Q5 Slave FM: the stream's address and format, and can a
web page play it (permission / CORS)? Q6 rolling / grid starts: what goes wrong, where? Q7
order: the TypeScript conversion BEFORE the AI rework and C (they rewrite the same .js files)?
Q8 upgrade percentages after measuring today's. Q9 the other non-clutter ideas to approve:
brake discs glowing when hot (night), steam from a leaking / hot radiator, mud and dust building
up on the car body, a wet sheen on cars in rain.

ORDER (agreed 10-24): 1 mud default + clean-up (now) -> 2 A fixes (S each, one test link) -> 3 grass
G1, HUD fix, highway lamps L4b (queued) -> 4 TypeScript conversion (overnight) -> 5 B AI rework
-> 6 C car systems (C1-C5, then C6-C10) -> 7 E surfaces + D trees and bushes -> 8 F lighting -> 9 G sound /
settings -> 10 H upgrades with Story mode -> 11 I multiplayer (spike earlier, to keep the sim
ready for it).

## Parked (owner)

[Each kept as one line in TODO.md IDEAS / PARKED; the full wording here.]

- Judder: the held frames are Safari's (NOTES); owner: "ignore judder, it's ok atm". Before
  itch: a screen recording from the home-screen app.
- itch.io: pushed 10-24 (build #2201136); push again only when the owner says. The PAGE PICTURES
  are ready but not uploaded (owner: another time): GamesStudio/ready-to-play/rac3r-page-2026-10-24
  (cover 630x500 + 8 shots); upload on the edit page (by hand, or via Claude in Chrome).
- The lean drawing plan (paused 10-17, default kept); fixed zoom steps (only for the lean path).
- The minimap may be simplified if ever needed (owner offered; no need measured).
- Outside TEST MODE the setup's SEASON slider gives way to the global season (with Story mode).

## STILL OPEN from the older lists (swept 2026-10-18)

[STORY MODE, UPGRADES + PROGRESSION and BRIEF.md's questions moved to TODO.md OPEN 3d.
DIEATONA built (passed 11-10). The DRIVING items done: the root fix (11-02), K13's dials (11-02:
a locked stop ~20 % longer than ABS, the Naffcar no time off the road). Tyre marks /
contamination are in TODO.md IDEAS.]

The lists written 09-27 .. 10-04 were checked against the code; what is done was deleted (git has
it): hold-R reverse, RESET breadcrumbs, the grass track's random layout every load, the cover
layers (snow / ice / water over any surface, melting, freezing), mud ruts and dips, tyre heat per
wheel and cooling, weather drying water, mark fade, the speed zoom, the garage (classes, paint +
number, the tyre brands SPUM / KUM / DUNFLOP / PIRRELLY), the bigger lab, audio, screen shake.

GAME (owner decides the order):
- STORY MODE, UPGRADES + PROGRESSION, BRIEF.md's questions: open - moved to TODO.md OPEN 3d.
- [ ] MORE LEVELS + EVENTS: one of every event type; DIEATONA - Naffcar rebuilt as the Daytona
  tri-oval parody (31 deg turns, 18 deg tri-oval, flat back straight, pit lane, grandstands,
  infield lake, rolling start, "subtle skulls" in the decorations; the old Naffcar kept as
  classic). Not started.

DRIVING (ask before starting; re-measure first, these are old):
- [ ] THE ROOT FIX: wheel angular velocity as real state (the rolling and sliding tyre laws
  disagreed ~2.8x at breakaway; ENGINE.md has the two reverted attempts). WANTED (owner 10-25:
  "abs is needed to be fixed so yes"): it makes real ABS possible (A10). Plan first, then build.
- [ ] Threshold braking regressed (full pedal optimal again; brake force wants ~1.7 g).
- [ ] Naffcar V8 failed the lap driver on its own track (12.7 s off the road).
- [ ] Tyre marks (rubber) adding grip on the racing line; cross-surface contamination (mud carried
  onto tarmac). Not built - ASK if wanted.

## Tools that are wrong

[All fixed; barriercheck brands-snatch-indy clear since the venue rebuild (all OK 11-08).]

- FOUND 11-07: `barriercheck brands-snatch-indy` FAILS (before ?indyscale too): a garage building (77
  pts, 9.2 m from the centreline) has 4 points on a lane - the pit lane's taper or a bridge
  approach; look like Thruston's (a wall on the edge) or a real overlap. CI checks only Thruston.
- FIXED 11-07 (owner: "1. ok"): an intended difference is TAGGED in the commit message -
  [sim] / [world] / [look] - and its hash is then reported, not failed; settingscheck asks ?ai=99
  -> 20 (MAX_AI); barriercheck allows a wall ON a lane's edge (0.1 m: Thruston's garage front is
  the pit lane's edge, 4.50 m from its middle); menucheck: the podium goes on to the table by
  itself after 2.5 s, slower than a CI shot - it taps RESULTS if still there, then waits for the
  table. WAS: TO FIX (owner 11-04: "add that to the todo to fix / look at"): the GitHub `checks` workflow
  (.github/workflows/checks.yml) FAILS on every push to main (since ~10-19; `verify` is the
  gate, so nothing is blocked - but it is meant to be the regression suite). What it does: saves
  the proof hashes on the commit before (level data, simulation, pixels) and compares the pushed
  commit to them, plus runs the browser checks (tools/runall.mjs). Run 41916952871 (11-04):
  - simhash DIFFERENT on 8 levels and renderhash DIFFERENT on most levels: EXPECTED on a commit
    that changes the AI / the look (it fails "on purpose"), so it is red on almost every push -
    nobody reads it. Wants: a way to mark an intended change (e.g. a commit tag that re-bases),
    or report-only for these.
  - settingscheck: `?ai=9&diff=7&traffic=3` wants aiCount 5 but gets 9 - STALE test (10 AI are
    allowed since K11); fix the expectation.
  - barriercheck: a `building` barrier has 10 points on a lane (21.5 m from the centreline) -
    find the level and whether the lane or the building is wrong.
  - menucheck: at 844x390 the RESULTS tap times out (60 s) - real or stale; look.
  - renderhash shards take 15-37 min each (no GPU: software WebGL).

- FIXED 10-26 (owner: "do wear check only"): `tools/wearcheck.mjs` REWRITTEN to today's rules
  (it failed 14 on a correct game: old rules, a moved art table, test puddles the cover field
  ignored, ice found by a field the cover field no longer sets). 33 checks, all OK 3 runs in a
  row: grass chain, worn dirt by heat / damp, mud only thickens damp, loose ground, snow / packed
  snow / ice by temperature, the real car over the Lab's ice, puddles (3 passes, hot 2, rain
  tyres 1; churned in on soft ground ~78 %, the rest taken by the tyres), dragged water, damp
  drying, grip, art coverage. `tools/phase1check.mjs` 3 had the same stale "mud at 6" (fixed).
  TIDIED 10-26 (owner: "make sure it's all tidied"): world/wear.ts's header comments were stale (snow "packs
  to ice", standing water "cold tyres add nothing", dryAmount's standing branch no longer used:
  puddleClearBy answers every standing pass) - rewritten; dead branches removed (simhash SAME).
- FIXED 10-24 (small-fixes round; traffic seat DEFAULT, owner "all pass"): `treadmillcheck` (the 2 "litter in a lane" were
  a field's cows with no road segment near them: a checker bug); `trafficcheck` (a REAL bug: a
  carried traffic car woken to physics kept its suspension height - woken on a hill 4.4 m up it
  was thrown 42 m into the air and drifted off the road; now seated as a reset is,
  ai/trafficPhys.ts); `hwracecheck` passes; `wobblecheck` (drives by ?autopilot=1, opens the game
  with gotoGame); `?autopilot=1` no longer throws on the Lab (no driver without a track).
- FIXED 10-24 (a bug, no switch): the Lab's own ice sheet, snow patch and puddle were WIPED at
  boot - the highway's first road build handed its river covers to the active level (the Lab:
  puddles.ts adoptRoadCovers); now to the highway level (_labcovers.mjs: 0 -> 3 covers).

## Owner specs

- `docs/specs/levels-events.md` - Levels and events (owner spec dump)
- `docs/specs/roadmap-2026-10-03.md` - Roadmap (digest of SPECS-2026-10-03.md)
- `docs/specs/surface-evolution.md` - Surface evolution (owner spec)
- `docs/specs/master-backlog.md` - Master backlog (triaged owner list)
- `SPECS-2026-10-03.md`, `BRIEF.md` - the owner's original specs

- [ ] TYRE RANGE BUILT 12-16 (worker DW, worker/tyrerange, ?tyrerange, NOT merged, owner phone test): the approved proposal as data in the one tyre table (src/tyrerange.ts): Tyre.wearK, tiers priced up (Semi-Slick 950, Road Sport 540, Tarmac Rally 800 and tarmac 1.14 -> 1.16, Gravel 650, Soft Gravel 740, Studded 700, Soft 1500, Medium 1300, Full Wet 1150), Pre-Spun 30 (Story stock refit), five brands, ten tyres (Thrifty 140, Thrifty Wet 260, Backroad A/T 300, Ventoos Road 420, Winter i-Chill 480, A-Sport 640, Pilot Rain 780, Pilot Sporty 980, Pirrelly Hard 1000, Gravel Hard 720), a WEARS line in the shop, tools/tyrerangecheck.mjs in verify. Changed from the proposal by measure: Pirrelly Hard tarmac 1.17 -> 1.19 (at 1.17 it was worse than Semi-Slick on every surface and dearer: a dominance fail), Gravel Hard tarmac .94 -> .96 and wet .98 -> 1.0 (at .94 it only tied Gravel and cost more). LADDER (tools/scratch/dw-ladder.mjs, lone game AI diff 4 planning for the tyre grip, seeded; road car Ashtray J, Castle Kum mean of laps 2-3 / Sweaty Lamb / snow stage Ikeaflatpack): Pre-Spun 63.39 / 138.69 / 181.85; Thrifty 63.42 / 138.45 / 181.21; All-Season 63.36 / 137.81 / 179.77; Backroad 64.01 / 136.93 / 180.00; Ventoos 62.99 / 139.65 / 183.16; Road Sport 62.66 / 139.58 / 183.32; A-Sport 62.17 / 139.49 / 183.28; Semi-Slick 62.00 / 141.77 / 186.17; Tarmac Rally 61.73 / 138.80 / 182.95; Pilot Sporty 61.95 / 139.15 / 183.32; Gravel 64.50 / 135.52 / 178.87; Soft Gravel 65.30 / 135.06 / 178.39; Gravel Hard 64.13 / 135.80 / 178.98; Studded 65.93 / 137.13 / 176.84; i-Chill 64.75 / 137.89 / 178.04. Track car (single-seater) Castle Kum: Pre-Spun 42.66, Hard 39.43, Medium 39.13, Soft 38.69 (the track tyres off the road on gravel and snow). The top of the road ladder is flat: Pilot Sporty (980) is level with Tarmac Rally (800) and 0.2 s over A-Sport (640) on Castle Kum. WEAR per lap, worst tyre, Castle Kum, road car: Thrifty .033, All-Season .029, Backroad .028, Semi-Slick .030, Pre-Spun .022, Ventoos .023, A-Sport .023, Tarmac Rally .021, Pilot Sporty .020, Gravel Hard .017; track car Soft .134, Medium .091, Hard .059. AI field: the AI fits no tyre but the race tyres (?racegrip), unchanged, so the field is the same on and off (simhash with the switch on = off). PILOT SPORTY STEP (12-16, worker EA; owner: the clear top road tyre): tarmac 1.18 -> 1.20, wet 1.10 -> 1.12 (wear and off-tarmac kept); Castle Kum Ashtray d4 61.95 -> 61.67 (A-Sport 62.17, Tarmac Rally 61.73, Semi-Slick 62.00), ahead of the A-Sport by 0.5 to 1.1 s on three road cars and two difficulties, Pilot Rain still wins the wet; above 1.26 its wear jumps x2.5. The Sporty was already level with the Semi-Slick on a road car and is about 0.3 s ahead of it now.

- [x] PASS 12-16 NIGHT (worker EF, worker/pass1216b, [sim][world][look]): tcminimap, tyrerange, hwtracks, crestsign, mugello made default, switches and testlist entries deleted; worldhash 42b39d11661ab93b13c3938a88acb516cc0e2ce19a816d3e05a88acc1408f256 (was d23093c0...), simhash 5543fbb6cb7f6508842afec347c29428b12ac80cd5054ee12fe5ea79278789bb (was e5d59330...); per-level proof in NOTES.

- [x] PASS 12-16 LATE (worker EM, worker/passtraffic, [sim]): ?tcbusy and ?tcrules made default (busy top of the TRAFFIC slider at 20-30 moving, jam rules, extra parked cars, learner rules of the road, closed-lane fix); switches, testlist entries and old paths deleted; worldhash 42b39d11661ab93b13c3938a88acb516cc0e2ce19a816d3e05a88acc1408f256 and simhash 5543fbb6cb7f6508842afec347c29428b12ac80cd5054ee12fe5ea79278789bb UNCHANGED.

## MOVED FROM TODO.md 12-25 (finished entries, as they stood)

- DONE ed770382 (foreman): ?loadquiet - a loading screen is silent (owner 12-21: "loading screens sometimes play the sounds of the event"); IDEA (owner, later): calm lift-music for loading screens.
- DONE e860960b (foreman): STORY PAUSE WAYS (owner 12-21): in a Story event the pause menu has HOME and MAIN MENU, no TRACK SELECT (Test mode only).
DONE (FQ, merged a5a110af): TEST CENTRE PULL-AWAY (owner 12-20 phone, ?tcmissions2&tcexaminer: passed Mission 5 "4 minor faults" - "I could actually just work my way through it ... really close"; "when told to park in a box etc. it doesn't tell you to pull away again - it would be nice if you're told to stay still for a moment and pull out again"). After every stop the examiner asks for (pull up on the left, the bay, the parallel park, the hill start's stop): a hold ("stay there a moment", the car stationary ~2-3 s, handbrake optional), then "move off when you're ready" (the real-test call; moving off is judged as the others: signal, no rolling back), then the route goes on. Look at what exists first (missions/, the examiner box, guidepause.ts). Behind ?tcexaminer. PLUS THE RING ROUNDABOUTS (owner 12-20, on the layout picture fipics/tc-layout-problems.png): "the road doesn't join correctly on any of the 4 major roundabouts, it weaves off to the side weirdly - can it just meet the roundabouts normally rather than slip-roading onto them": the ring road bulges out to pass through each of its four roundabouts (west, north, east, south); re-lay it so each roundabout sits on the ring and every arm meets it head-on (radial approach, give-way line), level data (tcroads.ts), behind the switch; re-check learner traffic, the missions' routes and props after; picture before/after. "The other bits seem okay" AND (owner 12-20 "B, go ahead"): (1) the west knot: the mini roundabout removed, Oak Close / Elm Road / the feeder a plain give-way crossroads set back from the ring's west roundabout; (2) the four turning heads in open tarmac deleted (cars turn in the open area), the other three (the stub T-head, the west road end, Oak Close's cul-de-sac) made hammerheads - MEASURE first whether the learner traffic can reverse out of a hammerhead; (3) the dual carriageway and (4) Oak Close left as they are. AND THE MARKINGS (owner 12-20, their phone shot of 12-19 19:44, copy at scratchpad fipics/owner-marking-1219.png: the road from the forecourt down to the T, night): "that strange marking is still there - use English road markings": a Y-shaped split arrow (one stem, two heads left and right) in the lane, and two grey squares on the road ahead of it; every marking on the site to the UK's own diagrams (TSRGD / the Highway Code: give-way double dashes and the triangle, STOP line + STOP word only with a STOP sign, centre dashes, warning lines, turn arrows only where lanes split, zebra zig-zags) - no split Y arrow, no stray blocks; a whole-site marking sheet before / after.
DONE (FR, merged - see the FR line): STORY STAGE 1 (owner 12-20: queued after the Test Centre job), behind ?story: a Story save apart from Test mode (money, rep, difficulty, licences, owned cars, events done), auto-save plus the agreed copy/paste SAVE CODE; the start: difficulty picked once (start money Mobile game 3,000 / Game 2,200 / Realish 1,600 / Real but you're rich 1,200 / Real 900), then name + race number; main-menu gating as agreed 12-14 (Test greyed until the test is tried or Story backed out of; Settings/Accolades/Credits open). Look at profile.ts / menu/profile.ts / settings.ts / the tc gating first; plan to the owner before building. The 10-stage plan and the owner's 12-20 answers: section 0a STORY lines below.
DONE (FS, merged c65169c1): HIGHWAY CARDS - owner 12-20 "yes, I like, do them all and remove the fallback pictures": the other 14 road-layout cards (3 sceneries x 5 roads, the FK way: tools/thumbart/scenes7.mjs, art/index.json 'hw-<scenery>-<road>'), then the code-painted fallback cards (roadpick.ts paintCard under paintSceneryPicture) removed from the scenery and layout menus.
DONE 12-21: GATEBLIND PASS (FZ, merged f8503f84, worker/gbpass 16f45f4c): gate by gate is the default on every Dakar stage; the switch and testlist entry gone; sameness: dakar-1 d0 s1 fj-gates result byte-identical to the old &gateblind=1 (put-backs 65, finishers 4, stuck 22); simhash TOTAL unchanged 0bac57ad (no Dakar level in its set), worldhash unchanged.
(was) RUNNING AS FW (worker/albertpark from 31edda02): TRACK - the Albert Park GP circuit behind ?albertpark (approved track list), the Mugellow way (OSM trace at 1/2, natural line, props pass, barrier check, consistency audit, AI field d0/d4 both seeds, pictures, pun name proposed).
- LOADING ALL + THE FP BAR PASSED 12-20 (owner "both pass", with the steering presets 674894c5): the default, switch gone.
LOOSESURF PASSED 12-20 (3cee2ce3, the default; switch and test entry gone).
MERGED 12-20 NIGHT: worker/hudcol 0612c2c8 - HUD colours option A (Lightning leads), PASSED 12-20 and the default: one HUD colour table (hud/hudpalette.ts), the menu's pixel bevel on panels; greens that meant something are blue (GO lights, GAS, tyre in range, NEW BEST...); best lap / P1 kept GOLD (owner to confirm gold vs blue - the worker's pick, picture best-gold vs best-blue); police blue, gate tick unchanged.
DONE 12-16 NIGHT 2: PASS 22 (EN; worldhash 2f814c13..., simhash 5543fbb6... unchanged), ?tcfault DROPPED, driftrec + soundtest dev tools; PASS tcbusy + tcrules (EM); the garage keeps the picked version, tyres only via the shop (EK).
B1. FREEZE ON A HELD-THROTTLE START - PASSED 12-19 (owner, phone; fix ET 12-17, merged 88c17e59: sweepTrackStore freed an open chunk; Monaco 4.65 s frozen -> 0, Dakar 6.67 s -> 0). Was: holding the throttle off the line in almost any event freezes the game, back only when the finger lifts or after 6-10 s; tapping does not. Seems WHEELSPIN related. Profile what wheelspin triggers (marks/store writes, smoke, wear digs, sound) - and the tyre-track tiles popping in during the fly-in.
D1. ENGINE LOUDNESS: PASSED 12-19 (owner: "sounds good"; the Nova kept as built), now the default (worker EW built it; ENGINE.md "ENGINE LEVEL").
D3. TYRES ROUND 2: PASSED 12-19, THE DEFAULT (worker FA, merged 6d88f27e). more tyres, more OFF-ROAD tyres (knobbly, mud, sand paddles), premium versions, cheap Asian brands, fill the gaps; reliability if tyres have it (shown in stats, tracks price/quality); balanced on every surface - so cars climb wet/icy/muddy hills by tyre choice. Proposal first.
P0. DONE 12-19: ?buildlist + ?racegrip passed, now the default (switches, testlist entries and old paths deleted).
0b. DONE 12-20 (worker FF): every track card shows its length (set stages, hill climbs, the generator); see ENGINE.md LAP LENGTHS.
- [x] ?aitrailers PASSED 12-13 (owner: "racing lorries with trailers seems fine, pass") -> made the default 0f737c69 (switch, gates and testlist entry removed). Hash check on the PC running.
- [x] Fiat 500 F: owner "no, you can estimate, probably medium to low" -> EST 300 licensed (3fae07c3, ?b12traffic; ~1 in 137,000).
- [x] Old worker folders: owner "yes, but check first" -> merged + clean worktrees removed (junction first); unmerged, dirty and ones with untracked tools KEPT (listed in the handover).
- [x] DISTANCE LAW + OTHER CARS' ENGINES - BUILT 12-06 as ?sounddist and ?aiengines (?sounddist PASSED 12-06, owner: "distance sounds seem to work properly and fade nicely" - the default, its switch and the old per-sound laws deleted; ?aiengines PASSED 12-06 on the phone, owner: "other cars' engines, yes ... it doesn't seem to be a problem" - the default at 6 voices, its switch deleted; ?sounddist still under test) (owner 12-06: "all sounds should be volume scaled by proximity ... louder sounds travel further"; other cars' engines with Doppler, ~10 cars, parked idling, reach 65 m). src/audiodistance.ts gainAt(distM, loudDb, nearM?) -> { gain, cutoffHz } (reach 20 m x 10^(dB/20), full to a tenth of it, inverse distance, a fade over the last 30 %, low-pass 4200 -> 1400 Hz): siren 22 dB, crashes 0-24 dB by size, scrapes 0-12 dB by speed, a crowd 6 dB near 20 m (off = each sound's old law). src/audioaiengines.ts + game/aiengines.ts: the nearest AI_ENGINE_VOICES cars, a car's own rpm / throttle / gear (carried traffic: from its speed), idle when parked, Doppler. Measured by tools/aiengcheck.mjs; the owner picks the voice cap N on the phone. Switches stay until the owner passes them.
- [x] SOUND POLISH PASS (DONE 12-06, owner approved the ducking at 6 dB and every level proposal; in the test list: soundpolish) (owner 12-06: "can you do a pass over the sounds after our current work is in ... just volume. Check everything and smooth / quick fade on n outs on all sounds that need it - impacts should have no fade in for example"). AFTER the sound jobs in hand land (bits, rain/menu, distance + other cars' engines, tyre/liquid, crash layers). (1) LEVELS: measure every sound as heard in the game (offline render through the game's playback: engine families at idle / cruise / full, road, rain, wind, crowd, siren, crashes by tier, parts, tyre, liquids) and report one table of dB against the engine; the owner judges by ear, balance changes are proposals. (2) FADES: every one-shot ends with a short fade (no click on a cut tail), every loop starts and stops with a quick fade (no click), voice stealing fades; IMPACTS (crashes, thuds, pops, knocks) keep a hard start - no fade in. A check tool lists each sound's start/end slope so a click is caught. (3) DUCKING (owner 12-06: "perhaps we need to sidechain some things so the impact in crashes and stuff cuts through the other sounds"): a short duck of the engine / road / loops under a crash impact (sidechain), proposed with numbers and demos for the owner's ear.
- [x] FAIR STONES, TAPE, HAIRPIN CLIMB, FAR GROUND - built 12-07 behind ?stoneclear, DEFAULT since the owner's answer 12-07 (switch deleted); worldhash changed: sweaty-lamb, killder, the set stages, spikes-peak, pembreezyrx.
- [x] CAR BATCH 8 PART A, FOUR VANS AND A MONSTER TRUCK - BUILT 12-08 (worker J; NAMES APPROVED 12-20 (owner: "any old car names, I think, pass"); each behind its own switch, src/newcars12.ts, render/newcarlooks12.ts, carbits9.ts, render/carprofile2.ts): ?transporta Volkswagon Transporta T5 2.5 TDI, ?berlingoh Citrone Berlingoh 1.6 HDi, ?vivarro Vaxhaul Vivarro 2.0 CDTi, ?connectt Fjord Transfit Connectt 1.8 TDCi (ROAD / Van, in the UK traffic at EST shares of the vans' pool), ?monsta Gravedigga Monsta Truck (OFF-ROAD / Monster truck: 9.4 L, 1,119 kW, 4,536 kg, 66 in tyres). Part B, the cargo system, is a plan only: docs/specs/cargo.md.
- [x] CAR BATCH 10, PADDING THE THIN CLASSES - BUILT 12-08 (worker J; NAMES APPROVED 12-20 (owner: "any old car names, I think, pass"); each behind its own switch, src/newcars13.ts, render/newcarlooks13.ts, carbits10.ts): (the Folksvagon Beetel 1200 was culled 12-09) ?uno Fyat Uno 1.1, ?cleo12 Renolt Cleo 1.2 RN, ?pandah Fyat Pandah 4x4, ?aygoh Toyoter Aygoh 1.0 (Hatch up to 1.2 L), ?mikra13 Nissun Mikra 1.3 K11, ?fiestah Fjord Fiestah 1.25 Zetec (Hatch 1.3-1.4 L), ?fokuss Fjord Fokuss 1.6 Zetec (Hatch 1.5-1.6 L), ?crex Honder CRX 1.6 VTi (Sports 1.5-1.6 L), ?pulsah Nissun Pulsah GTi-Arr (Hatch over 2.0 L, a Group A rally base). Traffic: EST licensed counts off the generic FWD hatch.
- [x] CAR BATCH 11, THE THIN ROAD CLASSES - BUILT 12-08 (worker J; NAMES APPROVED 12-20 (owner: "any old car names, I think, pass"); each behind its own switch, src/newcars14.ts, render/newcarlooks14.ts, carbits11.ts): ?break306 Pugoat 306 Break 1.6 (Estate 1.5-1.6 L), ?passatt Folksvagon Passatt Variant 2.0 20v and ?mondayoest Fjord Mondayo Estate 2.0 (Estate 2.0 L), ?rs4 Ordi Arr-Ess4 Avant (Estate over 2.0 L), ?eleven Lotuss Too-Eleven and ?monno Bak Monno (Lightweight), ?diabolo Lamburghini Diabolo VT and ?f355 Freeari F355 Berlinetta (Supercar), ?challenga Doge Challenga R/T 383 (Muscle), ?eks5 BMV Eks5 3.0d (SUV over 2.0 L). The batch 10 Pulsar's and Pandah's inputs were fixed from sources (real ratios, final drive, tyres, size).
