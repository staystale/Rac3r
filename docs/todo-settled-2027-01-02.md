# TODO "check:" entries settled from the code (2 January 2027)

Method: TODO.md line, old text in docs/archive/todo-full-2026-12-31.md, then src/, tools/lib/linkflags.json
("normal" = the owner's link, 173 switches), src/core/fixes.ts and git log. "ON THE LINK" means the switch is in
"normal", or there is no switch (it was made the standard) and the normal game reaches it. All paths are under
the repo. Note: the "ai" link set (162 switches) is the normal set plus seven AI switches
(coldplan cornerpace firstcorner linkedbends opencare pembank rollsense) and minus Story, the newest home and
menu switches.

## 1. DONE AND ON THE LINK

| Entry | TODO line | Evidence |
|---|---|---|
| Wide line, third try | 255 | ?wideline in "normal"; first commit 1a99670f2 (20 Dec) |
| AI on snow and ice patches (?feltgrip) | 469 | passed 12-13 (docs/fixes-history.md:70), flag deleted, now the standard |
| Police ticket says why; every ticket in ACCOLADES and the wall | 1247-1249 | ?ticketlog in normal and standard.ts; story/tickets.ts (why list), menu/ticketlist.ts, menu/accoladegrid.ts:129; commit c7fdbd5d9 (26 Dec) |
| Busted page "P1 YOU" (and REP -3 at rep 0) | 1251 | ai/hwFlow.ts:60 gives nobody a place when busted (?ticketlog); menu/race.ts:371 "BUSTED - THE RUN ENDS UNPAID"; rep below 0 is now meant (?repfloor, in normal, cf85ad3d1) |
| Event card car swap for street races (and highway runs, track days, challenges) | 1328 | ?onecard in normal; menu/storystreet.ts:359, storyhwrun.ts:396, trackday.ts:121, challengecard.ts:246 all call changeCarOf; commits 9d995e7d7, 59333c23d |
| Main dealers: approved used cars of their own make at all four (Fjord, Vaxhaul, Pugoat, Citrone) and the new Coarsa 1.2 Turbo | 1350 | story/sitedata.ts:78-110 ("NEW AND APPROVED USED"); roadrows33.ts:32 "Vaxhaul Coarsa 1.2 Turbo"; ?buycars in normal; commit 1ec9fdb8b (26 Dec) |
| Flogger second step (several cars of a model, SELL, own cars in garage) | 1347 | menu/storyflogger.ts:159 SELL button; ?flogger ?homecars ?sellpics in normal. Money cell clipping on a narrow phone: see table 4 |
| Licence events (crash fails, RESET restarts, several championships by power) | 1365 | ?licflow in normal; missions/cards.ts:299-305; story/circuitrows.ts. The "fee only the first time" part: table 4 |
| Stock car oval events early (the events) | 1302 | story/circuitrows.ts:107 and story/earlyevents.ts:68,77 use malarkey-oval; ?moreevents ?earlyevents in normal. The MICKY TOMSON oval deal is NOT wired: table 3 |
| Interlagos, Red Bull Ring, Zandvoort, Imola, Montreal | 1497 | ?interlagos ?redbullring ?zandvoort ?imola ?montreal in normal; venue files in src/world/levels; all 22 Dec |
| Cars of the list: Aston Martyr Vantage GT3, Bentlee Continentle GT3 | 1410 | src/newcars22.ts:68, newcars29.ts:85, ungated in newcars.ts |
| Cars wanted (November list), most of it: TS010, Rebellion R13, 911 GT3 (two), Lend Rover/Defunder/Strange Rover, monster trucks, transporters (empty/loaded), Delta S4, Metrow 6R4, bus (ACE Routemonster) | 1437 | names in src (no switch). Missing ones are in table 3 |
| Hairuna pass before a link | 1490 | ?harunapass in normal; 05f287cfb 26 Dec |
| Dakar map and compass | 1514 | menu/dakarmap.ts (map button in the pause menu, race.ts:69); ?compassfinish in normal |
| Simple tyre menu | 1545 | ?tyresimple in "normal" (not in standard.ts, but on the link); ca750ed66 29 Dec |
| Insides and outsides of the homes | 1546 | six outsides in src/world/levels/homes/ (flat, terrace, semi, detached, mansion, carstle) via ?homebuy ?houseplate ?homegarage ?homestreets (all in normal); rooms = ?trophyhome. Docs/specs/home-scenes.md "AS BUILT" |
| Home weather line under the clock | 1548 | menu/pauseclock.ts:92-122 weatherLine; ?worldweather in normal; 3879cc518 (24 Dec) |
| Loose-cone step skip (?coneskip) | 1620 | kept and made default 12-21 (bd41c543c); flag deleted |
| Mission 5: examiner reminds "remember to signal", "watch your speed" | 1647 | missions/examinerwatch.ts:8; missions/cards.ts:106,258; ?tcexaminer in normal. The car-park exit part: table 4 |
| Pixel-art licence in ACCOLADES | 1650 | ?licacc in normal and standard; menu/accolades.ts:69; 3b41d359f (21 Dec) |
| L plates | 1652 | render/lplates.ts wearsLPlates: every car wears them in the Test Centre; ?tcexaminer ?testprogress in normal. Only the Test Centre, not other Test tracks |
| Wrong-way "check: may be done": sound on a silent iPhone | 1583 | Fixes in audio.ts (eec191a26, 343c63b17, 26 Dec); works only on a phone: table 4 |

## 2. BUILT BUT NOT ON THE LINK

| Entry | TODO line | Switch and why not |
|---|---|---|
| Driver mix per event; stage events' own mix (each driver a kind: AMATEURS, LOCALS...) | 1226, 1297 | ?eventmix (f5ae02456, 25 Dec), in no link. ?eventramp is live but defaults to 0.1; the owner has not picked 0.1 or 0.3 (notes: "He picks the values") |
| Pembreezy crowd bank on the road | 1187 | ?pembank: AI link only, not the normal link |
| AI follow-ups (corner pace, linked bends, first-corner care, cold tyres, roll sense) | 1199-1201 | ?cornerpace ?linkedbends ?firstcorner ?opencare ?coldplan ?rollsense: AI link only (notes line 28-32) |
| Fair touch on an ARDS lap | (not a check entry) | ?fairtouch (b6fceea64, 27 Dec): on no link |
| Attack needs a free lane (?gaptest), even front runners (?evenfront) | 1123, 187 | on no link; notes: "Asked, not merged" / "Kept" |
| Purchase celebration on Flogger | 1383-1384 | ?buyparty; menu/buycelebration.ts; "held back until it is polished; on no link" |
| Dev/test-only switches, not meant for a link | - | ?ards (lock test), ?evlaps, ?homeshow, ?racereport, ?driftrec, ?soundtest |

## 3. APPROVED BY THE OWNER, NOT BUILT OR ONLY PARTLY

| Entry | Approval (from the notes) | What is missing |
|---|---|---|
| Impound after three busts in one street race, release fee (1336) | Old 1096-1100, his street race money design: "BUSTED 3 TIMES IN ONE STREET RACE = the car impounded, a release fee" | No "impound" anywhere in src/. Not built |
| Insurance: BANK splits into BANK and INSURANCE, quotes through GO COMPARED (1329) | Old 666: "QUEUED (owner 12-21, design agreed, NOTES INSURANCE)" | Only GO COMPARED as a sponsor deal category (story/dealdata.ts:19,222). No insurance product |
| Loan past its term: warning, then the car is taken (1379) | docs/specs/story-requirements.md:307 (his debt rule: "fall short of paying back in time and you sell cars to cover it, or they take random cars as collateral") | story/bank.ts:150: past the term "the share still comes"; no warning, nothing taken |
| FINES UNPAID / PAY wording (1325) | Old 493 "MORE ASKED 12-27: fines-only cars say FINES UNPAID / PAY" | Text "FINES UNPAID" appears nowhere. Garage shows "DAMAGED - OWES GBP x - LOCKED UNTIL REPAIRED" with a REPAIR button (menu/garagerepair.ts:57), and the lists say "CAR DAMAGED" (story/runcosts.ts:417) |
| Repair bill by part (1331) | Old 1058-1059 | Garage lists hurt parts by name, but no price per part |
| Shorter walkthrough (1310) | Old 562: "Yeah, cool" (12-26), plus "a bit overwhelming with the quantity of things" | Still 9 HOW TO PLAY cards (guide.ts) plus lesson cards. Only a "To do: pace the walkthrough" commit (b19585c99). Highway first card still says "The road never ends... NO LAPS, NO FINISH LINE" (guide.ts:303): no Story version |
| First crash explains RESET/RESTART, crash costs money (1314) | Old 564: "first crash: here is RESET, here is RESTART, crashing costs money, RESET mends the car but the cost stays" | Only static text: guide.ts:124,140, the highway card "RESETS ARE FREE; DAMAGE AND FINES COST" (storyhwrun.ts:313-317), a load tip. No card fires on the first crash |
| Track days: price per track, TRACK DAY BADGE, tap the road at home (1319-1323) | Old 625: "owner 12-24, plan agreed in chat" | Track day card exists (menu/trackday.ts, shown under EVENTS) but says "NO FEE - NO PRIZE". No price, no badge in Test mode, no road tap (only the tyre rack and cars are tappable, homecartaps.ts) |
| MICKY TOMSON pays on ovals | old 622 | story/dealoffers.ts:100 "T4:oval" is listed as UNWIRED: the game cannot tell an oval yet |
| Banners as an option in SETTINGS (1566) | Old 1023-1025: "BANNERS (owner): an option in settings; the difficulty sets its default" | No such setting in src/settings.ts. (Later rule: no new banners.) |
| Tracks: Singapore (night), Mondello Park, Isle of Man in stages, Portimao, Nurburgring GP loop with pits, Bugatti circuit at Le Manky | Old 685 (owner 12-13 track queue plan); Nordschlep/Le Manky "in full" old 1246 | None of them in src/world/levels (only Nordschlep and Le Manky simple first builds; their headers say no GP layout, no Bugatti) |
| Cars of the agreed "CARS PER MAKER" list (1410) | "Yes car list ok" | Not in src: Jagwar XJ220 and F-Type; Lotuss Exige; Teslur Model S Plaid, Model 3, first Roadster; Bentlee 1920s Blower; Alpha Romeo Giulia Quadrifoglio, 147 GTA, 4C; Scaterham 620R; Aerial Nomad, Atom V8; Bak Mono R; Larder Niva; Sarb 9-3 Viggen, 96 rally; Trabunt 601 rally car (the road 601 exists). In: the two GT3 cars (table 1) |
| Cars wanted, still missing (1437) | "CARS STILL WANTED from the November list" | No school bus, Hoonigan pink Porsche or Dakar support trucks found by name |
| Traffic dodges racers, by skill (1213) | Owner list of 21 November, item 8 | ?moveover is for police chasers only (ai/trafficYield.ts), not racers |

## 4. CANNOT TELL without playing

| Entry | Line | What to look at |
|---|---|---|
| Results ACCEPT below the edge on a sideways phone | 1561 | menu/storyresults.ts has no scroll or sticky rule; look at a landscape phone |
| Silent iPhone | 1583 | fixes are in (26 Dec); only a phone tests it |
| Mission 5 car-park exit clear, steps in order | 1647 | missions route; drive it |
| Licence restart fee "only the first time" | 1365 | licence RETRY after a fail |
| Stockholm exits (660 m clear) | 1265 | drive Stockholm; no change found |
| Reset that cannot pull away; rivals waiting behind traffic | 1213 | no trace of a fix; needs a playtest |
| Flogger money cell clips 50,000 on a narrow phone | 1349 | a narrow phone |
| Deals: Dally/Honest Ron/Dodgy Dave "off their cars", show deals drift only, classic bonus for GOOD YEAH/GULP/MARTEENY | 1394 | story/dealdata.ts deal table by hand |
| Story economy questions (rivals or ghosts, floor for the broke, fuel carry-over, value of an upgrade step) | 287 | questions, not a feature; needs the owner to say which are still open |
| Level starts; first-draw highway cars 17-67 ms | 1616, 1620 | old November figures; measure again |
| Ground wear squares on a very long stage | 1636 | wear.ts/trackwear.ts show no cap; run a long stage |
| Two traced roads (spikes.ts, turini.ts) used only by tools | 1696 | check imports |
| Wheelspin bands (1458) | 1458 | a rule (never widen), not a feature; ignore |

## Ideas only (no approval in the notes)

The limo at the mansion and the wedding convoys; the copper's voice box when busted ("picture and voice first"); cheap cars for Dyehatsu, Lunchia, Larder, Chevvy, Teslur, Jagwar, Lotuss (a list to him first; he later said no cheap cars for Teslur or Lotuss); demolition derby; swipe look for Flogger (later ruled out); the other buying places (PINKCAR, AUTO TRAITOR...).
