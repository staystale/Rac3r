# RAC3R - finished, dropped or replaced (tidied 31 December 2026)

These entries were still in TODO.md when it was condensed, but the work is done, was dropped, or was
replaced by something newer. Each is one or two lines. [old 28] is the line number in
docs/archive/todo-full-2026-12-31.md, where every figure and detail still stands. Older finished
work is in TODO-DONE.md.

## Links, builds and hashes over time

- 12-30: the normal link moved step by step from newfull20 to newfull21 (ad8931d57 at 09:09,
  d851e5276 at 10:06), then d10fdb8ef, 803739df2, 4dd2882ce, 2399b673d. A separate link/normal
  branch is no longer needed. [old 17, 18, 45]
- 12-30: GitHub main reached 3002c3d9d with all 20 checks green, later 803739df2; before that
  16f342b21 on 12-29. [old 21, 45, 216]
- 12-29/30 NIGHT: the owner wanted both links in the morning: the short normal one with the home
  sounds, and the AI one after its 30-race tests. Done; the questions of that night (castle gravel,
  tyre menu, flat view, Corolla, highway fix) were answered on 12-30. [old 73]
- 12-29: normal link 6324fbb90 (sponsors, castle, styles, talking challengers), then 16f342b21 (+
  tyre warmer, smoother flight), then 7a5594bca on both links (rep marks, unlock card timing "much
  better", setup menu, racks beside the cars). [old 212-215, 256-257, 262, 266]
- 12-29: AI link 9119c9f2e with five new lap recorder rows; 43dbf96b0 with rolling and first
  corners; 6246aa9e5 with race reports. [old 215, 267, 291]
- 12-28: links 1d0bce6f0 (141 switches), 0f4ba57ba, 3e2cab06c, eebfe74a4, de89b29be, 71f843e36,
  8282bfff5, 4dbecc23b, 8063a36a0, 24df08b83, 3ec69d1ca, each checked with his save. [old 300, 327,
  335, 339, 344, 358, 359, 369, 380, 385]
- 12-28: the AI link got its own server folder. First run: Oulton, REAL, 20 rivals: P15, 3:38.1
  against 2:43.5 for the winner. [old 307]
- 12-27: links a48da7aed (11 new switches), 0ac71988a (126), 55e0bfb8e (129), 41a4506a0, b0aaac9cc,
  51fed1018 (132), ffbe19828, 1726577ed (133). [old 412, 414, 419, 426, 429, 435, 437, 467, 471,
  484]
- 12-26/27: the BIG LINK 7b9b967c5, after c23b8490e, 472a348d8 and faf726a33, with his save code.
  [old 480, 499, 508, 584, 595, 596]
- 12-26: the phone link moved from the laptop to the gaming PC; low memory on the laptop had stopped
  the tunnel. [old 583, 595]
- 12-28: what was merged overnight for the morning, one part at a time: coming back to the app,
  results without numbers, the flight, one card, four limits, rank looks, grass tracks, challenges.
  "I want this [ready] when I wake up, please". [old 386, 387, 389]
- 12-26: "Let's get all that in on the next link as well"; "Yes, everything on the next link.
  Everything.": both links went out. "as much as you can on it" was the second link of that morning.
  [old 474, 595, 641]
- 12-26: full check OK and driving identical at ecbfbcd1e; 105 outdated runs on GitHub were
  cancelled. [old 553]
- 12-23: two background checks died for low memory on the laptop at 798f91a9; newer builds were
  fully checked since. [old 184]
- 12-22 PASSED: ?trackdressing, ?stagesigns, ?saltsplit, ?fluidcool. [old 182]
- 12-24 APPROVED: the evening link 6a8336d4 and the sponsor deal tables; all 105 names, ranks and
  rep windows matched the game. [old 194]
- 12-12/12-13 PASSED and made the standard: batch 12, then trailer wheels, hisses, bent arms, lorry
  rolling and more: "everything else on that link seems to pass"; "trailer wheels definitely pass",
  "hisses yep", "bent arms pass", "lorry rolling behaves correctly". [old 711, 715]
- 12-19/20 MERGED: the pass round of ?buildlist, ?racegrip, ?axlegrip, ?enginelevel, with new
  comparison figures; the laid marks; highway finish from the green line. [old 693]
- 12-21: 266dc637 served with the licence card, teacher lessons and Story's pause ways. [old 669]
- 12-27 SAVE CODES: his own career, name and race number added, given back with the link. He also
  held his career for the link with the new tyres and lesson fixes. [old 518, 535, 536]
- 12-16 TEST PAGE for the owner in the served copy, made from the test list. [old 709]
- NOTE: the live list of switches is in src/core/fixes.ts and src/testlist.ts; older build records
  are in TODO-DONE.md under their round. [old 740-741]

## AI and driving

- 12-30: "rivals over the limit" was a FALSE ALARM: races had run without the link's switches.
  Checked again: 3,474 rivals, 0 over; 16 in two folk races are under the class's least power,
  harmless. [old 28]
- 12-30 ANSWERED: a stock car rolling about 1 time in 4 when hit hard sideways off a barrier is
  fine. [old 32]
- 12-29 LINKED BENDS, first tries: Croughed EXPERT 70.9 to 66.0; in a pack it was messier (Croughed
  cars off 15.5 to 33.0 a race), so it was changed to a clear road only. Thruston EXPERT 52.98
  against his 57.51 was honest. Those first tests had missed ?wideline. [old 15, 67]
- 12-29 FIRST-CORNER STUDY of his Oulton race: 19 road leavings, 6.5 spins, 4.7 big hits, 0.8 rolls
  a race, 92 % between the exits of corners 1 and 2. Ten cures tried, none clear; stock cars leave
  half as often. Replaced by the first-corner care of 12-30. He said of that race: "still seems wild
  on the first corner". [old 218, 239-242, 273]
- 12-29 ?firstcorner merged (behaviour only, small gain: big hits 1.7 to 0.7 at Snotterton). The
  slower pace and cold-tyre allowance were dropped then. "the first corner plan sounds about right,
  yeah". [old 270, 274, 276, 297]
- 12-29 ROLLING fixed (?rollsense): the tall estate lifted in plain corners at its own planned
  speed. Rolls Oulton 39 to 8, Snotterton 32 to 11, Thruston 11 to 1 in the longer runs. His words:
  "a lot of the AI were rolling when they shouldn't be ... turning made them roll ... some awareness
  ... a little bit harder to roll ... still a bit of a control thing ... better suspension puts you
  lower". Cars are 10 % harder to roll and SUSPENSION now lowers them. [old 275, 279, 302, 303]
- 12-29 PACK STYLES built and merged; strength ramps by rep; the noise in field tests was found and
  removed. [old 276, 277, 280, 289, 292, 308]
- 12-29 RANK STUDY: the lap follows the dealt rank (Brands Indy, REALISH: rookie 45.9 to expert
  39.6). Left alone. [old 282, 284]
- 12-29 HOT TYRES: 20 C over the window at most 0.4 % of the time: not built. [old 271, 294]
- 12-28 ?cornerpace, ?pembank, ?rankslider merged: EXPERT alone at Brands Indy 41.67 to 39.50 (his
  best 38.10), Thruston 64.42 to 59.82 (58.97). Kerb cuts dropped, measured slower. [old 311, 332,
  342, 347, 382-384]
- 12-28 HIS LAPS against the AI: he was 1 to 14 % quicker than EXPERT, all in corners and the
  braking before them; 28 clean laps were used. [old 347, 351]
- 12-29 AI THINKING SPIKES: the ground was read again at every point of the lap whenever the grip
  changed; now once, with the same result. [old 53, 202]
- 12-27 LAP RECORDER built, for the five tracks and cars he agreed. [old 101, 436, 438, 440]
- 12-27 RIVALS OVER THE CLASS: 437 of 4,779 rivals in 36 of 55 events were built stronger than the
  player may be; fixed by ?inclass, 0 now. [old 489, 490, 491, 529]
- 12-27 FIELD BLEND for CHEAP HATCH and FIVE TO SURVIVE, then replaced by one rule for all events
  (?allblend): first to last 28-53 % became 16-27 %. BANGER BASH, CLUB CROSS and BEIGE BOX questions
  were answered by that rule. [old 414, 416, 417, 439, 441, 448, 456, 468, 474, 475, 491, 527, 528]
- 12-28 EARLY RIVALS: better drivers get better cars and start further back, with some stray. "about
  right but it could be more cars upgraded / a range of rookies and amateurs and pros". [old 340,
  356, 368, 374, 379, 381]
