# Rivals' looks (?rivallooks)

You can read who is quick from the car. Looks only: driving, dealing, pay and the player's own
deals do not change. Needs `?stickers` (the sponsors' art). Off: the grid as it was.

## The three types

| Type | Paint | Sponsors |
|---|---|---|
| Rookie | one colour, half of them faded (all at a banger meeting), some with an odd panel | none, or one small local sticker |
| Amateur | two colours: a stripe, bonnet and boot, sides, nose or tail | one or two, local or national |
| Pro | a full race design in three colours, painted rims | the bonnet, both doors, and the boot and windscreen where a logo fits |

- An event says the type: AMATEURS (its slowest kind) are rookies; LOCALS, AGGRESSIVE, DIRTY and
  HOTHEADS amateurs; VETERANS, PROS and the front runners pros. Elsewhere the driver's skill does,
  at the AI DRIVERS panel's marks (under 0.45 a rookie, over 0.75 a pro).
- The scene says the sponsors: local names at the short ovals, big and tyre brands at circuits,
  hill climbs and stages, top brands at grand prix tracks and big ovals. None on the road or on a
  track day.
- Colours and sponsors come from the driver's name, so a driver looks the same each time.

## How it is built

- `src/rivallooks.ts`: the tables and `dressOf` (name, type, scene, body colour).
- `src/render/colourparts.ts`: the patterns. They recolour a car's own body pixels; no new art.
- `src/render/stickers.ts`: a rival leaves off a logo too small to read. The number is always clear.
- `src/game/gridlook.ts` `dealFavourites`: each driver's favourite colour, unless it is close to
  the player's or to another car of its model, or two cars have it already.
- `src/game/grid.ts` `dressRival`: puts it on the car. One sprite a car, as before.
- `node tools/rivallookscheck.mjs` checks the tables.

## Open

- Regulars: an event deals new names each round, so a driver is not yet somebody you meet again
  through a season. Dealing an event's names from its season would do it; that changes the deal.
- `?fieldblend` deals levels, not kinds: `typesOfField` needs its rows when the two meet.
