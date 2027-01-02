# RAC3R - what is open

## A. How this file works

- One entry is one thing. Words like (?flylook) at the end are switches: parts that can be on or off
  on a link. Numbers like [old 28] are line numbers in the full copy, where every detail still
  stands. [old 1]
- Every new ask from the owner goes in here the moment it arrives. It leaves only when it is on a
  link and accepted, or when he drops it. Section B takes the place of the old BOARD and HANDOVER
  blocks. Finished work moves to docs/todo-finished-2026-12.md; older finished work is in
  TODO-DONE.md, and his rules and lessons are also in NOTES.md. [old 3, 178-180, 198]
- The full copy from before this tidy-up is docs/archive/todo-full-2026-12-31.md: never edit it.
  docs/archive/todo-map-2026-12-31.md shows where each old entry went.
  "(check: may be done)" means nobody could tell from the old notes whether it is finished. [old 1]

## B. Right now (2 January 2027)

### The two links

- NORMAL LINK: serves ebdae757a since 31 December, about 10:55: repairs and fines charged when a race is
  left or the game closed in it (?midrace), LEAVE THE RUN? says so, no highway behind the main menu.
  One step back: 79079543f without &midrace=1, on since 10:38: the new flight home (?flyworld). To go back
  one step: the same link without &flyworld=1 (the old flight), or 82abb5fe4. Before that, 82abb5fe4
  since 09:47: everything of the night (garages, castle,
  mansion ring, home streets, advice before a race, results kept) and new: the car arrows on the race
  card, car pictures in SELL, the results TOTAL with money out in red, wheelspin heating the tyres a
  quarter less, EVENTS quicker the first time. (?carflick ?sellpics ?spinease) To go back one step:
  1ed5ca508 without those three; before that 2399b673d without ?resultskept. [old 45]
- AI LINK (updated 2 January to 904e88208, the same game as the normal link plus the AI switches;
  ailink7.txt): its own copy of the game with the newer rivals. Story is off on it, so Test mode is open.
  SEMI-PRO and better take the quicker line through linked bends when the road is clear. It also has
  the first-corner care and the cold-tyre plan. (d10fdb8ef; ?linkedbends ?opencare ?coldplan
  ?cornerpace ?pembank ?rollsense ?firstcorner) [old 19, 45, 54, 307]
- PUBLIC CODE (GitHub, main): 904e88208 (2 January), the same as the normal link; it also has his real cars standing on
  the castle track, and the AI test tools.
- NEXT for the normal link: see the handover below.

### HANDOVER (resume here): 2 January, 09:30

- FIXED, ON BOTH LINKS (2 January, 11:45): "my game just hung and crashed when coming back from a
  track day". The game still thought it was a track day when it built the home, and laid a field of
  cars on the home's ring road, which is one endless bend: three loops never ended. Proof: same stack
  on the old version; 40 trips home and one from Malarkey Park Oval with the fix. ?report=1 now posts
  each loading step, so a stuck page shows where. (n81)
- BOTH LINKS NOW HAVE n78 too (a new random track each flight, a camera that catches up), and the
  Pembreezy bank off the road. Normal = 774a1b6ce, newfull31.txt (adds &pembank=1); AI = 65ba9fddf,
  ailink8.txt (adds &behaviour=1). Both PC servers were restarted (rac3r-live-restart.ps1,
  rac3r-ai-restart.ps1 on the PC). Step back: 904e88208.
- RACER BEHAVIOUR is on the AI link (?behaviour, n82), to be tested by him. Its numbers (crashes,
  overtakes, laps per type) on Thruston, 10 races each, 5 rivals: types barely differ. Lap: TODAY'S
  68.4 s, AMATEURS 69.4, PROS 68.1, VETERANS 68.0. Contacts: TODAY'S 18, AGGRESSIVE 30, AMATEURS 30,
  DIRTY 27, HOTHEADS 18.5 and FEWER mistakes (0.5 crashes against 0.8). Spreads as big as the gaps.
  HE SPOTTED (2 Jan): "in this experts weren't included ? Also I think we have confused ai
  behaviour with rank". Right: the picker used the old driver kinds, which mix the two. RANK = the
  RIVALS slider (rookie to expert); BEHAVIOUR = the agreed pack styles (NERVOUS, DIRTY, CLEAN,
  QUICK, +1 to +3). The picker is being rebuilt on the styles (worker n82, ?behaviour, AI link only),
  then each is measured in its own table. The table of 2 January above is not to be built on.
- HIGHWAY NAMES merged (n80 part A), next normal link. Foreman checks fmn142 green; main = 9f5f824ff.
- ASKED 2 January, WAITING: (a) impounded cars, (b) overdue loan takes a car, (c) track day from the
  road with a price, (d) pit boxes as many as cars. Plan: docs/specs/impound-loan-trackday.md;
  pictures sent. Nothing of it is built.
- PIT BOXES: "Some of those pit boxes look a bit small lol". Always 21 boxes of 5 x 2.6 m
  (src/world/pitlane.ts laneBoxes), squeezed shorter on a short lane. Proposal to him first.