- 12-26 STOCK CAR OVAL: "AI dodging invisible object ... I thought it was ice they were avoiding but
  no ice shows same issue": fixed by reading the level's own ground. [old 283, 537]
- 12-20 to 12-23 AI merges: wide line, single-seater braking, gate drivers and smooth paths, all
  with numbers in the full copy. [old 672, 673, 682, 692]
- 12-23 TRAFFIC STYLES and cars snapped back into their lane in view: given to a worker then; the
  snap fix waits only for his word (see TODO.md). [old 190]
- 11-21/22 THE AI TUNE passed: hazard awareness, steady brake pedal, going round earlier and wider,
  rolling starts. "I can test, no need for heavy tests atm". [old 797-812]
- 11-22/29, 12-01 PASSED: beached cars ("Beach ai pass"), tight corners, exits and pedals ("Ai seem
  good yes"), AI sight ("cleared those problems, approved it, pass it"). [old 1279-1291]
- 12-12 SNOW PATCHES (?feltgrip): merged; 10 m of ice on a straight cost 43 to 21 m/s before, 43 to
  37 after. The gentle lift cap he asked for measured worse and was dropped. [old 734, 735]
- 12-13 SPIKES PEAK AND ACROPOLIS measured: every 4x4 and front-wheel car made all climbs at 25 %
  snow. Left alone. [old 730]
- 12-29 CLASS BALANCE worked out: own limits bring best to worst car from 11.8 to 4.5 % of a lap;
  still wide in second and third mortgage (12 %), sixteen-valve (13.5), nerd-run (8) and hot hatch
  (7.6), where one car is too slow even at the top. Answered by ?ownlimits. [old 243-245, 250]
- 12-29 CLASS MOVES that stay undone: Corolla GR, DS3, Cleo RS200, Meggarn RS, Cleo 5, Ordi A1.
  [old 8]

## Story, events, money and sponsors

- 12-30 EVENTS SLOW TO OPEN (5.8 s on his phone): a table was searched afresh for every car's
  limits; made once now. [old 50]
- 12-29 MORTGAGES page in the bank and the right loan limit: "doesn't offer me a mortgage if I can
  afford it". [old 272, 298, 312]
- 12-28/29 SPONSORS built and merged (offers, pay, loyalty, tyre, car and loan deals, 21 sponsored
  events, boards). An early try gave 41 % of income at 700 to 1,000 rep; now 18 %. [old 285, 309,
  315, 368, 376, 377, 626-629]
- 12-28 LOAN AND MORTGAGE POP-UPS: "Pop ups look good yes". HOUSE SALE SCREEN: "looks right".
  [old 310, 331]
- 12-28 ONE PRIZE CLIMB built: at rep 534 a street win went from 1,825 to 4,030; at 1,100 from
  87,500 to 40,800. Answered: "Yes if it fits the progressive ramp". [old 333, 336, 345, 360, 364]
- 12-28 STREET RIVALS stayed ROOKIES to rep 700 and beyond: "It also didn't seem highway events
  scaled with rep". Fixed with the climb. [old 365, 366, 439]
- 12-28 "It let me enter a challenge race above spec": fixed. [old 358, 359, 366]
- 12-28 CHALLENGES built, spread by rep, the challenger talks in the teacher's box ("you think
  you're quick? Just prove it", "you're too slow to beat us, loser"). Card approved, "Ok yup". The
  older rank-race idea became this. [old 290, 324, 363, 395, 396, 446, 454]
- 12-27 RANK RACES as a name is OUT: "Rank races what's that ? I don't like that name if that's for
  the bonus challenges ? 1 on 1s / small groups ? I'm jsut saying rivals should have more ranks that
  act as skill level". First idea: "add some 1 on 1 vs rookie amateur pro veteran rounds on ciruits
  as bonus events - they should be hard and they should unlock the equivalent in street races. We
  could also have small groups too. Both should be posed as hey 'your rank' no body, amateur, rookie
  (maybe that orders wrong) semi pro. Pro veteran, expert. They should be good rep and good prize
  money as rewards". [old 448, 454]
- 12-28 CARS SOLD BY THEIR RALLY VALUE: 24 road cars (a Pugoat 208 cost 22,000 new and sold for
  61,200): fixed, priced as road cars. [old 369, 371, 375]
- 12-28 LIMITS: the four stats joined on one card; "strongest car that fits" and the reason on the
  card built. [old 388, 402, 411, 466, 470, 472]
- 12-27 UPGRADE LIMIT REPORT parked by him: "Ignore for now I may have been mistaken". [old 420]
- 12-27 NEXT-LINK ANSWERS: event cards, -10 rep screens, rivals' looks, YOU ROLLED IT, podium
  trophies, rivals inside the class: all yes. [old 481, 483, 485]
- 12-27 FINAL CARD says 1ST PLACE; "P1 OF 15" was "too unclear and messy". DIFFERENT ROUNDS built.
  [old 458, 459]
- 12-27 HOME STRIP: rep and number on one line, the rank below. [old 418]
- 12-26 EVENT WORK built: 26 new events, bigger grids, rep ladder, first run, forecast, buying cars,
  between-rounds screen, early events, police let-off, paint costs, repair bill, swap on the card,
  leaving asks first. [old 499, 522, 538, 539, 568, 569, 576, 579, 581, 584, 585, 587, 588, 619,
  640, 641, 646, 647]
- 12-26 REPAIRS checked: two crashes at £355 + £120 and a £5 scrape gave the right £480; a lost
  bumper was never billed and now is. He had said "not sure repairs are tallying up correctly
  still". [old 550, 552]
- 12-26 HIGHWAY GRADES A to D built; "paint a rims working nicely" passed; the tyre shop lets you
  stock up. [old 551]
- 12-26 PASSED: BUY CARS list and Flogger advert, results loop level, cones easy to spot, instructor
  voice. [old 548]
- 12-26 SELLERS' BOARDS: "use a bit of their sponsored images we already have ... or at least tie it
  all together"; six new ones "all approved for the graphics". [old 566, 573]
- 12-26 REP BELOW ZERO and TICKETS pictures passed: "Yes jokes great. And yes keep licences".
  [old 494, 495, 531, 532]
- 12-26 DAMAGED CARS: "the car should look damaged if it is until repaired - repair button should
  still glow but flicker and error when pressed if you can't afford it"; "Your fixes sound good".
  Built. [old 495, 523]
- 12-26 WHAT A CAR IS when buying: "more clear when buying a car what engine size / class it is";
  "clearer what tyres are currently fitted to your car in tyre rack / tyre shop". Done. [old 539]
- 12-26 HARDER START: left as it is by the owner; club circuit 0 wins of 54 in a stock car.
  [old 592, 597, 639]
- 12-26 TROPHY ROOM "what does the eee +2 mean!? Is that explained to player": became one readable
  police ticket. Rooms and shelves redrawn; "Trophies and houses inside looking good, but also need
  to show me outside houses and how they look". [old 483, 510, 530, 543, 544, 547, 559, 561]
- 12-26 "Social events" in his list meant nothing in particular: dropped. [old 584]
- 12-24 EVENT STEPS: save and pay, rounds, series card, mixes built. [old 620, 623, 650, 652]
- 12-24/25 ELUSIVE EVENT Midnight Meetup built. [old 638]
- 12-20/21 STORY'S FIRST STAGES merged: saves and gating, the licence, the bank, Flogger, the hub,
  the licence in Story. [old 660, 661, 668, 678, 683, 686, 851]
- 11-30/12-07 THE AGREED GARAGE and the first upgrade steps passed ("upgrades with icons, pass.
  Faults, pass"). [old 1032-1036, 1060-1066]
- 11-22 TO 12-20 THE STORY PLAN: much is built; what is left is listed in TODO.md under Story.
  [old 844, 851, 852, 1074-1115, 1121-1136]
- 12-28 SPONSOR AMOUNTS as shown to him: signing bonus 1 % of a win a grade, sticker spot 0.3 to 2 %
  (now 2 to 5), fuel card 0.5 to 3 %, car discount 15 % at most. That answered the open amounts of
  12-24. [old 196, 329, 368]

## Cards, menus and pictures

- 12-30 SIMPLE TYRE MENU, FLAT VIEW, HOME AND SPONSOR CARDS, NEW FIELDS, CASTLE GRAVEL: all yes
  ("looks great" for the flat). [old 22, 55, 66, 73, 85, 92, 97, 206]
- 12-29 REP MARK and UNLOCK CARD built (card, confetti and sound wait for the loading screen); Test
  setup's CLASS picker. [old 214, 220-226]
- 12-29 TEST RACE LIMITS built: "no way to set upgrade limits and races in test mode ... looks like
  the pre-race menu we have in story mode a bit, but you can control the sliders for the limits of
  the rest of the class ... Discuss and improve". [old 261, 265, 284, 305, 306]
- 12-28 RACE REPORT, LIMITS IN TEST: "they all sound like pretty good ideas". Built. [old 291, 301,
  304]
- 12-28 UPGRADE SCREENS SHOW THE CAR: "doesn't show the car that it's upgrading. It should". Done.
  [old 352]
- 12-28 RANK LOOKS: stickers tell the six ranks. Built, pictures sent, on the link. [old 100, 410,
  434]
- 12-27 CLEAR CARDS: yes with two changes, both done. [old 106-108, 485]
- 12-27 TYRE SHOP: the yellow square is gone, a red cross when a tyre fits no car; one short BOUGHT
  line sideways. [old 452, 464, 465]
- 12-27 NEW RIBBON: he chose the diagonal one; a rosette and a START row were turned down. "a new
  ribbon / notification on events you haven't tapped on yet". [old 473, 476, 477]
- 12-27 HOUSE TAP: only the white flicker, no blue block. [old 488]
- 12-26 CLEARER EVENT SCREENS: "still a little unclear and crowded"; "Think we have already cleaned
  that up". [old 497, 547, 570]
- 12-26 TYRE SCREENS and WAREHOUSE built: "spot on now", "looks quite good"; no yellow circle, a
  short white flash with the edge only. [old 590, 613]
- 12-26 0-60 MPH shown when MPH is picked. [old 541, 591]
- 12-14 CARD RESTYLE passed; build order of the race classes shown in Test. [old 720, 722]
- 12-21 HIGHWAY ROAD CARDS: all 15 pictures in. [old 671]
- 12-27 WORDS USED on the limit cards: "ENGINE TOO HIGH: 7, MAX 5", "YOUR YAWRIS FITS", "ENGINE 4 OF
  5", "1 MORE OK". Why: a hidden second rule shut a car out INSIDE the shown limit in 510 of 977 car
  and event pairs. [old 470, 472]
- 11-22 PIT MENU as built: rows TYRES, REFUEL and REPAIR with his own icons, CONFIRM & GO, CANCEL;
  the driver stops in the box himself (30 % in opens the menu), no crew; repair all or nothing.
  [old 922-935]

## Tyres and weather

- 12-29 TYRE WARMER built: first corner 0.1 to 0.4 s quicker; HOT is best for road tyres and slicks,
  WARM for wets. [old 258-261, 264, 281, 286, 297, 515]
- 12-26 TYRE LADDER: "Ok looks better on tyres thanks". The £30 set used to outlast the £420 one (22
  laps against 21); now 12 against 19, and the £980 one 29. [old 538, 540, 549]
- 12-26 WINTER milder: days at or under 0 C 44 to 29 %, snow 19 to 10 %. [old 538, 540, 567]
- 12-26 FORECAST said DRY in snow: fixed; it had missed 7 % of snowy and 10 % of rainy times.
  [old 525]
- 12-26 INTERMEDIATE TYRES, gap tyres, finer weather and event forecast built. [old 642-646]

## Tracks and cars

- 12-30 CASTLE GRAVEL approved: each trap is one edged patch, up to 6.5 m deep. [old 10, 22, 217]
- 12-28/29 CASTLE built as a full level and merged; EXPERT laps 1:02, 0:48 and 0:50 in one hot
  hatch. First plan sent back once: "a bit boring, it should be more interesting ... let's keep it
  around your castle". [old 268, 278, 281, 313, 316, 319, 334, 341, 343, 349, 355]
- 12-29 WOOD SOUNDS 1, 2, 3 sent; "good maybe even louder get 1 to match" led to the final pair.
  [old 310, 313]
- 12-28 BRIDGES: "Bridges show on thru the ground at least on the rain at night on dongington":
  fixed on both links. [old 358, 369, 370]
- 12-27/28 LOOSE OVALS became SHALE NIGHT and TURNIP HOLLOW, rounds of 14 existing events; the look
  approved ("1. Yes"). [old 99, 386, 391, 415, 421]
- 12-26 DRIFT AND ROAD TRACKS built: Mayhem, Slidden Hill Drift, Knobhill The Hill, Fudji reversed,
  Laguna Seka, Hairuna Pass. "Go ahead with the rest". [old 597, 598, 606, 631]
- 12-24/26 CARS built: Jagwar, Lotuss, Aston Martyr; Freeari F40, Macaren F1, Skylane, Countash, 911
  Turbo. "refer to that as our must-have list". [old 632, 634, 635]
- 12-29 CLASS MOVES: six of twelve kept (Countash, Diabolo, Espree to Sports over 2.0; E-type, DB5
  to Muscle; Cinq T2 to Hatch 1.3-1.4 Sport): 11 events more even, none less. The other six made
  early events less even and stay. [old 8]
- 12-23 BUSHES no longer drawn over the car: a fault of that day, handed to a worker (newer builds
  passed the picture checks). [old 188]
- 12-23 STICKER EDITOR given the go; built. [old 192]
- 12-21 ALBERT SPARK merged; its field finishes on every setting tried. [old 679]
- 12-20/21 TRACK CARDS show their length. [old 691]
- 12-17 TYRE TRACKS store merged: marks last longer, a car five places back still sees them.
  [old 696]
- 12-14 WRC ESTONIA merged, the ninth and last. STONES, SOFT EDGES, SALT, SOAKING merged. [old 717,
  719]
- 12-13 TURINI REWORK built: 6 crossings to 0, closest legs 0.1 to 18.6 m apart, two stages of 2,997
  and 3,044 m. [old 716]
- 12-12 LOOSE CONTAINERS: 18 t now, a car no longer sends one flying; "happened once but I couldn't
  reproduce it - check it's working as intended; if so that's ok, it shouldn't happen too easily".
  [old 736]
- 12-08 CULLED: the Autograss Special and the grass track class; the five SST tracks pass. [old 848]
- 11-23 BATCH 2 names approved; the GC8 dropped, Sierra Cosworth, 205 GTi and 5 GT Turbo added;
  turbo lag approved. [old 1269-1279]
- 11-10 CAR TOOLS built (one sheet of checks for a new car). [old 965-968]
- 11-09 to 11-21 HIS OLDER LISTS: flag at the finish, cut-off tyre marks, headlights, flashing
  lamps, frame counter, Stockholm: all passed. [old 766-775, 786, 814-822]
- 11-22/29 PIT STOPS AND FUEL passed. [old 902-916]

## Homes and the flight

- 12-30 DOUBLED CAR AT HOME: a visiting car that could not leave woke one of his parked cars, and
  the next line-up stood a new one in its bay: fixed. [old 49]
- 12-30 HOME SOUND LEVELS: the beds were 14 to 38 dB under the engine, now 9 to 14. "much better ...
  let's put them in and I'll criticise them when they're in the game". [old 11, 62, 63, 204, 210]
- 12-29 HOME SOUNDS plan approved: "I like it for the sounds plan". [old 209]
- 12-29 RACKS BY THE CARS at the flat and semi: "Yes". They had stood 33 to 46 m apart. [old 97,
  214, 232-235, 251-255]
- 12-28 HOMES ON SALE: flat, semi, detached and mansion "look okay"; terraced redone: "I'm not sure
  where your cars go or where your house is, it should be clearer. So actually you should stack it
  all up outside your house or something, directly.", then "I think so. But like everything should
  be on sale". [old 338, 348, 349, 362, 366]
- 12-26 ONLY THE CARAVAN was built when he asked "are all the houses built? And in story? pass over
  them and check them"; all are now. [old 543, 556]
- 12-27 THE CASTLE is the last home: "The castle is another house after story too". [old 445]
- 12-29 FLIGHT: field look, flight fixes and hitch fixes built; "a bit of a different style to our
  game", "still seemed a bit jerky and unclean when connecting between the two areas", "nearly spot
  on but it's a bit low quality like it's not loading fully and it's a bit jerky but super close".
  Replaced by ?flyworld. [old 6, 80, 212, 406, 407, 572]
- 12-28 THE FLIGHT CANNOT HANG on a slow device any more. [old 388, 412]
- 12-21/25 THE FLIGHT over endless fields built; the first blur "is not convincing ... too short,
  you can see the transition". [old 636, 670]
- 12-29 HOME SOUND changes he asked for: birds 3 dB down, crickets 2 down, the talking 4 up.
  [old 11, 204]

## Speed, coming back to the app, sound

- 12-30 JERKY PEMBREEZY: a drying mud patch made every rival read the whole lap again once a second
  (21 ms): 25 slow frames a minute became 8.5, then the rest of the cause was fixed too (20.6 to 4.9
  ms). [old 53]
- 12-29 HIGHWAY JERK ("seemed jerky earlier, I thought we fixed that"): the first drive after the
  phone came back painted ground pictures again (28 to 111 ms); now done in idle time, 114 to 13 ms.
  [old 69, 203]
- 12-28 HIGHWAY: "The highway felt smoother yes"; night light at half size, "Looks fine get it on a
  link". ?hudcache, ?rainpaint and ?warmcars dropped, no better. "I think 1. And 4 will be the most
  noticeable but do any you think work without affecting the main game keep it behind a switch /
  show me first". [old 337, 357, 366, 367, 369, 373, 378, 380]
- 12-27 LEAVING THE APP broke the picture ("It caused other parts of the map to slide around"):
  fixed, and the race pauses by itself. [old 400, 401, 404, 405]
- 12-26 SILENT PHONE: "it seemed my phone being on silent was the issue" ... "I thought we stopped
  that"; "it worked after refreshing the browser even on silent"; "Also check sound, it wasn't
  working properly on my last link" ... "check how it's working first and what's broken". Sent to a
  worker; to test on his phone. [old 533, 534]
- 12-20/21 FRAME DROPS STUDY: slow frames are single spikes (93 %), worst in the first 3 s.
  [old 676, 677, 684]
- 12-22 SOUND VARIETY wired. [old 1329]
- 11-14 LISTS AND THUMBNAILS passed ("Still seems to drop slightly at times / starting levels seems
  to drop / be slow"; "Pass, fix drops next"). [old 824-825, 840]
- 12-05/06 ENGINE AND CRASH SOUNDS passed. [old 1028]

## Licences, lessons and the Test Centre

- 12-27 LESSONS approved and built: his long answer is in TODO.md, section D; also "Just do your
  best and give me a link I'll approve the layouts and stuff of the lessons once I can actually try
  them". [old 443, 457, 461]
- 12-27 LESSON 4: "the course is terrible, the arrows are in the wrong place, it's still not clear";
  "should just be a lap"; "warned ahead of time, not after"; arrows: "there should always be one on
  the corner. And probably no need for any before". Now one lap, all left turns, no cones. [old 419,
  422, 462]
- 12-27 LESSON 2: "more of a run up into the box", "a couple of those" exit arrows: built. LESSON 3
  "should start facing up within the cone limits": done. [old 424, 429, 435, 437]
- 12-27 PHONE TEST of the lessons: "just hold a drift around the cones, or perform a handbrake turn
  within the box"; the first build "you should build that". [old 463, 478]
- 12-27 PROGRESS BOX: "Progress bar for the drift circle lesson ? So you can see if your doing it.
  Same for the other challenges -progress bar or indication you've done sort of the challenge";
  "Progress box on this link". [old 427, 428]
- 12-27 VOICES: "Voice lines ok yes"; 29 new clips in; "TOO SLOW. 20 MPH OR MORE." takes 2.7 s,
  plain TOO SLOW was offered; the clips "Counter steer gently...", "Cones again. Weave them." and
  "Counter steer! Aim for the gate..." kept. [old 444, 455, 469]
- 12-27 LESSONS PROVEN in the real game: 1 and 2 passed, 3 passes 9 of 10 with a slow entry, 4 in 38
  s of 52. [old 482]
- 12-27 ?lowstay yes; ?fairtouch stays off for good. The lent ARDS car had rolled over by grip (1.69
  g against 1.42). [old 482, 487, 498]
- 12-27 CLEARING OTHER TESTS' CONES, arrows only where needed: built. [old 486]
- 12-26 LICENCES screens (three buttons, ADVANCED stamp, PASSED / NOT PASSED YET) built, with his
  long phone test of that day answered: "power power", "turn more", "steer into it more", "get the
  back out", "counter steer". [old 592, 593, 594, 602]
- 12-26 ADVANCED LESSONS first handed back, then rebuilt; the drift is 3 s, was 4; "missing a lot of
  instructor messages / voice lines, needs more explaining clearer before, advice during". [old 502,
  550, 552, 603]
- 12-26 CLEARER ADVICE: "Better and clear instructor advice for technique and how to achieve it when
  people are close"; "I meant in advanced driving when people are half getting the idea"; "I want
  that in my link too". [old 519]
- 12-26 ARDS built with traffic, cones and voices; the whole licence passed first try (39.2 / 55.6 /
  65.05). [old 491, 535, 601]
- 12-12 to 12-21 TEST CENTRE built: layout A but bigger, markings, parked real cars, examiner,
  teacher, soft signals, ring roundabouts. His notes then: "ugly line painting / roads", "cars in
  the car park aren't real", "no traffic seen", "crashing into cars in the car park is broken - they
  don't collide properly and seem weighted differently than the normal cars they look like",
  "roundabout chevron signs 90 deg out", "still improper road markings". All answered. [old 680,
  681, 687, 690, 723, 724]
- 12-14 L PLATES passed: "L-plate design for learner drivers is pass". [old 724, 725]

## Tools and records

- 12-24 ROUNDUP written, first Notion tables made (105 sponsors, 26 deal kinds and 4 later); game
  guide and 25 tips done: "written docs for you to navigate and for us to reference for player tips
  and loading screens". [old 196, 655]
- 12-28 NOTION brought up to date after "Are you keeping the database up to date?". [old 372, 381]
- 12-29 MORNING PICTURES and the night orders of 12-29: done. [old 281, 293]
- 12-26/27 LINK GATES and what was run before each link. [old 480, 530]
- 12-25 GITHUB routine, half-fee re-entry, JUNIOR RALLY and the 150 m rule decided and built.
  [old 612]
- 12-28 HIS PHONE'S REPORTS are in the live server's own log on the gaming PC, not the temporary
  one. [old 394]
- OLDER WORDS OF HIS that go with finished work. 12-30: "Awesome, let me know" (garages, ring,
  castle parking), "Yeah, sounds good" (castle plan). 12-29: "Do we need to fix it another way?"
  (highway jerk); the castle's gravel "look a bit unconnected and not how we do the rest of the
  game", give it "another quick pass over". 12-28: "highway seemed smoother"; "Yes to all"; "I
  notice lag / judder on highway levels and some other busy levels"; "a slider for AI difficulty in
  test mode ... on the new AI link". 12-27: "Yes fix" (tyre shop sideways); "maybe for the future"
  (fast top ranks); "Maybe give me a link with report on and use my ghost to to train with ?"; "the
  ai training tool is coming next then ?". [old 52, 61, 69, 217, 320, 366, 377, 381, 438, 442, 452]
- MORE OF HIS WORDS. 12-26: "clear you bought something and allow you to buy the same set even if on
  your car so you can stock your tyre rack"; VAXHAUL and CITRONE empty: "why? Don't we have those
  cars?"; trophies "presented before you get home - after the last result page / on that page"; "go
  30 down this road" (the prompt that flashes again at a reset). 12-20: "you can tidy up"; "the AI
  clearly go to gates and then figure out where to go"; "if we're sure on what we're doing for
  Story, it can be queued". 12-14: "didn't notice jumps" (Estonia); "can't see the cars" (batch 15).
  [old 548, 551, 571, 593, 676, 689, 722, 723, 852]
- WORDS FROM NOVEMBER AND EARLY DECEMBER: "digest and fit into the todo ... discuss anything needed
  before actioning"; "it should be possible to test and prove"; "let the ai drivers correct";
  "before sound and story so it's padded out and ready"; "loading feels okay ... hold off until
  later"; "Okay A now, B later" (parking); "Add this to the todo and work thru it logically"; "Do
  all tracks first"; "make fuel and pit stops on any track with pit stops available"; "let's try it
  and see"; "Make sure it's all explained in the walk thru the first time an event of that type ect
  starts"; "tools first"; "Yes they should wait too" (the Pembreezy fixes). [old 761, 785, 790, 797,
  860, 867, 878, 887, 899, 908, 931, 947, 965, 1237]
