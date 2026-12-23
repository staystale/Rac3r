# STORY STREET RACES - the plan (?storymoney; NOT BUILT, for the owner's yes)

Owner design (NOTES "OWNER 12-22 STORY MONEY", "RUNS, REP AND LOANS", "HIGHWAY RUN ANSWERS",
"12-21 STORY PRIZES"): street races are the Story events against OTHER CARS, beside the highway
runs (you vs traffic). The number of rivals varies; where the prize lands (top 3 only, or down to
last) varies and is DECLARED before the start; prizes grow and the street AI gets harder as rep
rises, within the chosen Story difficulty; races change and vary all the time; a SMALL entry fee
(about 10-15 % of the winning prize); resets are free; quitting is free; damage costs only through
the repair bill and fines (?storycosts, worker GR); a loan takes its share of any pay; there is
ALWAYS a street race on offer. Every number below is a PROPOSAL.

## 1. What exists (reuse, no second system)

| Need | Already there |
|---|---|
| A race against AI on a public road | The endless highway with `ai` (1-20), `diff` (0-4), `aiCars` ('class'), `aiTune`, a `finish` code km5/km10/km20, traffic and litter sliders: `LaunchOpts` (game/state.ts), game/menuflow.ts applyLaunch. Test level `highway-ai` is 5 AI, no traffic. |
| Places and results | ai/hwFlow.ts: `endRace` ranks every car (over the line first, by time; the rest by road distance), `flow.results`, `flow.myPlace`; `atFinish` ends the race as YOU cross; the getaway ('away', you left far behind) also ends it. |
| Rivals by class | game/grid.ts `aiCarIds` ('class' mode): the player's class mates (carclass.ts `classMates`, by levels and build); a one-car class is a one-make field. |
| AI strength | ai/tune.ts: `AiTune` dials (skill, spread, risk, aggression, defence, mistakes, pace) from the 5 difficulties; `LaunchOpts.aiTune` takes custom dials. Centres: skill .3 .4 .5 .6 .7 (+0.1 preset). |
| The offer / version system | story/highwayrun.ts (`versionOf` from the Story day's seed, `offerNow`, `payOf`, `repOf`, `payRun`, MOODS list), story/storyday.ts (day + `seededRandom`), `save.hw = { day, done }` (a finished version is replaced at once by the next in line). |
| Launch + settle | story/storyrun.ts (`beginStoryRun`, `settleStoryRun`), `LaunchOpts.story`, game/sim.ts (pays at the finish), game/menuflow.ts `storyResultOf` (the results screen's pay line). |
| Cards and panels | menu/storyhwrun.ts (`addHighwayCard`, `showHighwayRun`, `startRun`), menu/storyscreens.ts EVENTS. |
| Pay and loan | story/bank.ts `payFromPrize` (the loan's share), `addPayment` (the BARCLUNKS line). |
| Scenery and roads | highway/presets.ts roads (motorway, interstate, dual, walled, twisty), sceneries (countryside 0, city 30, desert 80 rep: `SCENERY_REP`), the city lots (highway/city.ts). |
| Street circuits | venue levels with street layouts (albertpark, moanaco, montreal, lalively): lap races with `ai` + `aiCars`, no new code - a PHASE 2 option (section 8). |

There is NO dedicated street-race level and no Story street race today. The highway is the street.

## 2. The version (what is on offer)

`story/streetrace.ts` (new, pure data and maths like highwayrun.ts, node-testable): a
`StreetVersion` is made from the Story day seed (the offer chain, never twice in a row):

- name + mood (about 30, owner approves): "DOCKSIDE DASH", "LAST ONE HOME BUYS THE CHIPS", "TAXI RANK CHALLENGE", "SUNDAY SPEEDERS" ...
- road (dual, twisty, walled; motorway / interstate only on the long ones) and scenery open at this
  rep (the highway's SCENERY_REP), day or night with the hour (as highway versions);
- length 5 / 10 / 20 km (the highway's finish codes);
- RIVALS: 3-9 (a field of 4-10 cars with you), declared;
- PAID PLACES: top 3, top half, or ALL, declared ("TOP 3 OF 8", "ALL 6 PAID"); weights 45 / 35 / 20 %;
- rival cars: your class mates (section 5), a "ONE MAKE" field when the class is one car;
- traffic light (0-0.8) and litter (0-1): the rivals are the main hazard;
- difficulty line for the card: ROOKIES / LOCALS / HOT SHOTS / HARD MEN (from the tune, section 5);
- prize ladder, entry fee, rep for each place (section 4), all computed, shown before the start.

How many on offer: THREE at a time on the card (a short list so the player can pick by their
purse and nerve), refreshed at the player's midnight; a finished race is used up and the next in
the day's chain takes its slot at once, so there are always three (never fewer than one). A
crash-out, a getaway or a quit uses nothing up. (Question 1.)

## 3. The offer card and the pre-race panel

EVENTS gets a STREET RACE card under the HIGHWAY RUN card (rowButton, 'cat go'): the
first on offer, its name, "6 RIVALS · TOP 3 · £450", locked with the reason until you hold the
driving licence and a car (NEEDS LICENCE / NEEDS A CAR), and NEEDS £FEE when you cannot pay.
Tapping opens a short list of the three (name, length, field, fee, winner's prize), then the
panel (same pane style as showHighwayRun):

```
DOCKSIDE DASH · LAST ONE HOME BUYS THE CHIPS
CAR            your car, as you own it
RIVALS         6 · LOCALS (their class, e.g. 'HOT HATCH' / ONE MAKE)
LENGTH         10 KM    ROAD  DUAL CARRIAGEWAY · CITY    TIME  NIGHT 23:00
TRAFFIC        LIGHT
PAID PLACES    TOP 3 OF 7
1ST £450  2ND £280  3RD £115      (4TH AND BELOW £0)
ENTRY FEE      £55  (taken at the green)
REP            1ST +6  2ND +5  3RD +4  FINISH +1
FREE: RESETS · QUITTING · A CRASH-OUT (the fee is the only risk)
START RACE ▶ (£55)      ◀ BACK
```

No new banners. The results screen's existing Story pay line gets "2ND OF 7 · +£280 · REP +5"
(ResultsActions.story gains the place; no new element).

## 4. Pay, fee, rep (proposals)

Winner's prize P = length base (km5 320 / km10 400 / km20 480) x (1 + 4 % per rival over 3, cap
+24 %) x (night +10 %) x difficulty (mobile 1.10 .. real 0.90, the highway's table) x (1 + rep/500)
x a version spread 0.9-1.1, rounded to £5. Place k of N paid pays P x f(k), `f(k) = 1 - 0.75 x
(k-1)/(N-1)` (a steady fall, the last paid place 25 % of P; N = 1 pays P).
ENTRY FEE = 10-15 % of P by version (12 % on average), rounded to £5, at least £10.

| Example | P | fee | places |
|---|---|---|---|
| rep 0, GAME, 10 km, 6 rivals, top 3 | £450 | £55 | £450 / £280 / £115 |
| rep 500, same version | £900 | £110 | £900 / £560 / £225 |
| rep 1000, REAL, 20 km, 9 rivals, ALL paid (10) | ~£1,700 | ~£205 | £1,700 down to £425 |

The last paid place (25 % P) always beats the fee (12 %): finishing in a paid place is a profit,
below it you lose only the fee. A loan takes its share of every prize (`payFromPrize`).
REP: 1st +6, 2nd +5, 3rd +4, top half +3, a finish +2, last +1 (never negative: free to lose),
times 1 .. 2 by hardness (field size, night, traffic, AI tier) - a win lands at 6-12, the owner's
"about 5-10". A getaway or crash-out gives nothing. (Questions 3 and 4.)
Money and rep reuse the highway's constants where the same (REP_PER_BASE 500, difficulty table).

## 5. The AI: harder with rep, within the difficulty

- Rival cars: `aiCarIds` 'class' mode gives YOUR class mates (fair by construction). Plan: the
  version carries an explicit `rivalCars` list (class mates, shuffled by the version seed) instead
  of the live draw, so the card can name the field and the same race gives the same cars; the
  launch passes it (a small extension of `aiCars`: a list of ids as well as 'class' / 'same').
- Tune: skill = SKILL_CENTRE[diff] + 0.1 + 0.08 x min(rep, 1000)/1000; pace and aggression likewise
  a smaller slope (+0.04 / +0.03); spread and mistakes fall slightly with rep. The 0.08 rise is
  under the 0.1 gap between difficulties, so a MOBILE street race at rep 1000 stays easier than a
  GAME one at rep 0. Passed as `LaunchOpts.aiTune`, so no AI code changes.
- Card wording: ROOKIES / LOCALS / HOT SHOTS / HARD MEN from the tune's skill.
- Needs testing (checkpoint S4), not assumed: AI racers with traffic and litter on (the existing
  `highway-ai` test has traffic 0); a grid of 7-10 on a 2-lane road (gridColumn narrows on narrow
  roads); the getaway ending ('away'): proposal - when it fires the race ends with no pay (you were
  left behind: "free to lose"), the fee already taken; the AI's own reset/stuck handling on the
  hwFlow road frames; frame time with 9 AI + traffic on a phone-class device (tools/framecheck.mjs).

## 6. Money flow, free quitting and the fee

- The fee is taken when START RACE is tapped (a BARCLUNKS line "Street race fee - NAME"), kept in
  `StoryRun`, and REFUNDED if you leave before the green light (the grid / start sequence). After the
  green it is spent. A restart after the green is a new entry, the fee again (question 3).
- A finish pays by place (ladder x loan share), rep by place, the version is used up. Quit / pause
  exit / crash-out / getaway: no pay, no rep, nothing else costs - except the repair bill and any
  fines of ?storycosts (the run's `dmgBill` is already on the results row), plus the fee already spent.
- You cannot start without the fee in your money (no overdraft); the card says NEEDS £55.
- Save: one optional `save.street = { day, done }` like `save.hw` (clean in save.ts, in the save
  code; storysavecheck round trip).

## 7. Build order and checkpoints (each ends with the foreman's look)

- S1 DATA (story/streetrace.ts + storysavecheck): version from the day seed, ladder, fee, rep, tune
  by rep; checks: same day same offers, used-up replacement, fee 10-15 % of P, last paid place > fee,
  ladder sums and falls, rep monotonic, tune rises under the difficulty gap, save round trip. PRINT the
  table of 40 versions at rep 0/100/300/600/1000 x 5 difficulties. CHECKPOINT: the owner approves the
  numbers and the name list.
- S2 LAUNCH + SETTLE: `StoryLaunch` becomes highway | street, `settleStoryRun` pays by `flow.myPlace`,
  fee taken at the launch and refunded before the green, the results line. CHECKPOINT: a headless
  race on the PC with forced places pays the ladder and the refund works; storysavecheck.
- S3 MENU: the card, the list of three, the panel, the results line; text-overlap check; pictures at
  390x844 and 844x390. CHECKPOINT: pictures read right.
- S4 AI: the explicit rival list through `aiCars`, the tune by rep; MEASURE (no targets set by me):
  per difficulty and rep, the AI finish rate, crashes, the player's win rate with the autodrive, the
  gap between first and last, getaway frequency; report the numbers and let the phone test decide.
- S5 ROAD: AI + traffic + litter, 3-9 rivals on 2-4 lane roads and the city scenery, frame time on a
  phone-class device, worldhash and simhash unchanged with the switch off.
- S6 VARIETY AND DOCS: all moods and hours, scenery by rep, testlist entry, NOTES, a phone test.

All behind ?storymoney (the highway runs' switch): off, nothing changes.

## 8. Later options (not in this plan)

STREET CIRCUIT races (a lap race on Albert Park / Moanaco-style venues with `ai` and laps, the same
panel with LAPS); a rematch of a rival; rivals' names and numbers kept (Story drivers); insurance
changing the repair bill; championships of street races.

## 9. Questions for the owner

1. THREE offers on the card (a pick by purse and nerve), or one at a time like the highway run?
2. Roads: dual / twisty / walled / city lanes only, or motorways too (the long ones)?
3. Entry fee: taken at the green and spent, refunded if you leave on the grid, kept if you quit
   after the green - right? And a RESTART after the green: a new fee?
4. Rep: last place +1 (never negative, "free to lose"), or the foreman table's -1 for dead last?
5. Paid places: top 3 / top half / all, weights as shown - and the last paid place at 25 % of the winner.
6. When you are left behind (the getaway ends the race): no pay and the fee gone?
7. Rivals: your CLASS mates (fair), or also a few cars from a class above/below at high rep?
8. Do rivals show their names and race numbers (fixed Story drivers) or stay anonymous for now?
9. Street circuits (Albert Park etc.) as a later variety, yes or no?