- ON THE NORMAL LINK NOW: 904e88208 (newfull30.txt in the foreman's scratchpad); sent to him to test.
- ON THE LINK since 11:21 (same address): a79f83f94, the phone's report writes every frame of a flight; the
  flight itself is unchanged (n76; read with tools/flightrows.mjs). GitHub is checking it; when all
  20 are green, main. Asked of him: five flights, and a screen recording of one flight each way.
- WORKERS: (a) n75, the flight: a measured plan for having the home, the menu race and the fields
  ready before the first tap, with a rough trial first; he sees the plan before anything is built.
  (b) n73, the AI: rivals cut a chicane only with space and only where it saves time. Good at Oulton
  and Dongington, no change at Thruston, too many crashes at Castle Kum: cause being looked into
  (section E, AI). Then ask him about the AI link.
- THE NEW FLIGHT ON HIS PHONE (10:39): "it's there. There's still jerks though". His phone's own
  figures: no freeze over 50 ms, 2 and 3 missed frames over 34 ms a flight (joining the new level,
  38 and 46 ms), 27 ms of our own work on arrival. But the report also shows steps of over 100 px
  out of line with the frames beside them, at the climb and the join: mostly a fault in the
  report (n76). Real so far: 9 to 15 px jump on the PC when the fields come on after late frames;
  a missed refresh is followed by a double step; the level change and setting up the race's cars.
- ON THE LINK since 12:59 (same address): 904e88208, flight fixes (n77, merged): the fields come on
  without a jump (27 px to 11 on Thruston, 66 to an even 33 on Wobbly); the light on arrival is ready
  (up to 55 ms down to 7 to 16); the rivals' racing lines are made in 8 ms slices under the fields
  (blocks up to 1.9 s gone; same 180 lines on 30 tracks). Flights out are 0.6 s longer on average.
  Late frames in the climb and the landing remain. Films to compare, not in the game: after a missed
  refresh, one double step (now) or catching up over a few frames (worker/n77-catchup).
- THE PRELOAD PLAN (n75, measured on the PC, normal speed; late frames a flight, today and with
  everything made first): farm out 55 and 27, farm home 79 and 51, desert out 78 and 32, desert home
  111 and 72. Under the fields 6 to 8 became 0 or 1; what is left is the live menu race. PUT TO HIM at
  11:25: the menu race picked while the game loads, its land made on the first loading screen
  (about 2 to 4 s more on his phone, an estimate; about 40 MB), dropped for a race, made again on the
  loading screen back. CHANGED at 13:00: the same land cannot be used both ways (the flight back lands
  106 m to the side, and the light has moved on), so the next flight's land is made fresh while the
  player is at home or in the main menu, one way at a time, about 40 MB.
- HIS VERDICT on the flight (2 January): "the latest flight seems really good. Mostly fixed. There's
  still a few small hitches, and it always seems to be the same [track] at the moment. I thought we
  were going to randomly select tracks." His phone: 23 flights, 0 to 4 late frames in about 400.
  BEING BUILT (n78): a new random track each flight out, built before the tap (until now it went back
  to the track just left, because that was still built); and the last hitches, mostly when the new
  track joins on. The full preload plan waits: it may not be needed.
- WORKERS stood still from 31 December (weekly limit) to 2 January 06:00; both go on.
- THE TWO FILMS: "probably the second one looks smoother": after a missed refresh the camera catches
  up over a few frames. Being built (n78).
- HIS QUESTION (2 January): which approved features never went in? SETTLED from the code in
  docs/todo-settled-2027-01-02.md, which wins over every "check: may be done" below: 23 are in and on
  the link, 7 built but not on it, 14 approved but not built or only partly, 13 need the game played.
  HIS ANSWERS (2 January):
  (1) NEW PLAYER HELP: yes. "it should be slightly simplified, but it still needs to show everyone
  everything, just not overwhelming, and it needs to build up ... as if you're going to play it for the
  first time and it's going to force you through ... show them things in stages." The highway card is
  wrong, fix it. Plan and pictures first. (n79)
      STATE: plan written (branch worker/n79-help, docs/specs/new-player-help.md): 16 cards before the
      first metre become 3, 57 to the end of the first highway run become 27 to 32. Pictures of
      six cards and the order sent to him 2 January; WAITS FOR HIS YES before the rest is built.
      HE ADDED: the first crash is often in a lesson, so a card comes there too: no bill in the
      learner car, you pay in your own, RESET and RESTART by their buttons; a logical path, and not
      drowning the player at the start.
      YES TO THE CARDS (2 January): "the pictures generally look fine and the style is matching. Just
      make sure that everything is clear and concise, like wording wise". BUILT behind ?helpstages
      (worker/n79-help), all checks green; two small changes and a last proof, then the normal link. He
      has seen the old cards, so he needs a private tab to see the new ones.
  (1b) HIGHWAY NAMES: countryside HIGHWAY TO HULL, desert DEAF VALLEY, city GETAWAY STOCKHOLM; today
  all three say Hull. (n80)
  (2) IMPOUNDED: "a car that has fines on it for the police or whatever should be impounded and marked
  as so"; when arrested too ("maybe that's fine actually"). Takes the place of FINES UNPAID. Plan. (n80)
  (3) TRACK DAYS: pressing the road at home opens the track day menu, no obvious blue button on the
  road. Price and badge: to plan. (n80)
  (4) OVERDUE LOAN: yes, a warning and then a car is taken. Insurance: he said nothing; not now. (n80)
  (5) CARS AND TRACKS: none of Singapore, Portimao, Isle of Man is in; held. The LOTUSS ELISS does not
  look like an Elise to him: check against photographs, picture first. Not started.
  (6) DRIVER TYPES: talk first, he wants to test them, "on the AI link or something". (?eventmix)
      YES (2 January) to a picker in Test Mode's race setup, AI LINK ONLY, called RACER BEHAVIOUR
      ("or we should call it like racer behaviors"): one type for the whole grid, or mixed. Tell him
      when he can test it. (?behaviour, n82)
      REDONE (owner: behaviour is not rank): RACER BEHAVIOUR is the pack STYLE (packstyle.ts NERVOUS,
      DIRTY, CLEAN, QUICK, strength +1..+3, or MIXED one each), put on top of each rival's own rank dials;
      RANK stays the RIVALS slider. AI link only. Waits for his test (test list entry 'behaviour').
  (7) PEMBREEZY BANK off the road: yes ("I think so"), next normal link. (?pembank)
  TRAFFIC THAT DRIVES DIFFERENTLY per highway run and street race is in and on the link (src/ai/trafficStyle.ts).
- WAITING FOR HIM: the preload plan, yes or no; no other new question; the older ones are in section C.
- FROM HIS PHONE, still to read: the flights (part by part), ten minutes in the home menus, the
  first opening of EVENTS.
- LATER: the last Notion counts (section E, Links, tools and records).

### Standing for now

- NIGHT RULES (owner): clean up after every session, at least once a day, laptop AND gaming PC: one
  true copy and a working copy on each. In this file, the rules and the notes no information may be
  lost: shorter wording only, still there and readable.
- NOT WITHOUT HIM: new cars, tracks, championships, balance, AI changes on a link, anything that
  needs a picture, itch. [old 33]
- PAUSE AND TIDY-UP (owner, 30 December 21:00): once the running work is done, no new work until the
  tidy-up is finished. Old tests, notes and files that are not needed go; what is needed stays, but
  condensed; Notion is brought up to date; it is done together with the roundup pass (section E,
  Tools and records). If unsure, ask him. The laptop disk is 99 % full: list by size first. [old 44]

### Answers of 31 December, morning

- CAR ARROWS and SELL PICTURES: yes, on the link. (?carflick ?sellpics)
- CLOSING THE GAME MID-RACE: yes, charge the repairs and fines so far when he comes back, with no
  result. Built, picture approved, see RACE LEFT below. (?midrace, n72)
- TYRES: "maybe we could reduce wheel spin wear slightly so f1 cars get like 20seconds ish and the
  hatch gets like 30seconds". His reasoning: some of it is the F1's power; in real life there are
  more laps, ours last a race or half of one with a pit stop. Built: F1 16 to 21 s, hatch 22 to 30 s,
  Naffcar 21 to 29 s, muscle car 39 to 58 s. The tyre check has the new limits. (?spinease)
- THE GAMING PC AND THE LAPTOP: "no leave everything that isn't Rac3r". His videos, games and other
  files are never moved or deleted; do not ask again.
- CAR CLASSES: the game is right. Six cars were moved to the class their pace fits (n46) and Notion
  was not told; Notion corrected on 31 December, with the power of three cars.

- RESULTS SCREEN: "Anything negative deducted from your pay should be red", and a TOTAL of the event
  (blue when money was made, red when lost) in place of MONEY AFTER, which was "almost irrelevant".
  Done: PAID is now the whole prize, loan, mortgage, repairs and fines are red with a minus, and
  the lines add up to the TOTAL. (tools/scratch/_restotal.mjs)

- EVENTS, first opening: 0.50 s to 0.18 s of work on a PC slowed to a quarter (his save, 8 openings
  each); each car's figures are now found once. Same figures for all 271 cars. Merged, for the next
  link. (n69) A test of the first opening on his phone is still to come.

- RACE LEFT SCREEN: yes, it goes on the link. EXIT in the pause menu charges the repairs and fines so
  far too: yes. RESTART stays free, as RETRY is. Both merged (?midrace, n72 and n74), next on the
  link. The pause menu's two ways out are HOME and MAIN MENU, behind LEAVE THE RUN?
- LEAVE THE RUN? says it: "Repairs and fines so far will be charged", only when something is owed.
  His rule: "It should all be clear to the player."

### Still open from the night

- 6. THE NEW FLIGHT HOME, YES, on the link ("as soon as possible", 31 December 10:10), after "it still jerks,
  and I still see fields fade and change colour" (that is the old flight, the only one on the link).
  Built, checked and merged, switched off. At normal PC speed: every flight 1 to 3 s shorter, long
  freezes (over 50 ms) from 4 to 9 a flight down to 0 to 3, the desert's wait after the tap now 0.6 s
  against 0.75 s. Still a little worse: leaving home for the desert has 76 small missed frames
  against 59, for the snow 73 against 65. On a PC slowed to a quarter, leaving home is worse than
  today (more small missed frames, up to 5 s longer) though its worst freeze is shorter. So his
  phone decides; ?report=1 posts each flight phase by phase (tools/phonereport.mjs). The highway is
  no longer one of the races behind the main menu (owner, 31 December: "drop highways from the
  background race then"), so every flight is the new one. (?flyworld, n61, c6a46752c)
  NEXT, his wish: "find a way around it so it loads on the initial loading screen before the game
  actually starts ... Just so it's loaded and hidden ... when you tap story or main menu from story
  mode, it should just be smooth because it's already loaded, [also] coming back into the story hub
  from a track or when you first enter the game." A measured plan comes first: what is made during
  the flight, what can be made behind a loading screen, seconds and memory. (n75)

## C. Waiting for the owner

### Questions, newest first

- RIVALS AND CHICANES: may a rival who is all alone straighten chicanes? In full races it made more
  crashes and no quicker laps, so it is off. (?linecut) [old 26]
- CARE ALL RACE LONG: should rivals in the pack keep a light extra care all race, on every track,
  not only in the first corners? [old 47]
- MORE COMPUTERS: GitHub's machines could run AI races for us. Not chosen yet. [old 27]
- CASTLE RACE FROM HOME: racing alone against your best lap is the foreman's pick, and the tyre
  stacks move into the garage. He was asked, and said yes to the plan as a whole. Anything
  different? [old 25, 61]
- PARKED CARS AT HOME: each standing car costs about 0.12 ms a frame. Proposal: draw the standing
  cars into the ground picture and redraw only the car at home. Yes? [old 75]
- PRE-RACE ADVICE: should a tap on a line open TYRES or UPGRADES? Only suggested. (?raceadvice)
  [old 60]
- PASSING CARS: numbers for how often a car passes were proposed for each home; the owner decides.
  (?homepass; tools/scratch/_homepass.mjs) [old 207, 211]
- FIELDS: hedges, trees and props also belong to the race tracks' surroundings, so they were not
  changed with the new field look. Change them too? (?flylook) [old 407]
- DIFFICULTY BUTTONS: what they still do beside the RIVALS slider is to be put to him; change
  nothing until agreed. [old 227-228]
- OLD AI / NEW AI button beside the slider, to compare the two? Asked twice. [old 293, 320]
- PONDS: make the two ponds (castle and detached house) of the game's own water too? [old 293, 317]
- ROLLING: a stock estate no longer rolls at 70 mph on full lock. Right, or a little more tippy?
  [old 279]
- NEW SPONSORS offer only their smallest deal until about rep 600. All right? (?deals) [old 285]
- TYRE WARMER: which heat is set when you buy it (now the one that suits the tyres on the car);
  which races count towards the 30 circuit rep (only circuit races today); no event opens at rep 900
  or more yet, so the rule that everybody has a warmer there never comes in; no tyre blankets are
  drawn (new art). [old 281, 286, 515]
- WHAT VETERAN AND EXPERT UNLOCK: nothing new opens after 900 rep today. The foreman's pick: touring
  cars and GT racing. [old 397, 398]
- DRIVETRAIN 8 may give a road car four-wheel drive inside its class, but only for the player. All
  right? [old 387]
- CASTLE TRACK: what does driving it give (prize, rep, wear)? Today only a lap time. [old 355]
- WHEN THE CASTLE OPENS: it is on sale at rep 1,500; the older idea was after winning the last big
  event as an EXPERT. [old 355, 445]
- UNEVEN ENGINE UPGRADES: 74 of 156 cars have a race build and gain 43 % power to weight by ENGINE 6
  at about £62 a kW per tonne; the other 82 gain only 11 % at about £452. Example at ENGINE 6: Kar
  63, Coarsa C 150. Proposal: raise only the weak types (ordinary 1.22 to 1.9, old 1.18 to 1.6,
  saloon 1.30 to 1.9), with prices and race builds left alone and all balance measured together.
  [old 526]
- EVEN FRONT RUNNERS: a built part gives front runners even power to weight, because a Coarsa F ran
  5 s a lap clear of the other leaders. Asked, not merged. (?evenfront) [old 526]
- WARNING BEFORE A CLASS CHANGE: at ENGINE 6 the Coarsa C becomes Super 1600 and at rep 102 fits NO
  event, and nothing warns before the buy. Proposed card: HANG ON / THAT MOVES YOUR CAR UP TO SUPER
  1600. / ALL YOUR HATCH EVENTS SAY NO. / DON'T DO IT / DO IT ANYWAY. [old 522, 524]
- THE TWO "UPGRADED" EVENTS are no tougher and pay no more than ordinary ones. Harder rivals do not
  help (measured up to +5), so more pay is the way. Yes? [old 522, 524]
- FIVE CARS LOSE POWER at the first ENGINE level above stock (0.83 to 0.95 of it): lambo-awd,
  folks-passatt20, freeari-488, honder-nsx, chevvy-z06. Perhaps the race build's limited engine.
  Fix? [old 648]
- REAL PARKED CARS: homes have them; also in track car parks and on the city highway? [old 521]
- PC TESTS: use the graphics card for all tests that do not compare pictures dot by dot (10 to 59
  frames a second)? [old 481]
- RIVALS' NAMES: keep the same names for a whole season? [old 481]
- MORE SNOW IN WINTER? Asked on 27 December, after winter had been made milder. [old 492]
- TRACK DAYS: which circuit opens at which rep? Every circuit is open from rep 0 today; his rule is
  by rep or licence, with the test tracks always open. [old 604, 652]
- HIGHWAY RUNS whose name promises something the traffic does not show: which ones to change?
  [old 604]
- HIS MESSAGE OF 25 DECEMBER was cut off after "I also": what was the rest? [old 610]
- STORY PLACES for new tracks: Laguna Seka, Hairuna Pass, Knobhill The Hill and Fudji Drift Reverse
  are in no Story event yet; the owner picks. [old 153-156]
- ELUSIVE EVENTS: names for more of them. [old 638]
- MUST-HAVE LIST: which cars and tracks first? (docs/must-have-list.md) [old 632]
- EXTREME OFF-ROAD, BANGERS: neither starts without him (see E). [old 599]

### Older questions (may be answered since: ask once, briefly)

- DRUNK DRIVERS: are they strong enough now, or stronger still? He was to be reminded. (?drunk2)
  [old 172, 194, 1296, 1299, 1302, 1305, 1308, 1324]
- LORRY, VAN AND BUS shares in the LOTS OF events. [old 194, 607]
- ZANDVROOM's banking: the field rubs more with it. Keep?
  Six rivals, 3 laps, three seeds: side touches 103 before, 280 now; repair bills about £980
  before, £3,090 now; laps and incidents the same.
  [old 607]
- ARDS: the car to use (a BMV EM5?) and what the hire fee means; the cap for BANGER BASH; FOLK
  FRIDAY; how long a round is; rep for parking and drift; the order of the homes. [old 1296]
- EARLY WIN of a 9-car race paid £720 against his figure of about £500; the GAME difficulty's best
  field tops at HOT SHOTS (PROS only on Real); highway time bonus steps of 25 / 50 / 100 %; ten
  questions on Story events. [old 1302, 1305]
- HOME CLOCK: the game clock runs only while driving. Should time pass at home? [old 1302, 1305]
- HOME WEATHER: he asked for live weather at home; is it the weather the events start in? [old 1299]
- LICENCE LESSON WORDS: the words for missions 1 to 4 and for the examiner in mission 4 need his OK.
  [old 678, 687]
- TEST CENTRE, from 21 December: (1) learners cannot reverse out of a hammerhead, so 5 roads lose
  their learner cars (Park Street 300 to 172): accept, or build a learner turn-round? (2) loosen
  parking from 8 to 10 degrees and from 1 to 2 km/h? (90 % in the bay for 1 s stays.) (3) keep the
  mission boxes and the lap line, which are game marks, not UK road paint? (4) Elm Road keeps its
  turning circle and the ring exits have no splitter islands: fine? [old 687]
- TEST CENTRE ROADS: his OK on the road layout plan (west knot, seven turning-head loops, Oak Close,
  the dual carriageway's end roundabouts); should the zebra get walkers; mission 3 starts on the
  cone apron, not a road; repeat the 30 signs on the ring for mission 2? [old 690]
- GREY SQUARES in his night picture of the Test Centre are the car's own exhaust puffs, not paint.
  Leave them, or make them softer, rounder or fainter? [old 688]
- TRACK LENGTHS: Sweaty Lamb and Killder show the road's total, 1.99 and 2.18 km; the finish is at
  1.82 and 1.97. Which to show? [old 691]
- DRIFT EVENT RESULTS come 13 s after your last run (19 s on a slow phone), because the field's runs
  are worked out then. A speed-up would change the AI's scores or cost frame rate. [old 698]
- STONES: 300 a km on off-road stages is a first guess. More or fewer? (?stones2) [old 717]
- CONTAINERS: a car bounces off a container harder (0.45) than off a car (0.25): right? A rolled
  trailer keeps its upright width, an invisible wall beside the thin bar: change it? [old 736]
- MUD PATCHES that pop in and out on a zoom change on the Dakar stages could not be repeated: tell
  us when it shows. [old 691, 704]
- TYRE MARKS made from recorded AI lines: wanted? [old 705]
- SPEED EXPERIMENTS: two parts measured no better on the PC, one-a-frame ground uploads and car
  pictures made early: drop both, or try on the phone? A third, a road memory, made snow edges 3.5
  to 12 % quicker but road height 23 to 27 % slower. (?tileup, ?carsprite, ?subtrackmemo) [old 677,
  684]
- WIDE LINE, third try: the foreman recommended dropping the lighter brake pedal; drop, or test on
  the phone? (check: may be done, the wide line is on both links) [old 692]
- FIRST LOAD: (A) a bar that keeps moving honestly; (B) the server lets the phone keep files (a
  repeat load near 0) and packs them 23 % smaller; (C) load track data only when needed (32 to 46 %
  less, a bigger change); and make the menu race lighter or later? [old 1317]
- ALLEY WATER "jumps with zoom": which part, and is it the pinch or the speed zoom? Only the
  slanting shine moves. Option: no shine on that lane. [old 1319]
- CO-DRIVER: listen to 12 new lines and the dot fix; volume slider at 75 % is +3.5 dB, 100 % is +6
  dB. Trim the 0.06 to 0.34 s of hiss before the pace notes (it moves the timing)? [old 1321]
- WATER, FUEL, MILK AND OIL: when they all wipe off and spread in the same look, remind him about
  itch, and ask first. [old 1326]
- STEEPER WATER SHINE and the end of traffic snapping back into its lane: he has not commented.
  [old 1310]
- RALLY STAGES: AI never picks tyres for the weather; cars that are home before your green never
  meet snow or ice, which is unfair; a did-not-finish shows as twice the winner's time; long chained
  calls come early at slow speed; one dry car stuck at Ikeaflatpack, 1,737 m. [old 1331]
- DAKAR SALT PANS: the small ones are made of concrete ground; only stage 6's dried lake is salt.
  Change? [old 1333]
- LIST FROM 21 DECEMBER: salt lake, WRC stage pace, the part-built WRC class, numbers for the Dakar
  phrases, weak stickers and makers, missing maker names, pit room for long vehicles, the upright
  pit menu clipping, F1 rivals put back at Brands, the repair bill plan, the name Focust RS Mk3, the
  720S GT3's power, the class check in the full check, batch 19 questions, track names.
  [old 1336-1342]
- HILL CLIMB NAMES (Gurston Frown, Hairwood Hill, Lotion Park, Les Danglers) are working names; he
  picks. ALBERT SPARK was proposed beside Albert Parked and Albert Bark. [old 679, 721]
- THREE TINY JAPANESE CARS (kei cars): the cull was held on 8 December and he was to be reminded.
  Culling all three leaves the Smurt Roadstar alone in Sports up to 1.2 L. [old 848]
- CROUGHED RALLYCROSS START: no source says where the real grid stood. Built: the grid on the Main
  Straight, the first corner Clervaux (a 2016 report: "spun into the gravel at the first corner").
  Recommended: keep it. [old 1366-1369]
- CROUGHED RALLYCROSS BIG SCREEN: a LIVE board stands in. A real big screen needs new art: wanted?
  [old 1370-1371]
- BEFORE THE STORY ECONOMY: rivals or ghosts, a floor for the broke player, do fuel and damage carry
  over, what one upgrade step is worth in lap seconds (check: mostly answered since).
  [old 1206-1207]
- A REAL FIGURE for how many Fyat Nova 500 F are still on the road (used now: 139), if known.
  [old 711]
- WOODEN FENCE in the middle of the highway: anything left to do? The varied barrier passed on 9
  November. [old 1242-1244]
- THE TEN QUESTIONS that came up while the notes were tidied (31 December). A recommended answer is
  given only where the notes point to one:
- (1) MONTREAL: he chose MONTRE-EEL on 22 December, but the game says Notre-Dam. Which?
- (2) McLAREN is both MacLaren and Macaren in the game. Which one?
- (3) NAMES AND CARS STILL "PROPOSED": are Hockenheem, Mugellow and Albert Spark approved? And the
  cars of batches 6 and 17 and the later new cars (cars26, cars27)? The notes on batch 15 contradict
  themselves.
- (4) THE THIRD SHEET OF MAKER EMBLEMS: was it approved?
- (5) THE CO-DRIVER after a RESET: are the eight lines approved, words and voice?
- (6) PASSING ARDS gives 25 rep: right? (Our reading of "slightly higher" than 15.)
- (7) THE EMPTY-PITCH HINT at home: does it stay?
- (8) FORMULA and NAFFCAR as car makers: right?
- (9) DRIFTING: what matters more, finishing the lap or the angle?
- (10) THE THIN BOW WAVE: finished? The notes said "under test", the foreman's handover says he
  passed it on 10 December. Recommended: yes, close it.

### To test: tick off when checked

From the newest links:

- [ ] EVENTS opens fast now. Look for: no wait of seconds. [old 45, 50]
- [ ] YOUR CARS AT THE SEMI, and no car standing there twice. [old 45, 49]
- [ ] GARAGE: tap it, the tyres open (detached, mansion, castle). (?homegarage) [old 45, 75]
- [ ] CASTLE PARKING and the wider MANSION RING. [old 45, 75]
- [ ] PEMBREEZY RALLYCROSS in mud: are the jerks gone? [old 53]
- [ ] BIG TRACKS (full Sillystone, Nordschlep) and the HIGHWAY: smooth, no hitches. [old 64]
- [ ] HOME SOUNDS: hear every sound AND your engine. (?homesounds) [old 62, 63, 204]
- [ ] CUSTOM TRACK in the castle's list, on an upright phone. [old 61]
- [ ] FLAT: the garage view, with the tyre rack in view. [old 78, 93]
- [ ] LIMIT CARDS say nothing about the rivals. [old 79]
- [ ] POP-UPS: does any of them still make a sound during loading? [old 93]
- [ ] LEAVE A RACE for another app and come back: the picture is whole, nothing slides, the pause
      menu is up. (?awaypause) [old 405]
- [ ] DONGINGTON at night in rain: no light dots or dashes on the underpasses (he wants this in the
      main game). [old 263]
- [ ] CHEAP HATCH and the other races under one balance rule: does it feel right? (?allblend)
      [old 414]
- [ ] HIGHWAY at night in heavy rain: does it move evenly? [old 337, 366]
- [ ] LAP RECORDER: five tracks, 5 clean laps each, SEND REPORT after each track. [old 101, 426]

The big link of 26 December and after:

- [ ] SOUND ON A SILENT IPHONE: ring switch off, first tap, back from the lock screen. [old 112]
- [ ] ARDS with the quicker cars on race tyres (0:47.2, 1:06.7, 1:14.4): goal card at start, restart
      and retry; RESET shows only the instructor and the sheet; traffic in step. [old 113]
- [ ] ADVANCED DRIVING again: quicker cars, advice when you half get it, the relaxed funny voice, 2
      to 3 wordings each. Say which line sounds odd. [old 114]
- [ ] LESSONS 1 to 4 as a training course, the first-start card, the progress box in the drift.
      (?clearlessons ?testprogress) [old 102, 426, 467]
- [ ] PRAISE in lessons and tests (never driven by a tester). (?praise) [old 103, 467]
- [ ] TEST CENTRE CLEARED: other tests' cones and marks away, arrows where the way is not clear.
      (?cleartests) [old 104]
- [ ] A CHAMPIONSHIP to its trophy card: calm, centred, confetti by place, the buttons back in the
      next race. [old 115]
- [ ] TYRES rebalanced, what the fitted tyre and engine class lines say, the DEALERS. [old 116]
- [ ] FORECAST against the sky: never DRY while it snows or rains. [old 117]
- [ ] DAMAGED CAR LOOKS DAMAGED: home, garage, paint and sticker views, between rounds. REPAIR glows
      when you are short, flickers and says £x SHORT. EVENTS stay open while another whole car suits
      them. (?damagelook) [old 118]
- [ ] HOMES FROM OUTSIDE: each home's plot from above. (?homeshow) [old 119]
- [ ] ARDS TEST: EVENTS > LICENCES, rep 20 and £150; pit exit into traffic, cones by the line;
      contact, 2 s off or too many cones fail; the three voices together. (?ardstest ?instructor)
      [old 120]
- [ ] TRACK DAY WITH TRAFFIC: cars already lapping let you out of the pits; overtake with room; pit
      and come back as another car. (?opentrack) [old 121]
- [ ] CARAVAN CONVOY: caravans in the traffic. [old 122]
- [ ] TYRE RACK, SHOP, HOME TAPS: DIRT beside MUD; tap the tyres or a car at home, short white
      flicker. (?tyrescreens) [old 123]
- [ ] FLY-IN OVER FIELDS, for STORY and MAIN MENU: is the LENGTH right (about 9 to 11 s)?
      (?flyfields) [old 124, 636]
- [ ] EVEN PACE: the highway at night in rain moves evenly. (?evenpace) [old 125]
- [ ] FLY JOIN SHADE: no change of ground shade on the way home; the weather moves earlier.
      (?flyjoin) [old 126]
- [ ] SHARPER FLY-IN: fine ground when climbing and landing, even motion, same length. (?flysharp)
      [old 127]
- [ ] FLY-IN HITCH at the join. (?flywarm, ?flyhand) [old 408, 409]
- [ ] MIDNIGHT MEETUP: 23:45 to 00:15 on the game clock, first in the list, double pay. (?elusive)
      [old 128]
- [ ] EVENTS THAT START NOW: grass track, hill climb, rally, rallycross, folk race, track day.
      (?storyevents) [old 129]
- [ ] MORE EVENTS: STOCK CARS, 24 new events, bigger grids, one model twice in other colours.
      (?moreevents) [old 130]
- [ ] NEW RIBBONS AND THE UNLOCK CARD: the blue ribbon on events never opened, "N NEW" on types and
      EVENTS, the card back home with confetti. (?newevents) [old 131]
- [ ] EARLY EVENTS: twelve more grass track and stock car events (six at the start, six at rep 50,
      two for UPGRADED small hatches), five street races, a street win gives three quarters of the
      old rep. (?earlyevents) [old 132]
- [ ] HARDER START, MORE CIRCUIT CHAMPIONSHIPS and TOO FAST FOR THIS ONE, ADVANCED LICENCE, TYRE
      WAREHOUSE, INTERMEDIATES AND NEW TYRES, WEATHER THAT CHANGES MID-RACE. [old 134, 1372]
- [ ] CHAMPIONSHIPS IN ONE RUN: between rounds tyres, upgrade, repair, bail out; the over-spec
      question; the final card. (?onerun) [old 135]
- [ ] ROLL CAGE WEIGHT: BODY 4 and up on a Pollo 6R. [old 136]
- [ ] TRAFFIC MAKES WAY for a police chase on a motorway, a dual carriageway and the single-lane
      road; police after a weaving drunk. [old 137]
- [ ] A TROPHY FOR THE PODIUM ONLY: 1st to 3rd lit and counted, 4th or lower dim. (?topthree)
      [old 138]
- [ ] TROPHIES AT HOME: a NEW BEST is presented at ACCEPT of the last round; ACCOLADES and SETTINGS
      under MORE; the trophy room when you tap the house. (?trophyhome) [old 139]
- [ ] POLICE TICKETS KEPT: the last 10 fines, cameras and busts together, a tap lists them; a busted
      run shows no place, and REP takes only what you had. (?ticketlog) [old 140]
- [ ] REP BELOW ZERO: a warning on each drop below 0 and at -9, CAREER OVER at -10, START AGAIN
      keeps the licences. (?repfloor) [old 141]
- [ ] A TROPHY FOR EVERY EVENT: 3rd worn, 2nd tidy, 1st shiny with a glint; the cabinet in
      ACCOLADES. Street race trophies waited for a stored best place (later he ruled: none for
      street races). (?trophyset) [old 142]
- [ ] EVENTS MENU: by rep, greyed bigger events, NO SUITABLE CAR, the cups. [old 143]
- [ ] GRID PLACES: the front at low rep, near the back by 400; street races nearer the front again
      at 400. (?repgrid) [old 144]
- [ ] LIST ORDER: tracks under headings, small and local first; cars slowest to quickest in a class.
      [old 145]
- [ ] DRIFT SCORE: only sliding scores now. [old 146]
- [ ] STORY CHAMPIONSHIPS: enter a series (opens with the ARDS licence) and race it round by round.
      [old 147]
- [ ] FIRST HIGHWAY RUN alone after the driving licence, and TYRES between rounds. (?firstrun)
      [old 587, 588]
- [ ] BUY CARS: the list of places and their adverts. (?buycars) [old 1149-1161]
- [ ] LAST AND BEST RESULT on each event, with its cup. [old 650]

New tracks and cars to drive:

- [ ] MORE ROAD HILL CLIMBS: Gurston Frown, Hairwood Hill, Lotion Park, Les Danglers. (?moreclimbs)
      [old 148, 721]
- [ ] LAGUNA SEKA at half size, with the Corkscrew. (?lagunaseca) [old 153]
- [ ] HAIRUNA PASS: 1.6 km downhill at full size, linked hairpins. (?harunapass) [old 154]
- [ ] KNOBHILL THE HILL, a drift track: Duffus Dip, Leslie's, Scotsman. (?hilldrift) [old 155]
- [ ] FUDJI DRIFT REVERSE: part of the circuit backwards, a laid return road closes the lap.
      (?fudjidrift) [old 156]
- [ ] MORE DRIFT TRACKS: Mayhem Sportsland and Slidden Hill Drift. (?moredrift) [old 157]
- [ ] ALBERT SPARK, the Melbourne circuit at half size. (?albertpark) [old 679]
- [ ] WRC ESTONIA, "Estonian Lift-Off": are the jumps real jumps? (?estonia) [old 719, 723]
- [ ] TURINI REWORK, two stages: Col de Turnip 1: Moo-linet and 2: Hairpin Hullabaloo.
      (?turinirework) [old 716]
- [ ] KIT CARS AND GROUP B: Ibeefa, Cleo Maxi, 106 Maxi, Escourt; Delta S4, 205 T16, Metrow 6R4,
      Bee-Ex 4TC. [old 149]
- [ ] HILL CLIMB AND DRIFT CARS: 8 more Unlimited hill climb cars, 4 more Drift Pro cars. [old 150]
- [ ] CLUB RALLY CARS: JUNIOR RALLY, RALLY4 / R2, KIT CAR 1.5 to 1.6 L. [old 151]
- [ ] NEW CARS: Jagwar E-Typo and X-Typo, Lotuss Eliss and Espree V8, Aston Martyr DB5 and DBS;
      Freeari F40, Macaren F1, Skylane R34, Countash, Porch 911 Turbo. (?cars26 ?cars27) [old 634,
      635]

Highway, damage and small fixes:

- [ ] WINNING EARLY on the highway needs a 150 m lead. [old 152]
- [ ] Strip a cheap Flogger car and sell the shell: money is lost. [old 158]
- [ ] An upgrade left on a car raises the SELL offer by less than it cost. [old 159]
- [ ] A damaged car's repair bill comes off the SELL offer. [old 160]
- [ ] Two cars of one model: the garage button, and the next race uses the one picked. [old 161]
- [ ] The home says RAIN until the rain stops. [old 162]
- [ ] RUN LENGTHS: street races mostly 3 to 6 km, highway runs grow longer more slowly. [old 163]
- [ ] FIXES, THIRD BATCH: Zandvroom's banking on the last corner, dark petrol station roofs,
      knocked-off wings gone, 25 new tips. [old 164]
- [ ] LAP LINES: Test Track and Test Centre count the lap on the painted line. [old 165]
- [ ] FIXES, SECOND BATCH: Killder's tyre walls, no tape or flags through bend boards on stages,
      ford sounds with a trailer, Flogger quicker. [old 166]
- [ ] FIXES, FIRST BATCH: the gantry's lap, square hits, Stockholm's lamps and arrows, used tyres
      nearly worthless, F1 pit stop compulsory in rain too, dry lines last longer in a wet race.
      [old 167]
- [ ] STABILITY AID (TCS on): MACAREN 720S GT3 or MERSHADY-AMG GT3 over 100 km/h: long bends without
      the engine cutting so much, quick lane changes still catchable. [old 168]
- [ ] HITS: rub along a lorry near its tail (you slide, no spin); hit a car on its rear wheel from
      the side (it spins, you hardly turn). (?hitpoint) [old 169]
- [ ] GARAGE SLIP ROAD on dual carriageways: drive it on the phone; the look passed from the photo.
      (?garageslip) [old 170]
- [ ] THE OTHER SIDE OF THE ROAD: past the barrier traffic overtakes, changes lane and has fast,
      drunk, hesitant and towing drivers; in Deaf Valley the cars coming at you stay on their side.
      (?bothways) [old 171]
- [ ] DRUNK DRIVERS: 5 min on a motorway by day and 5 at night, DRIVING set to DRUNK DRIVERS; in the
      left lane they now cross the hard shoulder line. (?drunk2) [old 172]
- [ ] TRAILERS ON HILLS: slower up, pushed on down, the brake holds it when stopped. [old 173]
- [ ] SLIPSTREAM close behind a lorry, bus or van works as it does behind a car. [old 174]
- [ ] ROLLING: back on its wheels, the car no longer flips again with nothing touching it. [old 175]
- [ ] HUD boxes, start lights and the one finish time. [old 176]
- [ ] LOOSE OBJECTS on the ground: ice slides far; sand, grass and gravel stop them sooner; a puddle
      drags. (?loosesurf) [old 701]
- [ ] STONES, SOFT EDGES, SALT WEAR, LIQUIDS SOAKING IN. (?stones2 ?softedge ?saltwear ?fluidsoak)
      [old 717]
- [ ] AI ON SNOW AND ICE PATCHES by feel. (?feltgrip) (check: may be done, one list has it as
      passed) [old 715, 734-735]
- [ ] SMOOTHED GATE DRIVERS and their marks on the Dakar stages; on a pass it becomes the standard.
      (?gateblind) [old 673, 689]
- [ ] TEST CENTRE: the mission 2 roundabout lines; the examiner in mission 5. (?tcmissions2
      ?tcexaminer ?tclayout4) [old 681, 707]
- [ ] INDICATOR that cancels like a real stalk: never measured, he said "I'm going to test it".
      (?indcancel) [old 678]

## D. Rules and decisions that still hold

### AI and driving

- CRASHES, RULE FOR ALL AI WORK (30 December): every race stays unique, with a chance of crashes.
  Today's number is acceptable, some fewer is fine, far fewer is NOT (unrealistic). Every AI report
  shows crashes, overtakes and how much races differ from one draw to the next, before and after.
  Daft crashes may go, but some ROOKIES still make errors like that; EXPERTS make mistakes too,
  rarer. His feel beside them decides; numbers only screen. [old 29]
- MEASURING: races are random, so at least 10 paired races per setting, run with the same switches
  as his links. Field runs now repeat to the digit with a fixed seed: use that for every AI
  measurement. Small differences measured before 29 December are doubtful, because those runs were
  not repeatable. (tools/lib/linkflags.mjs with LINK=ai or normal; tools/lib/seedmath.mjs) [old 15,
  28, 277, 280]
- QUICKER LINES BY RANK: "yes, I want semi-pros and above to straighten chicanes like that, link
  corners and other fast things, and progressively. So the faster they are, the more towards expert
  they are, the better they are." [old 26]
- CUTTING CORNERS: "Subtly cutting some corners should be allowed for semi-pros and above." Some
  corners only, inside the track limits the player has too; ROOKIE and AMATEUR do not. [old 350]
- LEARNING FROM HIS LAPS: "don't take all of my driving motions, just what's quick and what looks
  better than how the AI drive currently": corner by corner, only where it is quicker AND looks
  better; pictures of both lines to him; nothing changes before his yes. [old 351]
- TOP RANKS: EXPERTS should be quicker than his best lap, "maybe vets too". PRO, VETERAN and EXPERT
  "should be really quick and obviously on a gradient with rank / skill"; "Ideally one ai that's
  jsut split into ranks and behavioural leans"; "they should straight line S bends and take lines
  for connected corners and be very good at car control and what ever is fastest not necessarily
  normal"; "skim the edges / take some kerb and be genuinely hard to beat". [old 440, 442]
- KINDS OF CAR: "Maybe use some different cars on different tracks as much quicker cars will behave
  differently for the ai if they try to copy my driving in a slow car". So faster lines are searched
  per kind of car. [old 436]
- FIRST CORNERS, his words: "first corners tend to be a bit of a disaster. Anybody above like a
  rookie or an amateur should start to be a bit aware and cautious of first corners ... places can
  be won or lost there ... good AI to basically almost back off in the first corner a tiny bit from
  race pace and avoid incidents better there, and be ready to weave wider, break harder ... Just
  like real life." [old 274, 299]
- FIRST CORNERS, how long: "mostly for the first corner ... soften after the first corner ... full
  race pace by corner 3. Perhaps if there's no major accidents, they can go to full race pace after
  corner 1 ... only be a subtle difference and more of like a behavioural shift in the AI than a
  full pace change. Definitely a bit slower maybe though." [old 296]
- FIRST CORNERS BY RANK: better drivers are "more aware and ready to break, but don't really back
  off as much"; semi-pros back off most; "experts know they can still squeeze through a gap here and
  there"; rookies are "blind and dumb" to it. [old 295]
- FIRST CORNERS, packed field (30 December): corners 1 to 3, by how packed the cars are: a bit
  slower, more caution; clean drivers who touch others back off or steer away for a moment, dirty
  drivers the opposite. [old 23]
- FIRST-CORNER CONTACT (21 November, still stands): contact is fine but like real racing, not a
  pile-up every time; cars behind a crash weave round it well and only sometimes add to it.
  [old 274, 299, 788-789]
- KEEP CONTACT AND MISTAKES: "we don't want to remove all contact - some crashes or going off track
  is ok and realistic": keep the errors that come from skill; remove only the unforced ones.
  [old 729]
- TUNE, DO NOT REPLACE: "we ideally want to TUNE our racer AI not change it - but do what's needed,
  discuss first as always": numbers first, code only where a bug needs it, planned first. One base
  AI; highway-only tweaks only where essential. His tests: faster laps; crashes mostly small, now
  and then a big one; no random braking halfway down a straight; cars that do not want to touch but
  are happy to run close. [old 790-801]
- HANDBRAKE for rivals on loose ground and in tight linked bends: "could improve them especially on
  loose terrain or insane Oulton Pork top corners triple link", by style: "clean uses faster and
  without it, there's a chance they use handbrake". The quickest drivers use whatever measures
  quicker. [old 15]
- TYRES OF RIVALS: right for the event, with a bit of chance; worse drivers worse tyres, better
  drivers better; under a class limit some rivals stand at the limit, never beyond. This replaced
  his words of 20 December (tyre choice goes with the track; premium tyres dealt at random by
  budget, "driver skill doesn't come into it", but better drivers more likely to pick wets on a wet
  day). [old 24, 674]
- SNOW AND ICE PATCHES: "still slowed down slightly too much for patches of snow ... maybe slow down
  a bit, but aggressive braking maybe not appropriate, unless they are doing that for the corner
  anyway". A short patch is not planned for at all; for a long one they ease off a little, never
  slam the brakes or crawl. [old 734-735]
- PACK STYLES (NERVOUS, DIRTY, CLEAN, QUICK, strength +1 to +3): on the WHOLE PACK, "subtle
  behavioural tunes"; one per event, not all events; early NERVOUS, higher DIRTY, QUICK or CLEAN;
  "perhaps later events can have multiple"; "challenges should definitely have these applied". The
  look of the cards is final: "happy with style cards yes thanks". "Our rep scales from 0 -1500+ So
  styles should ramp with them". [old 289, 307, 308]
- THE RIVALS SLIDER in Test mode: "The slider should just put more experts and veterans when full
  and more rookies and amateurs when full [low]"; the hardness settings stay: "They act as big jumps
  and the slider as fine tuning effectively". It "appears when you turn AI on in the pre-race menu,
  just beneath the AI icon". [old 310, 320]
- TRAFFIC QUIRKS stay on every road; the old bumps on dual and walled roads are rare: leave them.
  [old 186]
- RIVALS' CHARACTER IN STORY: a mix of types from rookie to pro; their aggression and small traits
  vary, with upgrades to set the pace, so that you cannot win without an upgraded car. Skill and
  aggression rise through the events, quite a lot higher at high rep, above all in circuit racing
  and rallycross; F1 less aggressive, neat and fast. Scale it by feel. [old 586, 592]
- FELT GRIP: each driver keeps a feeling for the grip from his own tyres, quicker for skilled
  drivers; it moves his braking points and corner speeds, and recovers. [old 734]

### Races, crashes and the class limits

- SAME LIMITS FOR ALL: "Both players and rivals could only upgrade to the same limits of the class.
  I thought I'd already stated that." One number per stat for both sides (ENGINE, BODY, SUSPENSION,
  DRIVETRAIN); QUALITY has no limit, and the card says so. "engine and body shouldn't be the only
  restricting factors for a class. There should be more things, like all of your stats should be
  relevant, or if they're not, and they're allowed to be maxed out, and that should be stated too,
  not just left off the list". [old 399, 402]
- EACH CAR ITS OWN LIMITS: "faster cars should be limited more on upgrades and slower cars less ...
  there can still be advantages in owning slightly better cars, but it should be subtle rather than
  huge". Rivals in quicker models were "inordinately quicker". One second a lap from best to worst
  "might be too great, but driver skill should do the rest. If that's just vehicle performance,
  that's okay": so 1 s is the MOST. [old 96, 229-232, 246-250]
- LOW REP RACES: "for lower rep events ... upgrade limits aren't too high, otherwise early game
  players won't be able to compete ... not low rep races with no limits"; some upgrades that make a
  race easier are fine. [old 8]
- LIMIT CARDS: "I don't think we should show rivals upgrade limits, because that's just confusing.
  You're just restricted personally on your car". Some cars may stay a little quicker: "advantages
  to be found, but subtle". [old 208]
- CLEAR LIMITS: "it needs to be clearer before an event what the limits for upgrades are / might not
  be linear and might be specific to vehicle". If nothing is locked the card says so (ANY CAR); MORE
  INFO lists all your stats and their limits, rallies too. [old 390, 472]
- GRADED FIELDS: "All races should have gradiented driver skill and car upgrade levels of
  competitors but within class limits". "It should be balanced with skill and speed, not illegal
  power." One rule for ALL events ("We like concistent"; random chance between races is fine).
  [old 416, 450, 485]
- FIELDS GROW WITH REP: "Lower opening events have chiller lower rank ai. But as your rank climbs
  that can climb too to balance with your skill and cars upgrade level". "balance the fields ...
  people to race all the way through ... a good gap between first and last still ... the head of the
  pack still quite quick, nearly as quick as we can be ... some amateurs, some rookies, and a couple
  of pros ... mix it, blend it, skill level, everything". The model is CHEAP HATCH: "check all races
  for this balance it should be done by balancing driver skill / ranks and with in limit upgrades
  yeah ?" [old 416, 447, 527]
- PROS IN A MIXED FIELD: "I'd have thought pros or semi pros would win these races even from the
  back - or at least generally place 7th -1st". [old 353]
- GRID: "Early rivals pros / better drivers start further back": the better rivals start further
  back ALL THROUGH the career, except where qualifying sets the grid, on stages, hill climbs and in
  challenges. Your own place comes from your rep; there is NO choice of front or back: "No your
  placed on the grid based on your rank compared to that event so above the ladder events or rep
  limited events reset that for those events only so you have to re climb for new events and are
  considered less skilled". The front at low rep, near the back by 400. [old 144, 377, 379, 451,
  605]
- ROLLING OVER: "it should be possible to roll but maybe not easily like it was happening with ai
  before". A stock car hit hard sideways off a barrier rolling about 1 in 4 is FINE; it depends on
  speed. Cornering alone never rolls a low car (?lowstay). [old 32, 265, 487]
- ARDS: ANY contact fails, you hitting them or them hitting you. Its lap time comes from the AVERAGE
  of a normal field, not quick drivers; a clean lap under about 1.15 times that. [old 487, 852,
  1089-1090]
  (Fuller in NOTES.md: OWNER 12-25 ARDS FAILS AND CONES; ARDS RACE LICENCE TEST.)
- CLOSING THE GAME ON THE RESULTS must not dodge fines and rep: the same results wait for you.
  (?resultskept) [old 32]
- LAPS: grass track and stock car heats stay short early on: "STOCK CAR LAPS TOO HIGH, especially
  for early events". [old 538, 580]
- ROUNDS DIFFER: "3 different races on the same track with the same number of laps. That shouldn't
  happen"; "Some championships can use the same track sometimes ... or the final can be on one of
  the heat tracks ... just as long as not all four are the same track and the same number of laps,
  or if it is the case, maybe call it the Croft Cup ... but variation is best." [old 458]
- RACER NAMES: challengers are "only ever be called like race names from our race AI name list, not
  Debbie from accounts"; no name twice in a type. "Can we make sure we've parodied the names yeah";
  "Made up names are fine". [old 287, 288]
- STREET RACES show no race numbers in the results: "Rival race numbers shouldn't show in street
  race results coz no one shows numbers". [old 392]
- STICKERS TELL THE RANK: "the colour scheme for experts and stuff doesn't have to be so consistent
  ... there needs to be some variety, and the main way to tell ... is the amount of stickers and how
  fast they drive". Paint varies at every rank; more and bigger brands step by step; also at track
  days and street races. "Maybe a bit but like I still want top sponsors on top competitors
  regardless of track". Rivals only wear what the player can pick too. [old 403, 430-432, 434, 485,
  517]
