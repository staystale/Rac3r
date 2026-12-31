# RAC3R code map

Made by `node tools/codemap.mjs` from the files' own headers: do not edit `code-map.md` by hand.
Edit this page (`code-map-intro.md`) for the overview, then run the tool again.

## How the game hangs together

1. `main.ts` boots, `game/loop.ts` runs each frame, `game/sim.ts` steps the world at a fixed rate,
   `render.ts` draws it. `game/state.ts` holds the shared state.
2. `game/menuflow.ts` goes between menu, launch, pause and results. `game/session.ts` is one event:
   lap times, reset, restart.
3. `vehicle.ts` and `src/physics/` are the car. They never know what an upgrade is called.
4. `src/ai/` is one driver for everything: racers (`driver*`), highway traffic (`traffic*`), Test
   Centre learners (`roam*`), parking (`park*`), drift (`drift*`), police.
5. `src/world/` is the ground, weather, wear and barriers. `src/world/levels/` is one file per
   track, with traced roads in `levels/venues/`. `src/highway/` builds the endless road.
6. `src/story/` is Story's rules and money, with no screens in it. `src/menu/story*.ts` are its
   screens. `story/save.ts` is the save; `story/bank.ts` `moveMoney` is how money moves.
7. `src/core/` holds the switches: `fixes.ts` lists them all, `standard.ts` those that are now the
   game, on in every page. `src/testlist.ts` is what waits for a phone test.
8. `src/hud/` is what shows while driving. `src/audio*.ts` is sound.

## Where the numbers live

| What | File |
|---|---|
| Cars | `cars.ts`, `newcars*.ts`, `roadrows*.ts`, `rxroadrows18.ts` |
| Car worth | `carvalues.ts` |
| Car classes | `carclass.ts` |
| Upgrade levels, prices, variety | `carlevels.ts`, `upgradeprice.ts`, `upgradeprofiles.ts` |
| Tyres | `cars.ts` TYRES, `tyrerange.ts`, `tyres2.ts` |
| Surfaces | `world/surfaces.ts` |
| AI difficulty and personalities | `ai/traits.ts`, `ai/tune.ts` |
| Traffic mix and driving styles | `ai/trafficStyle.ts`, `ai/trafficLife.ts`, `ai/trafficQuirk.ts` |
| Police | `ai/policeHeat.ts`, `ai/trafficPolice.ts` |
| Story events and rep steps | `story/events.ts`, `story/moreevents.ts`, `story/earlyevents.ts`, `story/eventladder.ts` |
| Story pay | `story/payout.ts`, `story/highwayrun.ts`, `story/streetrace.ts`, `story/hwbonus.ts` |
| Career difficulty | `story/careerramp.ts` |
| Loans | `story/bank.ts` |
| Buying and selling | `story/market.ts`, `story/sell.ts`, `story/upgradebuy.ts`, `story/tyrebuy.ts`, `story/spum.ts` |
| Repairs and fines | `story/repairbill.ts`, `story/runcosts.ts` |
| Homes | `story/homes.ts` |
| Sponsors (the brands) | `sponsors.ts` |
| Sponsor deals | `story/dealdata.ts`, `story/dealoffers.ts`, `story/dealpay.ts` |
| Tyre warmer | `story/warmer.ts` |
| Race licence (ARDS) | `story/ards.ts` |
| Which cars a series takes | `seriesspec.ts`, `seriestypes.ts` |
| Weather and clock | `world/weather.ts`, `world/worldweather.ts`, `world/clock.ts` |

Generated files (change the tool, not the file): `carstats.ts`, `enginelevel-data.ts`, most of
`world/levels/venues/`.
