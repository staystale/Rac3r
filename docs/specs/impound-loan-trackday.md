# IMPOUNDED CARS, THE OVERDUE LOAN, TRACK DAYS FROM THE ROAD (plan, n80)

Status: PLAN ONLY, nothing of Part B is built. Every number marked "proposal" is the owner's to
pick. Part A (the highway names) is built behind no switch: it is a name, and the id is unchanged.

The owner's words this comes from (2 January):
- "a car that has fines on it for the police or whatever should be impounded and marked as so";
  on being arrested: "maybe your car just gets impounded if you get arrested as well. Yeah, maybe
  that's fine actually."
- A loan past its term: yes, "a warning and then a car is taken" ("for money trouble, yeah, 1. That
  was good"). Insurance: he said nothing; not now.
- Track days: "no obvious stylized blue buttons on the road when you press it, but it should take
  you to the track day menu" (pressing the road at home).
- The highways: each level "should call it their own level".

## A. HIGHWAY NAMES (built)

- The endless highway is named by its scenery: countryside HIGHWAY TO HULL, canyon DEAF VALLEY,
  city GETAWAY STOCKHOLM (src/highway/presets.ts HW_LEVEL_NAMES; the level object's name follows
  the scenery in createHighway and setHighwayPreset). The level id stays `highway`, so saved
  records are by id and still read. HUD, pause, results, loading screen and boards read the name
  live. The guide card for the endless road takes the same name.
- The scenery pickers (COUNTRYSIDE and the others) are as they were.
- Check: tools/hwnamecheck.mjs, run by verify as "highway names".

### The road signs that say Hull (a proposal; code read, not built)

What the code does today (src/highway/dress.ts signLabel, canyon.ts, extras.ts):
- COUNTRYSIDE (Highway to Hull): every third roadside sign is `HULL 412+ MI` (the distance goes
  UP), the others the silly list SIGNS (12 lines; one of them is HULL: TWINNED WITH HULL). Exit
  names come from SLIP_NAMES (10 puns; one is HULL (NOT REALLY)). This is right for this road.
- DEAF VALLEY: its own road signs (canyon.ts DESERT_SIGNS: FLASH FLOOD AREA, NEXT GAS 100 MI,
  WATCH FOR ROCKS, DO NOT STOP ON SALT, SPEED LIMIT 55 (MAYBE), NO SERVICES, DRINK WATER, GORGE
  AHEAD (SORRY), TURN BACK (JOKING), CACTUS CROSSING), no Hull. Its exit names are
  DESERT_SLIP_NAMES; the last one is HULL (STILL NOT).
- GETAWAY STOCKHOLM: its own blue signs (CITY_SIGNS, 12 lines) and `CENTRUM n KM` every third,
  no Hull. But its exits use SLIP_NAMES, the countryside's English puns (SKUNKTHORPE, BRIGGADOON,
  A NICE FIELD, HULL (NOT REALLY), THE NORTH...), which is wrong for a Swedish city.

So the only Hull words outside the countryside are two exit names. Proposal, silly tone kept:
- DEAF VALLEY exit name `HULL (STILL NOT)` -> `DEAF (STILL NOT)`.
- GETAWAY STOCKHOLM exits: a short list of its own in place of SLIP_NAMES there (new CITY_SLIP_NAMES):
  SODERMALM (NOT REALLY), IKEA (LEFT), FIKAHOLM, ELKTORP, LAGOMVIK, CENTRUM (NEARLY).
- COUNTRYSIDE keeps all its Hull lines. The owner approves the words.

## B1. IMPOUNDED

### Today
- Fines (speed camera, bust) are charged at ACCEPT together with the repairs. If the money does
  not cover the lot, none is taken and the car keeps the whole sum as `car.owed`: it is locked and
  every screen says CAR DAMAGED (one function, carReasonOf in src/story/runcosts.ts, gives the
  word to event, street race, highway run and challenge cards and to the lists); the garage row
  says DAMAGED · OWES £X with a REPAIR £X button (menu/garagerepair.ts); SELL says DAMAGED and the
  offer has the repairs taken off (menu/storyflogger.ts).
- A bust ends the run: the results show the fine, the rep lost and the repairs, ACCEPT pays.

### The simplest rule (my pick)
- A car with unpaid FINES is IMPOUNDED, a car with unpaid REPAIRS is DAMAGED, both is both.
- New field on an owned car: `fine` (pounds of unpaid fines). At ACCEPT, when the bill cannot be
  paid, repairs go to `owed` and fines to `fine` (acceptRun knows both). Locked = either.