- FUEL AND PITS: on any track that has pits; over 3 laps a car starts with half the race's fuel and
  a one-lap margin; the stop is free in Test and charged in Story. [old 908-912, 928, 935]
- PIT RULES KEPT: 60 km/h limiter; the compulsory stop is one stop for fresh tyres, +30 s if missed;
  repair and fuel overlap; no reset in the pit lane (you go back to its entrance). Every new kind of
  event is explained the first time it starts. [old 917-950]
- RESETS: a reset only ever puts you back on track you have already driven this lap, and keeps worn
  tyres. [old 848, 1274-1275]
- STICKERS AND PAINT, first ask: "rivals should have their own sponsor deals / stickers and custom
  paint jobs"; "Sponsored rivals should get better sponsors the better their rank - so you can learn
  and visually tell also more sponsor deals"; "no track days can have the same system". Rookies
  plain and scruffy, amateurs two colours and local sponsors, pros full designs and big sponsors;
  regulars keep their look; cars of one model must stay easy to tell apart. [old 430, 434, 516]
- IN SPEC: an event takes a car that meets its series' base spec, with a little room to upgrade.
  Over the limit you downgrade it yourself (sell the part) or use another car; never an automatic
  downgrade. Your garage may hold the same model several times. [old 1122-1126]
- RIVALS' LEVELS IN A SERIES: rivals' levels are spread between a series' bottom and top limits,
  like driver skill, so the field has variety. [old 1056-1057]

### Story, money and the career

- THE CLIMB: "events should have progressive limits / cars required ... as you rank up, unlock more
  events, you face quicker rivals in quicker cars, and so you have to buy quicker cars and then have
  them upgraded as well late game to keep up. But early on that's not so essential. Stock cars are
  more suitable, but there's probably still people in your class with more upgraded cars and who
  drive fast. Just so there's challenges all the way through, but so it scales". [old 398]
- RANKS BY REP (his figures): NOBODY 0, ROOKIE 150, AMATEUR 400, SEMI-PRO 700, PRO 900, VETERAN
  1,100, EXPERT 1,350. "Your rank should show next to your rep points and rank change with rep
  limits close to house rep unlock levels". [old 451]
- PRIZES: one steady climb for everything: "it should ramp through out maybe with tiny boosts at rep
  point markers". Challenges are never below today; house prices stay. If prizes move, house prices
  move with them and he is told. [old 338, 348, 360]
- BALANCE: "I have to keep all of this in balance as we change things": everything that reads rep
  (homes, loans, prizes, fees, rivals, grid, race length, shop stock, sponsors) goes through ONE
  conversion. [old 577]
- REP STEPS: a step of the ladder opens only once most of the lower events are done. [old 576]
- LONGER HIGHWAY RUNS: "Yes longer runs can offer more rep" (3 or 4). They "should always be graded
  and rewarded on time". "NO trophies tho, street races and highway runs have no trophies like real
  street racing, just the honour". [old 361, 551]
- STREET RACES climb with your rank: rivals of your rank and one either side. 3 to 6 km early, 20 km
  only at rep 1,000. "Street races should allow upgrades cars and stickers and unique paint".
  [old 365, 431, 441, 609]