- PLAN WORDS OF NOVEMBER: "F1 / Gt / Maybe btcc not dtm", "Sst it is then", "Dakar ok", "Wrc ok",
  "we forgot rally cross", "your suggested working order for this is fine"; "ask any questions when
  we come to do it"; the order "sound + settings G, Story + upgrades H, new levels (Dieatona),
  multiplayer I" (first "9 G sound / settings -> 10 H upgrades with Story mode -> 11 I
  multiplayer"), then "2 the UPGRADE SYSTEM with the agreed garage (below); 3 SOUND (ask about every
  sound first); 4 STORY"; save codes "still unsure" (used since); a race class "for classes, keep
  things like touring car or certain race classes available for when in Story mode you upgrade a car
  to that level; it can then class as that, and in the other classes it fits in potentially"
  (replaced on 12-14). [old 982-983, 998, 1014-1018, 1114, 1195-1199]
- SOUND SETTINGS built: a SOUND menu (car, environment, radio, menu, each with volume and mute),
  shared with the pause menu, and the SETTINGS screen. [old 844, 1020-1021]

## The roundup of 24 and 25 December: faults found and fixed

The foreman read every code file once. The full text, with files and measuring tools, is
docs/archive/roundup-2026-12-24.md. What was left open is in TODO.md, section E, marked (roundup).

