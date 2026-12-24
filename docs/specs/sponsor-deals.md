# Sponsor deals: the table and the plan (PLANNING ONLY, for the owner's review)

Status: proposal, nothing built. Source (agreed, built on, not re-argued): NOTES OWNER 12-21
SPONSORS, STORY PRIZES, SPONSOR ART ROUND 2, INSURANCE, REP SCALE; OWNER 12-22 ONE MAKER SYSTEM AND
STICKERS, STORY TYRES, STORY MONEY; STORY STICKERS PLAN; OWNER 12-24 STORY EVENTS and PRIZE SCALE;
docs/specs/story-events-next.md section 4; code: src/sponsors.ts, src/story/stickerdeals.ts,
src/story/payout.ts, src/story/storyday.ts, src/story/spum.ts, src/story/bank.ts.
Every number below is a PROPOSAL; the owner sets the real ones (NOTES: never set our own targets).

What exists today: 105 brands (tier only), stickers unlocked by grantSticker (nobody calls it),
sponsorBonus() returning 0, the Story day clock (storyDay), SPUM part-worns, the bank's addPayment,
rep 0 to about 1,000 (win +10; winBase 500 at rep 0, 5,000 at 500, 50,000 at 1,000).
What does NOT exist: fuel as a Story cost (storyrun.ts: fuel does not cost), oil brands (no oil
product), an insurance system, per-brand parts, any deal state in the save.

## 1. THE SPONSOR TABLE

How to read it. RANK 1-10 is the brand's quality (ties allowed): how much it pays, how big its
discounts are, and how late in the career it first shows. TIER (from sponsors.ts) is the owner's
rep bracket and stays as the data; RANK orders brands inside and across tiers. Rank to value: a
deal's strength runs on a line from the category's LOW (rank 1) to HIGH (rank 10) end (section 2),
and each offer rolls its own GRADE (1-10) = brand rank -1, 0 or +1 (clamped), so one brand does not
always give the same deal ("their own rankings"). REP WINDOW = rep where the brand first offers, to
where it stops offering NEW deals (end = no stop; a live deal runs on). Windows overlap on
purpose. Rep window rule of thumb: from 0-20 for rank 1-2, then about 80 (rank 3), 150, 250, 350, 450, 550
(rank 8), 700 (rank 9), 850 (rank 10); the table columns are authoritative; stop = from + about 300 for ranks 1-7 (a rank 1-3 brand stops offering at 300
to 500 rep because you have outgrown it), none for rank 8-10. Overrides: SPUM 0-400 (the starter).
GIVES = what it can offer inside its category (template codes are in section 2). Categories not in
the game yet (fuel, oil) are marked (*): see open point 3.
Names are the approved parodies; the table's id column is the brand id in SPONSOR_BRANDS.

Rank bands: 1-2 LOCAL-grade (pennies, rep 0+), 3-4 NATIONAL, 5-7 BIG, 8-9 BIG/TOP, 10 TOP.
Counts by rank (105 brands): 1:12, 2:16, 3:20, 4:11, 5:11, 6:12, 7:8, 8:8, 9:4, 10:3.