- CHALLENGES: "Can the challenge cards sit within their respective events? The story here is locals
  have challenged you to a race to sort of prove your worthiness ... pop up on street races ... in
  the grass track championship on the grass track tracks ... circuits ... progressively on as you
  progress up the levels by unlocking them with your rep. There should be some rep locked higher up
  as well. Again, ideally on pretty much all event types". They must not all "sit at the top of an
  event type. They should be throughout the event types, and they should be appropriately rep locked
  for how hard they are". Prizes stay: "the top end is about right". Name: "Let's call them
  Challenge yeah haha (prove your self / show them )". [old 324, 381, 395, 446]
- TAKING UPGRADES OFF sells at the garage price and putting them back costs full: "it costs like
  that for a reason to stop you earning free money". [old 381]
- REP BELOW ZERO: a warning on any drop below 0, a second at -9; "Hit -10, game over". One loss
  never ends it: it stops at -9 first. START AGAIN keeps the licences and loses cars, money and
  trophies. Highway, street and starter events stay open below 0. [old 532]
- LOSING REP: finishing completely last costs 1, busts cost 3, 6 or 10. [old 532]
- BUSTS: the first catch of a career is let off, "we will let you off this time": no fine, no rep
  lost, the run goes on. Fines are 60 % at rep 0 (£300 / £600 / £1,200), rising to £500 / £1,000 /
  £2,000. [old 501, 563]
- LOANS are shown but locked until the first highway run has ended in any way; "going broke is part
  of the game" (no last-chance car). Debt is never an accident: you choose a loan, sell, leave the
  damage or restart. A longer term gives a smaller loan, a shorter one slightly more; all by rep;
  repaid from a share of each prize. [old 563, 851-852]
- REPAIRS: a wrecked stock part costs 6 % of the car's value, never under £20; any damage at least
  £5; value above £250,000 counts at 0.5 %. "expensive cars should cost more to repair... later
  races pay much better so it should balance out". [old 581]
  (Fuller in NOTES.md: OWNER 12-22 REPAIRS AND FINES.)
- PAINT COSTS in Story: "slightly more expensive, it's a luxury not essential", "paint is expensive
  irl". On a £4,000 car: body £250, second colour £120, third £80, rims £120, spokes £150, chrome or
  gold double. [old 569]
- STORY EXPLAINS ITSELF AS IT GOES: "the first time you come across some of these things, it should
  explain them ... at appropriate stages"; "separated out a bit so it is clearer and slower"; "any
  suggestions or warning boxes should be concise but clear". Some things are introduced BEFORE they
  happen (police, crashes, fines, the bank). "subtle repetition in some places for complicated parts
  is maybe okay". Loads of crashes on the first run mean a loan; a couple must not bankrupt you.
  [old 562, 564, 565]
- START OF STORY: driving licence, then the FIRST HIGHWAY RUN on its own (5 rep), everything else
  greyed and locked by REP: "I think they should lock it with rep". Later a safety net: highway runs
  are always there. ARDS stays at 20. [old 585, 589, 1084-1085]
- NO CAR OWNED: every event row looks the same, greyed with NEEDS A CAR; the order is licence, rep,
  car. A car that does not fit keeps the row open with NO SUITABLE CAR. [old 582]
- CHANGE OF CAR: "give you the option to just select which car you're going to enter the event with,
  in case you have multiple that suit. Once the championship has started, though, you can't change
  car". A wrong car "should warn you but then select that car from your garage if you press it and
  accept the warning - to save fighting menus". "If youve upgraded over spec but have another car
  suitable for that event it should suggest that". [old 393, 470, 568]
- LEAVING a race or a round from the pause menu asks first. [old 579]
- BETWEEN ROUNDS: one screen with the forecast, the chance to change tyres, and go; nothing more to
  click through. No tyres can be bought in the middle of a championship. [old 585, 646]
- UNLOCKS: say what opened when back home, with confetti; never while a series is under way. The
  ribbon is BLUE and diagonal, "more of a diagonal ribbon across the top corner", flashes out on the
  first tap and never comes back. [old 460, 473, 476, 477]
- STORED LISTS STAY SMALL: police tickets are the last 10, "same as lap times best ones only shown
  etc... save on saving pointless or infinite info". No total is ever kept: "I don't mind speeding
  tickets fill in that a bit ... it's just funny". [old 531, 546]
- TROPHIES: only the top three get one. They are shown after the last result, then go to ACCOLADES
  and the trophy room; "NO LAWN TROPHIES". A trophy moment: "Yes and confetti, more the better you
  do". [old 492, 510, 544, 571]
  (Fuller in NOTES.md: OWNER 12-25 EVENING, TROPHIES.)
- CHAMPIONSHIPS carry most rally, rallycross and circuit events, with some one-offs, 3 to 5 rounds.
  Retry one race at a time; entering again costs half and pays half. Local rallies and club
  rallycross open once ARDS is done. [old 611, 612, 847]
  (Fuller in NOTES.md: OWNER 12-25 CHAMPIONSHIP RULES.)
- GRIDS: most events 8 to 10 cars ("more cars on the grid is fun"), a couple with 3 to 5 rivals to
  keep it hard. [old 586]
  (Fuller in NOTES.md: OWNER 12-25 GRID PLACE, FINAL.)
- POINTS: 1 per car beaten, +1 for finishing, +2 for a win, +1 for second; no finish 0; no extras.
  20 cars: 22, 20, 18 ... 1; 10 cars: 12, 10, 8 ... 1. [old 852]
- REP LOCKS: never locked are grass track, small hill climbs, local rallies, street races, highway
  runs and club rallycross in cheap cars. Locked by rep and car: national rally, WRC, Supercar
  rallycross, BTCC, GT, Dakar, Pikes Peak, NASCAR, F1. [old 852]
- LICENCES: only driving, advanced (optional) and ARDS. Passed ones are kept for good, whatever the
  difficulty or a restart. A restart skips the licences, to "about to buy your first car". The
  difficulty is locked for a save and can change at a restart. [old 849, 1078, 1087, 1101-1108]
  (Fuller in NOTES.md: OWNER 12-21 LICENCES.)
- START MONEY: Mobile game £3,000, Game £2,200, Realish £1,600, Real but you're rich £1,200, Real
  £900. [old 1075-1077]
- FUEL never carries over between races; tyre wear does. [old 847, 852]
- THE END: complete (not win) every event; the rep then is kept as an accolade; RESTART STORY is
  always there, never forced. No dead ends at low rep. [old 847, 850, 852]
- WHAT OPENS WHEN (30 November): straight after the driving licence hill climbs, street races and
  lower-spec events, also PARKING CHALLENGES and DRIFT EVENTS; RACE events need the ARDS licence. A
  choice of direction, but everything must be completed in the end. (Since 26 December the first
  highway run comes before all of it.) [old 1191-1194]
- REPLAYS: events stay replayable, always IN SPEC. A replay pays HALF the first win, but never less
  than covers basic damage plus a little; street races and solo highway runs pay as normal.
  [old 1105-1109]
- UPGRADE PRICES: Story charges them; a part SELLS for less than it cost; repairs use the same car
  price steps, so a cheaper car is cheaper to fix. [old 1203-1205]
  (Fuller in NOTES.md: OWNER 12-24 CAR AND PART PRICES.)
- LOANS NOT PAID BACK: after the agreed number of events a warning, then a car is taken and rep is
  lost; with no cars, a restart with an explanation. Early loans are a couple of grand, late ones
  £100,000 or more. No travel fee; the entry fee is paid once, the first time. [old 847, 852]
  (Fuller in NOTES.md: LOANS LIKE A REAL LOAN.)
- TEST DRIVES: wreck the car freely, nothing carries over; every advert has one. Test wear never
  reaches Story. The driving test is always in the school car. [old 585, 852, 1065]
- SHOP STOCK FOLLOWS THE CAREER: bangers and small engines first, in worse condition, nothing he
  cannot afford at the start, a few to pick from that fit the open events; better cars as rep grows.
  [old 574]
- NO BALANCE FIGURE changes without the owner; "always near the back" of the grid was proposed at
  rep 700, then agreed at 400. [old 605, 649]
- LICENCE TESTS may be slightly tricky: clear, possible, not too easy, and the player should feel
  they learned a skill. Failing the last test means only that one again. All four advanced lessons
  give an ADVANCED stamp on the driving licence. Each lesson says how you should END UP. [old 592,
  593, 725]
- LOTS OF traffic only in themed Story events and in Test's picker. [old 609]
- DIFFICULTY: Test mode's setting counts for that event only; the main one in SETTINGS is for Story.
  [old 1022]

### Sponsors

- START: none below rep 100: "no sponsor should offer you below 50 rep points ... let them get some
  races happening first. Maybe not to like 100 even". SPUM first, but it blocks nobody; other offers
  rise to normal by about 200. [old 323]
- SIGNING BONUS is the name for the money you get for signing ("Ace"), never "fee"; you never pay to
  sign. [old 314]
- STICKERS KEPT: "once you've got a sponsor, you can just put their sticker on your car
  indefinitely. Even if your deal's expired, you keep the sticker." After a finished deal it still
  pays a tenth, after a broken one nothing. [old 322]
- STICKER PAY: "wearing a sticker should be worth a bit more as well. Maybe from 2 to 5%" of a win
  an event. [old 329]
- SPONSORED EVENTS: "some events can be sponsor-branded events. And if you're sponsored by that
  sponsor and do well in that event, you get a higher percentage". About one in three: stickers pay
  3 times for a win, 2 times for 2nd or 3rd; a top three without a deal can bring a small offer. The
  list of 21: "Yes happy". [old 309, 326, 328]