- FOUR THINGS THE GAME DID WRONG, all fixed with his OK: (1) FREE MONEY from buying, stripping and
  selling a car (91 % of 2,400 adverts made a profit, now none; the same Kiya Seed loses £780); (2)
  SELLING A CAR WIPED ITS REPAIR BILL, now what is owed comes off the offer; (3) THE SECOND CAR OF A
  MODEL could not be reached in the garage; (4) THE WEATHER LABEL changed before the sky did.
- PLAY TEST, 24 December, no page errors: a 4 km highway run paid £285 + 71 time bonus - 160 camera
  fine and 4 rep; a Test race at Brands Snatch Indy added up; street races only opened, not driven.
  Fixed with it: 12 overlaps of HUD text (now none), the start lights over the track temperature,
  1:59.26 against 1:59.25, "-£0".
- THE CAR: a side hit taken while rolling started a new roll later (54 % after a hard one, now 0);
  unused parts of the physics removed, all 240 cars drive the same; a loose bale or barrel hit
  square on no longer spins the car; nails let down a tyre on their own side; the stability aid no
  longer turns against the driver on 14 tail-happy cars (from 99 km/h in the MACLAREN 720S); no free
  repair from the highway guard's reset.
- WITH HIS OK: a hill pulls on a trailer (a 25 t rig does 62 km/h after 40 s on 9 %, was 79; on 17 %
  it cannot pull away); the tow is measured bumper to bumper (2 m behind a trailer 34 % less drag,
  was 13); a hit turns both cars from where they touch (?hitpoint).