| id | name | tier | category | rank | rep window | gives |
|---|---|---|---|---|---|---|
| dodgydave | DODGY DAVE'S DISCOUNT MOTORS | local | car dealer (dodgy) | 1 | 0-300 | street race + highway run pay +; cheap clunker offers; BUST RISK |
| cash4clunkers | CASH 4 CLUNKERS | local | car dealer (scrap) | 1 | 0-300 | sale price +% on wrecks and old cars; free tow after a write-off |
| ron | HONEST RON'S CAR SALES | local | car dealer | 2 | 0-350 | dealership discount on used cars; small finish pay |
| arthurdally | ARTHUR DALLY MOTORS | local | car dealer / garage | 2 | 20-400 | dealer discount on road cars; cut on the repair bill |
| slippypistons | SLIPPY PISTONS | local | parts (local) | 2 | 20-400 | small engine and drivetrain part discount; no-failure bonus |
| muddybank | MUDDY BANK | local | bank (local) | 3 | 60-450 | loan interest cut, bigger loan limit; pays on the day you clear a loan |
| spum | SPUM | national | tyre (starter) | 2 | 0-400 | tyre discount, better used-tyre sell price and part-worn price, a cheap tyre rack slot |
| halfwords | HALFWORDS | national | parts (national) | 3 | 40-500 | small steady discount on every upgrade; the starter parts deal |
| creemoil | CREEM OIL | national | oil | 4 | 120-600 | engine repair discount; no-failure bonus |
| kwikfib | KWIK FIB | national | repair / fitter | 4 | 120-600 | tyre fitting free; cut on exhaust, suspension, wheel repairs |
| autograss | AUTOGRASS | national | repair (glass, body) | 4 | 120-600 | cut on windscreen, body and light repairs; clean-finish bonus |
| gocompared | GO COMPARED | national | broker / insurer | 5 | 200-700 | clean-finish (low damage) bonus; insurance quotes cheaper |
| wreckaro | WRECKARO | big | parts (seats, body) | 5 | 260-800 | body and safety part discount; crash-survival bonus |
| osrum | OSRUM | big | lights (night / wet) | 5 | 240-750 | night and wet event bonus; lights part discount |
| totalled | TOTALLED | big | fuel | 6 | 330-850 | fuel and pit price cut; endurance bonus |
| essno | ESSNO | big | fuel | 6 | 330-850 | fuel and pit price cut; long-event bonus |
| botch | BOTCH | big | parts (electrics) | 6 | 330-850 | engine and electrics part discount; no-failure bonus |
| moanster | MOANSTER | big | energy drink (show) | 7 | 400-end | pays for show moves: drifts, jumps, overtakes |
| rockscar | ROCKSCAR | big | energy drink (show) | 7 | 400-end | pays for show moves: drifts, jumps, overtakes; night events |
| shelled | SHELLED | big | fuel | 7 | 420-end | fuel and pit price cut; endurance bonus; fuel-card rewards |
| brembro | BREMBRO | big | parts (brakes) | 7 | 420-end | brake and suspension part discount; late-braking overtake bonus |
| castrait | CASTRAIT | big | oil | 8 | 520-end | engine repair discount; no-failure bonus; endurance bonus |
| gulp | GULP | top | fuel / oil (classic) | 9 | 650-end | bonus with classic cars in period events; fuel cut |
| marteeny | MARTEENY | top | lifestyle (classic) | 9 | 650-end | bonus with classic cars in period events; big signing fee |
| redbullock | RED BULLOCK | top | energy drink / F1 team | 10 | 800-end | biggest podium bonus; works livery; dropped after bad finishes |
| wanlee | WANLEE | tyre | tyre (budget) | 1 | 0-300 | tyre discount; cheap rack sets |
| avan | AVAN | tyre | tyre (budget) | 1 | 0-300 | tyre discount; cheap rack sets |
| firestoned | FIRESTONED | tyre | tyre (farm) | 3 | 60-500 | tyre discount; farm and truck event bonus |
| hankuk | HANKUK | tyre | tyre (road + winter) | 3 | 60-500 | tyre discount; snow and wet event bonus |
| coopa | COOPA | tyre | tyre (all-terrain) | 3 | 60-500 | tyre discount; loose-surface bonus |
| kum | KUM | tyre | tyre (road + track) | 4 | 120-600 | tyre discount; track day and circuit bonus |
| goodwrench | BF GOODWRENCH | tyre | tyre (street) | 4 | 120-600 | tyre discount; street race bonus |
| goodyeah | GOOD YEAH | tyre | tyre (classic) | 5 | 240-750 | tyre discount; classic-car event bonus |
| mickytomson | MICKY TOMSON | tyre | tyre (drag) | 5 | 240-750 | tyre discount; drag and oval bonus |
| dunflop | DUNFLOP | tyre | tyre (rally) | 6 | 330-850 | tyre discount; extra on rally and loose surfaces |
| yokohammer | YOKOHAMMER | tyre | tyre (sport) | 7 | 420-end | tyre discount; drift and grip-event bonus |
| mishlin | MISHLIN | tyre | tyre (premium road) | 8 | 520-end | tyre discount; free wear check; endurance bonus |
| pirrelly | PIRRELLY | tyre | tyre (race) | 9 | 650-end | tyre discount; race and championship bonus |
| fyat | FYAT | maker | car maker (budget make) | 1 | 0-300 | works bonus in their make; dealer discount |
| dyehatsu | DYEHATSU | maker | car maker (budget make) | 1 | 0-300 | works bonus in their make; dealer discount |
| suzooki | SUZOOKI | maker | car maker (budget make) | 1 | 0-300 | works bonus in their make; dealer discount |
| darcia | DARCIA | maker | car maker (budget make) | 1 | 0-300 | works bonus in their make; dealer discount |
| trabunt | TRABUNT | maker | car maker (budget make) | 1 | 0-300 | works bonus in their make; dealer discount |
| smurt | SMURT | maker | car maker (budget make) | 1 | 0-300 | works bonus in their make; dealer discount |
| olsbugs | OLSBUGS | maker | car maker (budget make) | 1 | 0-300 | works bonus in their make; dealer discount |
| skool | SKOOL | maker | car maker (bus) | 1 | 0-300 | works bonus in their make; dealer discount |
| vaxhaul | VAXHAUL | maker | car maker (budget make) | 2 | 20-400 | works bonus in their make; dealer discount |
| skode | SKODE | maker | car maker (budget make) | 2 | 20-400 | works bonus in their make; dealer discount |
| hiyundai | HIYUNDAI | maker | car maker (budget make) | 2 | 20-400 | works bonus in their make; dealer discount |
| lunchia | LUNCHIA | maker | car maker (budget make) | 2 | 20-400 | works bonus in their make; dealer discount |
| citrone | CITRONE | maker | car maker (budget make) | 2 | 20-400 | works bonus in their make; dealer discount |
| kiya | KIYA | maker | car maker (budget make) | 2 | 20-400 | works bonus in their make; dealer discount |
| seat | SEET | maker | car maker (budget make) | 2 | 20-400 | works bonus in their make; dealer discount |
| sarb | SARB | maker | car maker (budget make) | 2 | 20-400 | works bonus in their make; dealer discount |
| fent | FENT | maker | car maker (farm) | 2 | 20-400 | works bonus in their make; dealer discount |
| massie | MASSIE | maker | car maker (farm) | 2 | 20-400 | works bonus in their make; dealer discount |
| larder | LARDER | maker | car maker (budget make) | 2 | 20-400 | works bonus in their make; dealer discount |
| alexandar | ALEXANDAR | maker | car maker (bus) | 2 | 20-400 | works bonus in their make; dealer discount |
| jcbee | JCBEE | maker | car maker (digger / plant) | 3 | 80-500 | works bonus in their make; dealer discount |
| pugoat | PUGOAT | maker | car maker (mainstream make) | 3 | 80-500 | works bonus in their make; dealer discount |
| toyoter | TOYOTER | maker | car maker (mainstream make) | 3 | 80-500 | works bonus in their make; dealer discount |
| honder | HONDER | maker | car maker (mainstream make) | 3 | 80-500 | works bonus in their make; dealer discount |
| renolt | RENOLT | maker | car maker (mainstream make) | 3 | 80-500 | works bonus in their make; dealer discount |
| volvoh | VOLVOH | maker | car maker (mainstream make) | 3 | 80-500 | works bonus in their make; dealer discount |
| chevvy | CHEVVY | maker | car maker (mainstream make) | 3 | 80-500 | works bonus in their make; dealer discount |
| minnie | MINNIE | maker | car maker (mainstream make) | 3 | 80-500 | works bonus in their make; dealer discount |
| mitsubushy | MITSUBUSHY | maker | car maker (mainstream make) | 3 | 80-500 | works bonus in their make; dealer discount |
| madza | MADZA | maker | car maker (mainstream make) | 3 | 80-500 | works bonus in their make; dealer discount |
| emgee | EM-GEE | maker | car maker (mainstream make) | 3 | 80-500 | works bonus in their make; dealer discount |
| doge | DOGE | maker | car maker (mainstream make) | 3 | 80-500 | works bonus in their make; dealer discount |
| kamass | KAMASS | maker | car maker (truck) | 3 | 80-500 | works bonus in their make; dealer discount |
| jondear | JON DEAR | maker | car maker (farm) | 3 | 80-500 | works bonus in their make; dealer discount |
| bak | BAK | maker | car maker (truck) | 3 | 80-500 | works bonus in their make; dealer discount |
| fjord | FJORD | maker | car maker (mainstream make) | 4 | 150-600 | works bonus in their make; dealer discount |
| subaroo | SUBAROO | maker | car maker (mainstream make) | 4 | 150-600 | works bonus in their make; dealer discount |
| folksvagon | FOLKSVAGON | maker | car maker (mainstream make) | 4 | 150-600 | works bonus in their make; dealer discount |
| scanyah | SCANYAH | maker | car maker (truck) | 4 | 150-600 | works bonus in their make; dealer discount |
| ace | ACE | maker | car maker (sports classic) | 4 | 150-600 | works bonus in their make; dealer discount |
| eltorro | EL TORRO | maker | car maker (bull truck) | 4 | 150-600 | works bonus in their make; dealer discount |
| nissun | NISSUN | maker | car maker (performance make) | 5 | 250-700 | works bonus in their make; dealer discount |
| alpharomero | ALPHA ROMEO | maker | car maker (performance make) | 5 | 250-700 | works bonus in their make; dealer discount |
| stadyum | STADYUM | maker | car maker (stadium truck) | 5 | 250-700 | works bonus in their make; dealer discount |
| gravedigga | GRAVEDIGGA | maker | car maker (monster truck) | 5 | 250-700 | works bonus in their make; dealer discount |
| bigfut | BIGFUT | maker | car maker (monster truck) | 5 | 250-700 | works bonus in their make; dealer discount |
| naffcar | NAFFCAR | maker | car maker (stock car) | 5 | 250-700 | works bonus in their make; dealer discount |
| bmv | BMV | maker | car maker (performance make) | 6 | 350-800 | works bonus in their make; dealer discount; works livery |
| ordi | ORDI | maker | car maker (performance make) | 6 | 350-800 | works bonus in their make; dealer discount; works livery |
| caterpillar | SCATERHAM | maker | car maker (track toy) | 6 | 350-800 | works bonus in their make; dealer discount; works livery |
| aerial | AERIAL | maker | car maker (track toy) | 6 | 350-800 | works bonus in their make; dealer discount; works livery |
| lendrover | LEND ROVER | maker | car maker (off-road) | 6 | 350-800 | works bonus in their make; dealer discount; works livery |
| teslur | TESLUR | maker | car maker (performance make) | 6 | 350-800 | works bonus in their make; dealer discount; works livery |
| jagwar | JAGWAR | maker | car maker (performance make) | 6 | 350-800 | works bonus in their make; dealer discount; works livery |
| lotuss | LOTUSS | maker | car maker (performance make) | 6 | 350-800 | works bonus in their make; dealer discount; works livery |
| mershady | MERSHADY | maker | car maker (luxury / GT) | 7 | 450-900 | works bonus in their make; dealer discount; works livery |
| rebelion | REBELION | maker | car maker (prototype team) | 7 | 450-900 | works bonus in their car; team seat offer (assigned drive); works livery |
| forceindya | FORCE INDYA | maker | car maker (F1 team) | 7 | 450-900 | works bonus in their car; team seat offer (assigned drive); works livery |
| porch | PORCH | maker | car maker (exotic make) | 8 | 550-end | works bonus in their make; dealer discount; works livery |
| astonmartyr | ASTON MARTYR | maker | car maker (exotic make) | 8 | 550-end | works bonus in their make; dealer discount; works livery |
| bentlee | BENTLEE | maker | car maker (exotic make) | 8 | 550-end | works bonus in their make; dealer discount; works livery |
| torrorossa | TORO ROSSA | maker | car maker (F1 team) | 8 | 550-end | works bonus in their car; team seat offer (assigned drive); works livery |
| willums | WILLUMS | maker | car maker (F1 team) | 8 | 550-end | works bonus in their car; team seat offer (assigned drive); works livery |
| dalara | DALARA | maker | car maker (race chassis) | 8 | 550-end | works bonus in their car; team seat offer (assigned drive); works livery |
| maclaren | MACAREN | maker | car maker (exotic make) | 9 | 700-end | works bonus in their make; dealer discount; works livery |
| lamburghini | LAMBURGHINI | maker | car maker (exotic make) | 10 | 850-end | works bonus in their make; dealer discount; works livery |
| freeari | FREEARI | maker | car maker (exotic make) | 10 | 850-end | works bonus in their make; dealer discount; works livery |