- TRUST: +1 an event with their sticker, car or tyres, +1 more for 2nd or 3rd, +2 more for a win,
  double in their own event, +5 for a deal done, -10 for one broken. NEW 0, REGULAR 15, TRUSTED 40,
  FAVOURITE 80. The best grade is the smaller of the sponsor's size + 1 and your level, less 3 / 2 /
  1 / 0 by step (the foreman's plan; he may change it). [old 325]
- SCREENS AND AMOUNTS approved ("They look great", "spot on"); the biggest few are held for EXPERT.
  "Can we use the new banner when there's new sponsor deals available? The little corner ribbon
  we've been using everywhere else." [old 330]
- INCOME SHARE of 6, 18 and 31 % by rep is fine. [old 265, 285]
- MORE ON SPONSORED EVENTS: the logo on the card and boards at the track; event names stay; the 60 %
  cap on income stays. "Yeah, I like that. Sounds good". Leaning on one sponsor gets better deals
  sooner. [old 326, 328]
- STICKERS IN STORY come from sponsor deals only; in Test any approved sticker goes on any spot.
  [old 192]
  (Fuller in NOTES.md: STORY STICKERS PLAN.)

### Cars and classes

- NO REPEATED CARS: a race or rally version is the road car UPGRADED, not a second car. Always the
  one car system: check roadversions.ts, carlevels.ts and upgradeparts.ts first. [old 861-863,
  870-871]
  (Fuller in NOTES.md: ONE CAR, MANY SPECS.)
- CLASSES: a car's CLASS never changes with upgrades; upgrades decide which RACES it may enter. Race
  series are open to their own cars AND any car whose race build meets them. (This replaced his
  words of 1 December, that a car's class comes from its current levels.) [old 722, 723, 1195-1199]
  (Fuller in NOTES.md: CLASSES ARE FIXED, SERIES ARE BY SPEC.)
- WHO MAY ENTER, "let's just be logical": F1, single-seaters, NASCAR, prototypes and stadium trucks
  only with that class's own car; touring cars also a top road car of the right type; off-road also
  a maxed real 4x4 or pickup, never a hatchback; rally and rallycross a maxed road car may enter,
  but a bought one is better; never across types. [old 845-846]
- ROAD CARS ARE STOCK, their real standard spec. "cars don't magically change": only your own
  upgrades change a car. [old 1052-1055, 1202]
- CAR NOT IN SPEC: the race refuses the car and says why; every card shows its spec clearly before
  you enter. [old 1200-1201]
- RIVALS' UPGRADES vary only where an event has a defined spec: "AI should have random upgrades
  applied for a race, within spec for that race"; "let's not do the 0-2 steps above stock for now.
  Hold off and make sure they only vary in known race events [events with a defined spec]; otherwise
  they are stock". [old 748-760]
- CLASS MOVES: "your classes are fine to shuffle around". The COROLLA is the GR SPORT 2.0 hybrid and
  stays in Hatch over 2.0. [old 8, 22]
- CARS THAT STAY: the Macaren F1 is never dealt as a rival, a fun car to own; the Lotuss Eliss is
  one class down, now Sports 2.0 L. The same model may race twice in one field if colours and
  numbers differ. [old 575, 584, 592, 597]
- PER MAKER: 2 to 5 cars, true to the real maker; no cheap cars forced on Teslur or Lotuss; no VW;
  no Dyehatsu. [old 631, 633]
  (Fuller in NOTES.md: OWNER 12-25 CARS PER MAKER.)
- PRICES: the 24 road cars are priced as road cars (yes). Nobody can earn by buying new and selling.
  New is dearer than used; only cars still made are sold new; classics carry their real value.
  [old 371, 375, 1144-1148]
- LENT CARS: "The cars for the ards test and advanced driving should be quite upgraded and
  noticeably quick yeah / easy to drift ect"; "ards cars shouldn't have drift tyres haha they should
  have race tyres and be ready to go fast"; "Yeah speed cars up to match" for the ARDS traffic.
  [old 511, 512, 513]
- L PLATES never in races: only at the Test Centre and on your own car before the licence. [old 578]
- GARAGES: the STORY garage changes a car's spec, by upgrades; the TEST garage does not (stock in
  its road class, race spec from a series picker; paint can still be edited). TRY in Test, BUY in
  Story. [old 723, 1065]
- CAR TRANSPORTER: no car over the cab, no tilted deck. [old 848]
- A STARTED SEASON keeps the car's old class when classes move. [old 8]

### Tyres, warmers and weather

- TYRE MENU: the simple one with the nine grip bars, "it looks good". ON YOUR CAR first, tap a set
  to compare (blue better, red worse), FILTER, one main button FIT, in the style of the garage and
  event cards. [old 55, 66, 98, 236-238]
- TYRE WARMER: "you can buy / unlock a tyre warmer for your tyre rack so your races start with warm
  tyres, the tyre warmer has 3 temp options cool Warm and hot". "Cool 30° warm 60° hot 90°". It only
  sets the temperature, NO extra wear. Keep the three buttons: "people have different driving styles
  and tyres and being hot means faster wear and not everyone will want that". [old 263, 265, 515]
- WARMER UNLOCK: rep 200, or "let's say like 200rep less if you have 30 rep or more from circuit
  racing events" (built as 100 with 30 circuit rep); about £1,200. Rivals: "needs to be soon ...
  some AI above amateur should have a chance of having a tire warmer ... higher ranked races should
  also have this ... pros ... ready to race". [old 297, 515]
- WARMER IN TEST MODE: he can pick OFF / COOL 30 / WARM 60 / HOT 90 in the race setup, as in Story;
  rivals use the heat that suits their tyres. [old 55]
- HOT TYRES: rivals may cool their tyres: "AI might gently run off the track to cool their tires on
  grass or water and stuff? Is that possible?" Approved ("Yes, please add it to the list"), then
  measured: almost never needed, so not built. [old 271, 294]
- TYRE PRICES MEAN SOMETHING: "some brands are very close together despite large difference in
  price, the effect should be more varied and cheaper ones wearing faster than expensive ones
  generally". [old 548]
- TYRE CHOICE: "any tire gaps you think need filling to, feel free"; "slightly padded out, so
  there's a bit of choice and preference and price difference"; "make sure we have some good range
  and balance". [old 642, 643]
- WINTER: rain may fall down to -2 C, colder it is snow; "too much snow, that needs balancing: snow
  should be slightly rare as should freezing ice but still in the depths of winter". Later "yes or
  less". [old 538, 567]
- WEATHER CHANGES in a 4-minute race about 1 time in 4 "or less"; "a pretty good chance to pick the
  right tyre". No clouds drawn and no warning words. DRIZZLE: leave it. [old 592, 645]
- FORECAST: "forecast for the event would be cool, but obviously that will change potentially, or
  have a risk, a percentage chance": honest, and can be wrong. [old 646]
- TYRE SCREENS, agreed with the look: tyres that do not fit are hidden in the shop and in Test (your
  rack keeps them, NO FIT, so they can be sold); a worn set shows the grip it has now; part-worn
  sets are behind USED TODAY. Story never tries, Test never buys. Picked tyres flash white, outline
  only, five blinks in about 0.2 s, never a fade. [old 613]
- CIRCUIT RIVALS at your level have warmers too; race tyres. A tyre for another car you own may be
  bought, after a question. [old 465, 515]

### Tracks

- EVERY NEW TRACK gets the standard steps: natural line, props pass, barrier check, full size for
  short courses. [old 685]
  (Fuller in NOTES.md: EVERY NEW TRACK, STANDARD STEPS.)
- PARKED CARS must never stand where a track is or may end up (near is fine), and they are real
  cars, solid, not pictures. [old 31]
- CASTLE AS A FULL LEVEL: "The whole castle house needs to be a level really the same way our other
  levels are built". [old 316]
- CASTLE TRACK: "Maybe let players pick from 3 tracks when they buy the carstle but that locks it
  in". THE LONG WAY ROUND 1,330 m, THROUGH THE CASTLE 1,060 m, THE SNAKE 930 m. Best lap: "nice idea
  perhaps it goes on the trophy cabinet for the castles lap times". Cracked grassy patches on the
  road: leave. The castle is never picked for the main menu race. [old 217, 265, 333, 338, 341, 343]
- CASTLE MOAT: "fix the moat so it's one thing not seperate bits of water". "Make sure it's using
  our water too", "in a rut terrain wise too a very steep one". [old 317]
- WOOD is "a hard material, non-degradable ... built similar to the rest of our system. So it's
  cohesive". [old 318]
- GRASS TRACKS: "yes maybe that's a good idea - the surface should be the main change other than
  subtle corner and length / size changes to the track it should mostly be props - maybe reuse one
  of our stadiums / make them pretty and based off real tracks like the rest of our tracks where
  possible"; "okay for grass tracks but maybe not time warps just modern day versions". Names: SHALE
  NIGHT, TURNIP HOLLOW. BRANDS SNATCH stays unless he says so. [old 413, 415, 449, 453]
- LAGUNA SEKA: golden grass and sand traps yes, the traps the usual grey. HAIRUNA PASS: the name is
  fine, the yellow centre line yes, a good sign of danger. [old 575, 592]
  (Fuller in NOTES.md: LAGUNA SEKA BUILT; HAIRUNA PASS BUILT.)
- DRIFT TRACKS: no ovals, nothing banked. The drift event is OPEN: cars not classed as drift cars
  may enter and be upgraded to fit. [old 606, 611]
  (Fuller in NOTES.md: DRIFT TRACKS 4 AND 5.)
- NEVER STEEP LIKE TURINI AND SNOWY AT ONCE. Acropolis and Spikes Peak are left alone. [old 730]
- PITS: a race of 3 laps or fewer has no fuel stop. CIRCUITS do not start with rubber laid down.
  [old 705, 909-910]
- DAKAR: no extra hazards, "jsut what's there terrain cactus other racers ect rocks surfaces ect is
  dangerous enough"; a missed gate is a time penalty; the map in the pause menu has NO "you are
  here". "that looks perfect ... Dakar was unrealistic and people didn't crash, that's not Dakar -
  keep it and have me test it". [old 689, 992-998]
- NAMES: one parody per real name, agreed before they ship. [old 985]
  (Fuller in NOTES.md: ONE PARODY PER REAL NAME.)

### Homes and garages

- ORDER OF HOMES: caravan, flat, terraced, semi, detached, mansion, castle. Rep 500, 700, 800, 900,
  1,000, castle 1,500: leave it, do NOT lower it. (His earlier wish: "we maybe need to scale the rep
  unlock level for houses as we balance".) [old 235, 548, 557, 577]
- PRICES: flat 9,500, terraced 18,000, semi 45,000, detached 65,000, mansion 165,000, castle
  400,000; half as deposit; a mortgage apart from the loan takes 25 % of each prize, the rest times
  1.2: "the prices are okay, and yeah, let's go with the mortgage". Every home is on sale: "like
  everything should be on sale". [old 338, 348]
- MOVING: "yes sell your old house when you buy a new one automatically. This should all be told to
  the player tho concisely when they buy their new house". It sells at the price you paid, with the
  mortgage taken out of it. [old 333]
- BEFORE BUYING: "it should let you view it before buying. And tell you how many cars and tyres it
  can fit". Money pages "should say mortgage and be clear how it works - maybe a warning pop up /
  same with loans please". [old 312, 366]
- HOUSE NUMBER: "Can we make your house number always the same as your race number". [old 354]
- LOOK: "a little bit logical and still look like your cars and tyres are chucked outside your
  house, with progressive improvements as the houses improve". Keep the flashes, the lifting
  spinning tyres, the headlights and exhaust: "perfect". From the detached house up, the tyre rack
  is a garage floor. [old 232-235, 255]
- PASSING CARS: caravan and flat often, terraced less, semi less again, detached least, mansion and
  castle none, "in area appropriate quality vehicles". Now and then a police car with lights and
  siren at the first three homes ("annoying but funny"). [old 83, 207, 211, 542]
- HOME STREETS: terrace with more green in front, cars and tyres off the road; semi visitors come in
  and go out, never lost or looping; a NEW car each visit; the mansion ring wide enough for a limo;
  every home checked for room for your cars AND traffic. [old 57]
- HOME CARDS: a new house and new sponsor offers each get their own card: "Maybe it should be on its
  own separate one, houses, and sponsors should be on their own separate one too". [old 13, 22]
- FEATURES OF A HOME are explained the first time you buy a home that has them. [old 25]
- PARKED CARS AT HOME: "use real cars for parked cars ... not the scrap car shells". [old 521]
- TROPHY ROOMS: "look good, they just don't have consistent shelves within their own room, keep it
  clear n consistent; not clear what room is for what house; they should look progressively
  fancier". Grotty in the caravan, better with each home. [old 560, 571]
- THE CASTLE explains how to race on its track the first time. [old 25]
- YOU SHOULD FEEL the place change with the quality of the house. [old 209]

### Screens, words and pictures

- SHOW FIRST: "show me all these things before they go in": pictures and his yes before anything new
  goes on a link. [old 229]
- FIT CHECK for every new feature first: ART, TECHNICAL and META (docs/GAME.md). [old 25]
- OUR MENU STYLE: BUTTONS ONLY, never swipe ("to keep in our menu style"). Reuse the menus' own look
  and the player's own car; no invented symbols: "It should show your car", "match our style, not
  make up a new one". "tied together, cohesive, use what's already there. That should always be
  happening when we make features". A new screen is checked in a picture BESIDE the one it borrows
  from, at a phone's sharpness. [old 32, 547, 590]
- NO NEW CAR PICKER: "we already have a car selection tool", "I don't think we need to build
  anything new there". CHANGE CAR before a race: left and right buttons that step through your cars
  in place; unfit ones greyed and crossed. SELL stays a list, with the car's picture beside its
  price. [old 30, 32]
- ALL PRE-RACE SCREENS: "better spacing n less clutter", "more concise no repeated information and
  condensed where possible", "People are gunna skip thru it so it needs to be in ya face - all of
  our pre race stuff ever should follow these rules too". A big headline goal, one short line,
  figures in gold on the right. [old 497]
- ONE CARD FOR ALL EVENTS: "Street races / highway runs need the same style of pre race screen as
  circuit events - all events should. Follow that pre event look where it shows you the limits in
  more info and clear weather conditions and grid size at the top and rivals details". [old 388,
  411]
- EVENT CARDS: extra detail only under MORE INFO, "so you can see how out paced you'll be / what you
  can upgrade to clearly"; the race behind stays visible where possible: "it's part of the vibe".
  "it can maybe show what tyres are on your car too / what's in your rack before you start a
  championship". [old 545, 570]
- PRE-RACE ADVICE: in red and very short, plus OVER LIMIT and CAN UPGRADE; advice only; NO weather
  pictures there, just text. [old 52, 59]
- THE REP AN EVENT OPENS AT always stands bottom right on its button, gold while short.
  [old 221-222]
- WORDS IN LESSONS: "Okay, sounds good. I say we don't want to not give them information, but we
  don't want to drown them in info either. So just clear, concise messages when needed, and goals
  and stuff on the beginning." Start shows all cards, goal first; RESTART and RETRY the goal card
  alone; RESET only voice and pop-up: "Make sure ards / advanced driving / learner stuff all clearly
  explains the mission goal at the start or at a restart / retry and reset only shows teacher /
  examiner / instructor pop ups / voice lines". "Say fail conditions clearly". [old 461, 509, 513]
- LESSON CAMERA: "You should only use the normal follow cam that we have everywhere else"; "Don't
  change zoom for lesson zoom is automatic already and changes with speed". Text boxes never move
  the camera: "We should only have the normal camera". [old 423, 425, 433]
- PRAISE: "good at criticising but not great at encouragement. It should be funny but clear as well.
  Keep it brief"; only when earned, none once passed. ARDS and advanced driving "should be more
  relax and funny"; teacher and examiner stay as they are. [old 479, 520]
- FAILING IN LESSONS: out of the area, a sign or a crash means start again: "quite locked down. It's
  training". [old 463]
- MPH picked shows 0-60 MPH and braking from 60. [old 541, 585]
- PAUSE BY ITSELF when the app is left: yes. [old 400]
- LOADING TIPS stay random. [old 655]
- HOME MENU: below the scene when upright, on the left when sideways. A strip at the top always
  shows money, rep and loan; the BANK is BARCLUNKS. [old 851, 852]
- SYMBOLS in place of lines of text where they can be (weather), more space around text. [old 570]
- ACCOLADES AND THE CABINET are one collection in two views: the cabinet is laid out as your house
  is, ACCOLADES shows as much as possible at once, tickets included. [old 507]
- TURNED DOWN: a concrete kerb lane, a flight through clouds, a sticker sample, a FRONT / BACK
  choice. [old 473, 609]

### Flying home

- ONE WORLD: the menu race and the home have the same time and weather; the fields must not fade or
  change in flight; a hotter or colder land builds up gradually ahead, field by field, like the
  highway. [old 56]
- "should use minimal blur or fading", "it should be smooth in function without that". The highway
  race is left and entered sideways over the fields; the weather must not pop on when the home
  arrives. [old 548, 554]

### Sound

- EVERY SOUND TO HIM FIRST, easy to play; no running ahead. [old 209, 1026-1027]
- HOME SOUNDS (approved plan): caravan birds, wind, a distant dog, muffled voices, cars "kind of
  loud", a RARE owl; flat distant traffic, a door, voices; terraced and semi birds, dog, mower by
  day, voices quieter; detached, mansion and castle no voices or traffic, but breeze, fountain,
  gravel, wind, crows, moat water, an owl EVERY night, now and then quiet ghosts at the castle.
  Crickets grow from home to home. "nothing ridiculous ever". [old 209]
- CAR AND POLICE SOUND at home comes ONLY from the real car passing ("not from the played sound").
  [old 11]
- WOOD SOUND of the bridges is final: 1 and 3 ("spot on now"). [old 310, 318]
- A SILENT IPHONE STILL PLAYS THE GAME (replaces 5 December). [old 533, 876]
- VOICE LINES: "Make sure all voice lines are in and have 2-3 variants for each cue". [old 514]
- IMPACTS have a hard start, no fade in; everything else fades quickly in and out. [old 855]

### Links, testing and working rules

- EXPLAIN BEFORE ASKING (2 January): "things need to be explained clearly to me before I approve them."
  Every yes/no question says what it is, what happens today, what changes, and any downside.
- TWO LINKS ONLY: "don't give me loads of links, just 2. One when the other stuff is in, and one for
  the AI." The AI link must not change what the normal link serves. Sent as plain tappable text.
  [old 321, 327]
- ITCH only after asking, every time. [old 194, 612, 1312, 1347]
- GITHUB by the routine without asking: the foreman's branch, every check green, then main. Push
  once a batch. [old 553, 612]
  (Fuller in NOTES.md: TO MAIN.)
- PC PACING: "not trying to run too many things on the PC at once when it's heavy tests": two slots,
  the third for finishing checks only. Before a link, events need only a brief check; the full tests
  run while he plays. [old 288, 530]
- ORDER OF WORK: "work in whatever order you see right"; small balance tweaks are fine. [old 294]
- CLEAN-UP (30 December): after every session, at least once a day, on the laptop AND the gaming PC:
  one true copy and one working copy on each, plus only what a running job uses. A merged and
  checked branch loses its working copy the same day; workers reuse working copies. [old 36]
- CONDENSING: in this file, the rules and the notes NO INFORMATION MAY BE LOST: shorter wording
  only, still there, discernible and human readable. Keep a dated full copy first, then check old
  against new entry by entry; if doubtful, leave it. [old 37]
- GAMING PC FILES that are not ours are never touched. [old 38]
- SPEED WORK must leave the driving identical. Global fixes only: no phone-dependent cap, no cheap
  far-away rivals. [old 64, 1273-1274]
- NOTION holds the game's tables and the guide; he edits there; nothing syncs by itself. On "pull
  the Notion changes" the foreman fetches, shows the exact difference, checks it, applies it and
  runs the tests. [old 608, 656]
- STORY MODE stays at what he approved; no new cars, tracks or championships without him. [old 599,
  631]
- BUILD FROM THE GROUND UP: "build it from the ground up so it looks right and works right as we
  go". [old 851]
- FIXES WITH SIDE EFFECTS: research; build if straightforward; if it affects anything else, ask him
  first and WAIT. [old 69]
- REMINDERS: "remind me to check them off in the future": the tick list in section C is brought up
  in status replies. [old 110]
- THE LAP RECORDER is a tool for us, never part of the game. [old 101]
- WORKERS: 5 or more at once are allowed. [old 611]

## E. Open work

### AI and driving (ON HOLD on any link until its tools are done)

- THE ORDER HE SET (30 December): (1) the race code measured and made quicker, which also makes it
  clearer; (2) a chicane-only test: a few cars, set gaps, only those seconds, with full races as the
  last check; (3) crash replays: what each car did just before; (4) a settings search overnight. On
  hold with it: tyre choice, chicanes, the rest of the gap to his laps. (1) has begun and is merged
  ("you can start working on the race code, yes"); results had to stay identical. (n62) [old 27, 45]
- SECOND STEP OF (1): messy code that is heavy and does not help the driving may be improved too:
  its own list, each item raced before and after. [old 27]
- TOOLS READY for (2) and (3): exact crash replay, 7 of 7 crashes; section tests 38 to 50 times
  faster than races. (n64) [old 34, 47]
- FIRST-CORNER CARE NEVER ENDS on 38 of 91 lap tracks, because corner 3's exit lies past half a lap.
  The fix is built but NOT merged: at Croughed Club (dry and wet, SEMI-PRO and VETERAN, 10 paired
  races) lap times were the same but cars spent 9 to 16 s MORE off the road a race in all four. So
  the care stays on all race there. The suspected 0.70 braking number is innocent (0.47 % of
  decisions, and crashes do not follow it). (?opencare; worker/n65-careend e72327cca) [old 47]
- FIRST CORNERS AND COLD TYRES are on the AI link. Owner, 30 December: "I believe it was better. AI
  behaved well, they were quick. There was less crashes, especially on first corners." His races
  there were tests with crashes of his own, so not a sample. Measured on his own Croughed pack
  (powerful older cars, VETERAN and EXPERT, 5 C, 10 paired races): cars off in the first 25 s 11.6
  without, 11.8 with, so no change; touches 153 to 116. The clear gain was on a calmer mixed field.
  Why cars go off there: 40 % pushed, 17 % understeer going in, 9 % late braking, 1 of 116 power.
  LEFT: that pack's pushes; single-seaters on cold tyres at the Redbull Ring (the same two corners
  every lap, 78 to 141 offs a race). Before that he had said the first corner was "still a bit of a
  disaster"; his two Croughed races had 15 and 17 cars off at corner 1 on a 2 C track. (?opencare
  ?coldplan; docs/specs/ai-tuning.md) [old 23, 54, 199]
- STORY GETS THE AI SET once the tyre choice is in and he has seen how much quicker Story rivals
  get. [old 54]
- LINKED BENDS (on the AI link): SEMI-PRO and up take the quicker line when the road is clear and
  change to it gently, well before a corner. 76 dry pairs of races on four tracks: field lap 1.06 s
  quicker (+-0.18), first five 1.71 s (+-0.16), crashes -1.3 (+-1.7), cars off no more, overtakes
  level. 20 rain pairs (Thruston, Oulton): field lap 1.33 s quicker (+-0.34), cars off -2.1 (+-0.7),
  overtakes 13 of 152 fewer (+-7). NEXT after his test: rivals judge where the cars round them WILL
  be at the next corner, then the handbrake. LATER, his idea: know the whole road and take the
  quickest way from where the car is, by rank. (?linkedbends ?linkedhand; n54) [old 15, 19, 20, 201]
- GAP TEST (a rival attacks only into a lane with no car in it): measured on four tracks, 96 races a
  setting, NOT on: crashes a little down, laps 0.35 s quicker, none of it clear, and Snotterton had
  1.6 more cars off to corner 2. He had said it "seems pretty good", and that "a bit slower" is
  accepted but "significantly slower" is not. Kept. (?gaptest; keep/gaptest 4fbe4142b) [old 7, 20,
  67, 200]
- WHY STRAIGHT CHICANES MADE MORE CRASHES (found 31 December; n71, measured, nothing on a link):
  a rival chose the straight line, then dropped it in the MIDDLE of the chicane because another car
  came near; its limits jumped back to the road's, it braked and slid off. Seen in the replays of
  lonely crashes, the largest group (8 of 20). Six paired races at Oulton International: 115
  incidents with it, 78 without; the first five 3.4 s a lap quicker; 231 passes against 175. With
  set gaps it pays alone (0.5 to 2 s a pass) and at 1.5 s, and not from 0.7 s down.
  RESULT of the new rule (n71 part 2, 10 paired races a track): Oulton International, the extra
  crashes are gone (75.6 a race, -0.1 +-5.9; the old way +33.5 +-9.2), field's best lap 2.3 s and the first
  five's 2.8 s quicker, overtakes level. Thruston: no gain, big hits +4.2 +-2.1. Next: Castle Kum,
  Dongington, and straightening only where it saves time; then ask him about the AI link. (n73)
  PART 3 (31 December, 13:00; 10 paired races a track, 3 laps, straight only where it saves 0.5 s):
  Oulton crashes -2.2 +-6.9, field's lap -2.7 s; Dongington +0.8 +-5.0, -2.0 s; Thruston: as off;
  CASTLE KUM +24.9 +-7.8 crashes a race, lap -1.2 s: a fast swap from side to side at 600 to 700 m
  that the cars cannot make at 41 m/s though the plan says so. Not for a link until that is
  understood: how quickly a car can change sides, put into the plan speed. (worker/n73-cutonce)
  BEING TRIED on a branch, off every link: decide once before the chicane, only with no car within
  about 1.5 s, and keep to it. (worker/n71-aicauses: do NOT merge whole, only its tools)
- THE OPENING LAP on his Croughed pack: 3.3 cars a race pushed off in the first 25 s (12 races). 17
  replayed: slow rubs in a tight pack, always with a third car within 4 m, and half of them the
  knock-on of an earlier touch. Everyone had seen the other car. No change proposed: it is racing.
  (n71)
- STRAIGHT CHICANES AND FASTER RANKS: built, off. Alone at Oulton International EXPERT gained 3.0 s,
  PRO 1.6, SEMI-PRO 0.7 a lap; in 10 full races crashes rose from 57 to 70, touches rose and laps
  were no quicker. Higher corner pace by rank at Croughed was 1.7 s a lap SLOWER in a pack. One more
  try (clear road only, warm tyres, 4 laps; 15 C 5 races, 2 C 3 races): crashes +48 and +29 a race,
  though the first five lapped 1.9 and 1.3 s quicker. The cause of the extra crashes is not known;
  the edge rules were not it (6 crashes looked at). (?linecut ?rankgain; n54) [old 26]
- THE GAP TO HIS LAPS (30 December): the best rival is 3.2 s slower at Oulton International (16 C),
  0.3 s slower at Snotterton 100, and 8 s quicker at Snotterton, where his tyres were 30 to 44 %
  worn. 14 to 19 % of his laps are driven with the car's middle past the road edge. Two Oulton
  corners (1,094 to 1,154 m and 1,355 to 1,415 m) hold 3.2 s: later braking, and a cut over the
  grass. His laps, all on pre-spun tyres: Oulton International, Porch 911 992, 76.19 then 72.93 (16
  C); Snotterton, Civvic FK8, 97.16 (28 C); Snotterton 100 in a 20-car race, Ordi RS4 on
  semi-slicks, 35.28 (8 C). To do: compare an EXPERT alone in the same car, levels, tyre and
  temperature. [old 26, 65]
- RIVALS' TYRE CHOICE (on hold): he laps Croughed Club in 33.9 s, the best rival 36.7 (37.5 in the
  same car). Cause found: rivals judge a tyre by the TRACK's temperature, so nobody ever picks
  semi-slicks (they work from 75 to 120 C), not even at 25 C, though tyres reach 56 to 103 C in a
  race. (?aityrewarm; n56) [old 24]
- PACK STYLES at the new steps: NERVOUS, CLEAN and QUICK were not measured again as built. DIRTY +3
  costs the player about £239 in repairs against £105 a race (12 races, very spread, not certain).
  (?packstyle b73bfc9a5) [old 276, 277]
