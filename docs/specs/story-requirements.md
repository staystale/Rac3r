# Story requirements checklist (every owner decision about Story)

Built 12-21 for "Make sure we catch everything I've asked for in the past and we work through Story properly."
Read before any Story job. Sources: NOTES.md, TODO.md, TODO-DONE.md, docs/archive/foreman-handover.md, docs/specs/*.md, and the owner's own messages in the earlier sessions (quotes are the owner's words, trimmed).

How to read it:
- Dates are MM-DD. Where two decisions clash the later one stands; the earlier is marked "(replaced MM-DD)".
- Status: BUILT (with where, if known), BUILDING (the Story hub behind ?storyhub), NOT BUILT.
- "(foreman suggestion, not confirmed)" = not the owner's words.
- Story code today: src/story/save.ts, src/story/store.ts, src/menu/story.ts, behind ?story. Nothing for Flogger, banks, loans, prices or CAR NOT IN SPEC exists in src yet.

---

## 1. Entry, menu gating and flow

1. Pressing STORY goes straight to your home (the hub); the menu system updates from there. Only Story changes. 12-21: "Once you hit story mode, it should take you to your house, your hub." BUILDING.
2. A CAMERA FLY from the menu race to your house: quick, subtle, a blur, a transition (not the same map). 12-21. BUILDING.
3. A MAIN MENU button in Story flies back to the menu race the same way. 12-21. BUILDING.
4. Coming back from a Story mission goes to your hub/home, not to the Test mode menu. 12-21: "it should take you back to your hub /home." BUILDING (today a placeholder screen).
5. Test mode is greyed in the main menu until you have tried the test in Story or backed out of Story. 12-14. BUILT (story.ts gate, menu/tracks.ts).
6. From then until the licence, Test mode holds only the Test Centre; after the licence everything opens. 12-14. BUILT.
7. Settings, Accolades and Credits stay open at all times. 12-14 (foreman proposal in test-centre.md, kept). BUILT.
8. Tapping a greyed button plays a brief negative tone. 12-13. BUILT (menu denied tone, passed 12-14).
9. "Test mode locked until you have the driving licence" (replaced 12-14 by the softer gate in 5-6).
10. Story must be built from the ground up so it looks right and works right as we go: the hub first, then EVENTS -> LICENCES, the bank, and more; fold the licence bit into the full Story as soon as possible. 12-21: "build it from the ground up so it looks right and works right as we go." BUILDING.
11. The owner wants test links "as and when they come" for each hub step. 12-21. Process rule.
12. Story is built level by level, championship by championship, each tested by the owner. 12-05, 12-13. Process rule.
13. Direct links (?level=...) are not gated, only the menu. 12-21 (stage-1 design, owner tested). BUILT.

## 2. The hub and homes

14. Hub menu sits BELOW the scene in portrait, LEFT in landscape. 12-20 (replaced 12-08 "menu on the left" for portrait). BUILDING.
15. Hub menu holds: EVENTS (-> LICENCES etc.), GARAGE, BUY & SELL, BANK. 12-20/12-21. BUILDING (EVENTS -> LICENCES, GARAGE zoom); BUY & SELL and BANK NOT BUILT.
16. An always-visible STRIP at the top: money, rep, loan. 12-20. BUILDING.
17. The hub is a real little level drawn by the game, not a mock-up: "I need to see it with our finished game graphics, not mock-ups." 12-21. BUILDING.
18. The hub scene is ZOOMED OUT and OUTSIDE: your car parked at a low-budget home. Start: a static caravan on a cheap holiday park. 12-21. BUILDING.
19. The home GROWS WITH REP up to a mansion ("your hub improves with rep"). Foreman ladder (examples only): caravan, flat, terraced, semi, detached + garage, mansion. 12-08, 12-21. NOT BUILT (only the caravan park is in step 1).
20. The caravan park has ROWS of caravans near you. 12-21. BUILDING.
21. EVERY home has room to park an ARTIC LORRY, or any vehicle you can buy. 12-21. BUILDING (the caravan-park pitch fits an artic).
22. Only your CURRENT vehicle is shown. 12-21. BUILDING.
23. No car yet = an EMPTY PITCH with a hint to buy one (BUY & SELL). Flogger is likely the only place you can afford, not the only place. 12-21. BUILDING.
24. The hub follows the game clock and weather. Game time is constant; only Test mode runs another time for a while; normal time keeps passing. 12-21 (and 12-08: leaving Test mode returns to the same real time). BUILDING (clock/weather in hub); the shared clock itself BUILT.
25. Keep it pretty and fleshed out. 12-21. Standing wish for the hub.
26. Money and the loan are seen in the hub between races. 12-20. BUILDING (strip).
27. Hub as a pixel-art scene with a house/garage (replaced 12-21 by the caravan-park-to-mansion design in 18-19).
28. Later a lorry carries the race car; AI drives following the taps. 12-08. NOT BUILT.

## 3. The garage in Story

29. GARAGE zooms in on your current car; you change car the normal way (Story: only cars you own). 12-08, 12-20, 12-21. BUILDING.
30. In the garage you change car, upgrade and paint. 12-20. BUILDING (zoom only; Story upgrades BUILT behind ?storymoney, see 31).
31. The Story garage changes spec (upgrades); the Test garage does not (stock from the road class, race spec from a series picker; paint/livery still editable). 12-14. Test side BUILT; Story side BUILT behind ?storymoney (buys with money, 50% sell-back; story/upgradebuy.ts, menu/upgrades.ts).
32. Garage storage holds several cars, the same model more than once (e.g. three 205s at different levels). 11-30. NOT BUILT.
33. Cars you buy in Story can be found in the Test garage under an "own vehicles" filter (all or test only), in their proper class. 11-30. NOT BUILT.
34. One car that gets upgraded; no duplicate cars; a race version is the road car upgraded to that spec. 11-22, 11-30, 12-14. BUILT (one-car system in carlevels.ts / roadversions.ts).
35. A car's CLASS never changes with upgrades; upgrades only decide which races it may enter. 12-14. BUILT in Test.
36. (replaced 12-14) "A car's class comes from its current spec" (12-01). The 12-14 rule above replaces it.
37. Cars don't magically change: only your own upgrades change a car, no presets. 12-01. BUILT in Test; Story rule NOT BUILT.
38. Upgrades are NEVER locked: no Test mode event locks them; even Story never stops you upgrading, it only stops you entering or launching. 12-16: "even story mode shouldn't stop you from upgrading a car, ever really." BUILT in Test (?testupg2, UPGRADES NEVER LOCKED); Story launch rule NOT BUILT.
39. Upgrade prices are charged in Story, shown free in Test ("FREE IN TEST"). 12-01. Price table BUILT (upgrades.md, carvalues.ts); the charging NOT BUILT.
40. Price scales by each car's value (value / 4,000 ^ 0.27). 12-02, agreed. BUILT (data only).
41. A part can be SOLD for less than it cost; a downgrade in Test is free, no refund. 12-01. Selling parts NOT BUILT.
42. Over-spec car: you downgrade it yourself (sell the part) or use/buy another car; no automatic downgrade. 11-30. NOT BUILT.
43. Paint costs money in Story. 11-03. NOT BUILT.
44. Test wear never reaches Story. 11-03. Rule (NOT BUILT in Story).
45. Test-garage cars reset to stock after every race. 12-02. BUILT.
46. Trailer options (WITH / WITHOUT) in the garage for all trucks that can tow. 11-16, 12-07. BUILT (garage TRAILER row).
47. Race numbers: ONE driver number 1-99 picked next to your name (asked with the name when Story starts), put on your car automatically at organised events. 12-14. BUILT (?racenum, Settings and the Story start screen).

## 4. Buying and selling

48. First car bought from FLOGGER, before or after the driving test; Flogger is open from the start. 12-20. BUILDING behind ?flogger (the first car can be bought there).
49. Your first car is a low-statted banger. 11-22. NOT BUILT.
50. The DRIVING TEST is always taken in the school (test) car, even if you bought one from Flogger first. 12-20. BUILT (Test Centre test car).
51. The start money buys a few cars, more on easier difficulties. 11-22. NOT BUILT.
52. FLOGGER: a fake marketplace of used-car adverts, randomised cars, each priced at random inside its range by CONDITION; each advert in our menu style (car image, stats and upgrades listed below). 11-22. BUILDING behind ?flogger (story/market.ts, menu/storyflogger.ts).
53. Flogger name chosen 11-30: "Let's go with Flogger." The flow is SWIPED like a dating app, eBay-like, with a BUY page, upgraded versions of the portal as you progress. 11-30. BUILDING behind ?flogger (swipe stack, SAVED, BUY page; the later upgraded portals NOT BUILT).
54. TEST DRIVE button on an advert opens a solo endless-highway run; you may wreck it freely, nothing carries over ("genuinely feel the car a bit"). 11-22, 12-20. BUILT behind ?flogger (every advert, every place).
55. NEW OR USED: both ways to buy: new from a dealer at the new price, or used from Flogger with a random condition and spec in a range. 12-01. BUILDING behind ?flogger (the used side from Flogger; new from a dealer BUILT behind ?buycars: the main dealers) (prices recorded in car-values.md).
56. NEW costs more than used; a car is sold new only if still manufactured; out-of-production cars are used-only; classics carry their real appreciated value. 12-02. BUILT behind ?buycars (story/sitedata.ts, menu/storyplaces.ts); auctions and COPOUT stay out.
57. SEVERAL PLACES to buy, in parody names: dealerships, Flogger, a motorsport-classifieds forum, maybe an auction. 12-01. BUILT behind ?buycars (story/sitedata.ts, menu/storyplaces.ts); auctions and COPOUT stay out.
58. The agreed place names (brand dealers FJORD MAIN STEALER, VAXHAUL CENTRE, PUGOAT SHOWROOM, CITRONE STEALERSHIP; groups ARNOLD CLUNK, EVENS HALFSHORE, MOTOR POINTLESS, SCAR GIANT; marketplaces FLOGGER, PISSTONHEADS, PINKCAR, RACECARS INDIRECT, CAR & CLAPPED, AUTO TRAITOR, FACEPLANT MARKETPLACE, SCUMTREE; cheaper dealers ARTHUR DALLY MOTORS, HONEST RON'S CAR SALES, DODGY DAVE'S DISCOUNT MOTORS, CASH 4 CLUNKERS, PINCH; resale COPOUT, BODGE CAR AUCTIONS, WE BUY ANY BANGER). 12-02. BUILT behind ?buycars (story/sitedata.ts, menu/storyplaces.ts); auctions and COPOUT stay out.
59. Who sells what: general marketplaces (Flogger, Scumtree, Faceplant) sell normal road cars and the odd tired race car; PISSTONHEADS-style sites are mostly race cars; dealerships sell better road cars. 12-07. BUILT behind ?buycars (story/sitedata.ts, menu/storyplaces.ts); auctions and COPOUT stay out.
60. RACE-CAR SITES are part of Story from the start, always available, just unaffordable early (not a later stage). 12-07, 12-20. BUILT behind ?buycars (story/sitedata.ts, menu/storyplaces.ts); auctions and COPOUT stay out.
61. Race cars for sale vary: a bit beaten up, nearly good, mostly just below or at stock levels, sometimes ABOVE stock and then expensive. 12-07. BUILT behind ?buycars (story/sitedata.ts, menu/storyplaces.ts); auctions and COPOUT stay out.
62. Story lets you buy pre-upgraded cars to random specs; upgrades and price match each other, random inside a range. 11-30. BUILT behind ?buycars (story/sitedata.ts, menu/storyplaces.ts); auctions and COPOUT stay out.
63. AUCTIONS: run simply in the background once you list a car; a reserve or no reserve; chance decides whether it sells and how far over the reserve. 12-02. NOT BUILT.
64. EACH PLACE ITS OWN FLAVOUR: some lie about condition or spec, some pricey but honest, some now and then a gem, some only high quality at a premium. 12-02. BUILT behind ?buycars (story/sitedata.ts, menu/storyplaces.ts); auctions and COPOUT stay out.
65. Selling a car is part of BUY & SELL. 12-20. NOT BUILT.
66. Low rep early: dealers look down on you ("you haven't got the money for this... you dress like trash"). 12-08. NOT BUILT.
67. Real-logic eligibility: purpose-built-only classes (F1, single-seaters, NASCAR, prototypes, SST) need that class's own car (bought on race-car sites); touring cars: a race car or a top-tier road car that meets the class; off-road/trophy trucks: a trophy truck or a maxed real 4x4/pickup, never a hatchback; rally/RX: a maxed road car may enter, a bought race car is the better route; never across types. 12-07: "Let's just be logical." NOT BUILT (data pass partly in upgrades coverage).
68. Make sure enough road cars (5+ per race class where real life allows) can be upgraded to fit most race classes so Story can work. 12-07. NOT BUILT (coverage tool and padding open).

## 5. The bank, loans and debt

69. A BANK item in the hub menu (parody name, e.g. BARCLUNKS); the last money moves; loan requests live there. 12-20, agreed. BUILDING behind ?storybank (BARCLUNKS main, LOANS, confirm; numbers in story/bank.ts are proposals).
70. BARCLUNKS looks like a fake Barclays app in blues and greys, no real bank logo. 12-21. BUILDING behind ?storybank (BARCLUNKS main, LOANS, confirm; numbers in story/bank.ts are proposals).
71. The bank's main screen is about your PAYMENTS, with a button to the LOAN options: "scary real". 12-21. BUILDING behind ?storybank (BARCLUNKS main, LOANS, confirm; numbers in story/bank.ts are proposals).
72. Debt is never accidental: when you cannot pay (a repair bill etc.) you must CHOOSE: take a loan or force-restart (and sell cars/parts, or leave the damage unrepaired). 12-20. NOT BUILT. (?storybank: the loans screen exists; the "cannot pay" prompt is NOT BUILT.)
73. The loan's amount and terms are stated up front; the LIMIT is set by rep: early a couple of grand, late 100,000 or more. 12-20. BUILDING behind ?storybank (BARCLUNKS main, LOANS, confirm; numbers in story/bank.ts are proposals).
74. LOANS like a real loan: the term (a number of events) is agreed when you take it out; a LONGER term gives a smaller amount, a SHORTER term lets you borrow slightly more; all proportional to rep. 12-20. BUILDING behind ?storybank (BARCLUNKS main, LOANS, confirm; numbers in story/bank.ts are proposals).
75. A loan is repaid from a share of each prize, and can be paid off early at the bank. 12-20 (foreman wording, owner agreed). BUILDING behind ?storybank (BARCLUNKS main, LOANS, confirm; numbers in story/bank.ts are proposals; the prize share, payFromPrize, is written and tested but not wired: events pay no prizes yet).
76. Past the term: a warning, then a car taken as collateral plus rep loss; no cars left = forced restart with an explanation. 12-08. NOT BUILT.
77. (replaced 12-20) "Pay the repair bill or be in debt" (11-16 post-race pop-up). Replaced by 72.
78. The foreman should say where money lives and how debt is controlled. 12-20: "Ideas welcome." Done in the 12-20 plan.

## 6. Money, prizes, fees, repairs, tyres, fuel

79. Currency is pounds. 11-22. BUILT.
80. Start money is set by the difficulty picked once at the start: Mobile game 3,000; Game 2,200; Realish 1,600; Real but you're rich 1,200; Real 900. 11-22. BUILT (story/save.ts).
81. (replaced 11-22) "start with about 1,000" (first idea, same evening).
82. The money floor: solo HIGHWAY RUNS (pick 5-10 km and the traffic density, survive) always pay something, more the quicker. Always available. 11-22. NOT BUILT.
83. First highway run just after the first driving test: "you just have to survive 5 kilometres"; you can reset but it costs. 11-22. NOT BUILT.
84. Prize money PAYS DOWN THE PLACES: the top half gets paid (top 10 of 20, top 5 of 10), most to 1st, falling steadily. 11-30; 12-21 confirmed a STEADY FALL (not steep): "at the beginning you won't be winning, but you need to be earning some money still", and money for finishing is the reason not to restart mid-event. NOT BUILT.
84a. PRIZE SIZE: first wins about £250-£500; then by event: difficulty (NIGHT pays slightly more, e.g. a night highway run), type (a hill climb pays less than a rally win), a slow creep up through Story and the higher echelons, up to real F1-like money; some events slightly randomly priced. An EVENT bonus for a win and a CHAMPIONSHIP bonus on top. 12-21. NOT BUILT.
84b. Prizes scale with the Story difficulty: easier pays slightly more, harder slightly less. 12-21. NOT BUILT.
85. You earn a little money (sponsorship) even without winning: "you can still earn a little bit of money without winning". 11-30. NOT BUILT.
86. SPONSORS from the in-game brands (SPUM, KUM, GOOD YEAH, CREEM...) pay by event and placing; one may pay more where it has more advertising. 11-30. 12-21: you pick deals, one at a time, stacking up to 3; a sponsor offers itself only at enough rep; higher rep = better sponsors paying more; they pay better the better you place. Hub place: SPONSORS inside MORE with a "1 OFFER" tag (proposed). Stickers on the car, spot picked in the paint shop (bonnet, roof, boot/wing, windscreen strip, doors). CAR MAKERS sponsor too: drive a make often and it offers sooner; race/win in its car = a WORKS BONUS; regular work = dealership DISCOUNTS. 12-21 also: SPUM a starter sponsor offering early; sponsor payouts raise rep, letting sponsors down consistently lowers it a little; one tyre + one fuel brand at a time but rival offers keep coming, and signing a rival in a filled slot cancels the old deal; deals last N events with renewals; conditional deals (tyres, insurance clean-finish, energy-drink show bonus, glass/exhaust repair discounts, dodgy dealers for street races, fuel/oil/parts discounts, DUNFLOP rally, GULP/MARTEENY classics, OSRUM night/wet, RED BULLOCK drops you after bad runs, a police bust loses big sponsors and rep) - NOTES OWNER 12-21 SPONSORS. NOT BUILT.
87. ENTRY FEE: paid the first time you enter an event; replays do not charge again; no travel fee; a Story restart makes it payable again. 11-22, 11-30, 12-08. NOT BUILT.
88. The driving test and the ARDS test cost a fee only the first time; a crash or reset fails and restarts free. 11-22. NOT BUILT (the restart is free in the Test Centre today).
89. REPLAYS pay HALF the first win, but never less than enough to cover basic damage plus a little bonus; street races and highway runs pay as normal. 11-22. NOT BUILT.
90. Story events stay replayable as another way to earn, always IN SPEC (no fast car in a slow race). 11-22. NOT BUILT.
91. Money only through racing: "you have to race to win money." 12-01. Principle.
92. The REPAIR BILL: after a Story race, back in the garage, the bill pops up part by part (what is missing or broken, a price each). Same car tiers: a cheaper car is cheaper to fix. 11-16, 12-01. NOT BUILT.
93. When a bill cannot be paid the choices are loan / sell a car or parts / leave the damage unrepaired / restart. 12-20. NOT BUILT.
94. TYRE PRICES: in Story all tyres cost; the free-fun tyres a low cost (about 30 pounds). 12-16. BUILT behind ?storymoney (12-22: the shop BUYS, no trying; a bank line; one shared tyre rack, its size by home in story/homes.ts, FIT free, SELL half the price x the tread left, a full rack sells the oldest). Tyres only from the tyre shop (12-01); upgrades never change tyres by themselves (12-16).
95. TYRE WEAR carries over between races, fixed in the Story garage for a fee; RESET keeps worn tyres. 12-08, 12-20. NOT BUILT.
96. FUEL does NOT carry over: every race starts full. Fuel only exists in races that need it (pit stops / refuelling). 12-20. BUILT in the race rules (game/fuel.ts); charging for it in Story NOT BUILT.
97. Pit stops and fuel: free in Test, charged in Story. 11-15, 11-22. NOT BUILT (charging).
98. Cargo lost off a transporter might matter in Story; keep it detectable in code. 12-08: "maybe in story mode, but I'm not sure yet." Open.
99. Money locks: you cannot afford F1 at once; locked by money (and driver skill). 11-30. NOT BUILT.

## 7. Rep (reputation)

100. A REP number that mostly builds: from race results by position and damage, street and solo events (a highway run pays a little money, mostly rep), not getting caught. 12-08. NOT BUILT (rep field exists in the save, nothing writes it).
101. Rep CAN go down if you finish completely last, and in some other occasional scenarios. 12-13: "a rep level can go down if you come completely last." NOT BUILT.
102. RESTARTING Story resets rep. 12-13. BUILT (restart screen).
103. Rep can lock events and higher racing tiers ("not good enough / the field is full") and unlock them later. Together with money it is the gate, used only where needed. 12-08. NOT BUILT.
104. The game must still work with low rep (no dead ends); not too gimmicky. 12-08. Principle.
105. Rep sets the loan limit and loan terms (see 73-74). 12-20. NOT BUILT.
106. The home improves with rep (see 19). 12-08, 12-21. NOT BUILT.
107. Rep at the moment you finish Story is kept as an ACCOLADE; rep can still climb after. 12-08. NOT BUILT.
108. "Only finishing last costs rep (100)" (12-08 answer; the amount is in the answers page, not in the owner's own words). NOT BUILT. (foreman suggestion, not confirmed on the number)

## 8. Licences and the Test Centre

109. THE DRIVING LICENCE IS THE FIRST EVENT: a driving-test centre in a car park; drive among parked and moving cars without a crash; pull up; reverse park; pull out, go round again and out onto a road. Keep it brief but teach every control. 11-22. BUILT (Test Centre missions, ?tcmissions).
110. The first 4-5 missions work as a mini championship: all events for the trophy, which is the driving licence. 11-22. BUILT as missions 1-5 (TC); trophy/accolade NOT BUILT.
111. A crash or RESET in a licence mission fails it and restarts free. 11-22. BUILT.
112. Mission 5 (the driving test) is the licence; passing it grants the licence. Lessons 1-4 are OPTIONAL and tick off when 5 is passed. 12-21: "You should only have to pass the test, and level 5... Once 5 has been passed, the previous missions should tick off." BUILT (ad3e5ece, c5627393).
113. A passed mission shows TICKED and BLUE in the list (not orange), can be redone, and the test shows LICENCE HELD. 12-21. BUILT.
114. Fail 5 = resit 5 only; 1-4 stay replayable as practice. 12-14. BUILT.
115. The licence is kept whatever difficulty it was earned on; a restart keeps licences only. 11-22. BUILT.
116. Learner cars get L plates; L plates on all cars in Test mode until you have the licence. 12-13. NOT BUILT (design passed 12-14; held behind ?lplates).
117. The Test Centre: a bigger, learner-driving-centre level, you start on one part of it; UK-style roads, markings, roundabouts. 12-13, 12-16. BUILT (?tclayout4 etc., merged).
118. The Test Centre uses learner TRAFFIC, not racer AI: no AI option in its pre-race menu, only a traffic quantity slider. 12-14, 12-16. BUILT.
119. Learner missions get progressively harder: slalom before any parking and after a test loop; stop-in-a-box idea instead of a painted line. 12-16. BUILT (missions 1-5 order).
120. Instructions come as an examiner walkthrough pop-up, not blue signs; no new banners. 12-16. BUILT (?tcexaminer).
121. Any contact with another car is a fail. 12-16. BUILT.
122. Indicators are still wanted (no signal = a minor) but SOFTER: a wrong signal is advice only; signal faults never fail the test alone; judged fairly over the approach; the self-cancel is a real car's (no roundabout rule). 12-21. BUILT (FY 73ce5046, on test behind ?tcexaminer). The owner is still testing.
123. Examiner asks you to hold after a stop, then "move off when you're ready". 12-20. BUILT (FQ a5a110af, on test).
124. Better explanations on levels 1-4 before the test; the owner found them unclear. 12-21: "there isn't enough clear instruction given on levels 1-4." NOT BUILT (words await owner OK).
125. The test shows clear instruction/walkthrough for the first mission or two, and each Story mission explains what is happening and why. 12-13. BUILT (?tcmissions2 start cards); owner OK of the wording NEEDED.
126. ARDS race licence: get round one of about 5 UK circuits in a fair time (the lap time from the AVERAGE of a normal field, not quick/high-skill AI); reset or crash fails; a fee. 11-22, 12-20. NOT BUILT.
127. ADVANCED DRIVING LICENCE: night, wet, handbrake turns, a mini championship of 3-4 levels; OPTIONAL like real life (hard-mode training). 11-22, 11-30. (replaced 12-08: "keep only the driving licence and the ARDS race licence, and let rep cover the rest. OK? Ok.") NOT BUILT; see Open questions.
128. Licences beyond driving and ARDS: none; rep gates the rest. 12-08. Principle.
129. Without ARDS you can still do hill climbs, street races, lower-spec events, parking challenges and drift events; RACE events need ARDS. 11-30. NOT BUILT.
130. LICENCE GATING of events needs the licence the owner agreed; Test mode content opens fully at the driving licence. 12-14. BUILT (menu gate).

## 9. Events, locks, specs, championships and points

131. EVENT SPEC listed clearly on the event card before you go down that path; you can change car on that screen; the garage is there just before launch for a last-minute change. 12-01, 12-20. NOT BUILT.
132. CAR NOT IN SPEC: the launch button is greyed with "CAR NOT TO SPEC" in little red writing above it; Story only. 12-01, 12-16. NOT BUILT ("we don't have to do that until we're working on story").
133. You enter by meeting the series' base spec, with a little room to upgrade inside the class. 11-30. NOT BUILT.
134. FIELD LEAN per event: some fields bunch near the top of the allowed spec, some near the bottom (a tough first try may cap you at 4th: earn, upgrade, come back). 11-30. NOT BUILT (AI upgrade spread BUILT in Test with an event spec).
135. FIELD TOUGHNESS is NOT shown before entry. Set mostly by the difficulty, with a slight tilt by Story progress (a little easier early, a little harder later). The lean is random each time. 11-30. NOT BUILT.
136. Road cars are STOCK; a championship sets its limits; you upgrade up to them, downgrade if over, or buy another car. AI cars' levels spread between the series' limits. 11-16. NOT BUILT in Story.
137. SERIES ENTRY by upgrade: e.g. no Sax Max Championship until the Saxo is upgraded (max out bodywork: it covers strength and weight). 11-16. NOT BUILT.
138. OPEN, NOT LINEAR: several things to do at once; buy a dearer car and start higher; come back richer for weaker championships. 11-30. NOT BUILT.
139. BRANCH after the driving licence: hill climbs, street races, lower-spec events straight away; race events need ARDS; parking challenges and drift events without ARDS; everything must be completed eventually. 11-30. NOT BUILT.
140. Ladder (11-22): licence, highway runs, ARDS, grass track and small English hill climbs ("start simple, coned or small", not Pikes Peak yet), then road cars on UK circuits, then up naturally; the order is open. 11-22. NOT BUILT. Order replaced in part by 11-30 branch and 12-20 build order.
141. SEVERAL road-car championships open at once by power band (low to high powered road cars). 11-22. NOT BUILT.
142. MORE small English hill climbs and a grass track built before / with Story. 11-22, 12-13. NOT BUILT (Shelsley built; more hill climbs queued).
143. ROOKIE SEASON idea: grass track, stock car, time trials, then Rookie 2; we pick the events; money for not finishing top 3 too. Older owner idea (date not recorded). NOT BUILT. (foreman suggestion, not confirmed: uncertain date)
144. REP LOCKS (agreed 12-20): never locked: grass track, small hill climbs, local rallies, street races, highway runs, club rallycross in cheap/shared cars. Rep + spec locked: national rally championships, WRC, Supercar rallycross, BTCC, GT, Dakar, Pikes Peak, NASCAR, F1. NOT BUILT.
145. Rallycross may be rep-locked as sought after, or controlled by the cars; some rallycross events in shared/cheap cars are not locked (foreman proposes, owner to confirm). 12-20. NOT BUILT.
146. F1 and top classes: a seat by rep or buying the car, whichever comes first. 12-08. NOT BUILT.
147. Championships are 3-5 rounds. 12-08. NOT BUILT.
148. POINTS: one system of our own for every championship and event type, RAC3R POINTS: 1 per car beaten + 1 for finishing, +2 for a win, +1 for second; not finishing 0; no extras (no fastest-lap points). 20 cars: 22, 20, 18 ... last 1; 10 cars: 12, 10, 8 ... last 1. 12-20, agreed. NOT BUILT.
149. Championships are built one by one, mostly as RULES (which cars, levels and limits may enter, rounds, points). 12-13. NOT BUILT.
150. Events show their car requirement BEFORE entry; entry is refused with the reason unless the garage's chosen car qualifies. 12-07. NOT BUILT.
151. Drift events: a score box same size as lap timers; no lap number option. 12-15. BUILT in Test (checks for Story use).
152. Demolition derby etc. will later be Story events (UK style). 12-13. NOT BUILT.

## 10. Street races, highway runs, police, fines, impound

153. STREET RACES (highway modes in Story speak): ALWAYS available, not pushed; you encourage the next option instead. 11-22. NOT BUILT.
154. They are randomised: field size, a class you own, driver skill; easier early, harder later (scales with Story progress). 11-22. NOT BUILT.
155. Entry fee varies only with Story progression (not with the car used). 11-22. NOT BUILT.
156. Pot: 20 cars: the winner most, next 3 most of the rest, a tiny amount to top 5; 10 cars: top 3; 5 cars: winner takes all. 11-22. NOT BUILT. Brutal street rules.
157. To do a street race you must own a car. 11-22. NOT BUILT.
158. POLICE: a fine that rises with the wanted level and crimes; speed cameras too. 11-22: "it should be a fine, as we sort of have now, increase with wanted level / crimes." Police/wanted exist in the game (Test); fines in Story NOT BUILT.
159. BUSTED 3 times in the same run = the car is impounded and you pay a fee to get it out. 11-22. NOT BUILT. (The owner said impound seems "a bit brutal for now"; this is the compromise.)
160. Police "LOST THEM" banner reads WANTED LEVEL LOST; no new banners. memory rule (date not recorded). BUILT.
161. Resets never put you ahead; they never remove police. 11-13. BUILT.

## 11. The rival

162. Never a person or face, only a car: fully blacked out; no other car anywhere (Test, road, AI, traffic, Story) is ever that black; paint palettes exclude it. 12-08. NOT BUILT.
163. It appears at random, drives up close, a speech bubble with its jeer, then speeds off very fast and drives perfectly. 12-08. NOT BUILT.
164. It appears ONLY on the loading/driving scenes between events (the drive from your hub to the event), not in races. 12-20 (replaced 12-08 "in the hub drive and in highway races"). NOT BUILT.

## 12. The drive-out

165. LAUNCHING an event = your car DRIVES OUT of the park / estate / mansion compound, every time; tap to skip. 12-21. BUILDING (step 2).
166. The drive-out is the loading scene: single-lane country roads onto an endless highway while you pick an event, then the next exit and winding roads to the event gates. 12-08. NOT BUILT (later stage 8/9).
167. The camera fly (see 2) and the drive-out are different scenes: fly is menu to home; drive-out is home to event. 12-21. Design note.

## 13. Calendar, seasons, clock

168. The clock stays constant real time. 12-08. BUILT (world/clock.ts).
169. A global season, all relative to the UK clock; Outside Test the setup's SEASON slider gives way to the global season. 12-07. BUILT (global season); slider rule NOT BUILT.
170. Some events only run in their real season on the UK game clock (e.g. Pikes Peak in June, Monte Carlo/Turini in January, Safari in its slot, ice and snow events in winter), using local-season climates. 12-07. NOT BUILT.
171. Missed seasonal events: majors are seasonal, others any time. 12-08. NOT BUILT.
172. Things like certain objects/wildlife only in certain seasons. 12-07: "maybe in story mode we can have things... only available in certain seasons." NOT BUILT. (wording garbled in transcript; check)
173. Foreign tracks can have local weather leans appropriate to the country, relevant to game time/season. 11-15. BUILT.
174. The calendar shows when each seasonal event comes round. (foreman suggestion, not confirmed) NOT BUILT.

## 14. Difficulty

175. The difficulty is picked ONCE at the start of a Story save and is LOCKED for that save. 11-22. BUILT (5 difficulties).
176. At a restart the difficulty can be changed. 11-22. BUILT.
177. Difficulty mostly sets how hard the races are; Story progress only a slight tilt. 11-30. NOT BUILT (the Story difficulty does not drive the AI yet).
178. The main difficulty (Settings) is for Story; Test mode's difficulty applies to that event only. 10-24. BUILT in Test; Story use NOT BUILT.
179. Banners: an option in Settings; the difficulty sets its default (on for easy, fewer on hard, off on the hardest); weather banners show on MOBILE difficulty only. 10-24 and a later rule (date not recorded). BUILT (status unchecked).
180. AI skill spread is directly proportional to difficulty with a spread inside a race. 12-15. BUILT in Test.

## 15. Saving, restart, the end

181. Saves are a copy/paste SAVE CODE (copy out / paste back) plus auto-save. 11-22 ("maybe a save code yeah"), 12-08. BUILT (R3S1- code, storysavecheck).
182. The save code carries your name and number (foreman suggestion, not confirmed); the name is re-checked on paste. 12-21. BUILT (story-stage1.md).
183. Story has its own save, apart from Test mode. 12-20. BUILT (carsim.story.v1).
184. RESTART STORY: always an option in the hub, any time, "are you sure?". 12-20. BUILT in the stage-1 placeholder; BUILDING in the hub.
185. A restart keeps ONLY the licences; money, rep, cars, events and trophies go; you start "about to buy your first car" with that difficulty's start money. 11-22. BUILT (restart screen, tried flag kept).
186. A restart is prompted once you have officially finished, never forced. 12-20. NOT BUILT.
187. The end: Story is finished by completing (not winning) EVERY event; your rep then is kept as an accolade; play on if you like. 12-08. NOT BUILT.
188. You can run out of money and restart; "it's possible to run out of money... you should be able to restart a career." 11-22. BUILT (restart).
189. No dead ends: a low-rep, low-money player must still be able to earn (the money floor). 12-08. Principle.
190. Safari clears site data unvisited for 7 days (reason the save code exists). 11-22. Note.

## 16. Accolades and trophies

191. ACCOLADES section in Settings holds Story trophies and Test-mode ghost fastest lap times, neat and in our theme. 11-22. BUILT (menu/accolades.ts; trophies hook only).
192. DRIVING LICENCE ACCOLADE: once granted, the licence is kept in ACCOLADES as a pixel-art driving licence (our style, parody card, no real DVLA logo, the player's Story name only), shown to the owner as a picture before it goes in. 12-13, 12-21: "I've already asked you to design an in-style licence." 12-21: "my driver's license didn't show up in my accolades." NOT BUILT (next free slot).
193. Rep at Story finish is an accolade (see 107). 12-08. NOT BUILT.
194. Story trophies are earned by winning events/championships (mini-championship trophy for the licence). 11-22. NOT BUILT.
195. Unlocking an accolade plays the N1 positive sound. 12-06. BUILT (sound set; check when accolade lands).

## 17. Walkthrough, intros and words

196. First time any event type starts, give a thorough introduction of how it works; every new mechanic is explained in the walkthrough. 11-15, 12-13. BUILT (guide.ts RULES); Story events NOT BUILT.
197. The walkthrough follows our current menu colour scheme. 12-13. BUILT (restyle passed 12-14).
198. Story missions explain what is happening and why when you enter the level. 12-13. BUILT in Test Centre; other Story levels NOT BUILT.
199. Learner missions: popups from the examiner, not blue signs. 12-16. BUILT.
200. The Story words for missions 1-4 (signal cues, examiner lines, a WHAT THE TEST ADDS card) need the owner's OK. 12-21. Pending.
201. Loading screens are titled for what is loading; loading tips line approved. 12-13. BUILT.

## 18. Menus and results in Story

202. The results screen in Story offers RETRY (that race) or HOME (your hub). 12-21: "the results screen for story should be restart, as in retry that race, or home, which would be your hub." BUILDING.
203. Win fanfare plays on the results screen, a different one per position band (1st, 2nd, 3rd, 4th-10th, 11th-20th, last); only for the player; cheer after the flag; the player's row flashes. 12-12. BUILT (Test); applies in Story.
204. Story event cards show the spec clearly (see 131). 12-01. NOT BUILT.
205. Hub menu items for events are grouped: EVENTS -> LICENCES (the Test Centre missions 1-5, ticks, LICENCE HELD), the other groups locked with their reason. 12-21. BUILDING.
206. Menus must pass the "greyed button denied tone" and show the reason when locked. 12-13, 12-21. BUILT (lockButton).

---

## OPEN QUESTIONS / GAPS

1. Advanced driving licence: 12-08 "keep only driving + ARDS" replaced it, but 11-30 made it optional. Is it dropped for good?
2. Rallycross rep locks: ANSWERED 12-21 - the bigger rallycross championships are rep-locked; small events open.
3. Home ladder: the rep steps and car spaces for caravan, flat, terraced, semi, detached, mansion are examples only. The owner has to pick them.
4. Rep gain/loss numbers: per place, damage, last place (100?), highway run, being caught. Not set by the owner. 12-21: no hard top, about 1,000 is the end game (benefits max out there, rep can pass it); gains slightly faster than 60-80 races to the top; numbers to propose on that scale. Entry fee: low (about a fifth of the win or less), once per event.
5. Loan numbers: rep-to-limit curve, interest, term range, collateral rules, how many cars may be taken. Not set.
6. Entry fee amounts by event class: not set. Prize amounts: shape set 12-21 (84, 84a, 84b), exact table to propose. Sponsor amounts: not set (rules set 12-21, row 86).
7. Do street-race police fines scale in Story money? Amounts and the impound fee not set.
8. Does losing cargo (transporter) cost money in Story? 12-08 "not sure yet".
9. Is the ARDS circuit set (about 5 UK circuits) and the "fair time" (AI average x ~1.15) confirmed? Time multiplier is the foreman's.
10. L plates in Test mode until licence: wire now or with the hub?
11. Test Centre words for missions 1-4 await the owner's OK; the owner also said levels 1-4 need clearer instruction.
12. FQ questions: CLOSED 12-21 - the Test Centre is done as it is.
13. Grey squares in the 12-19 night shot are exhaust puffs: keep, or soften?
14. Seasonal events: ANSWERED 12-21 - not tied to the real month (too restrictive); the big events are rep-locked or invite-only instead.
15. ROOKIE SEASON (the older idea of grass track / time trials) vs the 11-22 ladder and 11-30 branch: still wanted as a named stage?
16. "Bike speakers/spawners only in certain seasons" (12-07, garbled): what was meant?
17. Does a Story-bought car show up in Test mode's "own vehicles" filter before the licence? ANSWERED 12-21: Story and Test stay apart; Story gets a TRACK DAY instead (any owned car, any track, no pressure; wear and damage count; sponsor interest and a small rep boost for many tracks).
18. The Story plan page answers (artifact 3kcpcQke6JeUk4JBDR5P54) live in the artifact database; only the summary in TODO was read here.

## 19. Story plan page answers (owner 12-08, read from the plan page's saved answers)

- HUB: garage as the hub plus a menu-style event selector; pixel-art scenes in the game's own style; your car parked outside, in the house's garage or next to your trailer; the road / drive EXIT marked by a JOKER ARROW that opens the events. Menu on the side (left). Tapping the car zooms in and opens the garage around it (owned vehicles only); BACK zooms out to the scene and the arrow. Status: BUILDING (arrow and car tap added to the hub job 12-21).
- DRIVE-OUT: tapping the arrow, the car drives out, down single-lane country roads onto a highway, endlessly, until you pick the event; then the next exit, single track, winding roads, the event gates. Later in Story, a lorry carries your race car and the lorry is driven. All driven by the AI, following the player's taps. Status: NOT BUILT (hub step 2).
- REP: "only coming last can put your rep down, and by 100 rep points"; the house improves with rep. (Owner's words: the 1-108 "foreman suggestion" flag on this is wrong.) Status: NOT BUILT.
- TYRES: tyre wear carries over; "it can be fixed in the Story garage via a button, for a fee". Status: NOT BUILT.
- CHAMPIONSHIPS: 3-5 rounds. Status: NOT BUILT.
- CLOCK: "time should be constant". Status: BUILT (the UK game clock).
- DEBT: a loan with interest based on rep, better rep a bigger loan; fall short of paying back in time and you sell cars to cover it, or they take random cars as collateral; nothing left = forced restart with an explanation; rep lost if your cars are taken. (12-20/21 added: the term agreed up front, the bank in the hub.) Status: NOT BUILT.
- TOP SEATS (F1 etc.): "whatever comes first, rep or money". Status: NOT BUILT.
- HIGHER LICENCES for international events: only if needed in real life and fun; if not, don't; discuss. Status: open (see question 1).
- SEASONAL: majors seasonal, others any time. Status: NOT BUILT.
- TRAVEL: no travel fee; only the entry fee, paid once the first time, unless you restart Story. Status: NOT BUILT.
- SAVE: a copy/paste code is fine. Status: BUILT.
- STORY OR CAREER: "discuss, make suggestions, feel the vibe, ask questions". Status: ongoing.