Notes on the table:
- Makers are ranked by what the player sees them as: budget hatch makers 1-2, mainstream 3-4,
  performance 5-7, exotic and team makers 8-10; farm, truck, bus and monster-truck makers sit 1-5
  and pay their works bonus mostly in off-road, Dakar, rallycross and show events (a TEMPLATE
  filter, not a table column). Makers with a team (the F1 and prototype lines) also offer an
  assigned seat (story-events-next section 1: top tiers are team seats) instead of a car sale.
- RED BULLOCK is one brand: the sponsor and the F1 team (NOTES 12-22). It sits at rank 10.
- Two data mismatches found while checking (not edited; src is out of scope): the tyre shop
  (src/cars.ts TYRE_BRANDS) calls MICKY TOMSON 'tomson' but SPONSOR_BRANDS says 'mickytomson'; and
  AVAN is a sponsor brand with no tyres in the shop. The deals job needs one id per tyre brand
  (a map or a fix) before "you run their tyres" can work.
- Insurers (NOTES 12-21 INSURANCE) are NOT in SPONSOR_BRANDS. When insurance is built they join as
  rows (and need art): HASTY DIRECT rank 1 (budget), CRASHLINE 3 (never goes up), SHEILA'S WHEELIES
  4 (cheaper each clean week), CHURNHILL 5 (steady), ADMIRABLE 9 (premium, high rep). GO COMPARED
  (rank 5) is their broker. Deals for them: templates I1-I2.