- RANKS CLOSE AT THE TOP: on REAL, PRO, VETERAN and EXPERT are near each other (35 % overlap of pro
  and veteran at Brands), and semi-pros leave the road a lot there (4 of 12 had no clean lap). The
  study's advice was to leave the ranks alone. 40 % of drivers come out a rank or more below the one
  dealt, but the lap follows the dealt rank. [old 282, 284]
- EXPERT AGAINST HIM at Croughed in the Evo 9: his best is 64.4 s; before the linked bends EXPERT
  did 70.7, VETERAN 72.3, PRO 74.0, SEMI-PRO 76.5, AMATEUR 79.4, ROOKIE 95. Half of the 6.4 s is the
  first corner complex, which he takes flat at 105 to 112 km/h where EXPERT brakes to 64; 0.7 and
  1.15 s more at the last two corners. EXPERT brakes for 22 % of the lap, he for 4 %. [old 346]
- WHOLE RACES with the first-corner behaviour, rallycross and other classes were not checked. Two
  old test tools fail when they start (startcheck, gridcheck). (?firstcorner) [old 270]
- RIVALS ON ICE AND SNOW: still a little slow and too careful; they should be aware of ice on the
  corner they take, and how far ahead they judge grip should follow skill, so weaker drivers make
  natural mistakes. CHANGE WHAT IS THERE, nothing new on top. Measured with one car on one track:
  planning with 35 % more grip is 4.3 % quicker on snow (115.7 to 110.7 s) and never leaves the
  road; on ice 7.2 % quicker (184.8 to 171.5 s) but 4 s off the road instead of 0.5. It coasts 19 %
  of a snow lap and 39 % of an ice lap. LEFT: more cars, 4x4s and winter tyres, then a plan to him.
  (docs/specs/ai-ice-snow.md, tools/scratch/_aislip.mjs) [old 492, 500, 506]
- CARS LEAVING THE PITS: rivals should ease off earlier for them. At Castle Kum they brake only
  about 22 m behind. Needs its own switch. [old 493]
- PEMBREEZY: a crowd bank stood on the road at 396 to 417 m (up to 2.2 m high) and was set back
  (?pembank). Before that every rank arrived 8 to 17 km/h too fast at the left bend and ran 8 to 22
  m wide, 9.4 s against his 6.6. Its tarmac and rallycross runs off the road, and Dongington's, are
  the first case for the next AI round. (check: may be done) [old 342, 383, 729, 1233-1240]
- WIDE LINE follow-ups (on both links): F1 cars still leave the road at the Sillystone kink, cause
  not found (cars carry 7 to 20 km/h over plan into the apex; F1 12 to 10 of 40, F2 8 to 11); 23 %
  more off-road in the wet, not explained; the Shelsley hill climb was 3.3 to 3.6 % slower.
  (?wideline; docs/specs/ai-tuning.md) [old 442, 672, 682]
- SLIDE HOLD (yes on 20 December): skilled drivers hold a small slide on dry tarmac, and save the
  front in the middle of a corner with a light brake and less throttle. Measure dry and wet apart:
  on wet tarmac it once made three times the offs. [old 675]
- NEXT AI ROUND, older asks: too slow through sharp corners; braking or steering on straights at
  nothing; overshooting sharp hairpins; "AI seem to really struggle staying on the road on the
  hairpins / don't brake appropriately" (Spikes Peak); beached cars at Ste Devote; SUV incidents;
  Estonia's 50 to 80 m bends, where the pro runs 18 m wide. Steps G and H of that plan were left.
  (check: partly done) [old 719, 1265-1267, 1269-1271, 1277-1291]
- STEERING THAT WOBBLES: cause known. The aim looks 2 to 3 times too far ahead at speed, so the car
  swings about every 1.4 s. A fix made one car smoother and faster, but fields worse (off-road 141
  to 442), because the speeds are tuned round the wobble. Approved plan: (1) the steering fix, (2)
  corner speeds set again by skill and aggression, (3) the causes at Pembreezy and of first-corner
  pile-ups, (4) every track type measured. (worker/aisteer 538453a4) [old 729]
- DRIFT EVENTS: rivals in ordinary events should not drift beside a car that grips; plan first. The
  use of the handbrake and later drifting belongs here too. [old 699, 813]
- AI READING OPEN GROUND (sand, dips, rocks at speed): "kinda 3, but I thought we had a system for
  this already - check first, talk to me". One try at reading dips had no effect. [old 673, 689]
- PRO PACE ON GRAVEL: the plan sits at the tyre's limit (the Dakar salt lake's bends planned at 1.18
  g). Setting the corner factor again would help; his call. [old 718]
- STILL WITHOUT A PASS from his list of 21 November (check: may be done): a reset after which the
  car sometimes cannot pull away; rivals that wait behind traffic; traffic that dodges racers
  gently, by skill. [old 761-765, 781-784]
- RIVALS PICK THEIR TYRES, his first words (20 December): "it should be based on what tyres the AI
  are using - tyre choice goes with track; more premium tyres can be randomly applied to the field,
  so some racers can afford them, some can't; driver skill doesn't come into it, but maybe a higher
  chance higher-skilled drivers picked wets on a wet day". [old 674]
- PEMBREEZY AND DONGINGTON, his first words: "still looks like on tarmac Pembreezy too many drivers
  come off the track - maybe this should be saved for the ai rework / tune as they seem to go off to
  regularly / pile up on first corner"; "that the same on dongington ect". [old 1233-1236]
- ALSO FROM 21 NOVEMBER: check Pembreezy's line for kinks, queuing and braking on straights; fast
  cars in big packs on tight first corners crash too much. [old 776-780, 785-788]
- DRIVER MIX PER EVENT: each Story event deals its own mix; the share of the way to the chosen
  difficulty at rep 100 is 0.1 today, 0.3 was offered. He picks the values. (?eventmix ?eventramp;
  check: may be done) [old 620]

### Highway, traffic and police

- EMERGENCY SERVICES: ambulances (very quick, weaving) and fire engines (slower, push through) at
  random. Traffic makes way as it does for police. Faults read in the code: a car with police behind
  and no room on its left does not ease off; in the nearside lane with under 2 m of hard shoulder it
  cannot move and does not slow; it looks a fixed 90 m back; it stops moving over once the police
  car is alongside; oncoming cars on a two-way road never react. ROADWORKS with signs go with it.
  Neither is built. Plan to him first; after the houses. [old 505, 548, 600, 651, 1314]
- PROCESSIONS: one party a run, maybe two. Overtaking is fine, no rep lost. FUNERAL: a hearse and
  black cars, slow and steady. WEDDING: a parody white vintage LIMO (a normal car you can buy, in
  wedding dress when it leads) and a train of one-colour cars, fast, random lane changes, towing
  small things on strings that become debris. Followers copy their leader. One convoy system for
  all; later a classic rally, police escort, transporters. [old 621]
- THE LIMO: picture first. It circles the mansion roundabout now and then, "you can barely hear it",
  and leaves; the same car later leads the weddings. No limo exists yet. [old 84, 209, 212]
- THE COPPER TALKS: the first time you are pulled over, a box says what the cop says, in ANOTHER
  voice; every later arrest has its own box, "You busted, punk" or the like, a few versions. Voice
  samples and a picture to him first. [old 503]
- A TICKET when you are busted says why you were pulled over; every one goes to ACCOLADES and the
  trophy cabinet. The wall ticket "looks much better"; "can highway speed camera speeding fines also
  be shown on your wall? Perhaps included in the police tickets count": both count. (?ticketlog,
  built and on the link; the picture of the single ticket: check, may be done) [old 504, 531]
- BUSTED RESULTS PAGE said P1 YOU, and REP -3 when rep was already 0. (check: may be done with the
  tickets) [old 555]
- STREET RACES at 400 rep: the step up in rivals, traffic, litter and length. Measure first, figures
  to him before any change. [old 600, 605]
- LORRIES on the road: 3.8 or 5.1 % seen by a dial, 2.9 % before; he picks 3 or 5 %. The 15 pictures
  of road layouts are done. (?hwlorries) [old 693, 695]
- SOLO ENDLESS HIGHWAY has no start at all, by design: ask what it should do. [old 695]
- STOCKHOLM: petrol stations and garages stand across single-lane roads (an old fault, his pictures
  of 24 December). Next free slot. [old 1296]
- FARTMOOR: a highway theme, a super country lane with crossroads and traffic. [old 1241]
- STILL OPEN from 23 December: traffic at 300 %. (his queue, plan each first) [old 1314]
- THE MENU RACE on the highway stood still once, and a car broke down to an impossible state (NaN)
  once in the menu check: watch for both. [old 1360, 1362]
- STOCKHOLM HAS ALMOST NO EXITS: an exit needs a clear 660 m and the city plan rarely leaves one.
  Left for the owner. (roundup of 24 December; check: may be done)

### Story, events and money

- PLAN ONLY: copy a Story event into Test mode, "much later, because that seems like a big job".
  [old 86, 301]
- CLOSING THE GAME ON THE RESULTS: being built, the same results wait for you. (?resultskept, n67)
  [old 32]
- CLOSING THE GAME MID-RACE: built (?midrace, n72), waiting for his picture: opening Story after it
  shows RACE LEFT with the repairs and fines so far, TOTAL, ACCEPT; no place, no prize. The pause
  menu's EXIT and RESTART still bill nothing: his answer is needed (n72 table).
- DRIFT IN STORY (BACK END OUT, TURNING JAPANESE): not built, and more than wiring. The qualifying
  ends on its own sheet with no Story result, no ACCEPT and no place; the rivals are Drift Pro
  builds, not fair against a stock road car; there is no drift cup. Drift points in the results wait
  for it. [old 133, 650]
- UPGRADED RIVALS in street races and every championship, by your build and rep, also to even out
  classes. Folk races have no upgraded front runners outside ?rivalmix2. Measure first, figures to
  him. (docs/specs/story-events-table.md section 9) [old 639, 648]
- BALANCE KNOWN TO BE OFF: BUMPER TO BUMPER is still easy; DEPUTY HEAD DASH 0 wins in 36 (two rivals
  3 to 5 s a lap quicker); PASTA AND PADDOCKS got worse (16 to 24 %) under the one rule, so it stays
  as it was; BIG BADGE BRAWL is won 12 of 12 by a GTR R34 at ENGINE 8; more touches in CHEAP HATCH,
  CLUB CROSS and BUMPER. [old 340, 417, 490]
- CAR LIMITS, for later: real races for the finishing gap, solo laps for the other 3 events, the
  estate 4x4's figure 5 % too quick, classes that do not suit, and POCKET ROCKET CUP's gap of 5.7
  that became 6.0 % with own limits. He accepts BIG BADGE BRAWL 2.9 % and CHEAP HATCH CUP 4.4 %: no
  more tuning. (n46) [old 96]
- FAIRER UPGRADES (on the normal link): rivals' target is the middle car + 1 level a part up to rep
  100, 2 at 200, 3 at 400, 4 at 600, open from 750; no car more than 2 above that over its own
  stock; folk races limited too. The EVEN PACE button is out ("We don't want it"). "It sounds good".
  He also said "suggest away, show me" about cars that do not suit their class. (?ownlimits) [old 8,
  73]
- STAGE EVENTS IN STORY: each driver's own mix, rival spec and career feel, a fixed grid slot for
  hill and rally. (check: mostly done since) [old 620, 623]
- CHAMPIONSHIPS still to come: the five fully modified banger ones, NOT without him
  (docs/specs/circuit-championships.md); top races of about 8 minutes; trophies for the 15 new ones;
  F1, GT, BTCC, WRC, Dakar, SST and rallycross as events, mostly RULES now since the tracks and cars
  exist. Names agreed first. [old 599, 619, 647, 844, 984-1009]
- STOCK CAR OVAL EVENTS early in the career beside grass track; MICKY TOMSON pays on them. (check:
  may be done with ?moreevents) [old 622]
- MORE EVENTS: "Maybe we need more still": offer a second list. Also his wish for more events by
  engine size and level: "a little slow to climb rep / not enough street races / grass track / stock
  car events to pick from, maybe some more events for different engine sizes / upgrade levels".
  Twelve small events, a step at rep 50 and 5 street races were built from it. [old 539, 584]
- HOW FAST HOMES COME: 161 races, always 3rd, reach the homes after 22, 30, 35, 40 and 45 events at
  rep 500 to 1,000. Kept as it is, but part of every rep balance pass. [old 557, 558]
- WALKTHROUGH, SLOWER: "a bit overwhelming with the quantity of things". He agreed to the plan
  ("Yeah, cool"). Found: 14 cards before a new player can drive, 4 to 6 before each later lesson, 6
  on the first highway run, and its first one is WRONG for Story (it says endless road; the run is 5
  km with a finish). Next: first cards as pictures to him. [old 562, 564, 565]
- FIRST CRASH should explain RESET and RESTART, that crashing costs money and that RESET mends the
  car but the cost stays. Measured for a £700 banger: light knock £5, proper crash £25, a wreck
  £170. [old 564]
- FIRST-TIME INTROS: every new kind of event is explained thoroughly the first time; Story missions
  say what and why. [old 720]
- TRACK DAYS: tapping the ROAD at home opens them, also the TOP row of EVENTS. They feel like Test
  mode with your Story cars: a setup page with live weather, SOLO (ghosts optional) or OPEN TRACK
  (rolling start, endless; a car pits after about 3 laps and a new one joins; no result); a price
  per track and its TRACK DAY BADGE, also shown in Test mode. Tapping the TYRE RACK opens it.
  (partly built: check the price, the badge and the road tap) [old 625]
- NOT STARTED WITHOUT HIM: track day fuel. [old 599]
- DAMAGE WORDS: cars held only by fines should say FINES UNPAID / PAY; highway runs, street races
  and between rounds should offer the other car too. (check: may be done) [old 493, 496, 568]
- EVENT CARDS: what an event needs, shown before you go down that path; the car can be changed
  there. Not finished for every kind: the swap on the card for street races. (check: may be done
  with ?onecard) [old 568, 852]
- INSURANCE: after the repair bill; the BANK splits into BANK and INSURANCE, with quotes through GO
  COMPARED. (NOTES, INSURANCE) [old 666]
- REPAIR BILL BY PART: after a Story race the bill pops up in the garage, a price for each missing
  or broken part. The results already list each crash. (check: may be enough) [old 1058-1059]
- STREET RACE MONEY as first agreed: an entry fee by progress, a pot (20 cars: the winner most, the
  next 3 most of the rest, a little to 5th; 10 cars: top 3; 5 cars: winner takes all); BUSTED 3
  TIMES IN ONE STREET RACE = the car impounded, a release fee. (check: the impounding is not seen as
  built) [old 1096-1100, 1190]
- PRIZES DOWN THE PLACES: money to the top half (10 of 20, 5 of 10), most to 1st: "that kind of flow
  makes sense". The field leans strong or weak at random each time; toughness is NOT shown before
  entry. [old 1127-1133, 1186-1189]
- BUYING, still not built from the agreed plan: PINKCAR, RACECARS INDIRECT, CAR & CLAPPED, AUTO
  TRAITOR, FACEPLANT MARKETPLACE, SCUMTREE, CASH 4 CLUNKERS, PINCH; resale at COPOUT, BODGE CAR
  AUCTIONS and WE BUY ANY BANGER; auctions that run in the background with or without a reserve; a
  swipe look for FLOGGER (his later rule: buttons, never swipe). Each place has its own flavour:
  some fib a little, some are dear but honest, some now and then turn up a gem. BUY & FIT can offer
  to "buy what you last tested". Race cars are always listed but out of reach early. [old 1110-1113,
  1137-1143, 1162-1185]
- FLOGGER, second step: several cars of one model, no limit, SELL, TEST DRIVE, own cars in the
  garage; the money cell clips £50,000 on a narrow phone. (check: most of it is on the link)
  [old 660, 661]
- DEALERS: approved used cars of their own make at all four main dealers and a new Coarsa 1.2 Turbo
  ("reflected in price / quality"), because VAXHAUL and CITRONE had nothing new to sell. (check: may
  be done) [old 541, 548, 1153-1155]
- THE RIVAL: never a person, only a fully blacked-out car; no other car anywhere is ever that black.
  It draws up close, a speech bubble jeers, then it speeds off and drives perfectly. It appears ONLY
  on the drives between your home and the events, not in races. [old 849, 852]
- THE DRIVE-OUT: tap the exit arrow and the car drives by country lanes onto an endless highway
  while you pick an event, then takes the exit to the event's gates; later a lorry carries the race
  car; AI drives, following your taps. [old 683, 847]
- STORY'S STAGES still ahead: seats by rep or buying the car for top classes; majors in their
  season; rep gates for higher tiers; the end of the story. Dealers look down on you at low rep
  ("you can't afford this", "not good enough / the field is full"). [old 847, 850, 852]
- SEASONAL EVENTS: some run only in their real season on the UK clock (Pikes Peak in June, Turini in
  January, ice in winter); a calendar shows when. [old 853]
- LICENCE EVENTS: a crash or RESET fails one, a restart is free (a fee only the first time). Several
  road-car championships open at once by power, low to high; at first you can only afford one.
  (check: mostly built since) [old 1077-1095]
- 5 CARS AT LEAST for every race class that you can reach by upgrading a road car: "when we're done
  with the cars and we think we're getting close to starting story mode ... check that upgraded
  cars, road cars, there's enough that you can pick ... 5 at least, that you could upgrade and fit
  most of the race classes. So story mode can work. You can buy cars and upgrade and bring your car
  up to a few different race specs, or buy a new car and do the same ... make sure that when we do
  story mode and have races and events in there, that it's clear what a car requires for it. Before
  entering, and it won't let you race if you don't have a suitable car selected, i.e. in your garage
  chosen." A tool that lists the gaps is still to be made. [old 845-846]
- CHALLENGES, not built: street offers opened by a beaten rank, and rivals with looks of their own.
  An event's regular rivals are open too. [old 446, 517]
- BUYING, his words: "new prices too, depending on how a player buys the car; both options will be
  possible in story"; "a few places you can buy vehicles, like motorsport community selling forums
  in real life, and dealerships etc." [old 1140-1141, 1162-1166]
- A LOAN PAST ITS TERM: first a warning, then the car is taken. Not built on 24 December. (roundup;
  check: may be done)
- THE PURCHASE CELEBRATION on Flogger (the car lifts, confetti, the money rolls, it parks on your
  pitch) is built and held back until it is polished; it is on no link. (?buyparty) (roundup)

### Sponsors

- CHECK IN A REAL RACE: no real race has been driven to RESULTS with a deal yet; the paying was
  tested by code. Page checks of RESTART, RETRY and closing on RESULTS were on the list too.
  (?deals) [old 285, 629]
- NOTION: a page under "Deals by type" holds the trust numbers: bring it in line. [old 325]
- HELD MAKERS AND GAPS: 36 of 67 makers have no car that Flogger can sell; nothing new for sponsors
  from 1,000 to 1,350 rep; the 8-minute bonus fits only long highway runs, as Story rounds last
  about 3.5 min; no oval event; ARTHUR DALLY, HONEST RON and DODGY DAVE have no deal for "off their
  cars"; show deals pay drift only (drifts, jumps and overtakes were agreed); GOOD YEAH, GULP and
  MARTEENY lost their classic car bonus. (check: may be done) [old 194, 376]
