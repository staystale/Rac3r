# Challenges (?challenges): plan

A bonus 1 on 1 against the next rank up (owner 12-27: CHALLENGE, PROVE YOURSELF. / SHOW THEM.).
Built so far: the EVENTS row and the card, display only (menu/challengecard.ts, story/challenge.ts).
The sections from "Not built" on are a PLAN for the owner's yes.

## What exists and is reused

- The card is the circuit event's clear card: name, race row with WEATHER (addRoundRows), GRID SIZE and
  the rivals' rank, your car and the rival's, ENTRY and WIN in gold, START / BACK / MORE INFO, with
  class, limits and the ENGINE / BODY bars under MORE INFO (addSpecBlock). A challenge is held as one
  StoryEvent-shaped value (circuit, one round, 1 rival, your class's band) so those pieces take it as
  they take any event. When worker/n31-onecard's shared pieces are merged, the build uses them.
- Rival, car, track: the rank is the next one in story/ranks.ts RANKS; its dials are the rival ranks'
  (RIVAL_RANKS, fieldblend.ts blendOfField / blendDials with one driver of that rank); its car is a
  class mate of yours (carclass.ts classMates, not your model; story/eventcar.ts pool rules); the track
  is the first venue of the first Story event your car fits (events.ts fitsEvent); launch is
  menu.api.launch as startRound in eventcard.ts does it (ai: 1, aiTune, aiCars 'class', aiFront).
- Power vs skill: the rival's car is the same class as yours, so hardness comes only from the rank's
  skill dials; nothing else added.
- Pay and rep: payoutOf (payout.ts) and repAt (streetrace.ts), see figures.

## Figures (PROPOSED)

- WIN = 2 x the first prize of a street race of two cars at your rep: payoutOf(rep, 2).ladder[0] x 2,
  rounded to 5. Reason: a 1 on 1 is a short race; double a street race's top prize reads as "good
  money" without passing a championship round.
- REP = 2 x repAt(1, 2, 1) = +30 (the hardest street win gives 15; with ?repladder a street win gives
  half). Between ranks is 250 to 450 rep: about 9 to 15 challenges' worth, so rank still needs events.
- ENTRY: FREE (street races charge 10 to 15 % of the prize).
- At 259 rep (ROOKIE, Coarsa): vs AMATEUR, WIN 4,100, REP +30. At 1100 rep (VETERAN): vs EXPERT,
  WIN 125,000, REP +30 (the pay curve is steep at the top; this follows the street pay, so ask).

## Not built: how it would work

- Saves: `save.challenges: Rank[]` (ranks beaten) and the day of the last try; saved on finish only.
- Street offers by rank: a beaten rank opens street offers whose front runners include that rank. The
  offer's dealing rep is lifted to that rank's rep (ranks.ts RANKS) when the field is blended
  (fieldblend.ts blendStreet); an offer already dealt keeps its field (rampRepOf).
- A loss: no entry fee, so nothing to lose but the try; rep -3 (street last place is -1) and the
  challenge stays. Damage and fines as any race.
- How often: first win per rank is the one that opens the street races. After that a rematch pays half
  and comes back each game day. Never more than one challenge on the row (your next rank).
- Top rank: no row.

## The owner's choices

1. The figures: WIN, REP, ENTRY free, the loss of rep (-3).
2. Whether a won rank's rematch exists, its half pay and its daily return.
3. Whether the rival's track is the first fitting event's venue or one of a short list for challenges.
4. The row's words and the start button's: SHOW THEM, and which lines sit where.
5. Whether a 1100 rep player meeting EXPERT is paid 125,000 (street pay's own curve) or capped.