- Fuel (SHELLED, TOTALLED, ESSNO, GULP) and oil (CREEM OIL, CASTRAIT, GULP) have no product in
  Story, so their deals act on things that exist (the pit/repair bill, endurance events, engine
  repairs, engine failures). Oil "can't be used" like tyres: no "use" boost, only conditions.

## 2. DEAL TYPES (templates; the huge list = template x brand x grade)

Each template names: MUST (what you do), GET (what you receive, a range from grade 1 to grade 10),
LENGTH in events (one race = one event; a track day counts), ENDS. Strength s = (grade-1)/9, so
GET = low + s x (high - low). Prize bonuses are a % of the event's winner base (winBase in
payout.ts), so they scale with the career by themselves. "Signing fee" is paid once in pounds:
winBase(rep) x 0.05 x grade (so a rank 5 deal at rep 450 pays about 25% of a win, once).
Every signed deal also grants its sticker (grantSticker) and a small rep gain (+1 to +3).
Standard ENDS for all: its length runs out; a rival deal signed in the same slot cancels it
(warned first); a police bust (big, top: rank 5+) ends it plus rep loss; renewal offered when 1
event is left (the same brand, a chance of +1 grade if you did well).

Tyre deals (slot TYRE, one at a time)
- T1 TYRE RACK: MUST run the brand's tyres and wear the sticker on a chosen spot. GET discount on
  that brand's tyres 5-25%, 6-12 events. ENDS: you fit a rival brand (cancels; no penalty).