- LEFT BY HIS WORD: a tyre already leaking slowly cannot burst: "that's how they're meant to work".
  Super truck ramps have no JUMP board: agreed on 22 December.
- CAR CONTACT costs less: 40 cars 0.53 to 0.29 ms a step on the laptop, 3,000 random fields came out
  the same.
- DRUNK DRIVERS (?drunk2): on a road with a hard shoulder they may cross its line by about a metre
  (steps touching a car 26 to 5, a barrier 255 to 0). HIS HOURS, share of new cars: 2 to 4 pm 0.5 %,
  4 to 7 pm 1 %, 7 to 10 pm 3 %, 10 pm to midnight 5 %, to 3 am 6 %, 3 to 5 am 3 %, 5 to 6 am 1.5 %,
  then none. The three street races with drunk drivers are offered only in those hours.
- POLICE: running into a rival beside a police car no longer gives the RIVAL a star; a star rolls
  the chance of a police car once, not every second (held 10 s: countryside 52 to 13 %, Deaf Valley
  95 to 28 %, Stockholm 100 to 97 %). The camera fine was right: £100 + 10 a mph over 70, doubled
  only past 170 mph. A bust after 40 fines has its own line.
- TRAFFIC: a car leaving a roadside garage judges where the car behind will be; a slip road out of
  the dual carriageway's garages (?garageslip: 7 cars joined at 62 to 95 km/h); no litter on slip
  roads (was 81 pieces); fast cars look as far ahead as they need to stop (5 touches to 0); a car
  put back on the road starts fresh; the other side's traffic drives like ours (?bothways); the
  right side signals on right-hand roads. The traffic and drunk checks had been wrong about bridges,
  slips and pumps.