- FROM THE AGREED DESIGN, still later: championship and podium bonus, works bonus from car makers,
  deals that need a clean finish (GO COMPARED), a show (MOANSTER) or street races (dodgy dealers).
  (docs/specs/sponsor-deals.md) [old 630]
- SPONSOR LIVERIES: full schemes in a sponsor's colours, offered by a signed sponsor, a pay bonus
  for running one, unlocked in Test mode too. [old 630, 662]
- BOARDS PASS: where sponsor boards stand on every kind of level: tyre brands at circuits, fuel at
  the highway, local dealers on rally stages; spacing and angles. [old 663]
- HOW MANY DEALS AT ONCE: the notes say both 3 and one per sticker spot (6 spots). Check which the
  game uses. [old 194]

### Cars and classes

- NOT WITHOUT HIM: no more new cars until he has seen the ones on the link. [old 598]
- CARS PER MAKER, list agreed ("Yes car list ok"), still to build in this order: JAGWAR XJ220,
  F-Type; LOTUSS Exige; ASTON MARTYR Vantage GT3; TESLUR Model S Plaid, Model 3, first Roadster;
  BENTLEE Continental GT3, 1920s Blower; ALPHA ROMEO Giulia Quadrifoglio, 147 GTA, 4C; SCATERHAM
  Seven 620R; AERIAL Nomad, Atom V8; BAK Mono R; LARDER Niva 4x4; SARB 9-3 Viggen, 96 rally car;
  TRABUNT 601 rally car. Then other makers still on one (El Torro ...) up to two or more, list to
  him first. Tractors, buses, lorries, monster trucks and F1 teams stay at one. [old 599, 633, 634]
- PORSCHES (batch 19): road cars and a one-make cup. [old 653, 1314]
- "missing loads other than some specific things, so gap fill": his words on cars. Drift needs more
  tracks and cars. [old 610, 611]
- THIN CLASSES: 20 thin classes, 8 of them one-make, by the roster; first count what the player
  really gets, then batches from 18 on, names to him. [old 685]
- RALLY CARS AS UPGRADES: steps 4 to 6 of the upgrade plan: race targets (Saxo VTR to Saxo Max
  first), gates and rival levels per series, and road versions of the rally cars in batches 3 and 4.
  "you can't enter Sax Max Championship in story mode until you've upgraded your car ... max out
  bodywork ... because that would cover strength and weight". (docs/specs/upgrades.md) [old 873-874,
  1032-1041, 1042-1051]
- BODY AND AERO: BODY upgrades should also improve downforce and drag. To plan: how much, which
  cars, the look (splitters, wings). [old 1070-1072]
- WITH THE UPGRADES: coloured springs and dampers; the Naffcar's air brakes and flaps; suspension
  TRAVEL as a stat. [old 1063-1064, 1067-1069]
- RIVALS THAT VARY IN TEST: an AI UPGRADES on/off switch comes back with the series specs.
  [old 755-760]
- THE RUST LOOK (QUALITY 1 to 4): "pretty good ... maybe we can work on that later". [old 745-747]
- REAR PARTS OFF: springs, arms, axles and prop shafts can be thrown like the front ones; check
  every vehicle. [old 664]
- PIT STOPS FOR EVERY CAR: check that every class with pit stops can stop, refuel and change tyres;
  fix what fails; no rule change. [old 665]
- CARS STILL WANTED from the November list (check: many exist now): lorries with cargo,
  transporters, Dakar support trucks, a monster truck, Land and Range Rovers, more Group B, the
  TS010 and the Rebellion, a 911 GT3 R, a school bus, a double decker, electric cars, the Hoonigan
  pink Porsche. "Don't build new cars until that's settled": each car's pictures, rolls and damage
  checked first. [old 956-964]
- CAR NUMBERS: the garage's saved figures were a little out of date for the Formula Won (347 km/h
  and 2.8 s saved, 349 and 2.9 measured). [old 969-971, 1361-1362]
- CHEAP CARS for DYEHATSU, LUNCHIA, LARDER, CHEVVY, TESLUR, JAGWAR and LOTUSS: a list to him before
  any are made. (roundup; his later word, in section D: no cheap cars forced on Teslur or Lotuss)
- THE MANUAL GEARBOX is written but nothing turns it on: the E and Q keys do nothing. Every car is
  an automatic. (roundup)

### Tyres and weather

- FIVE FAILING TYRE CHECKS, SOLVED: burnout and drift times of the rear-wheel hatch, the muscle car, the F1
  and the Naffcar; the tyres heat faster than the check allows. Looked into on 31 December: they
  fail since 2 November (b6db35670), when a spinning wheel began to heat its tyre as a locked one
  does, which he asked for and passed; the check's limits are from October. ANSWERED
  31 December: wheelspin heats a quarter less, F1 about 20 s and hatch about 30 s; on the link, new
  limits in the check. (?spinease; n70; tools/scratch/_n70heat.mjs) [old 87,
  33, 971-973]
- WHEELSPIN BANDS of the tyre check: never widen them again; report a car that fails with its
  numbers. Under +1.5 C no spin; under +8 C a little; over it a real spin. The line lies between the
  Ibiza (28.0 m of slip) and the Saxo VTR (30.6 m). Better later: judge by the slip, not the heat.
  [old 1224-1232]
- RIVALS PICK TYRES in every class: see the AI part. A plan existed with a price budget dealt per
  car. [old 674]
- NOT DONE for the warmer in Story: see the questions in C. [old 515]
- HEAVY RAIN ON A TABLET is a third as thick as on a phone: the count stops at 140 drops and 36
  splashes on every screen. The same look on an 1180 x 820 tablet needs about 410 drops and 105
  splashes, with the phone's own count kept as it is. Measured on 25 December, not changed.
  (src/render/rain.ts) (roundup)

### Tracks

- CASTLE CARS: real, solid cars parked at the castle track, never where a track runs. (n63) [old 31,
  45]
- CASTLE, STAGE THREE: from the home pick a car, hit RACE and drive with NO loading screen. [old 25,
  75]
- CASTLE TRACK, not checked: the night look, the phone, wet and snow on the run-off, races on track
  B after its approaches were made straight, a lap with a touched post that must not count. The
  gravel's night, rain and snow looks were not looked at either. [old 10, 269]
- GAP FRAMES at Knobhill and Sillystone, and the castle opening's first seconds: small known faults.
  Looked into on 31 December from the phone reports: 0.07 % and 0.04 % of the driving frames, one or
  two missed screen refreshes each. Picture uploads and sound are ruled out; no cause of ours was
  found. The castle's slow first seconds are the flight painting its fields, not the cars (250 cars
  add under 0.1 s on the PC). The HOME screens: 480 to 715 such frames an hour against 20 to 180
  in racing, but that is from the builds of 27 and 28 December; the newer builds have only about 2
  minutes of home time in the reports, too little to judge. On the old builds the worst moment was
  the half second after a tap (n69), and a wet home was about 1.5 times a dry one. Measure again
  from the phone reports once he has spent 10 minutes at home on the present link. (n70)
  [old 33]
- HAIRUNA PASS before a link: the van (8.3 m) and the AE86 (4.7 m) ran wide where the rail stands at
  2.1 m. Its width of 6.5 m is a guess. (check: it went on the link on 26 December as a solo run)
  [old 595, 598]
- MORE SHORT HILL CLIMBS: two or three more British ones of about 1 km. Four were built since; more
  only with him. His wish: more on road, later harder and longer ones. [old 599, 610, 637, 721]
- EXTREME OFF-ROAD HILL CLIMBS: "quite extreme gradients, need extreme cars and tyres". Decided: ONE
  steep test hill first, watch how the AI copes, no tipping backwards. Nothing built.
  (docs/specs/offroad-climbs.md) [old 599, 610, 612, 615]
- STILL TO BUILD: Interlagos, Red Bull Ring, Zandvoort, Imola, Montreal, Singapore at night;
  Mondello Park; the Isle of Man in stages; Portimao; the Nurburgring GP loop with its pits; the
  Bugatti circuit at Le Manky; the pits, roads, buildings and stands of the Nordschlep and Le Manky
  in full. (check: some exist now) [old 685, 906, 941, 1246-1247]
- DEMOLITION DERBY: "Demolition derby levels classic tarmac circle - and we can reuse stock car
  tracks ect for that too". UK style: laps, reversing, damage points; out when it cannot move for
  about 10 s, the engine is dead or two wheels are lost; LAST CAR STANDING, MOST POINTS, LAPS +
  POINTS. [old 685, 977-980]
- STADIUM TRUCKS: his answers to the plan's questions, two new street layouts (Long Beech, Adelaid)
  and two trucks. "keep it simple 5-10 tracks and a couple different trucks with different specs".
  (docs/specs/sst.md) [old 999-1004]
- HEAD-TO-HEADBUTT: 1 against 1 heats, best of three, and a 4-car race round the whole path. Agree
  the mode with him first. [old 1005-1008]
- DUBIOUS AUTODROME: a possible extra. [old 989]
- DAKAR CO-DRIVER: general phrases, not pace notes ("you're going off course, mind that"), same
  voice. [old 667]
- DAKAR MAP AND COMPASS: a pixel-art map like a book in the pause menu, with landmarks only, from
  the same seed as the stage; a small compass on screen. (check: the compass exists) [old 680,
  992-998]
- LOOSE OBJECTS THAT START ON A SLOPE: 226 stand on ground steeper than their grip and were left
  still. [old 701]
- MARKS FROM REAL RUNS: laid tyre marks with accidents, offs and cut corners. (?linevary passed most
  of it; dakar-1 was 4.2 % off) [old 693, 700]
- LITTER ON RACE TRACKS: very light, from props we have. To discuss. [old 951]
- BRANDS SNATCH: kerbs on the closed GP loop ("Not yet"). [old 1245]
- SMALL FAULTS: Killder's 6 loose objects that move at load; the joker's cost is never set (always 5
  s); thick mud keeps its white edge lines; a rallycross race with two jokers gets stuck on lap 3
  with no +30 s penalty; two kinds of ground and car shapes in the code should be one.
  [old 1257-1263]
- MORE HILL CLIMBS AND TIME ATTACKS, after the rallycross tracks; talk to him about trucks and a
  Dakar car once the tracks are done. [old 953-954, 1010]
- LOOSE ROCK (SCREE) ON STEEP BANKS of stages meant to have none: the drop look is on wherever a
  level has the road-height function, even when that gives nothing. Share of the ground within 60 m
  of the road: turini-2 7.6 % (mostly road metres 0 to 750), turini-1 and acropolis 0.3 %, fafe and
  condor 0.2 %, mexico 3 squares, sardinia 1; nine others none; Spikes Peak, meant to have it, 14.3
  %. Measured on 25 December, not changed. (src/render/droplooks.ts) (roundup)

### Homes and garages

- GARAGES AND CASTLE FOR 250 CARS: stages 1 and 2 are on the link. The castle holds 250 (the gravel
  fills first, 120 bays, then the field); older notes said 100, then "200 plus". Measured on the PC:
  the castle takes 15.8 ms a frame with 1 car and 27.3, 30.7 and 45.3 ms with 100, 120 and 250
  different cars. (?homegarage, n58) [old 25, 75, 355, 624]
- SEMI VISITORS: parking and reversing out again is NOT in: the shared parking code leaves a bay
  across the island or grass. (?homestreets) [old 58]
- PASSING CARS AND THE POLICE CAR on the link, once the cost on the phone is known (about 0.7 to 0.8
  ms a frame on the PC). (?homepass) [old 22, 73, 83, 341]
- SIMPLE TYRE MENU: approved for the next normal link, with the garage floor from the detached house
  up. (?tyresimple; check: is it on the link?) [old 9, 55]
- INSIDES AND OUTSIDES of the homes: the flat was to be built fully first, then the rest. (check:
  may be done) [old 543, 556]
- HOME WEATHER LINE under the clock. (check: may be done) [old 1296]

### Screens

- PRE-RACE ADVICE is on the link: the tyre line in red, OVER LIMIT with every part and how much, CAN
  UPGRADE with every part that has room. (?raceadvice, n59) [old 59, 60]
- CAR BUTTONS AND SELL PICTURES: waiting for his yes, see the morning list. (n66) [old 32, 51]
- SLOW MENU BUTTONS: a known fault, on the night plan. [old 33]
- BLANK GARAGE PICTURE: after leaving and coming back, about 1 run in 3, the Story garage can be
  blank at the moment of the return. To find out: is it drawn again on the next frame, or does the
  player see it? [old 70]
- LAMPS float a dot off cars lying on their side. [old 493]
- THE ARDS LICENCE SHEET repeats the goal card that follows it. [old 497]
- RESULTS SCREEN: ACCEPT was below the edge when the phone lies sideways. (check: may be done)
  [old 600]
- WHITE BOX above the BUY TYRES pane at home: real, or only in the test script? [old 614]
- SMALL MENU PICTURES could load with the game, so a dropped connection leaves no holes. [old 591]
- BANNERS: an option in SETTINGS; the difficulty sets how many (more on easy, forced OFF on the
  hardest). (check: may be done) [old 1023-1025]

### The flight home

- THE NEW FLIGHT (?flyworld, n61): his link still has the old one: "still jerky", and the fields
  looked low quality. Before it goes on, numbers and side-by-side pictures at phone size must show
  no holds in any phase, joining too, and fields as good as the levels. Phone record of 3 flights:
  60 frames a second, with 51 and 56 ms frames at the hand-over and the landing. Flights now go into
  the phone report. Let him know when it is ready. [old 46, 52, 56]
- HISTORY OF THE JERK, for whoever works on it: at both joins the land stepped by about one frame of
  movement (11 px, 22 if the phone shows a frame later), because the fields move at display time and
  the live picture at the time it was read. A fix under 1 px on the PC is on the link; Chromium
  cannot show his phone's delay, so his report settles it. One long frame of 27 to 47 ms also came
  at the start of "over" in 10 of 10 flights and at landing in 6 of 10. (?flyhand ?flywarm; report
  columns flyHand, flyLagMs) [old 6, 408, 409]

### Sound