- T2 TYRE SELL-BACK: MUST sign (no sticker). GET your used sets sell for +5-20% (SPUM: also
  better part-worn prices, section 4). 8 events.
- T3 TYRE WORKS BONUS: MUST win/place on their tyres. GET +2-10% of winBase per podium. 6-10 events.
- T4 SURFACE SPECIALIST: MUST race the brand's surface type (rally/loose for DUNFLOP, snow for
  HANKUK, drag/oval for MICKY TOMSON, drift for YOKOHAMMER). GET +3-12% of winBase there. 6-10 events.
- T5 FREE SET: MUST sign and wear the sticker. GET 1-4 free new sets at signing (the rack). 1 event
  of delivery, then the deal ends.

Maker deals (slot MAKER, one at a time; MAKER rank sets the pay)
- M1 WORKS BONUS: MUST race a car of the make. GET +2-12% of winBase on a podium, +0.5-3% on
  any paid place. 8-14 events. ENDS: you stop driving it (3 events not in a make car).
- M2 DEALERSHIP DISCOUNT: MUST have had M1 for 4 events (a "regular"). GET 3-15% off that make's
  cars in the showroom and its Flogger adverts. 10 events.
- M3 PARTS AT THE DEALER: MUST own a make car. GET 3-12% off upgrades bought for that make. 8 events.
- M4 WORKS LIVERY: MUST have M1 live and wear their sticker. GET their livery unlocked (later:
  also Test paint shop) and +1-5% when raced in it. 10 events (livery needs sponsor liveries built).
- M5 TEAM SEAT (teams only: F1, prototype, works): MUST have rep for the seat. GET a drive
  offered (no car cost; you pay repairs) and a retainer of 2-8% of winBase per race. 5-10 events.
- M6 OFF-ROAD WORKS (farm, truck, monster makers): MUST race Dakar, rally, rallycross or a show
  in their make. GET +3-12%. 6-10 events.

Parts and repair deals (slot PARTS; one live, a second allowed in REPAIR)
- P1 PARTS DISCOUNT: MUST wear the sticker. GET 3-15% off upgrades of the brand's kind
  (engine, brakes, seats, electrics, lights; HALFWORDS: all parts, small). 8-12 events.
- P2 REPAIR DISCOUNT: MUST sign. GET 5-30% off the repair bill's lines of the brand's kind
  (KWIK FIB tyres/exhaust/suspension, AUTOGRASS glass/body, SLIPPY PISTONS drivetrain, oil brands
  the engine). 6-10 events.
- P3 NO-FAILURE BONUS: MUST finish an event with no engine failure and no part wrecked. GET
  +2-8% of winBase (also on unplaced finishes, as a flat 5-20% of the entry fee). 8 events.