- THE HIGHWAY RACE agreed with the notes; the off-road words say ROAD on all but the motorway.
- STORY: new or part-worn tyres go on the car shown, not the first of its model; a street race that
  takes a finished one's place can no longer be entered free; a car's factory tyres cannot be sold
  for a profit (15 of 240 cars; his rule: used tyres never worth much, the share 0.5 to 0.03);
  Flogger's adverts no longer take longer every day (17 to 0.035 ms).
- RACES AND STAGES: a Dakar stage's missed gates show in the results; a stage's BEST holds its
  penalties; a car placed by estimate keeps its pit and fuel penalties; the compulsory pit stop is
  always compulsory (his word); a run with penalties cannot take a faster ghost; leaving a tandem
  battle leaves no rules behind; the start board shows your lap; a restart deals the same weather;
  dry lines in a wet race no longer age once per car.
- LAPS COUNT ON THE PAINTED LINE (owner: "move the count to where the lines are"): the Test Centre
  counted 158 m early, the test track 22 m.
- STOCKHOLM: lamp arms, bend arrows and exit lines were on the wrong hand.
- TRACK DRESSING: Killder's tyre walls moved outside its bends ("nudge them over"); about 2,300
  places where dressing stood in other dressing, now 110 ("make space for things like that, you find
  them"), worked out once ("a one-time fix") by tools/spaceoutbake.mjs: run it after changing any
  level's dressing; Prescot's crowds stand outside their bends; the test track's Turn 1 kerbs
  swapped; Sillystone's two dead road spots gone; Zandvroom's banking is on its last corner (it lay
  150 m out; the field rubs more: the question is in TODO.md, section C); two Test Centre STOP
  boards and one parking bay on Elm Road. A ring lamp on Oak Close's turning circle and a STOP board
  on Pen-y-cowpatt's road were to go with switches about to become standard (the new Test Centre
  layout now is).
