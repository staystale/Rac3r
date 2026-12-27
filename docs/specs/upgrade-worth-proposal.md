# What an ENGINE upgrade is worth: PROPOSAL, not built, waiting for the owner's yes (12-26)

Not one number here is in the game. Computed with `tools/scratch/n28-raisetypes.mjs` (it raises the
totals inside its own run only). Nothing has been raced. Swaps are reasoned from real cars (EST).

## The problem
A road car with a race build climbs to that build's power (src/carlevels.ts `rallyAnchor`); one
without gets its type's flat total at ENGINE 10 (src/upgradeprofiles.ts `ARCHETYPES`). The price
does not look at the gain (src/upgradeprice.ts `stepPrice`). Stock to ENGINE 6: Kar +5 kW per tonne
for £1,960, Coarsa C +95 for £2,040. Of the road cars sold with stock ENGINE 5 or less, the 82 with
no race build pay about £452 a kW per tonne (the middle one), the 74 with one about £62.

## The proposal
Raise the types' level-10 totals only. Race-build paths, prices, and every other stat stay. Nothing
is lowered: no sold car is weaker at stock, 6, 9 or 10 (checked), so nothing paid for is lost.

kW per tonne at stock / ENGINE 6 / ENGINE 9, other stats at stock:

| type | total at 10, now -> proposed | the real-life reason | car | now | proposed |
|---|---|---|---|---|---|
| EVERY, everyday petrol | 1.22 -> 1.90 | the maker's own bigger engine: a 1.6 or 1.7 in a 1.3 Kar | Kar | 58 / 63 / 69 | 58 / 76 / 100 |
| | | | Mikra | 65 / 71 / 78 | 65 / 86 / 113 |
| EVERYD, everyday diesel | 1.38 -> 1.70 | hybrid turbo, big injectors and a map on a 1.9 or 2.0 TDI | Ordi A4 | 66 / 76 / 87 | 66 / 83 / 104 |
| | | | Octayevia | 76 / 84 / 99 | 76 / 91 / 118 |
| OLD, tiny and simple | 1.18 -> 1.60 | the range's bigger engine: a 1.4 in an Uno, a later flat twin in a 2CV | Uno | 51 / 58 / 63 | 51 / 65 / 77 |
| | | | 2CV | 36 / 39 / 43 | 36 / 44 / 54 |
| SALN, ordinary saloon | 1.30 -> 1.75 | the range's V6 in place of the 2.0 four | Mondayo | 78 / 88 / 98 | 78 / 99 / 126 |
| | | | Accord | 77 / 84 / 96 | 77 / 93 / 123 |
| SPORT, sports coupe and saloon | 1.38 -> 1.65 | a bolt-on supercharger or turbo kit | *see below* | | |
| LITE, light sports | 1.42 -> 1.65 | a turbo kit on the MX, a supercharger on the S2000 | MX Fiver | 89 / 100 / 119 | 89 / 105 / 135 |
| | | | S2000 (stock 6) | 139 / 139 / 181 | 139 / 139 / 203 |
| HOTN, cult hot hatch | 1.45 -> 1.70 | a later 1.8 or 2.0 16-valve swap | CR-X (stock 5) | 118 / 127 / 158 | 118 / 131 / 180 |
| | | | Mini | 88 / 99 / 120 | 88 / 105 / 137 |
| MUSCLE, V8 | 1.40 -> 1.70 | a supercharger on the V8 | Muscle (stock 6) | 158 / 158 / 204 | 158 / 158 / 235 |
| | | | Mustung (stock 5) | 144 / 154 / 189 | 144 / 160 / 221 |
| SUV, 4x4 | 1.30 -> 1.55 | a V8 or a later diesel with a bigger turbo | Defunder | 51 / 57 / 64 | 51 / 62 / 75 |
| | | | Jimminy | 59 / 66 / 74 | 59 / 72 / 86 |
| VAN | 1.30 -> 1.65 | the biggest five-cylinder diesel of the range, mapped | Transfit | 54 / 61 / 68 | 54 / 67 / 83 |
| | | | Berlingoh | 58 / 67 / 74 | 58 / 75 / 91 |
| HEAVY, tractor and lorry | 1.25 -> 1.35 | a bigger turbo and pump: the engine stays, so little more | Tractor | 23 / 25 / 28 | 23 / 26 / 29 |
| | | | Skool Bus | 17 / 19 / 20 | 17 / 19 / 22 |
| HOTT, turbo hatch and saloon | 1.80, keep | already a bigger turbo and internals | Focust ST (stock 6) | 150 / 150 / 233 | same |
| | | | Model 3 (stock 7, own total 1.25) | 176 / 176 / 204 | same |
| ICON, tuner turbo | 2.10, keep | already the big-turbo cars | *all best-known ones have a race build* | | |
| SUPER, supercar | 1.32, keep | near its limit from new, starts at 7 | F355 (stock 7) | 187 / 187 / 225 | same |
| R6 to R9, purpose-built racers | 1.40 to 1.09, keep | built to their limit | not looked at one by one | | |

SPORT: its two best-known cars do not move. The RX-8 has a race build (130 / 157 / 236) and the
Roadstar has a total of its own, 1.60 (79 / 97 / 118). It moves the ZX, Cavaleer, 155, Primerah and
the other SPORT cars with neither.

## What it does overall
- Cars with no race build and stock ENGINE 5 or less that gain under 20 % from stock to 9: 20 -> 0.
- Their middle price a kW per tonne, stock to 6: £452 -> £221 (race-build cars about £62: still the
  better buy, no longer by 7 times). Kar £367 -> about £110; Coarsa C stays £22.
- Coarsa C stays 55 / 150 / 164: twice a Kar at 6 and 1.6 times at 9 (now 2.4 times at both).
- Cars with a weak race build move too, since their type carries them on past it: 107 63 / 79 / 87 ->
  63 / 84 / 110, and Aygoh, C1, Twingo, Cleo5, Passatt, the folk-race estates, 500 Abarth, Cleo RS,
  Corolla GR, Renolt Twingo, E46, R2, Mustung S550. Without that a Kar would pass a 107.

## Tied to it: to be measured together before it goes in
- Rivals and front runners in these models get quicker at the same levels, so the small-hatch cups
  get harder for a car that does not move (Coarsa C).
- `?fieldblend` and `?evenfront` build rivals to the middle of what front runners reach: it rises.
- Folk-race fits (`fitToBand`) reach the band's top at a lower level.
- Series reach goes by kW per tonne (docs/specs/upgrade-variety.md SERIES REACH): more everyday cars
  would fit some series when upgraded. The counts there need running again.
- Resale and repair bills follow the price of the levels, not the power: no change expected.
- Tyres, brakes and grip do not grow with the power: a 1.9 total in a front-driven car is unproven.