- P4 CLEAN FINISH BONUS (GO COMPARED, AUTOGRASS, WRECKARO): MUST finish with under 10% damage
  (the cost screen's damage figure). GET +2-10% of winBase on a clean podium, half on a clean
  finish out of the places. 8-12 events.
- P5 NIGHT AND WET (OSRUM): MUST race a night or wet event. GET +3-12%. 6-10 events.
- P6 BRAKING BONUS (BREMBRO): MUST finish a round with 3+ late overtakes. GET +2-8%. 6 events.

Fuel, pit and endurance deals (slot FUEL, one at a time) (*)
- F1 PIT AND FUEL CUT: MUST wear the sticker. GET 5-25% off the pit stop / fuel line on the
  cost screen (when fuel exists) or a "fuel card" flat £ per event until then. 8-12 events.
- F2 ENDURANCE BONUS: MUST finish a long event (over 8 min or a full championship round).
  GET +3-12% of winBase. 6-10 events. ENDS: a bust.
- F3 CLASSIC PERIOD (GULP, MARTEENY): MUST race a classic car in a period event. GET +4-15% and
  a big signing fee. 6-8 events.

Show and lifestyle deals (slot SHOW)
- S1 SHOW MOVES (MOANSTER, ROCKSCAR): MUST earn show points in an event (drifts, jumps,
  overtakes: counters the game already has). GET +£ per 100 show points worth 0.5-3% of winBase,
  capped at 15%. 8 events. ENDS: 3 events with no show points.
- S2 PODIUM RETAINER: MUST finish on the podium. GET +3-25% of winBase (the biggest; RED BULLOCK
  rank 10). 6-10 events. ENDS: 5 finishes in a row out of the top half (TOP sponsors drop you,
  rep -3).
- S3 SPOT FEE: MUST wear the sticker on a spot. GET a small flat pay per event, by spot: bonnet
  100%, boot/wing 60%, left door 60%, right door 60%, windscreen strip 30% of the deal's flat
  amount. One sponsor a spot (agreed).
- S4 DEFAULT AFTER A DEAL (agreed 12-22): a finished deal's sticker still earns a SMALL DEFAULT
  (about 10% of S3 at grade 1) and still blocks its slot for other brands of that kind.

Money and dealer deals (slot MONEY; dealers may overlap with a MAKER deal)
- D1 STREET PAY (DODGY DAVE, CASH 4 CLUNKERS, HONEST RON): MUST enter street races or highway
  runs. GET +5-30% on those (the best street pay in the game at rank 1-2). 6-10 events.
  ENDS: a bust loses it and costs rep (they pay most and get you in trouble: owner 12-21).
- D2 SCRAP AND TRADE: MUST sell a car to them. GET +5-20% on the sale price. 3-6 events.
- D3 LOAN TERMS (MUDDY BANK): MUST sign. GET loan interest 20-60% lower and the limit +10-40%. 10 events.
- D4 CLEAR-IT BONUS: MUST clear a loan. GET a one-off £ of 0.5-3 x winBase. 1 event.

Insurance deals (later; slot INSURANCE, built with the insurance job)
- I1 BROKER'S QUOTE (GO COMPARED): GET the insurers' premiums 5-25% lower. 10 events (or weeks).
- I2 INSURER PERK: an insurer as sponsor adds a perk (track day cover, protected no-claims,
  fines cover) to its policy for the length of the deal.

Total: 36 templates. A brand uses only the templates its category lists (section 1 GIVES). Example
counts: a maker offers M1-M3 (+M4, M5, M6 by kind) = 3-6 templates x 10 grades (9 effective from
the roll) = about 30-50 distinct deals each, 67 makers; a tyre brand 4-5 templates; so the list is
well over 1,000 deals, all from data rows (no per-deal code).

## 3. HOW OFFERS ARE DEALT

A. WHO CAN OFFER. Brand b is eligible when rep is inside its window, its slot is free or you
   accept the cancel, and its category has a template you qualify for (e.g. M2 needs 4 events of
   M1). Eligibility never blocks the player seeing a rival's offer: rivals still come (agreed).

B. THE GRADIENT. repRank(rep) = 1 + 9 x min(rep,1000)/1000 (rep 0 is 1, 500 is 5.5, 1,000 is 10).
   weight(b) = exp(-(rank - repRank)^2 / (2 x 1.8^2)) x boosts. So low ranks dominate early, high
   ranks later, with two or three ranks overlapping at any rep. Rank 10 brands are held back by the
   window (from rep 850), not by the weight alone.

C. BOOSTS ("you use their product"), multiplied, capped at x4:
   - tyre brand: its tyres fitted at the last 3 events x2.5 (x1.5 if the rack holds a set)
   - maker: events in their make among your last 10: x(1 + 0.25 each), up to x3.5
   - show brands: show points in the last 5 events x2
   - clean-finish brands (GO COMPARED etc.): 3 of the last 5 under 10% damage x2
   - dodgy dealers: any street race or highway run in the last 5 events x2
   - OSRUM: a night or wet event in the last 5 x2; GULP/MARTEENY: a classic car in the last 5 x2
   - track days: each of the last 5 track days x1.1 for every brand (owner: "raises sponsor
     interest")
   - sponsor results: each of the last 5 sponsored events paid on time x1.1; broken deals x0.5.
   SPUM: weight x4 before the first offer so it is the first sponsor (NOTES: starter).

D. WHEN. A roll happens (1) after every finished Story event (the "finish" check) and (2) once per
   Story day, seeded by storyDay().seed (the same seed for all rolls that day, so a reload shows the
   same offers; spum.ts does this for tyres). Proposed chances: 30% after an event; ONE seeded offer
   each Story day (100%) if fewer than 3 offers wait; a second daily offer above rep 500.
   An offer lives 3 Story days (then it is gone, a new one may come). Maximum open offers: 4.

E. LIMITS. Max 3 live deals (agreed: "stacking up to 3"). Slots, one live deal each: TYRE, MAKER,
   FUEL, PARTS, SHOW, MONEY (so at most one of each; the 3 cap is the real limit). Exclusive: one
   tyre and one fuel brand (agreed); signing in a filled slot cancels the old deal with a warning
   (in plain words, as the sticker switch warning). Oil and parts brands share the PARTS slot
   (oil brands count as REPAIR/ PARTS).
   Fitting a RIVAL tyre brand's set while a tyre deal is live ends the deal (agreed): the fit
   screen warns first.

F. THE GRADE. grade = clamp(rank + roll, 1, 10), roll from the seed in {-1, 0, 0, +1}; a first
   deal of a brand is never above rank. The offer card shows brand, grade as 10 pips, the
   must/get lines in plain words, the length, and what ends it. Lower grade = smaller number
   only, never a trap (no hidden penalties: "unfair is not good").

G. LETTING DOWN. A live deal that breaks its MUST (e.g. a clean-finish deal with 3 dirty events in
   a row) first warns ("GO COMPARED are not happy"), then ends and costs rep -1 (local/national) to
   -3 (top). Bad results lose RED BULLOCK / TOP deals (S2). Doing well (a bonus paid) is +0.5 rep.

Sample (checkable): rep 100, winBase about 790 (500 x 100^0.1 field-free). repRank 1.9. Weights
(sigma 1.8): rank 1 0.88, rank 2 1.0, rank 3 0.83, rank 4 0.51, rank 5 0.23, rank 6 0.08, rank 7 0.02
(ranks 3+ also wait for their window: by the table, rank 3 brands start from 40-80, rank 4 from 120-150, rank 5 from 200-260). SPUM, then
Dave, Ron, Cash 4 Clunkers lead. At rep 600: repRank 6.4, ranks 5-8 lead (DUNFLOP, GOOD YEAH, SHELLED...).

## 4. WHERE IT PLUGS IN

- Prize bonus: story/payout.ts sponsorBonus(place, winBase) is already called inside the ladder.
  Change it to read a list of bonus lines passed in (the live deals' % by place, per
  story-events-next section 4b) and return the sum; the ladder stays pure. Per-sponsor money
  lines go to the bank as separate payments so the player sees "CASTRAIT bonus".
- Pay: story/bank.ts addPayment is the ONE way money moves; every sponsor £ (signing fee, bonus,
  retainer, spot fee) goes through it with the brand's name (plain words, cleanWords not widened).
- Stickers: story/stickerdeals.ts grantSticker(save, brandId) on signing; unlockedBrands keeps the
  Story STICKERS screen right; the switch warning (NOTES step 4) uses the deal list; the deal pays
  on the spot you wear it (S3). storyLivery needs no change.
- Discounts: one function dealDiscount(save, kind, brandId?) in a new story/dealperks.ts, read by
  tyrebuy.ts (tyres), upgradebuy.ts (parts), repairbill.ts (repair lines), market.ts / sell.ts
  (dealer cars, sale prices), runcosts.ts (entry fee / pit lines), bank.ts (loan terms). SPUM: spum.ts
  reads T1/T2 for the part-worn price (x0.6 now) and the rack sell-back (50% now).
- The cost screen and results: add event KIND and CLASS, damage %, show points, make driven and tyre
  brand to the finished-event record (story-events-next section 4a, 4c). The conditions read that.
- Insurance: broker and insurer deals read the same deal list later; no code now.
- Day clock: storyDay() seeds the daily offer (the first use besides SPUM).
- Save (StorySave, additions, all optional so old saves load): deals?: { live: Deal[]; offers:
  Offer[]; done: {brand, count}[]; day: number; form: FormRow[] }. Deal {id, template, brand, grade,
  left, slot, spot?, signedDay}. Offer {template, brand, grade, expiresDay, seed}. form = the last
  10 events {kind, class, place, damage, make, tyre, show, night}. Bounded lists (MAX_LIST 200,
  id shape ID_SHAPE) so a pasted code cannot grow it; the save version stays 1 (additive).
  Accolades (NOTES): first deal, a deal with each sponsor, with all: read done[].

## 5. BUILD ORDER (each step ends in something the owner sees)

1. DATA + CHECK (no game change): story/dealdata.ts rows (brand, category, rank, window,
   templates) and a node check that every SPONSOR_BRANDS id has a row and the windows/ranks are
   valid. See: a "SPONSORS" list in the testlist/ debug page by rank. ~1 worker round.
2. THE OFFER ROLL, headless: the weight/gradient/boost/limit code and a node tool that prints
   100 seeded rolls at rep 0, 250, 500, 750, 1000 (counts by rank). See: the printed table.
3. SPONSORS SCREEN (in MORE, with "1 OFFER" tag): list offers, the must/get card, SIGN. Signing
   grants the sticker. See: SPUM offer at rep 0, sign, STICKERS screen shows it. No pay yet.
4. THE PAY: sponsorBonus lines + bank lines + signing fee + deal length counting down, the
   results screen "SPONSOR +£X". See: a win with a deal paying a % line in the bank.
5. DISCOUNTS: tyres, parts, repairs, dealers, SPUM terms through dealPerks. See: a price shown
   struck through with the deal's brand, in the shop and the repair bill.
6. CONDITIONS: form record, boosts, clean/show/street/night/endurance bonuses, the let-down
   warning. See: a clean finish paying the GO COMPARED line.
7. ENDINGS: exclusivity cancel warning, rival tyres, TOP drop after bad finishes, police bust
   (when busts exist), renewals. See: the warning text on a slot swap.
8. SPOTS AND DEFAULTS: spot pay S3, defaults S4, the sticker switch warning. See: pay per spot.
9. MAKERS: works bonus, dealer discount, team seats (when the seats exist). See: M1 in a car.
10. LATER: insurers join as brands and art; fuel/oil once they exist as costs; sponsor liveries
    (needs the livery job); accolades.
Phone test list at each step; no step stacks on an untested one.

## 6. OPEN POINTS FOR THE OWNER

1. RANK TABLE: is the rank order right (e.g. CASTRAIT 8, PIRRELLY 9, MARTEENY 9, RED BULLOCK
   10 as the best; DODGY DAVE and the budget tyres 1)? Recommend: accept, change any rank you
   disagree with in the table; it is data.
2. LIVE DEAL CAP: NOTES say "one deal at a time, stacking up to 3". Recommend: 3 live deals, one
   per slot, never two of one slot; raise to 4 above rep 700 only if the phone test finds it thin.
3. FUEL AND OIL: Story has no fuel or oil cost, so those deals have nothing to discount. Recommend:
   fuel/oil deals pay as a "fuel card" flat £ and an endurance/no-failure % bonus now, and gain
   the pit/fuel discount when a fuel cost is added. Do not add fuel to Story for sponsors alone.
4. PRIZE SIZE: sponsors in the late game (rep 1,000: win base 50,000): total sponsor bonus
   capped at +60% of winBase with 3 deals, rank 10 up to +25% alone. The owner's top is
   £500,000 (NOTES 12-24). Recommend: keep the 60% cap, measure the highest prize in step 4 and
   report it before any change.
5. BUSTS AND LET-DOWNS: how hard? Recommend: a bust ends big/top deals and costs 5 rep; a
   let-down (broken MUST) costs 1 to 3 rep and is always warned first; never silent.
6. DATA FIXES: MICKY TOMSON id ('tomson' in the shop, 'mickytomson' in sponsors) and AVAN (a
   sponsor with no tyres). Recommend: add AVAN tyres to the shop later, or keep it as a pure
   deal brand; unify the id in the deals step 1.