- PICTURE FAULTS: dark not put back over bridges while a spark flew; the camera slid at the first
  frame; oil and water on a bridge drawn as stripes; lorry beams lighting trees too far; knocked-off
  wings still drawn on 23 cars; the GT3s and Naffcars smoked from a hatchback's pipe; the ghost car
  hides in tunnels; a rolled bus opens at its own door; leaves fly from the alley's bush lane; a
  stage made in the menu took the last level's floor.
- SOUND: a sound file that would not load silenced its whole set, now each tries again four times; a
  trailer in a ford no longer stops the car's water sounds; the water loop fades on a bridge; engine
  voices and tyre squeal end by seconds, not frames; no sound under a mission's card; splash counts
  no longer shared with a trailer or a lost wheel.
- SPEED AND MEMORY: finding the nearest lap point far from the lap (46 ms at 6 km); cones that never
  went back to sleep; dust that kept old cars in memory; the night layer filed once a level (Spa
  0.49 to 0.006 ms); ground tiles no longer listed and sorted to drop one or two; car pictures
  emptied when memory runs short; the season asked once a tree; about 340 lines of ground painters
  nothing reached, removed. A stick setting from before SIZE existed gives the preset 0.6.
- RECORDS put right: eight comments that no longer said what the code does; old switches
  (?flyclouds, ?zoneart, ?stickersample) removed with their code; the test-list entry that described
  the purchase celebration is gone; the surface alley check starts again (tools/conecheck.mjs).
