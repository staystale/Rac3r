# Rivals' looks (?rivallooks)

You can read who is quick from the car, and everything on it is something the player can pick for
that same car: the paint shop's colours, laid on the car's own parts (render/colourparts.ts), the
rims screen's rims and spokes, the sticker editor's spots and brands. Looks only: driving,
dealing, pay and the player's own deals do not change. Needs `?stickers` (the sponsors' art).
Off: the grid as it was.

## The three types

| Type | Paint | Sponsors |
|---|---|---|
| Rookie | one dull colour, bare grey or black trim, the car's own rims | none, or one small local sticker |
| Amateur | two colours | one or two, local or national |
| Pro | three contrasting colours, gold, chrome or white rims | every spot: bonnet, doors, boot, windscreen |

- An event says the type: AMATEURS (its slowest kind) are rookies; LOCALS, AGGRESSIVE, DIRTY and
  HOTHEADS amateurs; VETERANS, PROS and the front runners pros. Elsewhere the driver's skill does,
  at the AI DRIVERS panel's marks (under 0.45 a rookie, over 0.75 a pro).
- The scene says the sponsors: local names at the short ovals, big and tyre brands at circuits,
  hill climbs and stages, top brands at grand prix tracks and big ovals. None on the road or on a
  track day.
- Colours and sponsors come from the driver's name, so a driver looks the same each time.

## How it is built

- `src/liverypicks.ts`: what the shops offer, read by the shops and by the rivals.
- `src/rivallooks.ts`: the tables and `liveriesOf` (a grid: driver, type, scene, car).
- `src/game/gridlook.ts` `dealFavourites`: each driver's favourite colour that no car on the grid
  wears, never close to the player's or to another car of its model; past that, two cars a colour.
- `src/game/grid.ts` `liveriesOfField`, `makeRacer`: put on with `applyLivery`, as the player's. One sprite a
  car, as before.
- `node tools/rivallookscheck.mjs` checks the tables.

## Open

- Regulars: an event deals new names each round, so a driver is not yet somebody you meet again
  through a season. Dealing an event's names from its season would do it; that changes the deal.
- `?fieldblend` deals levels, not kinds: `typesOfField` needs its rows when the two meet.