- SILENT IPHONE: the sound works on a fresh page and was lost on one that had been open for a while.
  Until fixed: refresh the page. (check: may be done; it is first on the big link's test list)
  [old 112, 533, 876]
- SOUND POLISH PASS: "can you do a pass over the sounds after our current work is in ... just
  volume. Check everything and smooth / quick fade on n outs on all sounds that need it - impacts
  should have no fade in for example". (1) one table of every sound against the engine; he judges by
  ear. (2) short fades on every end and loop. (3) "perhaps we need to sidechain some things so the
  impact in crashes and stuff cuts through the other sounds": a short duck under a crash, with
  demos. [old 855]
- VOICE CLIPS: about 34 lines of the advanced licence were waiting; later all 185 instructor lines
  were found to have a clip. YOU ROLLED IT and lesson 3 clips: check. [old 483, 550, 599, 603]
- MORE VARIETY still missing: the layer for each kind of vehicle, bale hits, about 35 single sounds,
  scrapes, rims, squeals, rain, shots, tyre and liquid sounds. (tools/soundcoverage.mjs) [old 1329]
- STILL TO PLAN WITH HIM: other cars passing (Doppler), weather sounds, flying car parts. [old 1028]
- PHONE REPORT: crash, part and liquid sounds in it. [old 731]

### Speed and smoothness

- BIG TRACKS: two causes were found in his phone reports after the return fix: rivals thinking in
  one step (full Sillystone 39 frames over 50 ms in 15.7 min, Nordschlep 27 in 3 min) and a picture
  read in mid-drive (highway 78, 139 and 264 ms). The first is fixed with identical driving
  (Sillystone 21.6 to 4.5 ms, Nordschlep 103 to 14.8, Oulton Fosters 8.8 to 1.1). Check again on his
  next reports. (n57) [old 64, 202] CHECKED on 2 January in his reports of 30 and 31 December: both
  are on the normal link; late frames (over 25 ms) by day and night: highway 0.2 %, Imola, Zandvoort,
  Laguna Seca, Monza, Mugello 0.1 to 0.2 %. Still the worst: the HOMES 0.8 to 1.2 %, the grass oval
  at night 1.6 %, Pembreezy rallycross 0.85 %.
- HIGHWAY AT NIGHT IN HEAVY RAIN was the only slow place: 11.7 % of frames over 25 ms, and 15.7 % of
  frames where the road jumps by over 8 ms (0.5 % by day). Three fixes are on the link; that worst
  case is still unmeasured with them. Fewer ground repaints in rain and drawing car pictures under
  the loading screen were on the same list. (?evenpace ?wheelcache ?halflight) [old 337, 380]
- HEAVY LEVELS: no level stands out; he decides which costs to fix: drawing cars, the AI step, tyre
  walls. (docs/specs/heavy-levels.md) [old 702]
- LEVEL STARTS: the first 5 s hold several frames of 150 to 370 ms. In race 0.3 to 0.6 % slow
  frames; the one real cluster is Yas Marina at night in heavy rain, six frames of 81 to 299 ms:
  find out what is drawn. (check: old figures of November) [old 824-839]
- THE LOOSE-CONE STEP costs 1.5 to 1.7 ms on two tracks even with nothing loose: skip it. Highway
  cars drawn for the first time cost 17 to 67 ms. (?coneskip; check: may be done) [old 677, 684]
- WHERE THE LOADING TIME GOES (31 December, on the PC slowed to about a quarter): START ROUND of a
  race with 13 rivals spends about 0.1 s in the menu and then about 6 s in one piece working out the
  rivals' racing lines (one line per rival). A place to start when loading is taken up. (n69)
- LOADING: wait until it is needed: "loading is only if we need it hopefully our performance pass
  will solve this and frame rate dropping below 60 on some tracks with large grids"; "I'm able to
  drive faster than circuits even load in an f1". If a wait stays: a bar of our cars driving into a
  traffic jam and stacking. [old 866-868, 890-897]
- MAJOR PERFORMANCE PASS after the bug sweep: phone frame rate with full fields; the WRC stages feel
  slow. [old 844]
- MANY PARKED CARS at the castle: see the question about parked cars in C. [old 75]
- LEFT AS THEY ARE ON PURPOSE (measured 25 December): the road ribbon walks the whole lap each frame
  (0.3 ms on Spikes Peak, 0.24 on the Nordschleife, 0.04 on the middle level), because cutting it to
  the view could change the picture where a lap crosses itself; every bush is walked each frame (no
  level has more than 260); reusing the scrapes' small lists saved nothing measurable; the rival
  engine voices make a few small objects a frame. (roundup)
- GROUND WEAR has no upper limit on its squares on a very long stage. (roundup; check: may be done)

### Licences and the Test Centre

- TEST CENTRE TRAFFIC: racer AI does nothing there; its moving cars are learner TRAFFIC, which parks
  with the same parking code as racers use. Parked cars are real cars. [old 722]
- THE PARKING: 83 of 90 forward parks are square, but pulling out clips a parked car 17 times, and
  cars going in and out meet head-on. Later: reverse and parallel bays, giving up and trying again,
  PARKING and PARK-ON-THE-TRAILER events. (docs/specs/test-centre.md) [old 724, 878-885]
- LEVEL DATA that limits the 25 to 30 moving cars: the west roundabout knot, Oak Close's single
  exit, car-park entrances; and goals near the player. [old 706]
- MISSION 5: the way out of the car park must be clear and every step must move on by the right
  road; not signalling is a minor fault; the examiner reminds you ("remember to signal", "watch your
  speed"). (check: may be done) [old 694]
- LICENCE IN ACCOLADES as a pixel-art licence in our style: "I've already asked you to design an
  in-style licence for accolades made in pixel art". No real logo; the player's own Story name;
  picture first. (check: may be done) [old 722, 721]
- WHO WEARS L PLATES: L plates on every car in Test until the licence; Test mode opens once you have
  tried the test in Story, with only the Test Centre until you pass. (check: built since) [old 724,
  725]
- SMALL FAULTS found while testing: pressing R twice in one step breaks a trailer pin; a rolled
  lorry's underside has no crush limit. [old 718]

### Links, tools and records

- THE TIDY-UP: 113 working copies on the laptop. 35 are merged with nothing unsaved, so clear to go
  (about 20 GB; their branches stay); 17 of those only LINK to the shared tools folder: take the
  link away first, never delete through it. The rest are looked at one by one; "original",
  rac3r-ref, rac3r-venue, rac3r-wt2, wh2, pitsall and the locked ones: ask him. Do the gaming PC
  too. [old 35, 36]
- GAMING PC: ours is only about 16 GB (game copies 12, old test browser folders 3.3, clear to go
  unless in use). [old 38]
- OLD TOOLS hold a laptop path: make it relative, or drop them. [old 34]
- CHECKS WITH OLD FIGURES: the driving check's comparison figures are out of date (two stages differ
  since a wanted fix of 26 December); new reference 686fb11cb. [old 33, 283]
- SHORT LINK: what he has played and accepted becomes the game's standard ("the link is huge ...
  commit some of this over to the main game"). About 155 switches moved; the link then holds only
  what is new. After every pass, move the next ones and take the old switches out (that also covers
  the fair-touch code, which stays off for good). (src/core/standard.ts) [old 21, 71, 182, 487, 600,
  1314]
- ROUNDUP PASS: once nothing is changing, the FOREMAN himself reads the whole code and our
  conversations and writes: (1) a reusable code map, (2) a plan and progress check with his
  decisions, (3) the ideas kept tight, (4) gaps and bugs found on the way. First done on 24 December
  (docs/archive/roundup-2026-12-24.md, docs/code-map.md); to be done again with this tidy-up. The
  code map was made again on 31 December. [old 44, 196, 655, 656]
- NOTION TO BRING UP TO DATE: the new events, winter weather, homes, prizes (one climb),
  BUILD_BY_REP and grid order, car prices, sponsor deals, trust numbers. Not compared yet: about 60
  money rows and the AI rows that are lists, other columns of the 110 older tracks, 65 of 70 event
  rows. Done on 31 December: every car (271) and every track has its row. Left for a decision: six
  cars stand in another class in the game (Lamburghini Diabolo and Countash, Renolt Cinq Turbo 2,
  Jagwar E-Typo, Lotuss Espree, Aston Martyr DB5) and three have more power in the
  game than in Notion (Macaren F1, Skylane R34, Porch 911 Turbo 930). [old 88, 325, 336, 372, 553]
- GAME.md: add his words on the career climb. [old 398]
- DOCUMENTS: ENGINE.md needs a paragraph on the open track; track day touches at Spa (2) and the
  stock car oval (1). [old 600]
- FULL CHECKS not finished on the build of 28 to 29 December: a rival looks and storyevents check
  said F1 is not asked at rep 800 with the link's switches. [old 387]
- SWITCHES WITHOUT A TEST-LIST ENTRY: 25 on 24 December. Two are developer tools (?driftrec,
  ?soundtest), some were taken off on purpose after passing. Count again. (roundup)
- TWO TRACED ROADS, levels/venues/spikes.ts and turini.ts, are used only by the tracing tools, not
  by the game. (roundup; check: may have changed)

## F. Ideas and much later

- FINISHING ORDER he agreed ("that's about right"): the list, pit stops, loading and speed, tracks,
  cars, sound and settings, upgrades and Story, then championships; then the bug sweep and the
  performance pass; itch only on his word; MULTIPLAYER after Story works. [old 708, 844, 857-875,
  1012-1018]
- MULTIPLAYER: "Multiplayer: no rush; talk it through in detail when we get there."; "Multiplayer is
  still a desire but only after we iron out most issues and keep the FPS constant at 60". One phone
  hosts, the others send their inputs; a small server for room codes, a relay for strict networks.
  Try two phones first. A player too far behind is LEFT BEHIND and gets the place he had. Every
  phone must build the same world. [old 1209-1220]
- STORY MODE LATER: ROOKIE SEASON, ROOKIE 2; you can finish 5th, earn, upgrade, come back and win.
  [old 1116-1120]
- UPGRADES shown with what they give, as first planned ("Engine v2: top speed +10 mph").
  [old 1042-1044]
- MILITARY TRAILERS that leak fuel or explode: "discuss at the time, later". [old 1250-1251]
- CARS IN THE WEATHER: mud and dust build up on the body, a wet sheen in rain; getting wet washes
  dirt off, and a wet car picks up dust faster. A light layer over the car, never a rebuild. Plan to
  him first. [old 1252-1256]
- ANTENNAS AND A CB RADIO: "talk to me about it when it comes to sound". [old 1029-1030]
- SLAVE FM: his own radio project: read it, NEVER change it. [old 1025-1026]
- THE STUDIO NAME in the credits: a parody pun, to be picked. [old 1248-1249]
- SMOKE BY SCREEN SIZE: built and parked until he can test on a computer (rivals' smoke cut short
  941 to 0 at 1280x720, but a whiteout and twice the drawing time when full; the foreman recommends
  dropping it). [old 874-876]
- CAMERA SHAKE: it exists, "there is but it's ok let's leave it for now". [old 819-820]
- STORMS AND LIGHTNING: flashes, a darker sky, gusts; thunder later. Cost first. [old 1351]
- HEAT SHIMMER over hot tarmac; measure the phone's cost first. [old 1352]
- A BERM against the tyre on gravel and sand: to discuss. [old 1353]
- SPARKS on bare rims from the wheel's own spin. [old 1354]
- MORE VEHICLES, for example an M3 as its own car. [old 1355]
- TYRE MARKS that add grip on the racing line; mud carried onto tarmac: ask if wanted. [old 1356]
- HIGHWAY RIVALS' DODGING: "let's leave it for now"; "ai don't dodge properly". [old 1357]
- WEAK DRIVERS over-driving on purpose: on hold, to discuss. [old 1358]
- WATCH: F1 fields spin more since the real aero; a rim mark after a reset ("unless I see it
  again"). [old 1359, 1361]
- JUDDER on Safari: "ignore judder, it's ok atm"; before itch, a screen recording. [old 1346]
- ITCH: the last build there is of 24 October; the page pictures are ready, not loaded. [old 1347]
- THE LEANING DRAWING PLAN (paused 17 October) and fixed zoom steps; a simpler minimap if ever
  needed. [old 1348, 1349]
- THE SEASON SLIDER gives way to the world's season outside Test mode. [old 1350]

## G. Figures and working notes (for whoever does the work; the owner can skip this)

### AI

- GAP TEST, first round (Oulton, 12 paired races): cars off 16.9 to 13.7 a race, better in 8, worse
  in 3; touches 64.5 to 63.2; big hits 4.0 and 4.0; overtakes 80 to 74. [old 7]
- LINKED BENDS, full numbers: both parts together field lap -1.04 s, crashes -2.6 +-2.4, cars off to
  corner 2 +1.0 +-0.6 (Snotterton +3.6 +-1.0), Thruston crashes +5 +-8. Alone at Croughed: VETERAN
  72.4 to 68.0, PRO 74.4 to 71.2, SEMI-PRO 76.7 to 75.4, his best 64.38; with ?wideline EXPERT is
  69.6. [old 15, 20]
- TOUCHES to corner 2 with the first-corner behaviour 46.7 to 43.5 a race. Snotterton and Brands:
  put-backs 2.8 to 2.2 and 2.2 to 1.2, spins 2.7 to 1.5 and 0.8 to 1.3; thinking cost +3 %.
  [old 270, 276]
- START OF A RACE: for 9 s rivals only give more room alongside; cold tyres have 0.87 of the grip.
  [old 274, 299]
- STYLES: NERVOUS and CLEAN are 3 times the mistakes step (+50 to 80 % and -80 to -95 % mistakes at
  strength 3); QUICK is 3 times the risk (brakes 7 m later at Brands); DIRTY keeps from 0.25 m down
  to paint on paint. [old 276, 277]
- ROLLING: estate tip point 1.12 g against 1.15 g of grip; corner plan held to 0.78 to 0.93 of a
  car's tip point by skill; SUSPENSION lowers and widens the car. Spins did not clearly fall (4 to
  13, 11 to 21, 11 to 25). [old 279, 303]
- COOLING HOT TYRES already exists: 20 C over the window, chance 8 to 70 % by skill, eases to 96 %
  for 5 s, never in a battle, never off the usable road. [old 294]
- KERBS AND CUTS: 73 flat kerbs with nothing solid behind on 33 levels; circuits have no track-limit
  rule. At the Thruston chicane he clips 0.7 m of grass, at Brands Indy 5 up to 0.5 m, at Brands
  Indy 3 he is 1.5 m past the kerb. [old 342, 347]
- FRONT OF THE FIELD: raise the 150 and 400 rows of FIELD_BY_REP to bring stronger front runners
  back; CHEAP HATCH is 17 % first to last (24 to 25 % on the old link). Under the one rule: biggest
  gap 10-28 % to 5-9 %, street 47 s to 23 s first to last. [old 414, 417]
- EARLY RIVALS' BUILDS: .55, .6, .7 and 1 of the way at rep 0, 250, 700 and 900. [old 340]
- ICE PATCHES, seconds lost before and after at 10 m on a straight 0.81 to 0.08 s, braking 0.93 to
  0.03, corner 1.82 to 0.84, a 60 m corner 4.52 to 2.77. A patch counts nothing up to 15 m, half at
  60 to 250 m, fully from 600 m. [old 735]
- STEERING WOBBLE: off-road 141 and 148 became 442 in the test fields; the plan's corner radius
  itself is right. [old 729]
- F1 AND SINGLE-SEATERS after the pedal fix: locked braking 20 to 1 %, incidents 135 to 98, off-road
  637 to 446 car-seconds, contact 243 to 442 s. [old 682]
- WIDE LINE, 48 races: incidents 74 to 61, laps 0.6 to 0.7 % quicker, off-road 264 to 334; wet grid
  70 to 118. [old 672]
- GATE DRIVERS on the Dakar stages: finishers 0-1 to 4-5 on stage 1, 0 to 3 on stage 4, 6-7 to 8-10
  on stage 6; sight 35 to 75 m, reaction 0.6 to 0.25 s by skill; still about 2 to 3 times the old
  time. The laid marks on stage 6's salt spread about a third of the live ones. [old 673, 693]
- TIGHT CORNERS PLAN (November): laps 1.0 % quicker, incidents 486 to 497, hits 82 to 55, spins 102
  to 86, put-backs 40 to 64, off-road +9 %. Dropped as worse: 0.95 of the cornering grip (641
  incidents), 0.85 of the braking grip (961), downforce in the plan (F1 at Thruston 0 to 61
  put-backs). Pedals both pressed about 10 % of the time, about 70 flips a minute. [old 1283-1289]
- RANK STUDY laps: Thruston REALISH 74.4, 70.9, 68.0, 65.1, 62.5, 61.5; REAL 71.0, 67.2, 63.9, 62.2,
  60.8, 60.4 (rookie to expert). Brands Indy REALISH 45.9, 43.7, 42.2, 40.9, 40.0, 39.6. [old 282]

### Story and money

- LADDER OF REP (opening points moved): 20 to 100, 100 to 350, 150 to 500, 300 to 600, 400 to 700,
  500 to 750, 600 to 800, 800 to 900; the end game 1,000. [old 576]
- ONE PRIZE CLIMB at rep 534: events 2,275 to 5,300, runs 430 to 2,990. At 900: street 34,800 to
  20,640, events 54,700 to 33,700. At 1,100: events 137,500 to 66,700. Street curve 720 + 86,780 x
  (rep / 1,350)^3.5, with +4 % at each rank mark; runs pay half a street win a minute. [old 336,
  360, 364]
- CHALLENGES open at 5, 150, 400, 700, 900 and 1,100 rep; prizes 1,260, 1,480, 2,150, 7,900, 24,900
  and 62,500. Proposed: +30 rep, free entry, -3 rep for a loss, a rematch each game day at half pay.
  From about 400 rep some street wins paid more. [old 385, 395, 396]
- HIGHWAY GRADES: A in 80 % of the target +100 % pay, B in 90 % +50 %, C under it +25 %, D nothing.
  [old 551]
- CAR POWER up the ladder: 58 kW a tonne at rep 5, 130 at 350, 155 at 600, 234 at 750. SUSPENSION
  from 3 to 10 is about +25 % grip. [old 398, 402]
- EARLY EVENTS, measured: at rep 5 to 99 a hatch up to 1.2 L fits 3 events, 1.3-1.4 L 2, 1.5-1.6 L
  1, small sports 1, every other class none, though such cars are sold from £600 to £1,800.
  [old 539]
- HARDER START, measured at rep 20 in a stock car: club circuit top 3 in 24 of 54, prize £617 to
  £661; grass 17 wins of 54, top 3 in 50; a rally stage 143 s for front runners, 152.5 for a decent
  player in a stock car, 141.4 upgraded. [old 639]
- FINES AND REP: fines grow by career point 100. PAINT above a £4,000 car rises more steeply (power
  1.4). [old 563, 569]
- SPONSOR INCOME of a middling player who takes every offer: 6 % of income at 400 to 700 rep, 18 %
  at 700 to 1,000, 31 % at 1,000 to 1,350; a player who sticks to a few, 0 to 2 %. [old 285]

### Tyres and weather

- TYRE GRIP on a dry road: 1.00 at £30, 1.02 at £140, 1.05 at £320, 1.08 at £420, 1.10 at £540, 1.13
  at £640, 1.20 at £980, semi-slick 1.24 at £950; race Hard, Medium, Soft 1.26, 1.27, 1.28.
  [old 549]
- LAPS FROM A SET, before to after: £30 22 to 12, £140 14 to 13, £320 17 to 16, £420 21 to 19, £540
  21 to 21, £640 22 to 24, £980 25 to 29. [old 540]
- WHEELSPIN CHECK, slip and warming: Pugoat 106 17.6 m (+4.9 C), Coarsa 20.3 (+5.7), Ibiza 28.0
  (+7.3), Saxo VTR 30.6 (+8.4), Astra 36.1 (+8.8), Qashqai 41.9 (+11.5), Golf 67.7 (+17.3).
  [old 1226-1231]
- STARTING HEAT: every car starts at the air's temperature; race tyres work best from about 75 to 90
  C; pit stop tyres come at 50 C. [old 515]
- WEATHER: dry to wet or back in a 4-minute race: winter 23 %, spring 15, summer 9, autumn 17.
  Before: the same weather lasted 22 minutes and 18 % of races changed. FORECAST: right 93 % for the
  next round, 66 % for the last. [old 645, 646]

### Tracks, homes and highway

- SNOW ON HILLS: Spikes Peak is 27.6 % at its steepest in the game (15.1 % real data), winter lays
  snow on 2 to 11 % of its road; Acropolis 20.9 %, never snow. Turini had failed at 73 % on about 94
  % snow. If ever needed: the Turini dial at about 0.55 for Spikes Peak. [old 730]
- TURINI as built: grade 0.35, length 6,041 m, tightest radius 4.8 m. On the ramp at 710 to 880 m in
  winter the 4x4 on stock tyres is on the edge; at 0.3 it makes it; studded tyres and the Quattro
  make it. [old 716]
- STONES A KM, before to after: Fafe 137 to 300, the Dakar stages 129-145 to 274-280, Estonia 140 to
  295. LIQUIDS soak in within 8 to 36 s. [old 717]
- ESTONIA: 5.3 and 2.65 km, 6.5 m wide, five jumps of 1.2 to 3.4 m; 1.3 times the frame cost of
  Corsica. [old 719]
- HILL CLIMB LENGTHS: Gurston Frown 968 m, Hairwood Hill 1,432 m, Lotion Park 1,346 m, Les Danglers
  2.6 of the real 5.2 km. Planned openings: small at 0 rep, bigger at 100, long at about 500, not
  wired. [old 721]
- ALBERT SPARK: 2,636 m for the real 5,278 m; 1,073 trees, 6 stands, 8 gravel traps; a good lap
  125.3 s. [old 679]
- TERRACE front gardens are 6.5 m deeper with both rows of cars off the street. PASSING CARS come
  every 20 to 30 s today at every home. [old 58, 207]
- CASTLE frame cost for tracks A, B and C 3.53, 3.60 and 3.49 ms against the mansion's 3.34. Gravel
  A, B, C 2,308, 1,458 and 2,555 m2. [old 217, 355]
- ARDS CONES allowed: 15, 12, 10, 5, 0 by difficulty. ADVANCED LICENCE: 15 rep for all four, unlocks
  nothing; its chosen numbers sit in one table (missions/advanced.ts NUM). [old 601, 603]
- EXAMINER'S SIGNAL RULES: no signal is a minor; the wrong side only advice; five minors fail only
  with one that is not about signals; a signal counts from 60 m out. At a roundabout exit he wants
  LEFT. The indicator cancels after a 30 degree turn, or 8 s. [old 678, 680]
- ELISS: 1.4 to 2.4 s a lap quicker than its new class. [old 575]
- PARKED CARS weigh and crumple like normal cars, within about 1 % of a handbraked one; they join in
  within 40 m. [old 724]
- LORRY SHARES set at 5, 3 and 1 %; the room rule of 45 or 50 m keeps them rarer. [old 695]
- SLOW FRAMES of November: one slow frame over 50 ms in about 1,650; 473 of 118,674 slow; Spa draws
  8,000 trees and 3,329 cones each frame when zoomed out. [old 828-836]

### Files and tools

- ENGINE.TS stood at 798 of 800 lines: split it before the next change there. [old 495]
- LAP RECORDER keeps about 1.5 M characters of laps on the device; 60 readings a second; read with
  tools/laprecread.mjs. [old 101]
- UPGRADE REPORT he parked: never looked at was ENGINE and BODY taken to their bar together.
  [old 420]
- MULTIPLAYER checks: every car goes through one drawing cull; tools/worldhash.mjs proves the same
  world. [old 1218-1220]