- Words: carReasonOf gives CAR IMPOUNDED, CAR DAMAGED, or IMPOUNDED · DAMAGED. Garage row:
  `IMPOUNDED · PAY £150 · LOCKED UNTIL PAID`, button `PAY £150`; with both, one line and one
  button for the sum (`PAY £1,575`). SELL: the row says IMPOUNDED and the offer has the fine taken
  off, as it has the repairs today.
- Saves from before: a locked car keeps DAMAGED · OWES for its whole old sum (it cannot be split).
  Only new debts split. The save's car reader keeps `fine` (a whole number from 0, capped as
  `owed` is); an old build reading a newer code drops it (safe).
- Rep and deals: no extra rep cost (a bust's rep is in its results already). An impounded car
  cannot enter events, so a deal's event count waits, the same as for a damaged car today.

### A bust
- The results say BUSTED and "YOUR CAR IS IMPOUNDED UNTIL THE FINE IS PAID". The money is the same as
  today.
  - Can pay at once: the button reads `PAY £1,000 · GET YOUR CAR BACK` (one tap = today's ACCEPT; the
    car is back in the garage at once; no extra fee).
  - Cannot pay: ACCEPT becomes `LEAVE IT IMPOUNDED` and BARCLUNKS ▶ sits beside it, as on every
    costs screen. The car shows IMPOUNDED · PAY £X in the garage.
- No extra release fee (no good reason found: the fine is the fee).

### Never stuck: one car, no money
The ways out, in order: a second car (if any); BARCLUNKS (a loan: £2,000 at rep 0, if none is held);
SELL the impounded car (fine taken off the offer); buy the cheapest car at the flogger; the rep
floor (career over) is the existing end, and no new rule is added for it.

### The cap question (open; decision for the owner)
The question: a fine can be more than the impounded car would sell for (a 3-star bust fine is £2,000
at full rep; cheap cars sell for a few hundred pounds). The sell offer takes the fine off, so the
player would get nothing and still owe the rest.
- Option 1, cap: an unpaid fine is never more than the car's sale value, so selling always clears
  it. Downside: it quietly forgives part of a fine (see the numbers below).
- Option 2, no forgiveness (my pick): selling clears what it can; the rest stays owed as UNPAID
  FINES £X in BARCLUNKS (nothing attached to a car), which takes half of every prize until it is
  paid, with no interest. The player is never stuck (they can race another car, or pay it in the
  bank) and nothing is forgiven.
- The numbers (job n80-4, tools/scratch/_n80fees.mjs): a bust fine is a flat £500 / £1,000 / £2,000
  for 1 / 2 / 3 stars at every rep (the rep ladder is off). What stock cars sell for (520 car and
  condition pairs): the cheapest five £230-£300 (tired pugoat-306est, fjord-kar, renolt-cleo12,
  fjord-fiestah, coarsa-c), the 10th percentile £920, the median £9,000. So on the cheapest cars a
  3-star fine (£2,000) is about 7 to 9 times the sale value, and a cap would forgive up to about
  £1,770 of it; a 2-star fine (£1,000) is over the value of roughly the cheapest 10% of pairs, and
  a 1-star (£500) of the cheapest few. Only a cheap starter car is affected, which is exactly the
  new player, so a cap would mostly forgive fines to beginners. With option 2 the same player
  sells the car for £230 and owes £1,770 as UNPAID FINES, paid from half of each prize.

## B2. THE OVERDUE LOAN

### Today
`save.loan.left` counts events down from the term (3, 6 or 10). At 0 the loan's share still comes
out of each prize for ever (story/bank.ts payLoanShare: "past the term the share still comes").
Nothing warns and nothing is taken. The mortgage has an event count too (24) and no seizure rule.

### Already agreed (his rule, docs/specs/story-requirements.md DEBT, 20-21 Dec)
"fall short of paying back in time and you sell cars to cover it, or they take random cars as
collateral; nothing left = forced restart with an explanation; rep lost if your cars are taken."
TODO: "after the agreed number of events a warning, then a car is taken and rep is lost; with no
cars, a restart with an explanation."

### The plan
- When `left` reaches 0 with something still owed: the next time Story opens, a warning card, in the
  owncards style: `LOAN OVERDUE. BARCLUNKS WANTS £1,200 BACK.` and how long it gives. Proposal: 2
  more events paid (a `grace` count on the loan; a loan already at 0 in an old save starts its
  grace when first seen). Paying it off in the bank at any time stops it.
- When the grace is over and money is still owed, at the next ACCEPT: the bank takes one car.
  - Which: the cheapest car whose sale value (offerFor in story/sell.ts, with its repairs and fines
    taken off) covers the debt; if none does, the most valuable. Never your last car.
  - With one car only: no car is taken; instead every prize goes to the loan until it is cleared,
    and the card says so. With no car at all: the agreed restart with an explanation is the rep
    floor's existing career-over path.
  - The sale value pays the loan; any surplus is paid to the player. A card says so: `BARCLUNKS
    TOOK YOUR SALOON. ITS SALE PAID £1,200.`
- Rep: the agreed rule above says rep is lost when a car is taken, so the rule is there; the AMOUNT
  is not agreed. Proposal: small, the same as a 1-star bust (-3); the warning card in the picture says REP -3. The owner picks the number, or
  says none (the lost car is the punishment).
- The mortgage is not part of this (no seizure rule exists and he only agreed the loan).
- Touches: story/bank.ts, story/save.ts (`grace`), a card in the news flow (menu/owncards.ts style),
  story/sell.ts (the value). Tested with tools/storysavecheck.mjs style node cases: every car
  count, with and without repairs on the car, saves before.

## B3. TRACK DAY FROM THE ROAD

### Today (checked in code)
- EVENTS > TRACK DAY exists (menu/trackday.ts, the row under LICENCES). There is NO tap on the road.
- The track day card says NO FEE · NO PRIZE. No price and no TRACK DAY BADGE exist (nothing in the
  code). December's agreed idea: a price per track ("varies per track, more at famous ones"), and a
  TRACK DAY BADGE once done that also shows in Test mode.

### The tap
- Where the area lies: on the home as it is, over the stretch of the home's own road that lies
  nearest its exit road (the lane the cars leave by), on the side away from your parked cars, the
  garage and the house. The scene has the road as a line (scene.road.pts) and the exit
  (scene.exit); the zone is a box along that stretch, the road's width wide and at least 44 px
  each way. It is cut back from the car, garage, house and tyre-rack taps with the same routine
  the garage tap uses (clearOfBoxes in menu/homecartaps.ts), and re-laid each frame as the
  camera moves, as they are. Each home has its own road, so the stretch is picked by that rule
  at each home and checked by picture when built.
- Nothing is drawn on it: no button, no outline. It flickers white like the other taps and opens
  the TRACK DAY list; BACK returns to the home.
- How a player learns of it: once, a first-time card of the kind the garage ones use: "TRACK DAYS:
  TAP THE ROAD AT HOME, OR EVENTS > TRACK DAY". Nothing on the home afterwards.

### Price and badge (proposal, numbers from job n80-4)
- The fee scale the game already has (job n80-4): event entry fees, across the events open at that
  rep: rep 0 £105-£200 (median £180, first prize median £755); rep 100 £205-£570 (median £385);
  rep 300 £690-£1,915 (median £1,295, first prize median £3,000); rep 600 £4,040-£12,285 (median
  £8,955); rep 1000 £36,250-£117,500 (median £88,125). A street race fee is 10-15% of its prize
  (£10 floor). A wrecked stock car's repair bill: £840 (saloon), £2,880 (hatch), £9,600 (GT-R),
  half that for half the damage. Lap lengths run 443 m to 10,420 m (median 1,905 m).
- Because the fees climb steeply with rep, a fixed price would be pocket money later: the price
  follows the median event fee at the player's rep.
- Proposal: price = the median event entry fee at the player's rep x a factor of 0.15 (the shortest
  track, 443 m) rising in a straight line to 0.6 (the longest, 10,420 m), rounded to £5. That gives
  about £25-£110 at rep 0, £195-£780 at rep 300 (£220 at the 834 m Malarkey oval, £260 at the
  1,485 m Castle Kum), £1,350-£5,400 at rep 600. The damage is still billed on leaving as today.
  The picture shows the rep 300 prices on the circuits list.
- The badge: finishing 3 laps of a track in a track day gives its badge; stored as a list of level
  ids on the save (old saves: none); shown as a small mark on the track's row and card, and in Test
  mode's list.

## C. A LATER JOB: a guard on the loading screen
- In src/game/loading.ts runLoading: when a load has been on screen 60 s, post a ?report=1 step
  (the n81 heartbeat) named STUCK plus the stage, and show a RELOAD ▶ line that runs
  location.reload() (nothing is lost: autosave and the kept-run records).
- It can only catch a stall where frames still run; a blocked thread (an endless loop, as n81 was)
  cannot fire a timer. Not built.

## Pictures
The plan's pictures (real screens at 440x746, the proposed words put over them by script, marked
PROPOSED in the file names) are in C:\Users\Admin\Desktop\G\n80pics. The home picture is the home as
it is: the road tap is invisible and is not drawn.