- WHERE STORY STOOD on 24 December: licence, home, bank, loans, Flogger, garage, tyres, highway
  runs, street races, repair bills and fines built; 18 events shown but not startable; ARDS,
  championships, points, sponsor deals, insurance, the rival, the drive-out and other homes not
  built. Order of work then: the four fixes, a pass round of the switches, events that start, pay
  and save, ARDS and the first championship, stock car events, track days and home taps, sponsor
  deals and selling places, cheap cars, convoys and home scenes. Most of it has been built since;
  what is open is in TODO.md, section E.

## The plan for the night of 30 to 31 December (done; moved here 31 December)

- The owner went to sleep on 30 December with: "stop if you're unsure and ask me questions in the
  morning. I only work on things that are clear". [old 33]
- PART A, finish what is running. DONE: castle cars, AI test tools, car buttons and SELL pictures up
  to pictures (merged, switched off, waiting for his yes). DONE too: the results kept when the game
  is closed (on the link), and the proof that START, TYRES and UPGRADES use the car shown on the
  card. THE FLIGHT HOME is built but NOT on the link: better everywhere but the desert flight home;
  a last measurement on a quiet PC is running. (n61, n67, n68) [old 33]
- PART B, the tidy-up. DONE: laptop from 113 working copies to 15 (61 GB free), about 3,000 unused
  test files out of the project (all in its history), old logs and pictures in one archive folder on
  each machine, this file condensed. The notes and rules, the old
  documents (now in docs/archive/) and the code map too; in Notion the car and track tables were
  compared with the game. STILL TO DO: the rest of Notion (section E, Links, tools and records).
  [old 33, 44]
- PART C, only if A and B are done: old CLEAR fixes with no choice of look or feel. They are the gap
  frames at Knobhill and Sillystone, slow menu buttons, the blank garage picture on return, the
  castle opening's first seconds, out-of-date comparison figures for the driving check, and the five
  failing tyre checks. After that the chicane test, crash replays and settings search for the AI, as
  MEASUREMENTS ONLY. [old 33]
