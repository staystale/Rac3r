# RAC3R - open work

## REMIND THE OWNER TO TEST (owner 12-24: "remind me to check them off in the future"; tick here)

- [ ] Strip a cheap Flogger car, sell the shell: money is lost (testlist storyfixes)
- [ ] An upgrade left on a car raises the SELL offer by less than it cost
- [ ] A damaged car's repair bill comes off the SELL offer
- [ ] Two cars of one model: the garage button, and the next race uses the one picked
- [ ] The home says RAIN until the rain stops
- [ ] RUN LENGTHS (built 12-25, testlist runlengths): street races mostly 3-6 km, highway runs grow longer more slowly
- [ ] REFURB BATCH 3 (built 12-25, testlist refurbfix3): Zandvroom's banking on the last corner, dark petrol station roofs, knocked-off wings gone, 25 new tips
- [ ] LAP LINES (built 12-25, testlist lapline): Test Track and Test Centre count the lap on the painted line
- [ ] REFURB BATCH 2 (built 12-25, testlist refurbfix2): Killder's tyre walls, no tape or flags through bend boards on stages, ford sounds with a trailer, Flogger quicker
- [ ] REFURB FIXES (built 12-24, testlist refurbfix): the gantry's lap, square hits, Stockholm's lamps and arrows, used tyres nearly worthless, F1 pit stop compulsory in rain too, dry lines last longer in a wet race
- [ ] STABILITY AID (TCS on, built 12-24): MACAREN 720S GT3 or MERSHADY-AMG GT3 over 100 km/h: long bends without the engine cutting so much, quick lane changes still catchable
- [ ] HITS (?hitpoint, built 12-24, owner's OK): rub along a lorry near its tail (you slide, no spin); hit a car on its rear wheel from the side (it spins, you hardly turn).
- [ ] GARAGE SLIP ROAD (?garageslip, built 12-24, owner's OK): dual carriageway garages only. Look passed from the photo; drive it on the phone.
- [ ] THE OTHER SIDE OF THE ROAD (?bothways, built 12-24, owner's OK): on a motorway the traffic past the barrier overtakes, changes lane and has fast, drunk, hesitant and towing drivers; in Deaf Valley the cars coming at you stay on their side.
- [ ] DRUNK DRIVERS: retest the stronger weaving (?drunk2, built 12-24 after he saw few weavers; on the link): 5 min on a motorway by day, 5 at night, DRIVING set to DRUNK DRIVERS; in the left lane they now cross the hard shoulder line. Then ask: strong enough?
- [ ] TRAILERS ON HILLS: slower up, pushed on down, the brake holds it when stopped
- [ ] SLIPSTREAM: works close behind a lorry, bus or van as it does behind a car
- [ ] ROLLING: back on its wheels, the car no longer flips again with nothing touching it
- [ ] HUD boxes, start lights and the one finish time (testlist hudtext)

Only what still needs looking at: what is on the phone now, what is being built, what is open.
Finished work (passed, defaulted, dropped, superseded, with its measured numbers and the owner's
verdicts) is in `TODO-DONE.md` and git; the owner's rules, decisions and lessons are in `NOTES.md`.

- PASSED 12-22 (owner, phone): ?trackdressing and ?stagesigns (sponsor boards pass, old boards gone) - testlist entries removed 12-23; ?saltsplit and ?fluidcool - testlist entries removed 12-23; the switches still to be made the default in a pass round (hashes move then).

- 12-23 NIGHT: two background checks were KILLED FOR LOW MEMORY on the laptop (verify at the testlist trim; the full check fm73 at 798f91a9 = edgeless polish). Not restarted (rule). SERVED = 89fad5b4 (fully checked). 146e7005..798f91a9 (edgeless + testlist trim) merged but UNCHECKED - ask the owner before re-running.

- TRAFFIC QUIRKS (merged, GM4): owner 12-23 - keep them on every road; the old dual/walled bumps are rare, leave them.

- REGRESSION (owner 12-23 morning): bushes no longer drawn OVER the car, only under (served 89fad5b4). Worker GU bisecting 1a490cb4..HEAD (suspects: fillSurface bush patches, GF2 props/trees layers, edgeless band). The renderhash proofs had no car-inside-a-bush view.

- TRAFFIC (owner 12-23): picked styles show no visible difference, even in Test (GM4 checking the style reaches the cars, counting on-screen buses/drifters, proposing a visible strength for the owner); traffic cars that lose control get snapped straight back into their lane IN VIEW - only off-screen or once at rest.

- STICKER EDITOR (owner 12-23 go): worker GH, ?stickers - Test: any approved sticker on any spot; Story: from sponsor deals only (deals not built yet: hooks + rules plan).

- OWNER APPROVED 12-24 (after the restart): (1) the 12-24 evening link at 6a8336d4 - its switches pass, to be made the default in a pass round; (2) the sponsor deal tables in the review doc (not the older spec). NOTION holds Sponsors, Deal types and Places to buy and sell cars. TABLE CHECK 12-24: all 105 names, ranks, rep windows match the game. Gaps: no number ranges in the doc; 36 of 67 makers have no car Flogger can sell; Story event rounds are set to ~3.5 min so the 8 min bonus only fits long highway runs; no oval event and drift events are only COMING; dealers (DODGY DAVE, HONEST RON, ARTHUR DALLY) have no deal type for "off their cars"; live deal limit reads both 3 and one per slot (6 slots); show deals pay drift only (12-21 agreed drifts, jumps, overtakes); GOOD YEAH, GULP, MARTEENY lost their classic car bonus. Still open: drunk driver strength, lorry/van/quick style shares. Itch NOT covered by this approval: ask.

- DONE 12-24: the first NOTION tables, Sponsors (105 rows, checked row by row against the game list) and Deal types (26 live kinds + 4 later), from the approved doc and the owner's answers (link in the foreman memory, not here: public repo). ROUNDUP: written 12-24, docs/roundup-2026-12-24.md (what is wrong, what is left, the order) and docs/code-map.md (tools/codemap.mjs). Its four fixes are BUILT (test list: storyfixes). NEXT: the other tables: cars, tracks, events, tyres, upgrades, AI numbers, switches. OPEN: amounts for the fuel card, mileage bonus, spot fee, part-worn discount.

## 12-24 EVENING STATE (resume here): SERVED a36f4f6a (12-24 night: + storyfixes, hudtext). Before: 6a8336d4 = everything from 12-24 incl. the TYRE RACK framing fix (rack + every parked car in the free area, no tap under the panel, zoom floor 0.1) and the EVENT CARD polish (locked rows keep lines, CITY + HATCH bracket words, one-line detail labels); storysavecheck paint cases now gated on STORYPAINT/STORYHUB/STORY env. Owner link = the 12-24 evening link (with &stylemix=1). ALL WORKERS IDLE. The owner RESTARTS Claude Code now so the new NOTION connector loads: in the new session first check Notion tools are visible (ToolSearch notion), then start the ROUNDUP PASS (foreman only, nothing changing), then NOTION data tables (reviewed manual pulls), then the QUEUED NEW FEATURES (Story events step 2+ first: make the events playable). Owner still to give notes on the sponsor review doc (claude.ai artifact RAC3R sponsors and deals (review), https://claude.ai/artifact/49fMd8zQr6EzJt5wQHVFqG). Open: lorry/van/quick style shares need a phone judgement (ASK_MAX 0.3 cap on rig steering); 10-car rack taps are narrow (~25-40 px) in portrait.

## QUEUED NEW FEATURES (owner 12-24: build only AFTER the roundup pass; check what exists first, reuse it)
- PROCESSIONS: a themed run has 1, maybe 2; another may appear late in the run by chance (seeded, as the rest of the game). Overtaking any party is fine, no rep loss: they are obstacles. FUNERAL = hearse + black cars, slow and steady. WEDDING = a parody white vintage LIMO (a normal car you can buy and see in traffic, wearing a WEDDING LIVERY when it leads a wedding) + a train of one-colour cars, fast, random lane changes; it may tow small objects on strings that get knocked off and become road debris (reuse debris/loose objects). Followers copy their leader. One convoy system for all (later: classic rally, police escort, transporter convoy).
- STOCK CAR (OVAL) EVENTS IN EARLY CAREER (owner 12-24, beside grass track): plan with the Story events, owner OK first; MICKY TOMSON pays on them.
- STORY EVENTS step 2 onwards (save and pay, first circuit round, mixes, rival spec + career feel, stage events, ARDS, the rest).
- HOME SCENES (ladder order, Carstle track early in parallel; Carstle 250 cars).
- TRACK DAYS + HUB TAPS (owner 12-24, plan agreed in chat, build after the roundup): tapping the TYRE RACK on the home opens it; tapping the ROAD opens TRACK DAYS, also the TOP row of EVENTS. Track days feel like Test mode but with your Story cars: tracks open by rep/licence, ALL test tracks (Bowling Alley, test grounds etc.) open from the start; a track picked -> a setup page: live (world) weather, SOLO (ghosts on, optional) or OPEN TRACK (AI in your class, rolling start, endless: a car pits after ~3 laps and vanishes, a new one joins; no race, no result); the page shows the track price (varies per track, more at famous ones) and its TRACK DAY BADGE once done, which also shows in Test mode when earned in Story. Reuse: ghosts (menu/ghostrow), rolling start, pits, accolades, the costs screen (damage + wear billed), the events table (trackday row), the world weather.
- SPONSOR DEALS (owner 12-24: queue for future work; the design is already agreed - read NOTES OWNER 12-21 SPONSORS, STORY PRIZES, SPONSOR ART ROUND 2, OWNER 12-23 "sponsors later", docs/specs/story-events-next.md section 4 and story/stickerdeals.ts before planning): tiers LOCAL / NATIONAL / BIG / TOP by rep, SPUM the starter sponsor, conditional deals (tyre brands, GO COMPARED clean finish, MOANSTER show, dodgy dealers street races), exclusivity, deals for N events, stickers on the car from deals only, works bonus from car makers, championship + podium bonus hook (story/payout.ts sponsorBonus), sponsor liveries later.
- CHEAP CARS for DYEHATSU, LUNCHIA, LARDER, CHEVVY, TESLUR, JAGWAR, LOTUSS (owner 12-24): the list to the owner before any are made.
- PORSCHES in car batch 19 (road cars + a one-make cup).

- [ ] GAME GUIDE (owner 12-25: "written docs for you to navigate and for us to reference for player tips and loading screens"): last step of the refurb. (1) rerun tools/codemap.mjs and check docs/code-map-intro.md; (2) a plain-words guide to how each system plays, every line checked against the code; (3) new loading tips from it for menu/loadtips.ts (23 now: none on Story, tyre wear, police, slipstream or damage) and recheck the 23; the owner reads the tips before they go in. TIPS DONE 12-25: the owner passed all 25, in menu/loadtips.ts (48 now); GUIDE DONE 12-25 (in Notion, linked from its front page). Still to do: the code map run again at the end of the refurb. DECIDED 12-25: tips stay RANDOM; the guide lives in NOTION beside the tables; the tables are fine for now.
## ROUNDUP PASS (owner 12-24, queued): once today's work is in and solid and NOTHING is changing (workers idle), the FOREMAN himself (not a worker, not juggling) reads the whole game code plus our conversations and writes: (1) a reusable CODE MAP - the hierarchy of systems, files, switches and where things live, so nobody gets lost; (2) a PLAN / PROGRESS CHECK - done, in progress, still to do, with the owner decisions; (3) an IDEA WRANGLE - future ideas and workflows kept tight; (4) GAP FILLS and BUG CATCHES found on the way. Show the owner, then keep the map current. OWNER 12-24 ADD: a GAME DATABASE / BIBLE the owner can view and edit on his laptop (his friend suggested Notion): cars, tracks, events, sponsors, tyres, switches, with what each is for in game and what we call it in chat; source of docs, player tips and future features. DECIDED: NOTION holds the game DATA tables (code stays code); the owner edits there; NO automatic sync - on "pull the Notion changes" the foreman fetches, shows the exact diff, validates (ranges, ids, nothing required empty, knock-on effects), applies to the data files, runs the checks and ships it in a bundle. Owner to connect Notion (connector or an integration key kept outside the repo). Sponsors first.

## 12-24 MIDDAY STATE (resume here): SERVED c6a1ac33 (careerramp words, EVENTS street row count + dark ink, ?worldweather). MERGED NOT SERVED: ?homeclock (4132d471/6707ac06; PC fm91 checks running), testlist trim. WORKERS: GM5 money3 (B time bonus with my target formula: (14 + km x 19.5 / 0.65) x traffic 1/1.05/1.12/1.2 x road 1/1.1/1.1/1.6 twisty x night 1.1; then C highway road/scenery ladder: countryside motorway early, single lane later, Stockholm + Hells Highway much later); GE3 hubfix (three-level event buttons); GS2 missing (?storyevents step 1 data + rows + street spec ceiling; PC checks; revert testlist joins); GT3 stacks (trailer smoke, then home rack tyres via the real tyre painter); GA2 finish (one-sided tyres + verify check); GH2 dressing (?homecars: cars parked outside caravan, capacity 10-12 .. ~100, NO SPACE refusal, wonky angles per use, exact per-car taps, selected car idling); GW surfaces (hub follows world weather). QUEUED: STOCKHOLM SINGLE-LANE PETROL STATIONS/GARAGES ACROSS THE ROAD (owner 12-24 screenshots; old generator bug: highway/stations.ts, cityplan.ts) - next free slot; HOME SCENES for every home + THE CARSTLE with its private test track (owner: include in the homes work; ask order); hub weather line under the clock (GW step 3 after homeclock). OWNER OPEN: drunk drivers (remind), ARDS car pick (BMV EM5?) + hire fee meaning, banger-bash cap, folk-friday, round length, parking/drift rep, homes order.

## 12-24 MORNING ANSWERS (resume here): hub clock - YES time passes at home (GM5 worker/money3: ?homeclock, then ?hwbonus). Early wins - NOT YET lowered (leave). Labels - every career difficulty shows ROOKIES..PROS by career progress (names + behaviour); lap times stay difficulty x progress (GR2 worker/runcosts, ?careerramp words only). Time bonus tiers +25/50/100 % OK FOR NOW (GM5 part B: target time from bot data, I set numbers). Story events 10 Qs - ASK AGAIN. Drunk drivers - no answer, REMIND. NEW ASK: live current weather on the home hub - weather is per event only (world/weather.ts rolls at race start from the season); needs owner decision whether hub weather = the weather events start in. Itch: not yet.

## MORNING 12-24 FOR THE OWNER: served a45c75b3. NEW to test: ?hudrig camera (car+trailer clear of controls, centred on highways), Story home 2nd row (alarm clock + name), DRIVERS row on run/race panels (styles really used), landscape pre-run fit, street race fixes (HUD gap, last = -1 rep, readable cards), ?careerramp (ramp, labels, payouts - proven to ACCEPT: rep 0 win £625, rep 1000 win £62,500). Link = previous + &hudrig=1&careerramp=1. QUESTIONS: drunk strength (remind); hub clock still at home - should time pass at home?; early 9-car win £720 vs his ~£500; GAME top field tops at HOT SHOTS (PROS only on Real); highway time bonus tiers (+25/50/100 %); Story events 10 Qs; itch (not yet).

## OWNER ASLEEP 12-24 ~00:50 - work overnight; DuckDuckGo CLOSED 02:31 as OK-d (graceful close ignored; stopped by its main PID 17868; free RAM 1.6 GB after); morning: one link + test notes + questions (REMIND drunk drivers testing; hub clock stands still at home (game clock runs only while driving) - should time pass at home?; time bonus tiers, Story events 10 Qs, drunk strength, payout table with new prize scale, camera result)

## 00000. HANDOVER 12-23 END OF DAY (foreman) - resume from here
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

## CI (12-23)
- GitHub checks failed every push since 12-20 (menucheck MAIN MENU at 844x390; thumbcheck storyhub thumbnail). Worker GQ on it (worker/menufix). READ EVERY CI RESULT after a push from now on.

## REMINDER FOR THE OWNER (12-23)
- Owner 12-23 evening: NO ITCH yet - payouts, labels, sticker fixes etc. first. Ask again after.
- ASK AGAIN later: drunk drivers stronger (b)?
- When water, fuel, milk and oil all look the same as they wipe off and spread (the SMALL-SQUARE style, worker GL), REMIND the owner about pushing to itch, and ASK first (never push without his yes).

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

## 0. NOW AND NEXT (12-16 end of day) - the order of work; details in the entries below

RUNNING (3 workers max, laptop memory; heavy runs on the PC via pc-run.sh):
- GD worker/codriverall (from c613ce29): CO-DRIVER ON EVERY RALLY STAGE except Dakar (co-driver passed 12-21, now default).
- GE worker/racerows (from 4ea9560c): BATCH 18 CHUNK 0 - several race versions per road car, the WRC class, SERIES_TYPES, pit/fuel by race row; then chunks 1-4 (WRC, Rally2, BTCC, GT3+RX), 42 race cars + 29 road twins approved 12-21.
- FY3 worker/storyfly3: the fly with a CSS countryside transit scene (owner 12-21).
- GF2 worker/flogger2 (from 05b9fc4c): Flogger step 2 behind ?flogger - car instances (duplicates, no limit), SELL, TEST DRIVE, strip fix, purchase moment, Story garage own cars + own levels.
- GF MERGED b70bcbec (worker/flogger 80032c13), ON TEST behind ?flogger: FLOGGER step 1. NEXT (queued): Flogger step 2 - owned car INSTANCES (duplicates allowed, no car limit at any home), SELL, TEST DRIVE; the strip money cell clips £50,000 at 390 px (fix).
- NEXT FREE SLOT (owner 12-21): TEST CENTRE FIXES for FE (worker/teacher): lesson 2 indicate at the first roundabout; boxes auto-hide after reading time; lesson 4 stays in car park A (nose in, pull out, reverse in; no drive to car park B); LIGHTS ON instruction at night.
- QUEUED LATER (owner 12-21, with Story sponsors): SPONSOR LIVERIES - full schemes in each sponsor's colours, offered by a signed sponsor, a pay bonus for running it, unlocked in Test mode too.
- QUEUED (owner 12-21, after ALL sponsor art is approved): A BOARDS PASS - where sponsor boards stand (placement, spacing, angles, which brands where - e.g. tyre brands at circuits, fuel at the highway, local dealers on rally stages), across every level type.
- QUEUED LATER (owner 12-21, not urgent): REAR PARTS OFF - rear springs/arms, rear axles, prop shafts (and other drive parts) can be thrown like the front ones; check every vehicle (incl. rigs, buses, off-road); physics/damage change: measure.
- QUEUED (owner 12-21): PIT STOPS WORK FOR EVERY CAR - a check job: every class with PIT STOPS switched on pits, refuels and changes tyres correctly (road, rally, RX, touring, off-road, trucks); fix what fails; NO default/rule change (suggest pit rules per event and ask).
- QUEUED (owner 12-21, design agreed, NOTES INSURANCE): STORY INSURANCE - after the REPAIR BILL (rows 92-93) is built; BANK splits into BANK + INSURANCE; quotes via GO COMPARED.
- QUEUED (owner 12-21): DAKAR CO-DRIVER - general phrases, not pace notes ("you're going off course, mind that"), same voice; after GD.
- GF worker/flogger (from ad24f7a3): BUY & SELL step 1 behind ?flogger - FLOGGER swipe adverts (random spec per site, shelf life, limited listings), BUY to the pitch, one money function in bank.ts writing every BARCLUNKS line.
- GS worker/stickers (from b75b0507): SPONSOR STICKER SAMPLES (CASTRAIT, MOANSTER, SPUM, HONEST RON'S) as sticker + board, behind ?stickersample, for the owner's style OK.
- GR MERGED ad24f7a3 (worker/nobits 1ade7a5c): the bits-falling sound REMOVED (owner 12-21). SERVED ad24f7a3 (with the bank).
- GB MERGED fa9db5dd (worker/storybank b1761dcc), ON TEST behind ?storybank (bank numbers OK for now): THE STORY BANK behind ?storybank - BARCLUNKS main = your payments, a LOANS button (3 terms stated up front, limit by rep), the loan in the save and the strip; numbers in one table (story/bank.ts) as proposals for the owner. Repay-from-prize written, not wired (no Story prizes yet).
- DONE ed770382 (foreman): ?loadquiet - a loading screen is silent (owner 12-21: "loading screens sometimes play the sounds of the event"); IDEA (owner, later): calm lift-music for loading screens.
- SERVED 266dc637: licacc + teacher lessons + Story pause ways (fmli19 worldhash/simhash/page errors pass; fmpw20 page errors none).
- FY2 worker/storyfly (from e860960b): THE STORY FLY REDONE (owner 12-21 phone: the 500 ms veil "is not convincing ... too short, you can see the transition"): menus fall away, the real camera zooms out from the menu race, flies and blurs, the hub swaps in behind the blur, the camera flies in on the home, the menus rock back in; the same reversed for MAIN MENU.
- DONE e860960b (foreman): STORY PAUSE WAYS (owner 12-21): in a Story event the pause menu has HOME and MAIN MENU, no TRACK SELECT (Test mode only).
- FT worker/aifollow (from 3c29d0ce): AI FOLLOW-UP behind ?wideline - why single-seaters run over the limit (Sillystone kink; the plain game too), the wet and Shelsley regressions; mechanism first.
- FU worker/frametidy (from c65169c1): FRAME TIDY-UP steps 1-2 (?tileup one tile upload a frame; ?carsprite counters then prebuilt car sprites), same game, A/B.
- FS MERGED c65169c1 (worker/hwcards 1b4f3bf4): all 15 highway road cards (14 new, the approved one byte-identical); ?hwcards = no code-painted fallback (a plain menu card under the picture); paintCard deleted once the owner passes it.
- FN MERGED df0caa18 (worker/wideline 29da2cfd), behind ?wideline: best driver's braking share 0.65 by skill, push moments (2.5-5 % once a corner, skill x aggression, never wet/snow/close behind), the plan reads the fitted tyre per surface; carstats NOT stale (197/208 identical). d4 48 races: incidents base 74 -> 61, laps 0.6-0.7 % quicker every band, off-road 264 -> 334 (inside the spread). WORSE: wet grid off-road 70 -> 118, Shelsley AI 3.3-3.6 % slower; single-seaters faster at the Sillystone kink (F2 offs 2 -> 8; the PLAIN game already has F1 16/40 off there - likely downforce not in the plan grip). NEXT (queued, AI FOLLOW-UP): single-seaters over the limit (downforce in the plan?), the wet and the hill-climb regressions - measure, behind ?wideline.
- FO MERGED 134fb440 (worker/dakarground squashed), behind ?gateblind: each gate-blind driver drives its own smooth seeded curve through its gate pick (no spokes, no kinks; laid marks the same: laid vs live spread dakar-1 11.8 vs 12.3 m, dakar-4 10.2 vs 10.1, dakar-6 9.4 vs 9.3), holds to the speed a rock it SEES can be swerved or stopped from after its reaction (sight 35-75 m and reaction 0.6-0.25 s by skill; what is seen too late is hit). A read of dips/crests on the own path measured no effect, not kept. Chord -> curve, 15 AI, 667 s: dakar-1 d0 finishers 0-1 -> 4-5, put-backs 59-63 -> 44-65, stuck 2-4 -> 15-22; dakar-4 d0 finishers 0 -> 3, put-backs 243-244 -> 49-68; dakar-6 d0 finishers 6-7 -> 8-10; still ~2-3x the gateblind-off time. Pictures C:\Users\Admin\Desktop\G\_fo-pics (fo-before/after-dakar1/4-d0-s1.png). OWNER TEST: the smoothed marks and drivers; on a pass gateblind becomes the default.
QUEUED (after FN merges, it builds on the plan grip): AI TYRE CHOICE, behind a switch (owner 12-20: "it should be based on what tyres the AI are using - tyre choice goes with track; more premium tyres can be randomly applied to the field, so some racers can afford them, some can't; driver skill doesn't come into it, but maybe a higher chance higher-skilled drivers picked wets on a wet day"). TODAY: AI run their stock tyre (pre-spun) except race-series builds (racegrip fitRaceTyre). PLAN: each AI car fits a tyre its class may use (TYRES cls + tyreFits) suited to the event's surfaces (gravel stage: gravel / soft gravel; tarmac circuit: road sport / semi-slick; snow: studded; series cars keep the series tyre); a seeded per-car BUDGET (not skill) decides how premium (price tiers); on a WET day the chance of wets rises with skill; the speed plan reads the fitted tyre (FN generalises planGripOf). Measure the field's pace / incidents before and after, per class. Plan to the owner first.
QUEUED (after FN, owner 12-20 YES): TARMAC SLIDE HOLD for skilled drivers - a small held slide on dry tarmac (skill >= 0.8, feathered throttle + counter-steer, driverSlide's hold reused), and a MID-CORNER SAVE (front slipping: a light brake + throttle cut, not only a lift); dry and wet measured apart (the wet-tarmac hold once made 3x the offs).
DONE (FQ, merged a5a110af): TEST CENTRE PULL-AWAY (owner 12-20 phone, ?tcmissions2&tcexaminer: passed Mission 5 "4 minor faults" - "I could actually just work my way through it ... really close"; "when told to park in a box etc. it doesn't tell you to pull away again - it would be nice if you're told to stay still for a moment and pull out again"). After every stop the examiner asks for (pull up on the left, the bay, the parallel park, the hill start's stop): a hold ("stay there a moment", the car stationary ~2-3 s, handbrake optional), then "move off when you're ready" (the real-test call; moving off is judged as the others: signal, no rolling back), then the route goes on. Look at what exists first (missions/, the examiner box, guidepause.ts). Behind ?tcexaminer. PLUS THE RING ROUNDABOUTS (owner 12-20, on the layout picture fipics/tc-layout-problems.png): "the road doesn't join correctly on any of the 4 major roundabouts, it weaves off to the side weirdly - can it just meet the roundabouts normally rather than slip-roading onto them": the ring road bulges out to pass through each of its four roundabouts (west, north, east, south); re-lay it so each roundabout sits on the ring and every arm meets it head-on (radial approach, give-way line), level data (tcroads.ts), behind the switch; re-check learner traffic, the missions' routes and props after; picture before/after. "The other bits seem okay" AND (owner 12-20 "B, go ahead"): (1) the west knot: the mini roundabout removed, Oak Close / Elm Road / the feeder a plain give-way crossroads set back from the ring's west roundabout; (2) the four turning heads in open tarmac deleted (cars turn in the open area), the other three (the stub T-head, the west road end, Oak Close's cul-de-sac) made hammerheads - MEASURE first whether the learner traffic can reverse out of a hammerhead; (3) the dual carriageway and (4) Oak Close left as they are. AND THE MARKINGS (owner 12-20, their phone shot of 12-19 19:44, copy at scratchpad fipics/owner-marking-1219.png: the road from the forecourt down to the T, night): "that strange marking is still there - use English road markings": a Y-shaped split arrow (one stem, two heads left and right) in the lane, and two grey squares on the road ahead of it; every marking on the site to the UK's own diagrams (TSRGD / the Highway Code: give-way double dashes and the triangle, STOP line + STOP word only with a STOP sign, centre dashes, warning lines, turn arrows only where lanes split, zebra zig-zags) - no split Y arrow, no stray blocks; a whole-site marking sheet before / after.
FRAME DROPS STUDY DONE 12-20 (worker FM, merged a774f81e; docs/specs/frame-drops.md, tools/phoneslow.mjs; phone data up to 12-16): slow frames are single spikes (93 %), worst in a race's first 3 s (1.5 % vs 0.3-0.5 %); classes: nothing of ours 38-43 %, tile UPLOAD bursts 18-22 % (3+ tiles uploaded in one frame: 2.6 % slow vs 0.3 %; prefetch paints tiles ahead but uploads on first draw), our JS 16-17 % (the cars layer 6.2 ms before a slow frame vs 0.15 normal; one costly sim step, not catch-up), race start 12 %. PLAN (owner 12-20 "you can tidy up", same game: simhash / worldhash / renderhash unchanged, each behind a switch, A/B): (1) upload prefetched tiles one a frame (sink.preload exists), (2) car pictures: counters first, then prebuild the field's sprites at load + grow-only canvas, (3) start window: re-measure with ?loadall phone reports first, (4) memoise querySubtrackInto + a per-section sim clock in the report.
DONE (FR, merged - see the FR line): STORY STAGE 1 (owner 12-20: queued after the Test Centre job), behind ?story: a Story save apart from Test mode (money, rep, difficulty, licences, owned cars, events done), auto-save plus the agreed copy/paste SAVE CODE; the start: difficulty picked once (start money Mobile game 3,000 / Game 2,200 / Realish 1,600 / Real but you're rich 1,200 / Real 900), then name + race number; main-menu gating as agreed 12-14 (Test greyed until the test is tried or Story backed out of; Settings/Accolades/Credits open). Look at profile.ts / menu/profile.ts / settings.ts / the tc gating first; plan to the owner before building. The 10-stage plan and the owner's 12-20 answers: section 0a STORY lines below.
DONE (FS, merged c65169c1): HIGHWAY CARDS - owner 12-20 "yes, I like, do them all and remove the fallback pictures": the other 14 road-layout cards (3 sceneries x 5 roads, the FK way: tools/thumbart/scenes7.mjs, art/index.json 'hw-<scenery>-<road>'), then the code-painted fallback cards (roadpick.ts paintCard under paintSceneryPicture) removed from the scenery and layout menus.
FU DONE 12-21, NOT MERGED (worker/frametidy 42352d1f, both off-by-default switches, A/B in its frame-drops.md s.6): ?tileup (prefetched tiles uploaded one a frame, within one tile of the view): highway x2 uploads 35 -> 49-56, work p99 44.5-49.5 -> 50.8-56.1 ms, no gain; every 3+ upload burst also painted a tile inline in the same frame (fly-in hand-over), which prefetch cannot cover - a real fix changes how an inline tile reaches the screen. ?carsprite (prebuild + grow-only canvases): the field's sprites are already built behind the loading screen; reallocs 12 -> 0 (0.5-1.4 ms per 20 s race); the real cars-layer spike is highway traffic's first-sight sprites (1-3 per race, 17-67 ms). worldhash/simhash/renderhash unchanged. MORNING QUESTION: neither measured better on the PC - drop both, or merge for a phone test? And a plan for the highway traffic sprite spike / the inline tile hand-over?
FX MERGED ad3e5ece (worker/storylic 3bf88eba), ON TEST: ?story - passing THE TEST (tc5) grants the driving licence (sheet row DRIVING LICENCE: EARNED; gate opens); passed missions in save.done, ticked and blue (#4fd8ff) in the mission list, replayable, the test shows LICENCE HELD (Story only; a restart clears the ticks, keeps the licence). ?indcancel: the indicator cancels like a real stalk (after a 30 deg turn its way, wheel back under 0.08, no longer turning), 8 s timer kept; NOT measured (owner: "I'm going to test it"). NOTE: at a roundabout exit the examiner wants LEFT; a RIGHT still lit at the exit = WRONG SIGNAL (UK rule). OWNER OK NEEDED: FX's words for missions 1-4 (signal cues in M1, M2, M4; examiner lines in M1, M2; a WHAT THE TEST ADDS card in M4).
FW MERGED bec585ca (worker/albertpark 648fd169), ON TEST behind ?albertpark: ALBERT SPARK (names proposed: Albert Spark; Albert Parked, Albert Bark), the Albert Park GP circuit at 1/2 (real 5278 m, game 2636 m) from OSM park roads, lake, 1073 trees, laid pit lane (joins 3.6 m off centre), 6 stands, 8 gravel traps, Armco + fences; menu card (Melbourne towers over the lake). Lapdriver 125.3 s (Mugellow 124.1); AI field 6 cars x 3 laps d0/d4 both seeds all finish, 3-7 incidents a run; the d4 s7 car off 22 s on the pit straight at the old lane end -> 4.2 s after the join fix. propcheck/barriercheck/venueaudit/solidcheck clean. Switch off: worldhash/simhash unchanged.
FY MERGED 73ce5046 (worker/softsignal d5b5c372), ON TEST behind ?tcexaminer: SOFT SIGNALS - no signal = a minor; the other side only = ADVICE on the sheet, never counted; the 5-minor fail needs one non-signal minor; a signal counts any time from 60 m out until the manoeuvre is done (a lamp cancelled mid-roundabout still counts; right on a roundabout approach never wrong); all 12 signal spots match the real turn (heading -92..+91 deg) within 3.6 m of the junction on ?tclayout4. ?compassfinish built d4293e51 (the Dakar compass points to the finish after the last gate).
RUNNING AS FC STEP 3 (12-21: owner picked the voice vctk-p243, CC BY 4.0): Sweaty Lamb in game behind ?codriver, CO-DRIVER settings (mute, EARLY/NORMAL/LATE) in SETTINGS + PAUSE, credits line. Steps 1-2 were: CO-DRIVER PACE NOTES (owner 12-21, NOTES "CO-DRIVER"): step 1 the notes for Sweaty Lamb (Wales) as text + a map for the owner to check; step 2 two or three British Piper voice samples (licence checked) for the owner to pick; step 3 Sweaty Lamb on a link behind ?codriver with the voice and the CO-DRIVER settings (Settings + pause menu: mute, early/normal/late, remembered); step 4 every rally stage after the pass. Dakar: none (later idea: casual co-driver lines).
FE MERGED 686510be (worker/teacher 4fdd5e38), ON TEST behind ?tcexaminer: lessons 1-4 have a TEACHER box with a line for every step (where to go, what to do, what is coming, signal cues), the test keeps the EXAMINER; FX's card additions in. All four lessons driven by script and passed at both sizes (55 lines, none off screen). NOT replayed under ?tclayout4 (only loaded): watch the M2 roundabout lines on the phone.
FT MERGED c9acc86e (worker/aifollow ed5ae9f9), ON TEST behind ?wideline (round 5): the driver pedal law read in road-car units (12 single-seaters only, ratio 0.30-0.36; every road car ratio 1) + a lock release after a locked wheel by the driver's own reaction (no-ABS cars only) + the wide solve left off a stage's run-out. F1 locked braking 20 % -> 1 %, F1 d4 field incidents 135 -> 98, off-road 637 -> 446 car-s, contact 243 -> 442 s (bunches more); single-seater laps no slower (Formula Won Real Monaco 65.0 -> 61.7 s); kink offs NOT down (F1 12 -> 10 of 40, F2 8 -> 11: within seed spread; cause of the remaining offs not found: cars carry 7-20 km/h over plan into the apex); ABS road cars, dry/wet/rolling and the highway identical; wet +23 % off-road still unexplained. Hill climb: the finish crossing 38.5 -> 42.2 m/s (base 43.8).
FH STEP 1 MERGED a29bca51 (worker/storyhub d1dcdb34), ON TEST behind ?story&storyhub: the hub level "Sunnyvale" holiday park (rows of caravans, 5 real parked cars, lamps lit at night, bins/tables/washing lines), your pitch 23 m for the longest rig (the Scanyah artic + trailer), scene camera centred in the free screen, strip + menu (below / left), EVENTS -> LICENCES (missions 1-5, ADVANCED + ARDS locked), GARAGE zoom (owned cars), joker exit arrow (tap = EVENTS), car tap = GARAGE, empty pitch hint, MORE (HOMES, SAVE CODE, RESTART), MAIN MENU, the blur fly menu race <-> hub, Story results RETRY / HOME, L plates until the licence. Hub load 2.2-4.4 s (1x-4x CPU). DONE (FH, merged d25f4f1d): statics 11 x 3.8 m (your decking, steps, bin, gas), neighbours 7 m apart on your row, every pitch a kerbed concrete pad. NEXT, after the owner tests step 1: step 2 the drive-out (the 12-08 vision: country roads, endless highway while you pick, exit, the event gates). &hubcar=ID stands a car on the pitch until BUY exists.
DONE 12-21: GATEBLIND PASS (FZ, merged f8503f84, worker/gbpass 16f45f4c): gate by gate is the default on every Dakar stage; the switch and testlist entry gone; sameness: dakar-1 d0 s1 fj-gates result byte-identical to the old &gateblind=1 (put-backs 65, finishers 4, stuck 22); simhash TOTAL unchanged 0bac57ad (no Dakar level in its set), worldhash unchanged.
(was) RUNNING AS FW (worker/albertpark from 31edda02): TRACK - the Albert Park GP circuit behind ?albertpark (approved track list), the Mugellow way (OSM trace at 1/2, natural line, props pass, barrier check, consistency audit, AI field d0/d4 both seeds, pictures, pun name proposed).
FV REPORTED 12-21 (worker/simclock 6993b1d1, frame-drops.md s.7): SIM CLOCK in the ?report=1 row (16 numbers on the end, phoneslow SIM CLOCK table): in a sim step over 6 ms (PC x4, 5 AI) the AI cars are 61-67 % (decision ~1/3, applyGround ~1/4, own physics ~1/5, clampWorld ~1/10), then the loose-cone step 1.5-1.7 ms on whaanga/mexico (runs even with nothing loose). START WINDOW with ?loadall (12-20 phone runs, small sample): slow 0-6 s 1.18 % -> 1.17 %, HUD layer before a slow start frame 4.69 -> 1.90 ms, start class share 12.4 -> 7.2 %. ?subtrackmemo NOT MERGED: snow edge band -3.5..-12 %, road height +23..27 % (MORNING QUESTION with FU's two). NOW: FV splits the sim clock out to merge alone (worker/simclock2), then ?coneskip (identical-result skip of the cone step; simhash TOTAL proof with it on), applyGround reported only.
WHEN THE QUEUE RUNS DRY (owner 12-13 plan, re-checked 12-20; the full wording in "OVERNIGHT EXTRAS" below): BUILT since: all 9 WRC stages, Dakar 4-6, Hockenheim, Mugello. LEFT: (a) CAR BATCHES 18+, thin classes first: classcheck 12-20 lists 20 thin classes (8 one-make), but it counts roster rows, not the race builds batches 15-17 added (Rally4, Drift Pro ...) - the first step is a plan from what the player really gets in each class (classcheck --grid), names proposed to the owner; (b) TRACKS: F1 Albert Park, Interlagos, Red Bull Ring, Zandvoort, Imola, Montreal, Singapore (night); Mondello Park; Isle of Man Mountain Course in stages; Portimao; the Nurburgring GP loop as a second layout beside the Nordschleife; every one the standard steps (natural line, props pass, barrier check, full size); (c) DEMOLITION DERBY (owner design 12-13: UK style, laps, reversing, damage points, out when it cannot move ~10 s / engine dead / two wheels lost; LAST CAR STANDING, MOST POINTS, LAPS + POINTS).
- FR MERGED (worker/story1 b848a873): STORY STAGE 1 behind ?story - save carsim.story.v1, save code R3S1-<base64url JSON>-<FNV-1a> (name + number carried, name re-filtered; storysavecheck ALL OK), the start (5 difficulties, locked), identity, placeholder hub (DRIVING TEST / SAVE CODE / RESTART STORY), gating (locked -> Test Centre only -> all; menu only). Wording FR's ("THE REST OF STORY IS COMING" etc.). NEXT: Story stage 2 (the licence chapter) after the owner tests stage 1.
- FQ MERGED a5a110af (worker/tcround4 fa04ee5b): ?tclayout4 (ring roundabouts head-on, west crossroads, turning heads gone, 3 T-bar hammerheads, Y arrow gone, zebra give-way lines) + ?tcexaminer (2.5 s hold then MOVE OFF after the hill start and the bay) + Mission 4 cues (WELL PARKED., what is missing while nearly parked) + start cards on every restart (?tcmissions2). MORNING QUESTIONS: (1) learners cannot reverse out of a hammerhead, so 5 roads lose their learner traffic (forecourt north 26->0, service road 158->7, skid pan road 22->0, Park St side 20->0, west road 12->0, cul-de-sac 11->0; Park Street 300->172) - accept, or a learner turn-round (its own job)?; (2) park tolerances unchanged (8 deg, 90 % in, under 1 km/h for 1 s); FQ suggests 10 deg and 2 km/h; (3) the mission boxes and the lap line are game goals, not UK paint - keep?; (4) Elm Road keeps its turning circle; the ring exits have no splitter islands - fine?; (5) the Mission 4 examiner words (FQ's).
- MORNING QUESTION (owner 12-21): the two GREY SQUARES in the owner's 12-19 Test Centre night shot are NOT paint - FQ found they are the car's own EXHAUST puffs (render/enginesmoke.ts emitEngineSmoke via particles.ts emitPuff; cold air / night shows them most; every level). The Y arrow was paint and is gone under ?tclayout4. Ask: keep the exhaust as is, or make the puffs softer / rounder / fainter (its own job)?
- LOADING ALL + THE FP BAR PASSED 12-20 (owner "both pass", with the steering presets 674894c5): the default, switch gone.
- FP MERGED 42c2317f (worker/loadbar 87ea87ac): the ?loadall bar in straight lines at one pace (game/loadbar.ts); stalls over 300 ms 14 -> 1 in 7 cases, Sweaty Lamb first load longest stall 4600 -> 117 ms, no end leap; a 0.005-0.012 dip at the work end left; load time +0-100 ms (up to ~0.5 s on a first highway load). simhash on the PC (fmbar1) pending.
GATEBLIND PASSED 12-20 (owner: "the AI clearly go to gates and then figure out where to go"): make it the default AFTER FO's smooth paths / ground reading merge (FO works on the switch now) and the owner's look at the smoothed marks. MERGED 12-20: worker/gateblind e45d1ab3 - DAKAR GATE AI behind ?gateblind, ON TEST (owner 12-20: "that looks perfect ... Dakar was unrealistic and people didn't crash, that's not Dakar - keep it and have me test it"): a driver knows only the gate in front, picks its own point in it; variety gate std 0.2-0.8 m -> 7-13 m; dakar-1 / 4 no finisher in 667 s (62-311 put-backs), dakar-6 half finish at 2.6x the time. OPEN (owner: "kinda 3, but I thought we had a system for this already - check first, talk to me"): the AI reading open ground (sand, dips, rocks at speed).
HIGHWAY CARD ART: the first card (hw-countryside-twisty) APPROVED 12-20; the rest queued (above).
LOOSESURF PASSED 12-20 (3cee2ce3, the default; switch and test entry gone).
MERGED 12-20: worker/tc3 TEST CENTRE ROUND 3 behind ?tcmissions2 / ?tcexaminer (no hidden zebra / roundabout speed, 30 signs + examiner says the limit, silent instruction cards, new mission starts); OPEN: the owner's OK on the road-layout plan (west knot, seven turning-head loops, Oak Close, dual-carriageway end roundabouts: picture tools/scratch/fi-layout.mjs), whether the zebra should get walkers, mission 3's start (cone apron, not a road), repeat 30 signs on the ring for mission 2.
MERGED 12-20 NIGHT: worker/hudcol 0612c2c8 - HUD colours option A (Lightning leads), PASSED 12-20 and the default: one HUD colour table (hud/hudpalette.ts), the menu's pixel bevel on panels; greens that meant something are blue (GO lights, GAS, tyre in range, NEW BEST...); best lap / P1 kept GOLD (owner to confirm gold vs blue - the worker's pick, picture best-gold vs best-blue); police blue, gate tick unchanged.
MERGED 12-20 MORNING: worker/loadall - L1 LOADING ALL behind ?loadall , on test (owner 12-20: the screen stays up 240 ms a word of its tip; ?tipms dial gone; kept load times checked as plain numbers under 60 s): post-fade work moved up front (reach field, a first frame, the fly-in's marks tiles), the bar by measured stage times (kept per track in localStorage). Measured: worst post-fade gap Spa 2.2 s -> 0.33, Sillystone 0.72 -> 0.37, marks in the fly-in 26-379 ms -> 0; the hill climb worse (0.8 -> 1.25 s); total load longer by the moved work (~0.4-3 s at x4); a first load of a long level still plateaus (one long task). Owner questions: tip time rule, localStorage stage times, the longer load.
MERGED 12-20 NIGHT: worker/cardfix be33578d - every track card shows its length (8 set stages, 3 hill climbs = COURSE, the generator), a fix, no switch. Dakar mud pop NOT reproduced (no switch built): ask the owner when it shows. Owner to say: Sweaty Lamb / Killder show the road total 1.99 / 2.18 km, the finish is 1.82 / 1.97.
WIDELINE (worker/wideline 3bcdb172, NOT MERGED; ROUND 3 12-20: no row gives a lighter Sillystone brake AND d4 off-road no worse than base - lighter pedal p1-55: peak 0.50-0.69 g vs 0.65-0.87, d4 off-road 427 vs 322; p1-65: off-road 306 vs 322 but not reliably lighter, laps = base; the entry-grip circle made it worse, removed. Foreman recommends DROP; asked the owner: drop, or phone-test the lighter pedal). Earlier: ROUND 1 REPORTED (not merged): laps 1.0-2.4 % quicker, but the field suite worse at d4 (incidents 48 -> 66, off-road +30-100 %) and the Sillystone brake 2-5 m later but HARDER (0.66 -> 0.88 g); the line DOES use the width (60 %) - the short radius is the smoothing (R 48 vs best peak ~73 m with the next corner); real full-brake 10.3 m/s2 tarmac vs the plan 7.7. ROUND 2 REPORTED (2408025e, not merged): round-1 field variants never reached the races (fixed); ablation: line-only brings the d4 spins, brake-only the well-offs; one fix (wall room from the plain 1.6 m reach): d2 23 incidents vs base 43 (BETTER), d4 47 vs 52 but off-road 225 vs 157 (+43 %, WORSE); laps 1-2 % quicker; the Sillystone pole brake later and shorter but HARDER on every row (0.66-0.87 g -> 0.72-1.14). Highway out of the brake change (simhash SAME with it on). ROUND 3 running: the pedal by the NEEDED decel (lighter, lift/dab when the shed is small), corner-entry front grip (combined braking + turning) for the d4 entry spins, first-30-s split base vs wideline; d4 rows 48 races.
MERGED 12-20 NIGHT: ?linevary rework 37f2116d (laid marks by the live AI's own habits, made ready on the loading screen; live driving unchanged; open: dakar-6 salt d4 live spread ~3x the laid); highway 29946fb9 (solo finish from the green line FIXED - in directly; ?hwlorries=N dial (seen 3.8 % at =3, 5.1 % at =5; was 2.9 %); ?picload pictures cached on the boot bar (Fast 3G: 71 of 77 pictures in by the bar's end, was 0); the 15 road-layout cards have no hand-made art - needs art). MERGED 12-19: PASS a96e3c61 (EY) - buildlist, racegrip, axlegrip, enginelevel are the default; NEW DEFAULT simhash 9df903f122c12abc71656b508518689f33ba0c9c6da2836260dad751875e7a54 (axlegrip), worldhash 2f814c13... unchanged. ?axlegrip 6973a38f (PASSED), ?enginelevel 4c196158 (PASSED, the Nova and the character rule kept as built), ?linevary b3bf2c37 (on test). Served b3bf2c37 (verify OK; worldhash/simhash TOTALS unchanged).
NEXT WORKER (first free slot) - EXAMINER JOB (owner phone 12-19, mission 5 THE TEST with ?tcexaminer): (a) BUG: from the car park the first line TAKE THE NEXT RIGHT is unclear - a roundabout half on the car park edge, then a junction after it where the line actually means; the owner took both and the run did NOT progress; make the way unambiguous AND make every step progress on the right road (drive the whole route by script and by hand); (b) INDICATORS (car.indicator, the HUD arrows / Q E): not signalling before a turn, a roundabout exit or pulling up = a minor fault; (c) the EXAMINER REMINDS in his box: not signalling as a turn nears ("remember to signal"), over the limit ("watch your speed"). No banners.
ORDER (owner 12-19: bugs first): the examiner (running, FB), THEN the HIGHWAY JOB (below), THEN the AI LINES JOB (owner 12-19 YES, ?wideline): the racing line does not use the road's width through bends (Sillystone: the 55 deg left kink after the start straight - centre R ~30 m, 13 m wide; the line R 48 m where ~110-130 m fits; the pole car brakes 100 -> ~78 km/h for it; tools/scratch/fm-polebrake.mjs, fm-pbpath.mjs). Owner: "make the better lines and lift and dab braking everywhere ... make the AI push its line and go faster". ONE AI system (ai/line.ts build + smooth), every track: (1) MEASURE per corner on many tracks: the width the line uses vs the road, its radius vs the widest that fits, the plan's drop and the brake used; (2) the line out-in-out to the edges (kerb margin kept), kinks straightened; (3) where the plan's drop is small, lift or dab, not a full brake (the steady pedal exists); OWNER 12-19 on the Sillystone kink: "you have to brake for that corner, but not that aggressively, and not that far ahead" - so ALSO the braking point: measure the plan's braking decel (brakeG x kBrake) against what the car can really do, brake later and lighter where it holds; (4) laps faster, offs and contacts no worse (aifieldsuite), every start/road/mode type; behind ?wideline. PART B (owner 12-19, after A measures; build on what exists - ai/traits.ts pace/skill/aggression, ai/driverSlide.ts slide hold/catch (slippery ground only today: on wet tarmac the hold MEASURED 3x the offs), the drift controller (drift events only), mistakes): higher-skill / higher-aggression drivers PUSH past the plan at times (and pay for it sometimes); a near-grip-loss SAVE may brake mid-corner as well as in a straight line; slides HELD and controlled with feathered throttle (and counter-steer), not only lifted out of. Plan to the owner first. PART C (owner 12-19): PATCHES (puddles, snow, ice, oil, mud; on tarmac AND dirt) - the AI still brakes harshly / swerves at them on the phone. WANTED: an ATTEMPT to drift toward the higher-grip ground, smooth, never sharp, better with skill (low-skill drivers barely try), and no slamming the brakes (a lift at most, as patchPlan says). LOOK FIRST at what exists: ai/patchPlan.ts (the plan: short patch none, sustained by share, never harder than a lift), ai/line.ts ~388 (a gentle grip bias in the line; 0.35 yanked kinks), ai/cornerLine.ts (steering round a patch like a cone put the field on the oil MORE - measured), the felt grip (driverFelt) and the slide catch. MEASURE where the harsh brake and the swerve really come from (brake and lateral jerk at patch edges, per source) before changing anything.
HIGHWAY JOB: (a) BUG: solo highway runs (no AI) do not start / end as a race (owner 12-19): a solo 5 KM run counts its distance DURING the rolling start (it must count from the green only), and reaching 5 km did NOT trigger the finish; CAUSE OF THE FIRST (read 12-19): highwayrace.ts createHwFlow puts the finish at the SPAWN's road distance + 5000 (sRef), not the green line (HW_LINE_M 260 m up the road, rollgrid.ts) - make it the green line + the distance, ONE line for everyone (owner: AI and player the same start and finish); the time finish from the green too; probe tools/scratch/fm-hwsolo.mjs (its demo driver did not drive on the highway - fix the probe or drive by input); solo ENDLESS has no start at all (by design: check with the owner what a solo endless run should do); (b) LORRIES: the set shares are 5 / 3 / 1 % of new vehicles (ai/trafficRig.ts) but the 45 m / 50 m room rule likely leaves ~1 % seen; measure the real on-road share, then a ?hwlorries dial (3 and 5 % SEEN, every highway type) for the owner to pick; (c) PICTURES: highway cards paint the old drawn card and fetch the hand-made picture per card, uncached (menu/thumbfiles.ts paintSceneryPicture) - on a slow connection the old card shows; read every hand-made picture once in the opening loading screen and cache it; check every highway road type and scenery has its picture.
DONE 12-17: ?tracks merged (the global tyre-track store: road ahead marked 0 % -> ~100 % on ouninpohja and Dakar, ground worn where the earlier cars drove, about +0.08 ms/frame, load faster). Stored marks now last longer (owner 12-17, still ?tracks, on test): rubber on tarmac 3 x (450 s), a rut in loose ground 8 x (20 min), so a car 5+ starts ahead still shows (Dakar 1, full field: cars with marks visible 8 of 16 -> 16 of 16 at the start, the road at km 6 0.47 -> 1.0); salt mostly turns to dirt, little mud (the existing salt rule).
DONE 12-17: ?tcperf PASSED (owner: "much better") and is the default; the switch, its testlist entry and its off paths are gone (far-car carry, thinned decisions, bay plans spread: mean frame -18 % at 100 %, 0 stuck; open: a rare car far off its route, cause unknown).
DONE 12-16 NIGHT 2: PASS 22 (EN; worldhash 2f814c13..., simhash 5543fbb6... unchanged), ?tcfault DROPPED, driftrec + soundtest dev tools; PASS tcbusy + tcrules (EM); the garage keeps the picked version, tyres only via the shop (EK).
OWNER LIST 12-19 (digested; order = bugs first, then loading, then the rest after discussion):
B1. FREEZE ON A HELD-THROTTLE START - PASSED 12-19 (owner, phone; fix ET 12-17, merged 88c17e59: sweepTrackStore freed an open chunk; Monaco 4.65 s frozen -> 0, Dakar 6.67 s -> 0). Was: holding the throttle off the line in almost any event freezes the game, back only when the finger lifts or after 6-10 s; tapping does not. Seems WHEELSPIN related. Profile what wheelspin triggers (marks/store writes, smoke, wear digs, sound) - and the tyre-track tiles popping in during the fly-in.
B2. PAUSE DOES NOT PAUSE THE SOUND (BUG): the in-game pause menu must pause all game audio. DONE 12-19 (worker EU, worker/pausefix, not merged): the pause menu closes the race bus (audio.ts setPaused); menu sounds still play; proof tools/scratch/eu-pause.mjs.
B3. A HUGE WAIT BEFORE RESULTS in some events (BUG): find which and why; results come promptly. DONE 12-19 (worker EU): race / RX 16.6 s -> 2.6, stage / hill climb / Dakar 11.6-11.8 -> 2.6-2.8 (raceflow WAIT_TOP3 / STAGE_WAIT 15 / 10 -> 1). OPEN, ask the owner: the DRIFT event waits 13 s (19 s at 4x CPU) after your last run while the rest of the field's runs are simulated (board says RUNNING THE FIELD); a speed-up would change the AI scores or cost frame rate.
B4. DRIFT RESULTS: use the same sounds and the flashing highlight as the other results screens. DONE 12-19 (worker EU): the drift sheet plays the place jingle and flashes your row (menuflow tableShown, driftsheet.ts).
L1. LOADING: everything possible loads on the loading screen, including the tyre marks of earlier cars on staggered events (they pop in during the camera fly-in now); the bar follows the TRUE progress, animated smoothly, with time to read the tips.
C1. TRACK LENGTH ON EVERY CARD (was 0b).
C2. DAKAR MUD PATCHES POPPING ON ZOOM (was 0a).
D1. ENGINE LOUDNESS: PASSED 12-19 (owner: "sounds good"; the Nova kept as built), now the default (worker EW built it; ENGINE.md "ENGINE LEVEL").
D2. GRIP PER TYRE: NOT DOING (owner 12-20: "we're not going to do that unless I ask").
D3. TYRES ROUND 2: PASSED 12-19, THE DEFAULT (worker FA, merged 6d88f27e). more tyres, more OFF-ROAD tyres (knobbly, mud, sand paddles), premium versions, cheap Asian brands, fill the gaps; reliability if tyres have it (shown in stats, tracks price/quality); balanced on every surface - so cars climb wet/icy/muddy hills by tyre choice. Proposal first.
D4. HUD / DASHBOARD COLOURS: OWNER PICKED "A - LIGHTNING LEADS" 12-19 (mockup https://claude.ai/artifact/TcxVQ7ZQKKsmV8g2VsvgnJ, artboard A): COL.live green -> lightning blue #4fd8ff (rev bar #35c4ff, gear, position, tyres in range); labels (STAGE etc.) orange #ff7a2a; values white; secondary text greys; tyre temps grey (cold) / blue (in range) / orange #ff9a50 (hot) / red #ff3a2a (over); panels the menu near-black #120e12 with the pixel bevel #2c2128; MUTE orange. QUEUED: build behind ?hudcolours (one palette change in the HUD colour table, no layout change); every HUD element checked in pictures at both sizes.
D5. DRIFT AI IN RANDOM (non-drift) EVENTS does not drift - hard to drift next to a car that grips. Plan first.
D6. LAID TYRE MARKS VARIETY: more like real runs (accidents, offs, cut corners) - resume ES ?linevary and add incidents to the laid passes. MERGED 12-19 behind ?linevary (b3bf2c37); open: dakar-1 d4 +4.2 % (ES).
D7. OBJECTS REACT TO SURFACE: loose objects use the ground's grip as cars do (sand holds unless on a slope, ice slides a lot, water/puddles drag) - reuse the car's surface data. BUILT 12-20 (worker FH, branch worker/loosesurf) behind ?loosesurf, on test: ice slides far, sand / grass / gravel stop sooner, a puddle drags, slopes pull; see ENGINE.md LOOSE OBJECTS ON THE GROUND. Open: the owner's phone test, and the question of objects that stand at load on ground steeper than their friction (226, left still).
D8. HEAVY LEVELS: certain levels drop the frame rate - profile them (finishing-pass performance). MEASURED 12-20 (worker FL, docs/specs/heavy-levels.md): no outlier level; owner decides which costs to fix (car drawing, AI step, tyrewall querySubtrackInto); nothing built.
NEXT, in order:
P0. DONE 12-19: ?buildlist + ?racegrip passed, now the default (switches, testlist entries and old paths deleted).
0a. DAKAR MUD PATCHES POPPING (owner 12-17): the speckled mud patches pop in and out on a ZOOM CHANGE - they do not follow the normal terrain zoom-change fix; make them use it (one system with the terrain's). Check every patch / speckle layer for the same. (12-20 worker FF: NOT REPRODUCED, see NOTES.md; waiting for the owner's moment)
0b. DONE 12-20 (worker FF): every track card shows its length (set stages, hill climbs, the generator); see ENGINE.md LAP LENGTHS.
1. Tyre tracks later steps (owner decides): recorded AI lines as data. (Circuits rubbering in: OFF, owner 12-19 - circuits do not pre-rubber.)
2. Junction data fixes that limit 25-30 moving (EH): the west ring roundabout knot, Oak Close's single exit, car-park entrances; and what the player sees (goals near the player).
ON TEST (owner to judge): ?tcmissions2 + ?tcexaminer (the examiner speaks in MISSION 5).
LATER: Story (the CAR NOT TO SPEC launch rule, licence gating, L-plate rule, the licence accolade); championships; the finishing pass (bug sweep, then a major performance pass); multiplayer.
Test page for the owner: _listen/test/ in the served clone (built by the scratchpad fm-testpage.mjs from the testlist).

## 0a. OWNER PASSES 12-12 EVENING - DONE: made the default by worker S (worker/pass1212 7718269e, merged 7f502c19); entries moved to TODO-DONE.md "PASSED 12-12 EVENING". Batch 12's road cars into the highway traffic: MERGED ed18b22f behind ?b12traffic (worker V): Renolt Four 303 licensed (howrareismycar 2025 Q4) off hatch-fwd, 1 in ~135,000; Fyat Nova 500 F EST 139 (the 500 D's count; no source lists the F) off hatch-rwd, 1 in ~295,000; total weight unchanged. Owner asked for a real 500 F figure if known.

## 0a2. OWNER 12-13 MORNING

- [ ] TANKER LEAK CLICKING (owner phone 12-13: "strange repeated clicking noise even after all the liquid sounds have played and stopped when a tanker tips over and leaks ... surely the liquid should be the longest sound / only sound playing"). The phone report logs no crash/liquid voices. MERGED 6e92dd91 (worker X) ?leakclick: NOT the liquid - the PART DRIVE-OVER tick (cones/coneCar.ts hitByCar drivenOver -> notePart(obj,'over'), audiocrash part-over 0.77 s): the rolled cab and tanker lie still (~0.01 m/s) on the panels they threw, so each part re-ticked every 0.3 s cooldown FOR EVER (396 ticks in 52 s, 170 after the leak ended at 27 s). Fix: no drive-over sound from a car slower than 0.5 m/s (any car stopped on a part). On: 9 ticks, all within 2.6 s of the tip, 0 after 30 s; leak loop identical. worldhash/simhash off SAME. Wavs sent (live captures). PHONE: tip a tanker, wait out the leak - silence after.
- [ ] AI TRAILERS RANDOM (owner 12-13: "the player has a trailer, the AI should too ... not specific trailers, just the fact that they have one. They should randomize which trailer"; could not test: his link lacked &aitrailers=1). Rig-driving options question SKIPPED by the owner ("probably fine as it is", wants to see the AI race first) -> P's merged driving stays; worker/rigdrive parked. MERGED 0c58b381 (worker Y): the missing &aitrailers=1 explained it (switch off: no AI tows). Now each AI tractor (only Scanyah R450 and Volvoh FH460 can tow; the class field also draws the rigid Kamass 4326 and Mershady Unimug, which never tow) draws its own trailer from the garage TRAILER row (curtainsider + 10 CARGO_CHOICES) by the race seed (lcg, same seed same trailers); every grid slot takes the longest rig reach when any AI tows: 24 grids, columns exactly 26.34/26.37 m, least gap 2.61 m, 0 overlaps, every type seen. Walked: oval, circuit, rallycross, F1 circuit, Nordschleife tow; rally stages do not (by design); endless roads / hill climbs not tested. worldhash/simhash off SAME. PHONE: test mode, a Scanyah or Volvoh, pick a trailer, VS AI with &aitrailers=1 - the AI rigs tow mixed trailers, the grid even; AI: YOUR CAR gives 5 towing Scanyahs.
- [ ] CONTAINER BOUNCE (owner: "a container should bounce less than car on car" 0.25) -> e 0.1 inside ?loosesolid; ROLLED TRAILER WALL (owner: "ideally the same as it is sideways") -> collision follows the drawn rolled shape, ?rollwall. MERGED 7f31ada7 (worker Z): (A) CONTAINER_RESTITUTION 0.1 (cones/coneLong.ts longHit, own constant; pallets/logs/crates keep the shared RESTITUTION 0.45): hatch broadside 30 km/h recoil 2.71 -> 0.13 m/s, 50 km/h 8.0 -> 1.55 (container 1.0 -> 0.62 m/s); the 0.45 off-centre 50 km/h case was unstable (recoil up to 31 m/s, repeated contacts), 0.1 repeats exactly. (B) ?rollwall: physics/rollfoot.ts rolledFoot = the drawn rolled footprint (shared section maths render/rollsection.ts, the 12 roll pictures, wheels, aboard load) used by contact.ts carContact and cones/coneCar.ts bodyContact; at 90 deg box/curtain/loaded transporter 4.00 m (was 2.55: cars sank 0.7-0.8 m into the drawn body), tankers 3.70, military 3.55, empty transporter 3.00, flatbeds 1.8-3.9 by load (bare side was a 0.61 m invisible wall). Proof: gap to the drawn edge 0.00 m in every case; a car 0.3 m outside is free in all 48 cases; container vs rolled flatbed overlap 0. Not covered: rolled CARS keep their upright box, coneTape and track walls use the spec width. worldhash/simhash off SAME. PHONE: hit / drive beside a rolled box trailer and a rolled flatbed with &rollwall=1 - cars stop at the drawn edge, no invisible wall; a container barely bounces a car (&loosesolid=1).
- [ ] TURINI SNOWY HILLS (owner 12-13: "snowy hills on Col de Turini are too steep and slippy. I cannot get up them even in a 4-wheel drive rally car. Maybe less snow or less steep hills"). MEASURED (worker AA, worker/turinihills c90f7087, scratch only): the CAUSE is hairpinrise.ts flattenHairpinRise - it finds 26 apexes, holds +-70 m (+40 m ease) of each flat = 51 % of the road, so the whole 391 m climb lands on the other half: grades median 0, p90 27 %, max 73 %, 1205 m over 15 % (raw traced road: max 26 %, 615 m over 15 %; the real Route de Turini ~7-8 %, short bits ~14 %). Winter start = 94 % snow on the road (mu ~0.35). A stock 4WD WRZ climbs 0/14 steep stretch runs in winter (pull limit on snow ~17.5 % grade; dry 14/14); studded 7/14; RWD/FWD 0. Top-down nothing shows the slope. OPTIONS (lab predictions, winter, 4WD WRZ/studded/Delta/Quattro/RWD/FWD of 14): A same zones, climb spread evenly: max 17 %, 12/14/5/13/0/0; A2 zones +-45+30, even: max 12 %, 13/14/12/14/0/3 (hairpin leg gap 5.9 -> 7.4 m: check the demo driver + AI); A3 = A2 x 75 % climb: max 9 %; (b) less snow (all snowy levels unless per-level): 50 % cover -> WRZ 6/14; (c) A2 + 50 % snow -> every 4WD 14/14. Recommended A2 (+ wall check; fall back to A). ASKED the owner. Was: measure in the real game the grade along the stage (hairpins are flattened by hairpinrise.ts, so the straights carry the climb), the snow/ice cover the weather lays (Level.snowy), and whether a 4WD rally car can climb each steep stretch on snow / ice / dry; then PROPOSE to the owner (less snow, gentler grades, or both) with numbers before building. (My quick grade script tools/scratch/_turinigrade.mjs read the climb wrongly - not trusted.)
- [ ] PUNCTURE HISS INAUDIBLE (owner 12-13: "punctures maybe a tiny bit quiet ... I can hear the initial noise but [not] the hiss afterwards ... I asked you to make it quieter, but I can't hear it at all"). audioliquid.ts HISS_TRIM_DB -10 (owner 12-07) trims the puncture / slow puncture / blow-out tails and the slow-leak loop; tail at -10 = -49 dBFS rms (0 dB -39). Premix sent: now -10 / -6 / 0 / +4. OWNER: "all the hisses the same volume ... controlled so they play out at the same volume ... maybe how it was before to -4 dB" -> MERGED 4588c371 (worker AB) ?hissmatch: measured as played (22 kHz files on a 48 kHz context; offline model = in-game tap within 0.05 dB), today the four sit 11 dB apart (puncture -49.1, slow puncture -50.9, blow-out -39.9, slow-leak loop -39.9 dBFS); on, all four at -43.1 (HISS_LEVEL_DB -4 = the one number; HISS_MATCH_DB offsets 0 / +3.22 / -10.69 / -9.24); in-game on: -43.15 / -43.10 / -43.24 / -43.12. Puncture, slow puncture and loop ~4-6 dB louder than today, blow-out tail ~3 dB quieter; blasts unchanged. Wavs sent. Hashes off SAME. PHONE: &hissmatch=1 - every hiss heard, all the same level (-4 dB: owner "let me try it in game").
- [x] ?aitrailers PASSED 12-13 (owner: "racing lorries with trailers seems fine, pass") -> made the default 0f737c69 (switch, gates and testlist entry removed). Hash check on the PC running.
- [ ] TRAILER WHEELS AS WHEELS (owner 12-13: "the trailer wheels should act as normal wheels and degrade surfaces faster as there are more wheels passing over it / grip and leave marks if sliding"; plan OK'd "sounds good"): each of the 6 trailer wheels reads its own ground for grip, feeds the same wear cells (snow pack/ice, grass, ruts, dirt), leaves tracks/skid marks; player, AI and physical traffic rigs; frame cost measured. MERGED (worker AC, worker/trailwheels b51c8772) ?trailwheels: world/wheels.ts one source for the 6 wheel spots (axlerows uses it), wear.ts sweepWheel shared, world/trailwear.ts, trailer.ts sixWheelForces (per-wheel mu, split-ground yaw moment), marks + spray for trailers (they had none). Proofs: split ice brake yaw 0 -> 1.77 deg/s (35.6 kNm); snow -5 C: one rig crossing packs snow (40 % packed, 21 % ice) where a car needs 4; grass: rig drive 1 = 67 % dirt (car 0). Dry tarmac: the trailer never slides in normal driving (brakes never lock, EBS), so skid marks need a real slide (forced in the game: streaks shown). Cost +3.3 us per trailer step (~0.04 ms a frame for 6 rigs); browser frame runs noisy. Traffic trailers: wear, marks only under the traffic rule, no spray. Hashes off SAME. PHONE: &trailwheels=1 - tracks behind the trailer on snow, grip with one side on grass/ice, spray.
- [ ] TURINI GRADE (owner 12-13: "can't get up with ice spike tyres ... go to like 50% or 40% so it is still steep and hard but not impossible, let me test"): MERGED (worker AA, worker/turinihills 90807434) ?turinigrade dial: scales the climb after the hairpin flattening (hairpins stay flat, legs meet closer). Max grade 73 -> 36.5 % (0.5) / 29.2 % (0.4); m over 20 %: 885 -> 245 / 135. Winter start, made it of 14: stock 4WD WRZ 0 -> 10 / 11 (fails only the steepest 710-880 stretch, plus 4120-4190 at 0.5), studded 7 -> 14 / 14, Delta 0 -> 5 / 9, Quattro 1 -> 10 / 12, RWD 0 / 0, FWD 0 -> 1 / 4; dry: all 4WD 14/14. AI field (5 WRZ, winter, 420 s): today leader 1890 m, rest ~510; 0.4 leader 4268 m, others 790-1340 still creeping; none finish in 420 s. Props and ground read one rise (no float/sink); propcheck with turiniprops + 0.4 OK; hashes off SAME. PHONE: &turinigrade=0.5 and 0.4.
- [x] Fiat 500 F: owner "no, you can estimate, probably medium to low" -> EST 300 licensed (3fae07c3, ?b12traffic; ~1 in 137,000).
- [x] Old worker folders: owner "yes, but check first" -> merged + clean worktrees removed (junction first); unmerged, dirty and ones with untracked tools KEPT (listed in the handover).

## 0a4. OWNER PHONE TEST 12-13 AFTERNOON

- [ ] PASSED (owner: "everything else on that link seems to pass"; "trailer wheels definitely pass", "hisses yep", "bent arms pass", "lorry rolling behaves correctly"): trailwheels, hissmatch, leakclick, loosesolid, rollwall, pinsnap, stubkink, feltgrip, b12traffic -> MADE THE DEFAULT a4cd3f32 (worker AG, worker/pass1213 da208bfa): switches, off paths (old wasReset jump test, single-ground trailer grip, HISS_TRIM, LIQUID.tyreLeak, gates) and testlist entries gone; head with no switches = 712b27d6 with all nine ON (worldhash SAME, simhash SAME on all 12 runs); served ee6dad37.
- [ ] NOT PASSED: turinigrade + turiniprops -> TURINI REWORK (owner): (a) less steep still (a 4WD on normal tyres made it; the AI still struggles); (b) split the long stage into stages; (c) keep the snow and its patchy variation; (d) the loopy close-together hairpin sections partway through: remove the tight overlapping loops - widen and exaggerate them so the turns stay but legs no longer sit close / overlap (track-cut penalties there are unfair, hard to see under snow) - do not change anything else; (e) props very close or slightly in the road in places: check. PLAN DONE (worker AJ, worker/turinirework 97e87814, scratch only; plan tools/scratch/turini/rework-plan.md, pictures sent): 7 close-leg clusters (2.8 km of 6); S1 1023-1409 a spiral that CROSSES ITSELF 5x (gap 0.1 m; 510 leg pairs under 9 m let a car skip a loop unpenalised), S3 2880-3477 with 2.4 m curls; S2/S4-S7 ladders 6-9 m apart. Reshape (same endpoints/headings, relaxed, real fitClimbRoad): crossings 6 -> 0, min gap 0.1 -> 17.9 m, length 5979 -> 6044, tightest R 2.4 -> 4.7 m; S1 becomes a zig-zag R-L-R-L (hairpin 3 flips L -> R: keeping the corkscrew would move the road around it too). The smoothing moves 1.35 km of road > 10 m (a tighter push possible). Grade: dial 0.3 (WRZ standing climbs the worst ramp 36.5 s; all 5 AI still moving at 420 s, leaders 5.1-5.4 km). Board 3854 across a hairpin stops AI dead on the new road: the prop fix must land with it (whole footprint vs every leg; crowds are 14 x 4 m boxes straddling legs). Split: 2 stages at 2997 m (2997 / 3047 m), or 3 at 1910 / 4235. Ids turini-1 / turini-2, names for the owner. ASKED: zig-zag OK, tighter push, dial 0.3, 2 or 3 stages, names, retire the old turini id (ANSWERED 12-13, see BUILT). BUILT (worker AN, branch worker/turinirework, switch ?turinirework, owner answers 12-13: zig-zag OK, tighter push, grade 0.35, 2 stages, names Col de Turnip 1: Moo-linet / 2: Hairpin Hullabaloo): tools/turinireshape.mjs (+ tools/lib/reshape.mjs) regenerates src/world/levels/venues/turini-rework.ts; the push is confined to the close sections +-10 m (eased over 30 m, Gaussian 30 m): road moved > 2 m outside the sections (+-60 m approach) 8 m, > 10 m 0 m (the plan's push: 4.0 km / 1.35 km over the whole road); crossings 6 -> 0, closest leg gap 18.6 m (at 4818, was 17.9 in the plan), length 6041 m, tightest radius 4.8 m; cut 2997 (stage 1 2997 m, stage 2 3044 m). Grade 0.35 baked (TURINI_GRADE in levels/turinirework.ts; ?turinigrade stays a test override). Props: levels/turinifoot.ts, whole footprint vs every leg, crowds shortened, else dropped: no solid on the road or within 1 m on either stage (propcheck OK for both). Hairpin ramp 710-880 m in winter: the 4WD WRZ on stock tyres is on the edge at 0.35 (standing times out at 169 of 170 m, rolling 40 km/h stops at 91 m; at 0.3 it makes it in 39 s / 35 s); studded and the Quattro make it. AI field (5 WRZ, winter, diff 1/2/3): no prop stops; 40-70 s waits on the 710-880 m ramp at diff 1/2. With the switch off worldhash and simhash are SAME as at the merge base. NOT PASSED: owner phone test.
- [ ] OVERNIGHT EXTRAS (owner 12-13: if there is time and spare workers): a car batch or two (batch 13+, the class rules: thin classes first), more WRC stages (one famous stage per rally from the map data, as the others) and more Dakar stages (dakar-4.. on the same builder, no extra hazards). OWNER 12-13: WRC all 9 (Portugal Fafe, Germany Panzerplatte, Argentina El Condor, NZ Whaanga Coast, Corsica, Mexico El Chocolate, Japan, Croatia, Estonia; split long ones like Turini; names for the owner); Dakar 4-6 rocky canyon / dune sea / dried salt-lake plain, each its own time of day. PLUS (owner 12-13) a TRACK QUEUE that keeps chugging between major tasks: the major tracks we have missed (UK, Europe, F1, US); foreman list proposed 12-13 (F1: Albert Park, Interlagos, Red Bull Ring, Zandvoort, Imola, Montreal, Singapore night, Baku; UK/IE: Lydden Hill circuit + RX, Mondello Park, Isle of Man Mountain Course in stages; Europe: Hockenheim, Nurburgring GP, Mugello, Portimao; US: Laguna Seca, Road America, Watkins Glen, Indianapolis oval + road course); OWNER 12-13: F1 all but Baku (dropped); Lydden Hill we have (Slidden Hill); Mondello Park (not built) + Isle of Man (stages) yes; Hockenheim, Mugello, Portimao yes (none built); the Nordschleife is built (the GP loop is not: suggested as a second layout); US: skip. Every new track: the standard steps (natural line, props pass, barrier check, full size). DEMOLITION DERBY (owner 12-13): UK style - everyone drives round in a circle (laps), reversing allowed; points for the damage you cause to others; put a car out and it is out; no resets or limited resets; a car is OUT when it cannot move ~10 s, its engine dies, or it loses two wheels; AI picks targets and rams, mostly backwards (foreman idea, not objected to). THREE event types (owner 12-13): LAST CAR STANDING, MOST POINTS, and a MIX OF LAPS AND POINTS. ALSO (owner, the normal game): a car too damaged should have its engine die - today a seize comes only through engine heat (radiator/oil loss, physics/engineheat.ts); owner 12-13: the engine dies (stalls, cannot be restarted) when its fluids are lost / it runs too hot and seizes (as now), OR on SEVERE damage only - hit too hard, the car too broken for the rest to work (drivetrain bent); plan the severe-damage rule (threshold from the existing damage model, which hits count, what the player sees) with the owner before building. DAKAR 4-6 DONE (worker BA, worker/dakar456, ?dakar456, MERGED by the foreman 12-14): Pairs-Dakkar 4: Canyon Clatter (rocky canyon, 8 h), 5: Dune Sea Slog (dune sea, 18.3 h), 6: Salt Flat Scoot (salt lake, 12.5 h) - NAMES PROPOSED 12-14, owner to pick; worldhash / simhash off SAME; numbers in NOTES. SALT LAKE RESETS (BA b0d4768e, merged): AI arrive at bends at 40-60 m/s, run wide and hit rocks/pits/cactus/stones placed close to the route; fix in the stage data: DakarTheme.routeClearM (CLASSIC 9 m as before, SALT_LAKE 60 m) - resets 24 -> 10 over 2 seeds x 6 AI (stages 1-5: 0-2 per car). Frame time at the densest spot (shared, loaded laptop): dakar-4/6 no heavier than dakar-1. ROOT (shared AI, NOT changed): ai/line.ts plans dirt bend speed from mu 0.56 x peakK 2.10 = 1.18 g, uncapped, and a placed car can start at lineRun's 64 m/s - see AI OFF THE ROAD entry. TOOLS: framecheck.mjs hangs when window.__game is late (an exception inside its async promise executor); thumbs.mjs drops switch-gated levels (turini-1/2, fafe, panzer) from the index on every run - both QUEUED. The dune sea reads brown, not golden (sand drawn as grain over the base, all Dakar stages): OWNER 12-14 "leave Dakar how it is" - no change; names kept as proposed. PHONE: &dakar456=1.
- [ ] WRC STAGES: THE STONES (owner 12-14: "we can pass it all, just do the stones after"): the eight passed stages (Fafe, Panzer, El Condor, Whaanga, Corsica, Mexico, Japan, Croatia) are the default; the stones on them are the open job (the rally stones rules, NOTES; Estonia, worker BV, is still on test).
- [ ] OWNER 12-14 NOTES 5, 6, 8, 9 - MADE (worker BZ, worker/stones; NOTES "STONES, SOFT EDGES, SALT WEAR, FLUID SOAK"; each behind its switch, all off = worldhash / simhash SAME): ?stones2 (the WRC stages were never skipped: the top-up rule only fills a stage under 90 a km and they had 136-183; on, every off-road stage is topped to 300 a km, half in the nearest ~4 m: Fafe 137 -> 300, Dakar 1-6 129-145 -> 274-280, Estonia 140 -> 295); ?softedge (the salt lake's and oasis' ellipse edges, and the edge of a road of one loose surface, speckle like the blend squares); ?saltwear (a real SALT CRUST surface: dirt's grip to the number, 2 passes break it to dirt, or by the dirt's mud chance to mud); ?fluidsoak (oil, fuel, milk soak into soft ground as a fading stain: 8-36 s by ground, no spread, the ground's grip; each liquid's splash and bow wave in its own colours). PHONE: &stones2=1&softedge=1&saltwear=1&fluidsoak=1&dakar456=1&estonia=1 (testlist has one entry each). OWNER: 300 a km is a placeholder - more, fewer?
- [ ] LEFT from the 12-14 pass: (a) at pro pace on gravel the plan's corner speed itself sits at the tyre limit (the Dakar salt lake: dirt bend speed planned at 1.18 g); a corner-factor retune would help - the owner's call; (b) pressing R twice in one step breaks a trailer pin (not looked at), recoverAI untouched; (c) the rolled underside has no crush clamp (look there if a rolled lorry still shows a stub).
- [ ] WRC ESTONIA (the 9th and last) - MERGED (worker BV cf10673f) behind ?estonia, name "Estonian Lift-Off" (approved by rule): Veski - Prangli gravel east of Elva, 5.3 / 2.65 km, 6.5 m, five authored jumps 1.2-3.4 m (Jump gained optional straightR/apartM, Estonia only), pine/birch forest close, fields with bales; pro AI 18 m wide on the 50-80 m bends (-> AI tuning); frame ~1.3x Corsica (more ground tiles on the faster lap; noisy). Not in the 12-14 pass (built after it). PHONE: &estonia=1.
- [ ] FIRST-TIME INTROS (owner 12-13, NOTES): every new event type's first-time intro is thorough; Story missions say what/why. (The card restyle PASSED 12-14: TODO-DONE.)
- [ ] MORE HILL CLIMBS (owner 12-13): more hill-climb tracks - overnight / gap work, or while we work through Story (with the track queue).
- [ ] DRIVING LICENCE ACCOLADE (owner 12-13): once granted, the licence is kept in ACCOLADES as a pixel-art driving licence (our style). With the Test Centre / Story build. NEXT FREE SLOT (owner 12-21: "I've already asked you to design an in-style licence for accolades made in pixel art"; the licence is now earned in Story but does not show in ACCOLADES): a parody pixel-art licence card in our style (no real DVLA logo or flag), the player's own Story name only, shown to the owner as a picture before it goes in the link. DONE 12-21 (foreman c5627393): passing THE TEST ticks lessons 1-4 too (they are optional).
- [ ] OWNER 12-14 NIGHT: (1) THE TEST CENTRE USES TRAFFIC, NOT RACER AI: turning on racer AI there does nothing; its moving cars are learner TRAFFIC (the traffic system), and PARKING is a skill BOTH traffic and racer AI have (Test Centre bays, fuel stations, pit stops) - one shared park planner/follower used by both drivers (BQ's ai/parkPlan/parkFollow/parkRoute/parkPick are the shared core; driverPark is the racer's use of it; the traffic gets its own use of the same core). NEXT Test Centre job = learner traffic (traffic system) that parks with the shared core; racer AI disabled on the Test Centre. (2) ESTONIA: "didn't notice jumps" - no marking needed, but the terrain crests must be more severe so they really are jumps (the authored crests gave 0-0.9 s air at a careful pace): QUEUED. (3) CAR BATCH 15: "can't see the cars" - they are race BUILDS reached by levels (garage: upgrade the GT-R to race levels -> GT-R GT3), and the Test-mode class lists show only a class's own cars, not its builds; OWNER: 'make sure all cars are in their appropriate classes as per the test garage menu' - FACT: builds are in carclass.ts .builds but NO menu reads .builds (true for every race build since batch 13). -> OWNER CONFIRMED DESIGN (12-14): a car's CLASS never changes with upgrades (the Astra is always a 1.5-1.6 hatch); upgrades only decide which RACES it may enter. Race classes (BTCC, GT3, Group B, Kit car, S1600, RX Supercar...) are race SERIES open to their purpose-built cars AND any car whose race row meets them; Test-mode series pickers show every eligible car once (road cars shown at race spec, picked at race levels); road class pages unchanged; garage count stays 198 (no duplicate cars); AI series fields draw the same list. BX building it as ?buildlist. OWNER: the STORY garage changes spec (upgrades); the TEST-MODE garage does not (stock from the road class, race spec from a series picker; paint/livery still editable). NOTE for UPGRADE VARIETY (17): upgrades change eligibility, NOT class.
- [ ] TEST CENTRE PLAN (worker BL, docs/specs/test-centre.md, merged ddc524fc; pictures on the morning page). OWNER 12-14: layout A (ring + cross, 3 roundabouts, skid pan, 3 car parks, crossing, 8 % hill start, coned course, office; 3 AI learner loops; mission 5 route ~1.8 km) BUT BIGGER (more roads and areas); DRESSED like a real UK test centre (kerbs, bollards, white lines, signs, office/cafe, fences); mission 5 faults on an END SHEET only; after the licence your car loses its L plates everywhere, Test Centre AI learners keep theirs; plain "EXAMINER"; Settings/Accolades/Credits stay open while other menus are greyed. OWNER 12-14 (gating refined): TEST MODE is greyed in the main menu until the player has TRIED the test in Story (started the Test Centre missions) OR backed out of Story; from then until the licence, Test mode is open but holds ONLY the Test Centre level; after the licence, everything. Build order (each its own switch): level data ?tcmap -> look/dress -> L plates by rule ?tclicence -> parking forward/reverse/parallel/leave ?tcpark -> loop traffic + roundabout give-way ?tctraffic -> missions 1-5 ?tcmissions -> licence save + gating + accolade. STEPS 1+2 BUILT 12-14 (worker BN, worker/tcmap, ?tcmap, branch not merged): the bigger layout A as level data, dressed, 354 bays as Level.bays; see docs/specs/test-centre.md section 8. STEP 4a BUILT 12-14 (worker BQ, worker/tcpark, ?tcpark, branch not merged): the AI parks in FORWARD bays and backs out and rejoins the ring (ai/driverPark.ts + parkRoute/Plan/Follow/Pick.ts); measured in node: 83 of 90 parks square, but the pull-out clips a parked car 17 times and cars going in and out meet head-on; see docs/specs/test-centre.md section 9. NEXT: owner looks at it, then step 3 (L plates by rule ?tclicence) / the parking steps. BUILT SO FAR: steps 1-2 ?tcmap (worker BN fb854123: 600 x 450 m, ring 1401 m subtrack, 8 roundabouts, office/cafe/forecourt, car parks A forward / B reverse / supermarket, Park Street + Elm Road parallel, Oak Close, zebra, hill start (a table bump, 8 % at the box), wet skid pan, coned course, dual carriageway + slips, houses, 52 street lights, signs, fences, road paint; 354 bays as data, world/bays.ts). OWNER 12-14 PHONE: "ugly line painting / roads", "cars in the car park aren't real", "no traffic seen" -> FIX merged (BN 3d3d2c87): real parked roster cars (97; loose banger-kind objects carrying carId), smooth roundabouts, clean islands, aisles 7.3 m, entrances mid-aisle, T-ended bays; traffic = step 8, after the parking. OWNER 12-14 PHONE AGAIN: "crashing into cars in the car park is broken - they don't collide properly and seem weighted differently than the normal cars they look like": cause - they are LOOSE objects (the loose-object contact disc and impulse), not car bodies. FIXED + MERGED (BN fd3fa103): parked cars are real traffic car bodies (ai/trafficParked.ts; game.traffic.parked {car, bay, live, asleep}; join the contact within 40 m, sleep when still; a hatch into a parked hatch/van matches a plain handbraked car within ~1 % on damage); chevrons across each entry, arrows left (clockwise); UK markings: double give-way dashes at every roundabout entry, centre dashes + hazard dashes before roundabouts, stop/give-way at T-junctions, mini roundabout white disc, the ring's edge lines off; the lorry "hang" was the screenshot tool's teleport dragging the trailer, not the game. WAS: parked cars become real stationary CAR bodies in contact.ts carContact (OBB, the spec's mass, damage), asleep until touched; same look; bays[i].carId kept. ALSO SEEN (BP): selecting the lorry (scanyah-r450) in the Test Centre hangs the screenshot tool, with the switches off too - check for a real hang. Frame cost of the parked cars: to measure on a quiet laptop. OWNER 12-14 PHONE (3): "roundabout chevron signs 90 deg out" and "still improper road markings" -> with the parked-car fix: chevron boards on every roundabout island face the traffic entering (arrows pointing the way round, clockwise for UK... check the ring's driving side) and a road-marking pass to UK standard (roundabout give-way double dashes at each entry, single centre dashes on two-way roads, mini-roundabout white disc, no stray or overlapping marks, edge lines where a real road has them), pictures of every roundabout and junction at 390x844 before/after.
- [ ] AI PARKING - L-PLATE DESIGN PASSED 12-14 (owner: "L-plate design for learner drivers is pass": plates front/rear 5 px face + 1 px rim, roof sign on school cars; render/lplates.ts). It stays behind ?lplates/?lroof (Pickanto only) until the Test Centre build wires it to the agreed rule (every car in test mode until the licence; roof sign on school cars) - made default then, not as "every Pickanto". (owner 12-13: overnight if the queue runs dry, start it and let the owner see where it got to; plan first): a practice car park level; AI cars come up a road and park; now and then a parked car leaves the car park and drives off. OWNER 12-13: (1) it IS the driving licence venue, used for Story too: a driving centre / learn-to-drive centre, a MUCH LARGER level with the player placed on one part of it; learner cars get an L plate - DECIDED: small L plates on the front and rear edges + a roof sign on school cars; show the owner ONE car first; L plates on EVERY car in test mode until the player has the driving licence; test mode locked until the licence (as agreed 11-22); other menus greyed out so a new player does the first part of Story (learning to drive) first; (2) the AI parks every normal way: forwards and reverse into bays, and parallel; (3) the look: a driving-test learning area (practice road layout, bays, cones), not a real road or a real car park; the map is called TEST CENTRE (its loading screen title too). OWNER 12-13: an ELABORATE map - a skid pan, lots of different parking areas (bays forwards/reverse, parallel), lots of different roads, roundabouts and other features; LOW-VOLUME TRAFFIC of other test cars (L plates) driving round. Missions (agreed shape): 1 pull away and stop (step-by-step walkthrough), 2 a lap without touching anything (walkthrough), 3 parking (bay, reverse bay, pull out), 4 a CONED COURSE, 5 an actual TEST (a bit of everything, examined) -> the licence; FAIL 5 = resit only 5, never the whole lot (missions 1-4 stay passed). Each opens with what and why (Story). LOOK-FIRST BUILT (worker BB, switch ?lplates, ?lroof): ONE car, the Kiya Pickanto (&pickanto=1): L plates 5 px face + rim (0.29 m face, 0.40 m with rim) front and rear, roof sign 11 x 5 px face with &lroof=1 (render/lplates.ts); owner to judge size and the L before it goes on other cars.
- [ ] RESULTS TABLE: PENALTIES (owner 12-13 phone picture, a 20-car rally stage, scratchpad owner-results-1213.png: "penalties are written but not applied to the grid ... show the applied penalty and their time as it was, but their position relative of both"). MEASURED in code: the order and GAP already use total = time + penalty (raceflow.ts endRace), but the TIME column shows the TOTAL (menu/race.ts 314/357 fmt(racer.total)), so a +5 s looks unapplied. Fix (switch): TIME = the time as driven, PEN = +s, order and GAP by the total (so the place reads from both). ALSO in that picture: P1-P3 all 4:03.80 +0.00 (three identical stage times - identical outcomes = a bug, find the cause), a header reading STARTS, and the REPAIR column cut off at 390 wide. MERGED (worker AT, worker/results 4e562861) ?resultspen: columns POS, CAR, TIME (as driven, ~ kept), PEN, TOTAL (time + pen; landscape only - at 390 portrait it does not fit beside REPAIR, so it is dropped there), GAP (from the total), BEST (only when someone has a lap time), REPAIR; the note reads "PLACE AND GAP = TIME + PEN". Narrow table 13 px, 4 px gaps: 390 px pane 362/362 (was 424/362, PEN + REPAIR clipped), 844 fits; laps table with BEST fits both. IDENTICAL TIMES cause: ai/traits.ts caps pace at 1, so at the hardest difficulty equal cars (6 of 20 rally-4x4 on Col de Fromage) get one lineRun prediction and every "home before your green" car = pred x 1.12 -> identical; fix: the prediction takes the driver's own +-3 % (game/grid.ts driverSpread, from the traits seed; who is home is decided before the spread) -> no ties. STARTS = the wrapped tail of "STAGE · STAGGERED STARTS" on a scrolled pane; now "STAGE · STAGGERED". Hashes off SAME. SEEN, not changed: an estimated car at under 25 % of the stage uses the prediction and can top the table; home cars use x1.12 while driven cars end 0.97-1.08. PHONE: &resultspen=1 - a rally stage with a cut: TIME as driven, PEN, place from both; nothing cut off; no identical times.
- [ ] CAR BATCH 15 - PASSED 12-15 (default; worker BU 34f6caf2), 8 race rows on roster road cars, NAMES PROPOSED: Nissun GT-Arr GT3, Lamburghini Hurrikan GT3 Evo, ?vantgt3 Aston Martyr Vantage GT3 (GT3 2 -> 5), Vaxhaul Ashtray BTCC, Hiyundai i30 N BTCC (BTCC 2 -> 4), Fjord Arr-Ess 200 Evo, Renolt Cinq Maxi Turbo (Group B 3 -> 5), Vaxhaul Coarsa S1600 (Super 1600 3 -> 4). Figures EST (from memory). GAP: GT3/BTCC builds lap 3-11 % slower than the purpose-built racers - race levels did not reach race grip/aero (batch13-plan gaps G1/G2), true of every race row. OWNER 12-14: YES - race-level upgrades add race tyres (grip) and downforce, balanced PER CAR and REALISTIC where possible (owner 12-14): each race row its own tyre grip and downforce from the real car's class and spec (a GT3 has GT3 aero, a BTCC car BTCC aero, a Group B car little), not one number for all; the class ends up close on pace as real series are: QUEUED (worker, ?racegrip; measure every race class: build vs purpose-built lap times; road cars at road levels unchanged). Rally4 has no candidate under the rules. FIX racegrip BUILT 12-14 (worker CB, worker/racegrip, ?racegrip, branch not merged): race tyres through the tyre system (GT3 Slick, BTCC Slick, RX Mixed new; the existing Gravel for the rally series; Test mode fits the series tyre free from the series page, Story buys it) + the race row's downforce at its race BODY level + the AI's speed plan counts the build's grip. Lap vs the series' purpose-built cars, before -> after: GT3 +3.1..5.9 % -> -1.5..+1.3 %, BTCC +5.1..10.8 -> -1.8..+1.7, RX Super +8.0..8.5 -> -1.7..-0.4, Kit 1.5-1.6 +7.5..10.1 -> -5.1..-0.2, Kit 2.0 +6.2..9.8 -> -5.9..-2.6, Rally up to 1.2 +6.4..8.1 -> -4.6..-1.8, Group B +3.5..23.5 -> -5.7..+10.2 (Cinq T2 +10.2 slow, RS200 -5.7), 4WD turbo -0.1..7.1 -> -10.2..-5.0 (i20 N -10.2 fast), Super 1600 +7.1..13.5 -> -1.0..+6.1, Folkrace no gap. See ENGINE.md RACE GRIP. PHONE: &racegrip=1&buildlist=1.

## 0a3. PRE-STORY SHAKE-DOWN (owner 12-13; decisions in NOTES.md)

- [ ] AI DRIVING (worker AD, worker/aisteer 538453a4, tools only, NOTHING SHIPPED): jitter CAUSE = ai/driverSteps.ts steerAim ~70-76: the aim's heading lead uses the look-ahead (2 + 0.15 v) as feed-forward, over-aiming 2-3x the wheelbase/R at speed, gain 1 in steerLaw -> heading ringing (yaw 0.04-0.49 vs 0.21-0.28 wanted, ~1.4 s). The plan radius is NOT 10 % high (planR/R20 median 1.00; U's "12-15 % tighter" was the yaw overshoot read as v/yaw). Fix tried (lead share 0.5, scaled variants): lone car smoother and faster, but FIELD runs worse (aifieldsuite stable ref: off-road 141/148 -> 442, mostly Naffcar; AREF=12 neutral to slightly worse, AREF=1000 faster but more off-road) - the speed plan seems tuned around the jitter; smoother steering needs a matching plan retune. DROPPED by the rule. Pembreezy tarmac / RX off-road and first-corner pile-ups NOT explained by jitter. Naffcar planR/fit 1.4 (4.2 m spacing) odd. OWNER 12-13: go for the bigger job (option 2, plan first) BUT "we don't want to remove all contact - some crashes or going off track is ok and realistic": keep the skill / mistake system's errors and racing contact; remove only the unforced ones (jitter, plan mismatch). PLAN APPROVED 12-13 ("yes"): (1) steering lead fix, (2) corner speeds retuned by skill/aggression so good drivers carry more and weaker/aggressive ones still overcook, mistake system kept, (3) find the Pembreezy (tarmac + RX) off-track cause and the first-corner pile-up cause (contact kept, fewer big pile-ups), (4) every track type measured, numbers reported not zeroed, one switch. QUEUED (next free worker).
- [ ] HILLS: Acropolis + Spikes Peak grades (they use flattenHairpinRise), climb tests, can their weather bring snow/ice, their Story season (worker, measure only). MEASURED (worker/hillcheck data, 12-13; read by the foreman 12-14): SPIKES PEAK 5153 m, 13 hairpin apexes, 1726 m held flat -> grade max 15.1 % raw -> 27.6 % in game (med 3.5, p90 20.9; 675 m over 20 %, 145 m over 25 %; the real road is ~7 % mean, ~10 % max). Climbs (6 steepest stretches, standing | rolling 40 km/h, of 12): DRY 4WD WRZ / studded / Delta / FWD Maxxi / E36 Peak 12, RWD Escourt 10; WET all 12 but Escourt 4; SNOW cover 0.25: all 12 but Escourt 7; cover 0.5: WRZ 12, studded 12, Delta 10, E36 9, FWD 8, Escourt 1. Weather: winter 68 % of starts snowy but only ~9 % of the road snow (mu 0.87), spring 23 %, autumn 20 %, summer 0. ACROPOLIS 2309 m, 3 apexes, max 21.3 % raw -> 20.9 % (flattening barely changes it; 15 m over 20 %); every car 12/12 dry and wet; never snow (Greek summer rally: right). OWNER 12-14: LEAVE IT, on the condition it is never as steep as Turini AND snowy at the same time (Turini failed at 73 % max on ~94 % snow). Holds: Spikes Peak 27.6 % max, but winter lays snow on only 2-11 % of its road (mean ~9 %); at 25 % cover every 4WD/FWD made all 12 climbs. Was: FOREMAN'S RECOMMENDATION: Acropolis leave alone; Spikes Peak gets the Turini treatment - the same grade dial (?turinigrade's code, per level) at about 0.55 so its max comes back near the raw road's 15 %, the RWD car then climbing in the wet; its light winter snow stays.
- [x] BUGS (worker AF, worker/bugsweep 0e1c7a2b, merged tools only; NO src change): (A) RX two jokers: no game path sets 2 jokers (a human driving the lane twice only; AI takes 1); the lap-3 stick was racecheck's own teleport breaking a wheel (fixed in the tool: repair after each jump; a 2-joker race ends with +30 s on the fake clock); racecheck stays KNOWN until it runs on a real screen (hangs headless). (B) ?finishest built and measured, NOT better (stage order still wrong, circuit identical) -> dropped. FACT: a joker really costs ~1-3 s (extra length 0-86 m; slidden-hill's is 44 m shorter), the flat 5 s default is ~4 s high: a data-only estCost 1.5 OFFERED; OWNER: "no, it should take 5 or so surely, or is that just how long it takes an AI to take the joker? jokers are different lengths on different tracks" -> explained (estimate only, not a penalty); asked about per-track values. OWNER 12-13: per-track joker cost. MERGED (worker AR, worker/jokercost c9c399ab) ?jokercost: joker lap minus the same car's normal laps (laps 2+), rally-4x4, 6-lap races, diff 1/2/3 x 16 seeds, lone car (6-car field as cross-check): slidden-hill 1.4 s, knobhill 2.3, L.A. Lively 2.8, Holjes 4.1, Pembreezy RX 4.0, Nitrous Nook 8.5 (diff 1+2 only: the AI WEDGES in its joker lane at diff 2/3 ~983 m - 24 of 32 lone runs reset, 153 resets in the field: QUEUED BUG) -> MERGED (worker AX, worker/nookwedge b2ab8809) ?nookwedge: NOT the joker lane - the MAIN line's east hairpin just past the gap jump (540-553 m), joker or not. CAUSE: the speed plan's backward braking pass (ai/line.ts planSpeeds) counted full braking over the ~44 m the kicker throws the car, where its brakes do nothing; it landed ~28 m/s on a plan of 22, needed ~7 m/s2 to make the hairpin with 5.7, ran onto the bank and steepClamp stopped it. Diff 1's slower plan scrubs it. FIX (shared AI, switch): ai/airSpan.ts marks a kicker's flight to its landing table; no braking credited there, so the AI brakes before the kicker. Lone rally-4x4, 6 laps, 16 seeds - runs with a reset / resets / 6-lap mean: d1 0/0/420.7 -> 0/0/421.9 (+0.3 %, noise-level); d2 10/26/423.3 -> 0/0/406.9; d3 15/87/447.6 -> 5/6/410.1. 6-car field, 8 seeds, all resets: d1 27->22, d2 66->17, d3 164->69. Other RX: only L.A. Lively has ramps (its joker lane): resets 0/0, joker 0.3-1 s quicker, laps same. SECOND SITE ~1100 m (after the crossover, diff 3: 6 resets in 5/16 with ?nookwedge) -> MERGED (worker AX 1e6ada95) ?dirtbank: not the dirt - the line there is tarmac (mu 1.06) and the plan right; the car brakes 34->17 m/s turning in, the front saturates (slip 0.3 rad), runs 6 m wide onto mud and the bank. ai/planBrake.ts brakeLeft took the full cornering grip as the friction circle; with the switch 0.8 of it (COMBINED_SHARE). 0.9 / 0.85 do not fix it (3 / 2 runs of 16 reset). Lone rally-4x4 16 seeds x d1/2/3, both with ?nookwedge: Nitrous d3 resets 6->0, 412.1->403.9 s, off 27.2->16.5; COST ELSEWHERE (every tarmac bend entry): Slidden Hill +4.1/+4.5/+4.4 s (+1.6 %), Holjes +3.7/+2.1/+2.3, Pembreezy RX +3.3/+2.4/+2.2, Knobhill +1.0/+0.6/+0.7, L.A. Lively level; resets elsewhere 0->0, off-road within 0.4 s. FOREMAN: merged for the owner to judge (owner 12-13: slower on some tracks "not really an issue"); RECOMMEND keep (an AI that never wedges is worth ~1 %). OWNER 12-14: KEEP IT (phone test still to come). Joker cost data (8.5 / 2.8) not re-measured. Hashes off SAME. PHONE: &nookwedge=1 - Nitrous Nook at difficulty 3: AI land the jump and make the hairpin; results check: unfinished cars without a joker exactly 1.0 s earlier on Pembreezy RX, order unchanged. ?jokeridx: drive() held the main line's path/index after jokerStep/pitStep switched the state to a branch -> planDecel read past the branch's end; afterSwitch goes on from the new path: throws 1/24 -> 0/72, the guard reached 5/24 -> 0/24. Hashes off SAME. PHONE: &jokercost=1&jokeridx=1 (an RX race; jokercost shows only on an unfinished car's estimate). (C) the audio throw not reproduced (24 demo swaps, 8 menuchecks clean); weak leads: highway placeholder slots, game.car undefined at a session swap; the stack logging stays. (D) Killder: objcheck passes now (1375 objects, 0 moved, 4 runs) - the 6/1118 note was stale.
- [ ] RACE NUMBERS (owner 12-14): ONE driver number 1-99, picked in SETTINGS next to your name, REMOVED from the garage paint shop; the game puts it on your car AUTOMATICALLY for every organised event (circuits, rallycross, rally stages, hill climbs, Dakar, ovals - anything with a grid or start order) and takes it off for free driving (highway, free roam, Test Centre); same rule in Test mode and Story; asked together with the name when Story asks your name at the start (until then, Settings). Not the same number as an AI in the field (the AI renumber around it). MERGED (worker BR 5334d496) ?racenum: Settings row -10/-/#N/+/+10 (NONE until picked, profile.raceNum, with or without ?names); the paint shop number row gone; the car wears it at an organised event (category.ts isOrganised: circuits, rally incl. Dakar/generated stages/hill climbs, rx, ovals; not roads or test) and none at free driving; AI never take your number; results "#27 YOU". PHONE: &racenum=1&names=1.
- [ ] NAMES - MERGED (worker BM 55860f35) ?names: 91 parody driver names (src/drivernames.ts, dealt by the race seed, no repeats) on the results table (#7 LOBE on a phone, full name wide) and podium; YOUR NAME + SAVE at the top of Settings (profile.name; YOU when empty); filter src/namefilter.ts + blocklist src/nameblock.ts: normalises spaces/dots/leetspeak/repeats, 73/73 bad caught, 55/55 innocent pass (Scunthorpe, Dickens, Essex, Penistone, Wankel, Fukuda, Nigeria...), "THAT NAME IS NOT ALLOWED". Mockups on the morning page. Left: highway racers unnamed, AI names do not avoid yours, Story name prompt later. PHONE: &names=1 - set a name in Settings, try a rude one, race. WAS: AI driver names on results; the player's name in Settings with a thorough filter; Story asks for its own name at start; studio name before publishing.
- [ ] OVERNIGHT: crash/part/liquid sounds into the phone report; housekeeping.

## 0b. TURINI PROPS ON THE ROAD (CI propcheck 12-13; never checked while ?turini was a switch)

- [ ] ?turiniprops MERGED 615f4725 (worker W): 9 solid props on Col de Turini's road. Cause (world/levels/turiniclear.ts offTheRoad): six corner blocks and a marshal were moved 8 m out from their OWN leg onto the hairpin's OTHER leg (the landing spot was only checked against props, never the road); one block's middle was off the road but its 5x5 body 2 m on it (movesOff tested the middle); an 18 m sponsor board (stagegen dressStageSigns, 'board' never moved) lay across the other leg. Fix: a moved block/crowd/small piece must clear every leg, a block/crowd whose body overlaps moves, a board on any leg is dropped. Every failing piece had no clear spot and was DROPPED (blocks 23 -> 16, crowds 27 -> 23, boards 24 -> 23, cones 3688 -> 3677). propcheck: off turini FAIL 9 (CI stays red on this until passed), on all clear. worldhash/simhash off SAME. Before/after pictures checked (a block + a crowd on the tarmac at a hairpin junction gone). PHONE: drive Turini's hairpins with &turiniprops=1 - nothing on the road, the hairpins not too bare.

## 0c. TRAILER PIN SNAP (found by worker U, player too)

- [ ] ?pinsnap MERGED ee782ba5 (worker U, split from worker/rigdrive): a cab roll over 5 rad/s snaps the pin, and the contact push read as a RESET (wasReset's position-jump test), so lineUpTrailer stood the trailer back up with its load. Now only vehicle.ts reset() sets car.rigReset and wasReset reads that; lineUpTrailer clears it (the other teleports, recoverAI / recoverCar, end in a reset). Proof (_pinsnap.mjs, Thruston, box, cab roll 8 rad/s + 1.5 m push): on the trailer goes over (side), load 10 -> 0, 41 pieces thrown; off it stands up, load 10 kept; reset lines it up in both. worldhash/simhash off SAME. PHONE: roll a Scanyah with a loaded trailer hard - the trailer should go over with it, not pop upright; RESET still lines it up.

## 0. OWNER REPORTS 12-12 (diagnosing, workers A/B/C; no fix yet)

- [ ] ?aitrailers REVIVED (owner 12-12 again: "in a race with a truck and you select a trailer in test mode, the AI will also have trailers and the grid spacing ... logically spaced out to fit, but still even"; first asked 12-08, coded 12-09 on worker/i-aitrailers 349d6321, never proven or merged): MERGED 1609c03c (worker P): grid even (each column 26.34 m apart = rig 17.34 + 9 m, no overlaps in 24 grids), no trailers without the player's; aiReset mends the rig; RIG_TIP_SHARE 0.45 caps the rig's planned grip by the trailer's tip point (rolls 21 -> 3 per 150 s); +6 ms median at CPU x4. BUT AI rigs race badly: Thruston no lap in 120 s (offs 27-71 s, folds 85 deg in 5/12, the R17 bend), oval laps 48-89 s vs 30-39 without trailers; the AI line does not know the trailer's width / pull. Existing bug (player too): a cab roll > 5 rad/s snaps the pin, the contact push reads as a reset and lineUpTrailer rights the trailer. FOLLOW-UP worker U (worker/rigdrive 72e38b28, not merged): ?pinsnap proven (only reset() lines a trailer up); the rig line (ai/rigLine.ts, speed at the trailer axle 0.6 of tip point, lean, keep-on) cut offs (Thruston 9.3 -> 5.2 s) and added laps (57 -> 62) but DOUBLED ROLLS (1.11 -> 2.42; oval 0.69 -> 2.13) and hits up - not merged. Retasked 12-13 02:15: why a lone rig enters R17 at 10 m/s against a 7 m/s plan, then the bunching, the lean kept only if 6 seeds show a gain. Not for the phone yet.
- [ ] AI SLOW FOR SNOW / ICE PATCHES (owner 12-12: "still slowed down slightly too much for patches of snow ... maybe slow down a bit, but aggressive braking maybe not appropriate, unless they are doing that for the corner anyway"; felt grip suggested). History: B3 felt grip MEASURED 11-04 not needed (slide / understeer feedback caught x0.7-0.85 unknown grip), ON HOLD; the AI plans by the covers drawn (snow, ice); ?wetrace (passed 11-07) set standing water NOT planned (ai/line.ts lineMu reads the ground under a puddle; 0/30/60/100 % of the loss measured the same -> none). QUEUED: measure first (snow and ice patches on a straight, a braking zone and a corner; speed trace, brake use, laps, offs, spins) at 0/25/50/100 % of the patch's grip loss planned, OWNER 12-12 DESIGN (?feltgrip): the base road surface stays known (option A); PATCHES are not planned in full - a short patch not at all, a SUSTAINED change (a long stretch of snow/ice on the line) predicted a little: ease off a bit before it, keep speed into it, NEVER slam the brakes or crawl (a gentle lift / light braking cap for a surface change; corner braking unchanged); each driver keeps a felt-grip number from its tyres (slip vs force, sooner for skilled drivers) that scales its braking points and corner speeds and recovers. Measure first (straight, braking zone, corner; snow, ice, water, oil; speed traces, brake pressure, laps, offs, spins) on every start / road / mode type; numbers to the owner. BUILT (worker K, worker/feltgrip 5e7425fa, not merged): ai/patchPlan.ts (bareMu = the layer base, damp; patch share 0 to 15 m, 0.5 at 60-250 m, 1.0 at 600 m+; plan never below 1/3... capped at 3x the patch grip), ai/driverFelt.ts (felt grip from slip > 1.6x peak, floor 0.6, 0.08-0.48 s by skill, recovers 0.25/s; vPlan x sqrt). Thruston means (snow/ice/oil/mud) lap loss off -> on: straight 10 m 0.81 -> 0.08 s, brake 10 m 0.93 -> 0.03, corner 10 m 1.82 -> 0.84, corner 60 m 4.52 -> 2.77 (offs 0 -> 0.8 s/run); 10 m ice on a straight 43 -> 21 m/s before, 43 -> 37 after. The owner's gentle lift cap MEASURED worse (corner 60 offs 12-19/run) - dropped, to tell the owner. aifieldsuite 48 races: neutral. Gaps closed (worker K, 120 s x 3 seeds, real game): the Dakar 5 km/h car was a staggered-start wait (felt grip 1); the base road is never a patch (Dakar/Sardinia grip = planned grip); snow runs on: 5-15 km/h faster, less time under 10 km/h, felt grip active (min 0.6, mean 0.94-0.97) - the plan reads lying snow at ~97-100 % of tarmac (runs under 250 m: 0.5 cap / 3x factor the dials if the AI is too fast in snow). Sardinia start stagger differs between runs (noise; no lap logging there). MERGED bc144094. Waiting for the phone test.
- [ ] OWNER PHONE 12-12 21:22 (session 3uyup6, highway, link with strapwear on, the strap fix in): (1) a CONTAINER that came off goes UNDER the flatbed once the flatbed has rolled onto its side (picture); (2) a loose container SPINS when a car hits it - too light; (3) transporter cars still hard to knock off: "happened once but I couldn't reproduce it - check it's working as intended; if so that's ok, it shouldn't happen too easily". DONE (worker T, merged 20440098): (3) live highway, 3 runs ~16 min ~4.2 km with hard brakes and weaves: 1 trailer contact (hatch ~6 km/h, strength 1.99 m/s under the 4.5 start), 0 pieces freed - traffic mostly avoids the rig, so a car coming off is rare, as the owner wants. (1) cause: a loose container was a 1.3 m CIRCLE at its middle (cones/coneConsts.ts DEBRIS); ?loosesolid gives it 13 circles along its 12.19 m (cones/coneLong.ts), overlap with a rolled trailer 2.44 m -> 0. (2) cause: transferMomentum ignored mass (object took car speed x (1+e), random spin); ?loosesolid: container real two-body impulse, 18 t, box I 231,800 kg m2, e 0.45; load pieces share by weight. Hatch into container at 30/50 km/h broadside: container 19.6/30.8 m/s -> 0.85/1.0 m/s, spin 2.2 -> 0.05 rad/s; the car recoils 7.4 m/s at 50 km/h (e 0.45; car-car uses 0.25 - asked). Suggestion: a rolled trailer keeps its upright collision width (invisible wall beside the thin drawn bar) - asked. Earlier plan: live highway knock log on the rig (every trailer contact: closing speed, impulse strength, wear, frees) vs worker R's at-rest table; the loose container vs the rolled flatbed (collision / z) and its mass and inertia against a car.

## 1. UNDER TEST (on the phone now)

- [ ] ?bowwave - REWORKED 12-09 (worker H, worker/h-bowwave): the V spray kept (start clamped to the real nose), plus ONE thin bow ripple ahead of the nose (render/bowwave.ts) that carries on ahead when the car slows below the wave's speed; side spray and wheel ripples unchanged. Not merged until the owner approves the picture.
- G2's ?tapfade (worker/g2-tapfade, f6ef15e2) is superseded by the passed TAP TO START on the loading page and will not be merged.
- [x] DISTANCE LAW + OTHER CARS' ENGINES - BUILT 12-06 as ?sounddist and ?aiengines (?sounddist PASSED 12-06, owner: "distance sounds seem to work properly and fade nicely" - the default, its switch and the old per-sound laws deleted; ?aiengines PASSED 12-06 on the phone, owner: "other cars' engines, yes ... it doesn't seem to be a problem" - the default at 6 voices, its switch deleted; ?sounddist still under test) (owner 12-06: "all sounds should be volume scaled by proximity ... louder sounds travel further"; other cars' engines with Doppler, ~10 cars, parked idling, reach 65 m). src/audiodistance.ts gainAt(distM, loudDb, nearM?) -> { gain, cutoffHz } (reach 20 m x 10^(dB/20), full to a tenth of it, inverse distance, a fade over the last 30 %, low-pass 4200 -> 1400 Hz): siren 22 dB, crashes 0-24 dB by size, scrapes 0-12 dB by speed, a crowd 6 dB near 20 m (off = each sound's old law). src/audioaiengines.ts + game/aiengines.ts: the nearest AI_ENGINE_VOICES cars, a car's own rpm / throttle / gear (carried traffic: from its speed), idle when parked, Doppler. Measured by tools/aiengcheck.mjs; the owner picks the voice cap N on the phone. Switches stay until the owner passes them.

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

## 2. BEING BUILT

- THE RUST LOOK, TO REVISIT (owner 12-02, passing ?rustgrade: "pretty good ... maybe we can work
  on that later"): the graded rust (QUALITY 1-4; render/upgradeparts.ts paintRustCover) is the
  default; its look to be worked on later, with the owner.
- THE AI'S UPGRADES (owner 12-02: "AI should have random upgrades applied for a race, within spec
  for that race"; then, CHANGED 12-02: "let's not do the 0-2 steps above stock for now. Hold off and
  make sure they only vary in known race events [events with a defined spec]; otherwise they are
  stock"): ?aiupgrades (game/aiupgrades.ts) - an AI car's levels vary ONLY in a race whose event
  has a defined spec (a series' limits): each limited stat drawn between the spec's bottom and top,
  seeded by the race, the others at stock; its mods (levelMods), QUALITY's faults and (?upgradelooks)
  its looks. No event has a spec yet (raceSpec: none), so today NO AI CAR VARIES: each at its stock -
  a road version in a rally / RX class at its rally build, its class's own spec (?roadversions step
  e; the class itself, not random variation). WITH THE SERIES SPECS (docs/specs/upgrades.md
  "Series"; Story): the specs themselves; TEST's AI UPGRADES ON / OFF toggle comes back (built in
  f6fc0805, taken out while test races have no spec). The first build's interim window (anchor + 0-2) and its
  numbers (f6fc0805, 92888ffe): the AI field quicker by 1.3-2.8 s a lap, its best laps 0.4-0.7 s
  more spread, more contact on the circuits (5.3 -> 11.1, 10.0 -> 15.7 s a race).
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

- [ ] THE ROAD FROM HERE (owner 12-13, after a check of what is really built): DONE and in: the Settings screen (steering controls, SOUND, accolades, credits; sound menu shared with the pause menu), test mode's per-event difficulty, upgrades + faults + the garage (passed 12-01), ghosts, accolades, pit stops, the frame-rate pass, the tracks of every championship, ~120 cars. THE ORDER NOW: (1) finish this round (trailwheels, hissmatch, turinigrade) and clear the phone tests; (2) the AI PARKING CONTROLLER (B below) - BEFORE Story's first stage, because the DRIVER-ED / learner / driving-licence stage uses AI examples of parking and driving properly; (3) STORY MODE level by level, each tested by the owner, starting with the licence stage: save codes, rep, money and prices, the garage/upgrades in Story (upgrade steps 4-6 - race targets, series gates, road twins - land here as the rules of each event), the Story general difficulty in Settings; (4) the CHAMPIONSHIPS one by one, mostly RULES now (which cars, levels and limits may enter, rounds, points), since the tracks and cars exist; (5) the finishing pass: BUG SWEEP, then a MAJOR PERFORMANCE PASS (owner 12-15: phone frame rate with full fields; WRC stages and some others feel slow - take easy wins along the way), loading if still wanted and itch only on the owner's word; (6) MULTIPLAYER after Story works. Keep ticking items off here and the handover current as each lands.

- [ ] BEFORE STORY MODE - UPGRADE PATHS AND EVENT RULES (owner 12-07: "when we're done with the cars and we think we're getting close to starting story mode ... check that upgraded cars, road cars, there's enough that you can pick ... 5 at least, that you could upgrade and fit most of the race classes. So story mode can work. You can buy cars and upgrade and bring your car up to a few different race specs, or buy a new car and do the same ... make sure that when we do story mode and have races and events in there, that it's clear what a car requires for it. Before entering, and it won't let you race if you don't have a suitable car selected, i.e. in your garage chosen."): (1) a coverage tool: for every race class, the road cars whose upgrade ladder (carlevels / series gates) can reach it - at least 5 road cars per race class where real life allows; report the gaps and pad them in car batches; (2) story events show their car requirement (class / spec / gates) BEFORE entry, and entry is refused with the reason unless the garage's chosen car qualifies. Thin rally and RX classes are expected to fill this way (road cars upgraded), not by more race cars. ELIGIBILITY BY REALISM (owner 12-07, "let's just be logical"): (a) purpose-built-only classes - F1 and single-seaters, NASCAR, prototypes, SST - only with that class's own car (bought on the race-car marketplaces); (b) touring cars - a race touring car, OR a top-tier road car of the right type that meets the class requirements once upgraded; (c) off-road / trophy truck - a trophy truck, OR a maxed real 4x4 or pickup (Hilux, Land Rover-like), never a hatchback; (d) rally and rallycross - a maxed road car of the right type may enter, but a bought rally / RX car (then upgraded) is the better route; (e) never across types: a Peugeot 106 can never enter trophy trucks however upgraded, no road car in F1 or NASCAR. Each class lists the TYPES it accepts and the spec gates; the garage shows OUT OF CLASS with the reason.
- [ ] STORY MODE - OWNER ANSWERS 12-08 (the Story plan page, artifact 3kcpcQke6JeUk4JBDR5P54): saves = a copy/paste save code; championships 3-5 rounds; the clock stays constant real time (as now); missed seasonal events = majors seasonal, others any time; debt = a loan with interest sized by rep, short on repayment -> random cars taken as collateral + rep loss, no cars -> forced restart with an explanation; F1/top classes = a seat by rep or buying the car, whichever comes first; no travel fee (entry paid once, first time, unless Story restarts); tyre wear carries over, fixed in the Story garage for a fee; the end = complete every event, rep kept as the accolade. HUB = garage as the hub in a pixel-art scene: the car parked outside your house/garage (later by your trailer), menu on the left like the main menu; tap the car = zoom in and the garage around it (owned cars only), back = zoom out; tap the exit (a joker arrow) = the car drives out by single-lane country roads onto an endless highway while you pick an event, then takes the next exit and small winding roads to the event gates; later a lorry carries the race car; AI-driven following the taps; the house improves with rep; only finishing last costs rep (100). Licences beyond driving + ARDS: suggested to drop (rep gates instead), awaiting OK. Story vibe: suggested light career (a rival, short in-scene lines, no cutscenes), awaiting OK.
- [ ] OWNER 12-08 NIGHT ANSWERS: the Autograss Special and the Grass track class are CULLED (worker/g2-cull); the kei three cull is HELD - remind the owner on 12-09 (culling all three leaves the Smurt Roadstar alone in Sports up to 1.2 L); RESET keeps worn tyres (no change); the car transporter gets no car over the cab and no tilted deck, only the loose-cargo fixes as asked; the five SST tracks pass; WRC and Dakar tests on 12-09.
- [ ] STORY MODE - THE RIVAL (owner 12-08): never a person or face, only a car: fully blacked out, and no other car anywhere (test, road, AI, traffic, Story) is ever that black (paint palettes must exclude it). Appears at random in Story: in the hub drive between places and in highway races; drives up close, a speech bubble with its jeer, then speeds off very fast and drives perfectly. LICENCES (owner 12-08 "Ok"): only the driving licence and the ARDS race licence; rep gates the rest.
- [ ] STORY MODE - REPUTATION (owner 12-08 idea, plan stage): a rep number that mostly builds (OWNER 12-13: it CAN go down if you finish completely last, and in some other occasional scenarios; RESTARTING Story resets rep), from race results by position and damage, street and solo events (a highway run pays a little money, mostly rep), not getting caught. Low rep early: car dealers and others look down on you ("you can't afford this", dressed like trash). Rep can lock events and higher racing tiers ("not good enough / the field is full") and unlock them later; together with money it is the gate, used only where needed. Finishing story mode = completing (not winning) every event; the rep at that moment is kept as an accolade, and rep can still climb after. The game must still work with low rep (no dead ends). Keep it not too gimmicky. Fold into the Story plan page.
- [ ] STORY - GROUND UP (owner 12-21: "build it from the ground up so it looks right and works right as we go"; the hub, EVENTS -> licences, the bank, before more chapters; the licence bit folded into the full Story asap). NEW ORDER: (a) the HUB MOCKUP for the owner's OK - claude.ai artifact "RAC3R Story Hub" https://claude.ai/artifact/5KuR2Hcnzx1neuvkQ5Vpb8 (hub portrait + landscape, EVENTS, LICENCES, BARCLUNKS); (b) build that hub for real behind ?story (the strip, the garage scene, the menu below / left), EVENTS -> LICENCES holding the Test Centre missions 1-5 (ticks, LICENCE HELD), the other groups locked with their reason; (c) BANK, GARAGE, BUY & SELL each made real in turn, each to the agreed look; then the money loop and chapters in the order below.
- [ ] STORY MODE - BUILD ORDER (foreman 12-20, owner answered): 1 save + start + gating; 2 the licence (Test Centre missions 1-5 as chapter one, licence accolade, L plates off, Test unlocks); 3 the hub (garage scene, menu below in portrait); 4 the money loop (highway runs floor, street races, entry fees, prizes, repair bill, tyre prices, loans by choice); 5 buying (Flogger, dealers, race-car sites, selling, auctions); 6 the branch after the licence (hill climbs, grass track, street, parking, drift, lower-spec; event spec + CAR NOT TO SPEC); 7 ARDS + road-car championships; 8 up the ladder (rep locks, seat or buy for top classes, seasonal majors); 9 flavour (rival on the drive scenes, house by rep, sponsors, the drive-out scene); 10 the end (complete every event, rep accolade, restart any time). Each stage its own switch and phone test. OWNER 12-20 EVENING, STORY ANSWERS (on the foreman's 10-stage build plan): HUB MENU below the scene in PORTRAIT (left in landscape); the hub menu holds BUY & SELL (Flogger, dealers, race-car sites, selling) and GARAGE (zooms in on your car: change car, upgrade, paint) and the events; MONEY and the loan are seen in the hub between races. DEBT is never accidental: when you cannot pay (a repair bill etc.) you must CHOOSE - take a loan (its amount and terms stated up front, the LIMIT set by rep: early game a couple of grand, late game 100,000 or more) or force-restart (foreman ideas welcome on where money lives and how debt is controlled). FIRST CAR: bought from FLOGGER, before or after the driving test, either way (Flogger open from the start). TEST DRIVES: wreck it freely, nothing carries over - just to feel the car. RACE-CAR SITES (Pisstonheads etc.) are part of Story from the start, always available, just unaffordable early (not a later stage). EVENT SPEC listed clearly on the event before you go down that path; the car can be changed on that screen, with the garage there just before launch for a last-minute change. ARDS: the lap time from the AVERAGE of a normal field, not quick / high-skill AI. REP LOCKS: higher-ladder events rep-locked (serious rallies, actual WRC; basic local rallies not); rallycross maybe rep-locked as sought after, or controlled by the cars - some rallycross events in shared/cheap cars not locked (foreman to propose). THE RIVAL appears ONLY on the loading / driving scenes between events (the drive from your garage hub to the event), not in races (replaces 12-08's "hub drive and highway races"). THE END: RESTART STORY ("are you sure?") is always an option in the hub, any time; prompted once you have officially finished, never forced. FUEL: tyre wear carries over between races, fuel does NOT - every race starts full; fuel only exists in races that need it (already true: game/fuel.ts fuelOn only where a race has pit stops, the gauge only when refuelling is needed). QUEUE: "if we're sure on what we're doing for Story, it can be queued" - STORY STAGE 1 queued after the Test Centre job. Open: championship points (foreman suggested F1's 25-18-15-12-10-8-6-4-2-1). OWNER 12-20 LATER: the always-visible STRIP (money, rep, loan) at the top of the hub and a BANK item in the hub menu (parody name, e.g. BARCLUNKS; the last money moves; loan requests live there) AGREED. LOANS like a real loan: the term (a number of events) is agreed when you take it out; a LONGER term gives a smaller amount, a SHORTER term (you think you can win races) lets you borrow slightly more; all proportional to rep; repaid from a share of each prize, payable early at the bank; past the term: warning, then a car taken + rep loss (12-08). When a bill can't be paid the choices are loan / sell a car or parts / leave the damage unrepaired / restart. REP LOCKS AGREED: never locked - grass track, small hill climbs, local rallies, street races, highway runs, club rallycross in cheap/shared cars; rep + spec locked - national rally championships, WRC, Supercar rallycross, BTCC, GT, Dakar, Pikes Peak, NASCAR, F1. The DRIVING TEST is always in the school (test) car, even if a car was bought from Flogger first. POINTS (owner 12-20, AGREED): ONE system of our own for every championship and event type - RAC3R POINTS: 1 point per car beaten + 1 for finishing, plus +2 for a win and +1 for second (no third bonus); not finishing 0; no extras (no fastest-lap points). 20 cars: 22, 20, 18 ... 10th 11 ... last 1; 10 cars: 12, 10, 8 ... last 1.
- [ ] STORY MODE - SEASONAL EVENTS (owner 12-07 idea): some events only run in their real season on the UK game clock (e.g. Pikes Peak in June, Monte Carlo / Turini in January, Safari in its slot, ice and snow events in winter), using the local-season climates (world/clock.ts climateOf). The calendar shows when each comes round. Not now: with story mode.


- [ ] SOUND POLISH PASS (owner 12-06: "can you do a pass over the sounds after our current work is in ... just volume. Check everything and smooth / quick fade on n outs on all sounds that need it - impacts should have no fade in for example"). AFTER the sound jobs in hand land (bits, rain/menu, distance + other cars' engines, tyre/liquid, crash layers). (1) LEVELS: measure every sound as heard in the game (offline render through the game's playback: engine families at idle / cruise / full, road, rain, wind, crowd, siren, crashes by tier, parts, tyre, liquids) and report one table of dB against the engine; the owner judges by ear, balance changes are proposals. (2) FADES: every one-shot ends with a short fade (no click on a cut tail), every loop starts and stops with a quick fade (no click), voice stealing fades; IMPACTS (crashes, thuds, pops, knocks) keep a hard start - no fade in. A check tool lists each sound's start/end slope so a click is caught. (3) DUCKING (owner 12-06: "perhaps we need to sidechain some things so the impact in crashes and stuff cuts through the other sounds"): a short duck of the engine / road / loops under a crash impact (sidechain), proposed with numbers and demos for the owner's ear.
- [x] SOUND POLISH PASS (DONE 12-06, owner approved the ducking at 6 dB and every level proposal; in the test list: soundpolish) (owner 12-06: "can you do a pass over the sounds after our current work is in ... just volume. Check everything and smooth / quick fade on n outs on all sounds that need it - impacts should have no fade in for example"). AFTER the sound jobs in hand land (bits, rain/menu, distance + other cars' engines, tyre/liquid, crash layers). (1) LEVELS: measure every sound as heard in the game (offline render through the game's playback: engine families at idle / cruise / full, road, rain, wind, crowd, siren, crashes by tier, parts, tyre, liquids) and report one table of dB against the engine; the owner judges by ear, balance changes are proposals. (2) FADES: every one-shot ends with a short fade (no click on a cut tail), every loop starts and stops with a quick fade (no click), voice stealing fades; IMPACTS (crashes, thuds, pops, knocks) keep a hard start - no fade in. A check tool lists each sound's start/end slope so a click is caught. (3) DUCKING (owner 12-06: "perhaps we need to sidechain some things so the impact in crashes and stuff cuts through the other sounds"): a short duck of the engine / road / loops under a crash impact (sidechain), proposed with numbers and demos for the owner's ear.

THE ROAD TO THE FINISHED PRODUCT (owner 11-22: "that's about right"): 1 ghost + accolades (PASSED
11-22: TODO-DONE, PASSED 11-22, GHOST CARS AND ACCOLADES), the stage fixes, SPIKES PEAK; 2 PIT STOPS; 3 LOADING + PERFORMANCE (a steady 60 fps: the catch-up spike PASSED 11-22, TODO-DONE; the wins 2-6 to
measure); 4 the new
rallycross tracks + Old Wobbly; 4b 40 MORE CARS (owner 11-22: "before sound and story so it's padded
out and ready", in batches of 10; NO REPEATED CARS - a race / rally / RX / Dakar version is the road car
UPGRADED to that spec, not a second car; the EXISTING PAIRS - Saxo VTR / Saxo Max, Clio RS 200 / Clio Cup,
Fiesta / Fiesta RX and any others - MERGE into one car with upgrade paths when the upgrade system comes); 5 SOUND + SETTINGS (G); 6 UPGRADES + GARAGE + STORY (H, the plan
discussed with the owner first, any time); 7 the CHAMPIONSHIPS (3c). Then MULTIPLAYER (I).
Foreman's rough estimate 11-22: 6-8 weeks at the current pace.
STATUS 12-05: 1, 2 done; 3 the frame-rate pass done (perfpass, spikecap), LOADING HELD (owner 12-05:
"loading feels okay ... hold off until later", measure first when it comes); 4 done (Nitrous Nook =
the Glen Hellish brief, Crossover Cross = Swapsies, Old Wobbly, all PASSED); 4b done (car batches 1-5,
100 cars in the roster); 6 upgrades steps 0-3 + 7 PASSED 12-01 (H below: steps 4-6 open). NEW CARS
(owner 12-05): always the ONE CAR system - check roadversions.ts / carlevels.ts / upgradeparts.ts
first; every new car gets its levels, upgrade paths and the visuals for them.
ORDER (owner 12-05): NEXT 5 SOUND + SETTINGS (G); then STORY, built from its start level by level, each
tested by the owner; more cars and the unbuilt levels alongside. H's race targets (Saxo VTR -> Max)
not needed now; series gates only once Story is built. Smoke pool by screen size: BUILT (worker/a-puffscreen b9c0a087, not stacked) and PARKED until the
owner can test on a computer (on-screen AI cuts 941 -> 0 at 1280x720, but a whiteout and ~2x the puff
draw time when full; foreman recommends drop). SILENT PHONE = NO SOUND (owner 12-05: keep it so).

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
   different specs"; street circuits, our circuits and stadiums, with jump ramps. PLAN: docs/specs/sst.md
   (12-07). BUILT behind ?sst=1 (world/levels/sst-venues.ts: no joker, measured ramps; in the test list: sst):
   L.A. Lively SST (3 ramps), Nitrous Nook SST (4 ramps + its gap jump), Wobbly Stadium SST (2 ramps), The Bird's Mess SST (3 ramps), Brands Snatch Indy SST (3 ramps).
   TO DO: the owner's answers to the plan's questions, the two new street layouts (Long Beech, Adelaid),
   the two trucks (a note for J).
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
  AS BUILT: the baked sounds are the only engine sound (PASSED 12-06, NEW ENGINE SOUNDS and ENGINE FAMILIES, TODO-DONE); crash sounds PASSED 12-06 (TODO-DONE). OPEN: other cars (Doppler), weather, sounds for flying car parts (to plan with the owner).
- ANTENNAS + A CB RADIO (owner 11-07: "talk to me about it when it comes to sound"): a few-pixel
  antenna on the cars that have one, a bolt-on CB radio UPGRADE with push-to-talk - discuss then.

H. UPGRADES + GARAGE (XL, with Story mode). Steps 0-3 and 7 PASSED 12-01, the default (owner: "upgrades
with icons, pass. Faults, pass"; the stats for every car, F1 included, and toughness past 10
passed too): THE DESIGN, THE LADDER, the stock levels per car and stat, FAULTS AND COSTS and every
built step's record are in TODO-DONE (PASSED 12-01, UPGRADES AND FAULTS) and docs/specs/upgrades.md.
OPEN STEPS (each its own switch and phone test): 4 the race targets (Saxo VTR -> Saxo Max first);
5 series gates and AI levels (SERIES gate on BODY - a cage minimum 4-6, a weight / spec maximum -
and an ENGINE range; SUSPENSION / DRIVETRAIN loosely if at all; QUALITY never); 6 the road twins of
batches 3-4 (the rally / RX builds their road cars' level targets). Story's prices, BUY and the
repair bill with Story; TRAVEL not built (the agreed garage's item). BODY & AERO and the Story
items: their own entries below.
- [ ] TORN CORNERS DRAW ONLY WHAT STAYED - BUILT 12-06 as ?armsgone (owner 12-06: "Anything that can snap off and is emitted should, a bit like real life, so I guess really it should go down to the frame. Maybe the frame rails can just bend more if in a big impact. But if the wheels just come off, then the frame rails can stay."): a part thrown with the wheel (car.suspOff: strut, wishbone, drive shaft, track rod) is not drawn at that corner, top view (render/carcorners.ts) and underside (render/carunder.ts) alike; a torn wheel with its arms not thrown looks as today; the frame rail is bent by the tearing hit's size (car.tearSize, recorded once in wheelBits): none up to 0.5, rising to BEND_DEG at 1 (options 25 / 40 degrees; the one number is `bendDeg` in render/carcorners.ts). Owner to pick the bend.
- [x] FAIR STONES, TAPE, HAIRPIN CLIMB, FAR GROUND - built 12-07 behind ?stoneclear, DEFAULT since the owner's answer 12-07 (switch deleted); worldhash changed: sweaty-lamb, killder, the set stages, spikes-peak, pembreezyrx.
- [x] CAR BATCH 8 PART A, FOUR VANS AND A MONSTER TRUCK - BUILT 12-08 (worker J; NAMES APPROVED 12-20 (owner: "any old car names, I think, pass"); each behind its own switch, src/newcars12.ts, render/newcarlooks12.ts, carbits9.ts, render/carprofile2.ts): ?transporta Volkswagon Transporta T5 2.5 TDI, ?berlingoh Citrone Berlingoh 1.6 HDi, ?vivarro Vaxhaul Vivarro 2.0 CDTi, ?connectt Fjord Transfit Connectt 1.8 TDCi (ROAD / Van, in the UK traffic at EST shares of the vans' pool), ?monsta Gravedigga Monsta Truck (OFF-ROAD / Monster truck: 9.4 L, 1,119 kW, 4,536 kg, 66 in tyres). Part B, the cargo system, is a plan only: docs/specs/cargo.md.
- [x] CAR BATCH 10, PADDING THE THIN CLASSES - BUILT 12-08 (worker J; NAMES APPROVED 12-20 (owner: "any old car names, I think, pass"); each behind its own switch, src/newcars13.ts, render/newcarlooks13.ts, carbits10.ts): (the Folksvagon Beetel 1200 was culled 12-09) ?uno Fyat Uno 1.1, ?cleo12 Renolt Cleo 1.2 RN, ?pandah Fyat Pandah 4x4, ?aygoh Toyoter Aygoh 1.0 (Hatch up to 1.2 L), ?mikra13 Nissun Mikra 1.3 K11, ?fiestah Fjord Fiestah 1.25 Zetec (Hatch 1.3-1.4 L), ?fokuss Fjord Fokuss 1.6 Zetec (Hatch 1.5-1.6 L), ?crex Honder CRX 1.6 VTi (Sports 1.5-1.6 L), ?pulsah Nissun Pulsah GTi-Arr (Hatch over 2.0 L, a Group A rally base). Traffic: EST licensed counts off the generic FWD hatch.
- [x] CAR BATCH 11, THE THIN ROAD CLASSES - BUILT 12-08 (worker J; NAMES APPROVED 12-20 (owner: "any old car names, I think, pass"); each behind its own switch, src/newcars14.ts, render/newcarlooks14.ts, carbits11.ts): ?break306 Pugoat 306 Break 1.6 (Estate 1.5-1.6 L), ?passatt Folksvagon Passatt Variant 2.0 20v and ?mondayoest Fjord Mondayo Estate 2.0 (Estate 2.0 L), ?rs4 Ordi Arr-Ess4 Avant (Estate over 2.0 L), ?eleven Lotuss Too-Eleven and ?monno Bak Monno (Lightweight), ?diabolo Lamburghini Diabolo VT and ?f355 Freeari F355 Berlinetta (Supercar), ?challenga Doge Challenga R/T 383 (Muscle), ?eks5 BMV Eks5 3.0d (SUV over 2.0 L). The batch 10 Pulsar's and Pandah's inputs were fixed from sources (real ratios, final drive, tyres, size).
- [ ] F1 TEAMS: WIDER SPREAD OF UPGRADE LEVELS (owner 12-08: "can the cars upgrade levels vary a bit more across the teams"). Today's stock levels are only 8-9 (carlevels.ts) and the pace spread is +-2 % power, +-1.2 % grip. A per-team level table and a matching pace spread are PROPOSED to the owner; waiting on their OK before building.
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
  - NEW OR USED (owner 12-01: "new prices too, depending on how a player buys the car; both options
    will be possible in story"): BUYING NEW from a dealer at the car's new price, or USED (FLOGGER,
    a random condition and spec within a range). Each car's used value and new price (the year's
    and today's money): docs/specs/car-values.md. Recorded only; not built.
  - THE BUYING RULES (owner 12-02): NEW is generally dearer than used; a car can be bought NEW only
    if it is still manufactured (today's list price) - out-of-production cars are used-only;
    classics carry their real appreciated value (car-values.md's used / classic figures), so a
    classic can cost more than it did new. Which cars are still on sale new: car-values.md "Still
    on sale new". Recorded only; not built.
  - SEVERAL PLACES TO BUY CARS (owner 12-01: "a few places you can buy vehicles, like motorsport
    community selling forums in real life, and dealerships etc."): a DEALERSHIP (new cars, the new
    price), FLOGGER (general used, swiped), a MOTORSPORT CLASSIFIEDS forum (race-prepped / upgraded
    cars at their spec, with the sellers' write-ups), and maybe an AUCTION - each in the game's
    parody naming. Recorded only; not built.
  - THE PLACES' NAMES (owner 12-02): BRAND DEALERS - FJORD MAIN STEALER, VAXHAUL CENTRE, PUGOAT
    SHOWROOM, CITRONE STEALERSHIP; DEALER GROUPS - ARNOLD CLUNK, EVENS HALFSHORE, MOTOR POINTLESS,
    SCAR GIANT; MARKETPLACES - FLOGGER (the swipe app), PISSTONHEADS, PINKCAR, RACECARS INDIRECT,
    CAR & CLAPPED, AUTO TRAITOR, FACEPLANT MARKETPLACE, SCUMTREE; CHEAPER DEALERS - ARTHUR DALLY
    MOTORS, HONEST RON'S CAR SALES, DODGY DAVE'S DISCOUNT MOTORS, CASH 4 CLUNKERS, PINCH; RESALE -
    COPOUT (salvage), BODGE CAR AUCTIONS, WE BUY ANY BANGER. Recorded only; not built.
  - WHO SELLS WHAT, AND RACE CARS (owner 12-07; built WITH story mode, not before): the general
    marketplaces (FLOGGER, SCUMTREE, FACEPLANT MARKETPLACE: eBay / Gumtree-like) sell normal road
    cars and the odd tired race car; the PISSTONHEADS-like ones (PISSTONHEADS, RACECARS INDIRECT,
    PINKCAR, CAR & CLAPPED) are mostly race cars - a few of each place; the dealerships sell better
    road cars. Some race classes are entered only with a bought race car: race cars are ALWAYS
    listed but unaffordable until later in the story; their condition and spec vary (a bit beaten
    up, nearly good, mostly just below or at their stock upgrade levels, sometimes ABOVE stock - and
    then expensive). Recorded only; not built.
  - AUCTIONS (owner 12-02): run simply in the background once you list a car - a reserve price, or
    no reserve; chance decides whether it sells and how far over the reserve. Recorded only.
  - EACH PLACE ITS OWN FLAVOUR (owner 12-02), spread and balanced: some lie a bit about condition
    or spec, some are pricey but honest, some now and then turn up a gem, some sell only high
    quality at a premium - a nice variety to pick from. Recorded only.
  - FIELD TOUGHNESS: NOT shown before entry. Set MOSTLY BY THE DIFFICULTY picked; a SLIGHT tilt by
    Story progress steps (a little easier early, a little harder later - only a little).
  - THE LEAN IS RANDOM EACH TIME, as the AI fields are now (cars, levels, grid differ; a restart
    re-deals too): every race feels a little different. Nothing extra to build.
  - PAY TO THE TOP HALF is for events; STREET RACES keep their own agreed pot (11-22).
  - BRANCHING AFTER THE DRIVING LICENCE (owner 11-30, revises the 11-22 ladder's order): hill climbs,
    street races and lower-spec events open straight after it; RACE events need the ARDS licence
    first; without ARDS also PARKING CHALLENGES and DRIFT EVENTS. A choice of which direction to push
    first; everything must be completed eventually.
  - CLASSES BY THE CURRENT SPEC (owner 12-01, with the classes' pass: "for classes, keep things like
    touring car or certain race classes available for when in Story mode you upgrade a car to that
    level; it can then class as that, and in the other classes it fits in potentially"): a car's
    class comes from its CURRENT spec (its levels), not only its stock row, and a car may fit more
    than one class. Recorded only; not built.
  - CAR NOT IN SPEC (owner 12-01): a Story race refuses a car outside its spec and says so: CAR NOT
    IN SPEC! Every event card shows its spec clearly, so you can pick the right car before entering.
    No presets: a car changes only by your own upgrades ("cars don't magically change").
  - UPGRADE PRICES (owner 12-01, docs/specs/upgrades.md "Prices"; shown in TEST by ?upgradeprice):
    Story charges them; a part can be SOLD for less than it cost; the REPAIR BILL reuses the same
    car tiers (a cheaper car is cheaper to fix).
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
- MILITARY TRAILERS: FUEL LEAKS / EXPLOSIONS (owner 12-08 idea, "discuss at the time, later"): a chance
  of fuel leaking from a crashed military load, or an explosion. Not now; talk it through first.
- CARS IN THE WEATHER (Q9 ideas, approved 10-24): mud and dust building up on the car body; a wet
  sheen on cars in rain.
  OWNER 12-08: getting wet (puddles, fords, rain) washes dirt and dust off; a recently wet car
  picks up dust and dirt faster. Build it as a light overlay on the car sprite, never a rebuild of
  it (the car must never vanish). Not built yet; plan to the owner first.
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
  F ?aisight PASSED 12-01, the default (owner: "cleared those problems, approved it, pass it";
  TODO-DONE, PASSED 12-01, AI SIGHT).
  THE DONINGTON FOLLOW-UPS (owner 12-01; the ?aisight report at Dongington): ?hairpinfollow PASSED 12-02, the default (TODO-DONE,
  PASSED 12-02). ?liftfirst PASSED 12-02, the default 12-05
  (TODO-DONE, PASSED 12-02, LIFT FIRST).
  THE HIGHWAY'S ROLLING START (?rollspeed): SUPERSEDED by ?rollgrid's flying start, passed 12-05
  (TODO-DONE, PASSED 12-05, THE ROLLING GRID HELD AS ONE).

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
