# Challenges (?challenges)

The locals call you out. In each type of event (owner 12-28) the type's own list starts with its
challenges: one a rank, against that rank, a one-round race of the type, free to enter, good pay and
rep. Built behind `?challenges` (needs `?streetraces`; the event types need `?storyevents`).

## What is where

- `story/challenge.ts`: the ladder, the money table (`CHALLENGE_TABLE`, the one place the figures
  live), the state of a challenge, the event built from a type's own event, paying a result.
- `story/challengefield.ts`: the rivals: dials from the rank's place on the climb (ranks.ts
  RIVAL_RANKS, careerramp.ts climbDials), cars from your class built up to YOUR car's figure
  (carpace.ts paceFigure, aiupgrades.ts) and never past your own ENGINE and BODY levels or out of the
  event's class: the same limits for both sides, harder by skill only.
- `story/challengestreet.ts`: the street challenge as a street race (the street path as it is).
- `story/challengesave.ts`: `save.challenges` (id: best place, won, day of the last win). Additive:
  an old save has none; junk is dropped on load and on a pasted code.
- `menu/challengecard.ts`: the rows (top of each type's list, `showEventGroup` in storyevents.ts and
  `showStreetOffers` in storystreet.ts call it) and the card in the circuit card's order.
- Settlement: `story/runcosts.ts` (a challenge round settles as a round but pays by
  `payChallenge`; a street challenge is paid by `payStreet` and written down after it).

## How it runs

- The street: a street race on the highway, 3 to 8 km by rank, `StreetVersion.challenge` set,
  one paid place, no fee.
- Laps (grass, stock, rallycross, folk, circuit): the event path with one round: a copy of the first
  event of the type that takes your car, in one of the type's venues open at that rep, at most 3
  laps, the bracket narrowed to your own class.
- Stage (hill climb, rally): the same event path (one run, a start slot dealt from the id), as those
  events run their rivals today.
- Not offered: TRACK DAY (no rivals, no prize), DRIFT / PARKING (score events: later, with their own
  rule), HIGHWAY RUN (solo: a challenge means a rival).

## The ladder (type x rank)

Open from the rep of the rank below, never before the type's own first event; the open ones and ONE
locked one with its REP are shown, beaten ones stay (a rematch). Rivals are the rank's drivers.

| Rank | Opens at rep | Rivals | Win: no switches | Win: the morning link |
|---|---|---|---|---|
| ROOKIE | 5 (100 with ARDS) | 1 | 1,280 | 1,260 (1,370 where ARDS) |
| AMATEUR | 150 | 1 | 2,500 | 1,480 |
| SEMI-PRO | 400 | 2 | 7,900 | 2,150 |
| PRO | 700 | 1 | 31,400 | 7,900 |
| VETERAN | 900 | 2 | 39,400 | 24,900 |
| EXPERT | 1100 | 3 | 62,500 | 62,500 |

The two columns differ because the pay rule (payout.ts) reads the rep through the career scale
(?repladder), which the link has on. The prize is fixed by the challenge, never by the player's rep:
`payoutOf(openRep, rivals + 1).ladder[0]` x `payTimes` (2 for ROOKIE to PRO, 1 for VETERAN and
EXPERT), so an easy challenge is no free money later. A rematch pays half.

Street offers against the challenges (`tools/challengecheck.mjs`, under the link's switches, the best
street win over 600 offers at each rep; the challenge column is the best one open at that rep):
street wins are under the challenge up to rep 259 (1,300 vs 1,480), over it at 399 (1,625 vs 1,480),
at 699 to 1,300 (7,925 to 147,500 vs 2,150 to 62,500: the street pay curve runs away at the top).
The owner decides whether the top challenges should follow it.

First event of each type opens at: GRASS TRACK, HILL CLIMBS, RALLYCROSS rep 5; STREET RACES, STOCK
CARS rep 20; RALLIES, FOLK RACE, CIRCUIT RACING rep 100 (ARDS). Six ranks x eight types = 48.

## Figures (PROPOSALS, one table: CHALLENGE_TABLE)

- WIN: as above. REP: +30 for the first win; a rematch (once a game day, after a win) pays half.
- ENTRY: free. LOSS: -3 rep, nothing else (damage and fines as any race).
- Win once, paid once: ACCEPT pays; a retry or a restart pays nothing.
- The rival drives one model for the whole field, chosen from your class by the challenge's id and
  built to your car's pace figure within your ENGINE and BODY: the card shows the car the race deals.

## What is not built

- Street offers opened by a beaten rank (`ranksBeaten(save)` already lists them).
- A face and a car look per place: the names are dealt per challenge (so a place keeps its
  faces) and shown on the card; the race uses the rank's look (rivallooks), not a unique one.
- DRIFT and the ladder types (touring, GT, world rally, F1) have no challenges yet.
- With the game clock off (night forced) the game day stays 0, so a rematch has no daily limit.

## The owner's choices

1. The figures: pay x2, rep +30, the loss -3, the rematch half and daily.
2. Whether rep 5 is right for ROOKIE (one over the first events' own rep 5 to 20).
3. Whether the top ranks' prizes should follow the pay curve (125,000 at EXPERT) or be capped.
4. Drift challenges, and the ladder types when they are built.
5. How a beaten rank opens street offers (the plan: the offer's dealing rep is lifted to that
   rank's rep in `fieldblend.ts blendStreet`).
6. When the shared card pieces of worker/n31-onecard are merged, the card moves onto them.
