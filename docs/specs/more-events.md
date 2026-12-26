# More Story events (all 26 approved by the owner 12-26, and the bigger grids)

Owner 12-26: a lot more events with the cars and tracks we have; more rallies, a couple of grass track,
stock cars on tarmac ovals; most grids 8 to 10 cars, a couple small and hard; rival skill and aggression
rise through them. Cars = the grid with the player. Pools, laps and pay are to be checked when built.

## STOCK CARS ON TARMAC OVALS
A new type of event.

| Event | Cars raced | Tracks | Grid | Rep |
|---|---|---|---|---|
| BUMPER TO BUMPER | Small hatches | Stock Car | 12 | 5 |
| WHERE'S YOUR WING MIRROR | 1.5 to 2.0 L hatches | Stock Car, Old Wobbly | 10 | 50 |
| WOBBLY WALLOP | Saloons | Old Wobbly, Malarkey Park Oval | 10 | 100 |

## GRASS TRACK
Only two, as we have one track.

| Event | Cars raced | Tracks | Grid | Rep |
|---|---|---|---|---|
| SHEEPDOG TRIALS | 1.5 to 1.6 L hatches | Grass Track | 10 | 20 |
| MOW MONEY | 2.0 L sports cars | Grass Track | 8 | 100 |

## RALLIES

| Event | Cars raced | Tracks | Grid | Rep |
|---|---|---|---|---|
| LAMB CHOP CUP | Small hatches | Llanfairsheepdip, Sweaty Lamb | 8 | 5 |
| COWPATT CLUBMAN | 2.0 L saloons | Pen-y-cowpatt, Killder | 10 | 50 |
| CHEESE AND BRAKES | 2.0 L hatches | Col de Fromage, Mont Brakefade | 10 | 200 |
| FLAT PACK RALLY | Fast saloons | Ikeaflatpack, Brrrmeatballen | 10 | 300 |
| SAND IN YOUR SANDWICHES | Fast saloons | Sahara Sandpants, Wadi Dusty Bin | 8 | 350 |

## RALLYCROSS

| Event | Cars raced | Tracks | Grid | Rep |
|---|---|---|---|---|
| DIRT CHEAP | 1.5 to 1.6 L hatches | Croughed RX, Blighty Park RX, Slidden Hill | 8 | 50 |
| HALF AND HALF | 2.0 L hatches | Crossover Cross, Nitrous Nook, Knobhill RX | 8 | 200 |
| STADIUM SLIDE | Hot hatches over 2.0 L | Stade de Prance, Wobbly Stadium, The Bird's Mess | 8 | 300 |

## HILL CLIMBS

| Event | Cars raced | Tracks | Grid | Rep |
|---|---|---|---|---|
| FROWN TOWN | 2.0 L hatches | Gurston Frown, Hairwood Hill | 10 | 100 |
| LOTION MOTION | 2.0 L sports cars | Lotion Park, Les Danglers | 8 | 150 |
| HAIRUNA AFTER DARK | Big sports cars, at night | Hairuna Pass | 8 | 200 |
| SPIKES PEAK PUSH | Supercars | Spikes Peak | 8 | 500 |

## CIRCUIT RACING
All need the ARDS licence.

| Event | Cars raced | Tracks | Grid | Rep |
|---|---|---|---|---|
| BIG BOOT BASH | 2.0 L and bigger estates | Cadwallop, Dongington, Croughed | 8 | 100 |
| SUNDAY BEST | Big saloons | Imolasses, Zandvroom, Red Bullock Ring | 10 | 250 |
| FIVE TO SURVIVE | 2.0 L sports cars, all pros | Oultonpork, Thruston, Brands Snatch | 5 | 250 |
| NERD RUN | Hot hatches over 2.0 L | Nerdburgring Nordschlep | 10 | 300 |
| CORKSCREW CUP | Big sports cars | Laguna Seka | 10 | 350 |
| PASTA AND PADDOCKS | Big sports cars | Monzarella, Mugellow, Imolasses | 10 | 400 |
| FOUR FIGURE EXCESS | Supercars, all pros | Bathworst, Interlagoon | 4 | 600 |

## DRIFT
Scored on your slides. The Story side of drifting still has to be built.

| Event | Cars raced | Tracks | Grid | Rep |
|---|---|---|---|---|
| BACK END OUT | Any rear-drive car | Slidden Hill Drift, Knobhill The Hill | 8 | 50 |
| TURNING JAPANESE | Any rear-drive car | Mayhem Sportsland, Ebisoo Minimart, Fudji Drift Reverse | 8 | 200 |

## Bigger grids for today's events

Tinned Sardine 5 to 8, Hilltop Hustle 6 to 8, Chelsea Tractor 7 to 8, Beige Box, Rally Replica, Second
and Third Mortgage 7 to 9. Torque and Tears and Featherweight Frenzy stay at 4.

## As built (?moreevents, needs ?storyevents and ?morecircuits)

Rows: src/story/moreevents.ts (the 24 rows without the drift pair, the bigger grids, the
switched-off-track filter), put into EVENTS by story/events.ts. Rounds: one per listed track; one or
two tracks listed = 3 rounds (A, B, A). Laps by `lapsOf` as today. Licence: stock cars, grass, hills
the driving licence; rallies, rallycross, circuits ARDS. STOCK CARS is a type (kind `stock`) in the
EVENTS list; its trophy is the grass track cup until one is drawn. HAIRUNA AFTER DARK sets `hour: 22`.
Grids: game/gridlook.ts (a model repeats only when the pool is used up; a repeat takes a livery away
from its model's others in colour; numbers are one each). Check: node tools/moreeventscheck.mjs.
