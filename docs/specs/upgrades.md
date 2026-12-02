# Upgrades - the design (owner OK 11-30)

Built on what was already agreed (TODO.md H: the five stats; RACE CONVERSIONS AND SERIES ENTRY; THE
AGREED GARAGE; NOTES ONE CAR, MANY SPECS; BRIEF.md section 4, the 10 pips) with the owner's answers of
11-30. The open work and its order are in TODO.md H; this page is the design and the per-car table.

## The five stats (agreed, TODO H)

ENGINE (top speed, acceleration, heat / seize resistance), BODY (every damage - NOT the puncture chance,
QUALITY's alone: owner 11-30, "only quality should";
trim colour; WEIGHT - a stripped, lighter shell), DRIVETRAIN (acceleration, shift speed, grinding
chance), SUSPENSION (usable grip; how much the ground steers you), QUALITY (random faults: punctures,
leaks, 1-30 s power losses with smoke). Tyre pressure in the garage: DROPPED (owner 11-30: "not
needed ... complicates it too much"). Aero (wings) belongs to BODY; brakes are not a stat.

## The ladder (owner 11-30)

Every stat 1-10 (BRIEF's pips):

| levels | what |
|---|---|
| 1-2 | banger (worn; repairable up to the car's stock) |
| 2-4 | road car / modded |
| 4-6 | race spec |
| 6-8 | peak performance, pro modded ("8 pips = peak reality") |
| 8-10 | engine swapped / spaceframe / extreme (headroom "for fun") |

## Stock levels: per car and per stat

A car as sold (its ROSTER row, exactly as today) sits at its own stock level on each stat.

| stat | road cars | rally / RX race builds |
|---|---|---|
| ENGINE | 3-7 by power to weight: under 70 kW/t 3, 70-95 4, 95-130 5, 130-165 6, 165+ 7 (the cap for a road car); vans, buses, trucks and the tractor 3 (their own ladder) | the same ladder: 165-250 7, 250-370 8, 370-500 9, 500+ 10; the club cars (Mikra R1, Sixcento Kit, Sharade GTti) 5-6 ("most championships only allow blueprinting engines") |
| BODY | 2-4 by weight for size (kg per m² of footprint, no cage): over 215 = 2, over 150 = 3, lighter 4; the 2CV, 126 and Trabant 3 (light but flimsy) | 4-8 by the shell: club 5, Rally4 6, kit car / S1600 / R5 7, Group B / RX Supercar / BTCC / GT3 8 |
| SUSPENSION | 3-5: everyday 3, sporty 4, race-bred (Seven, Lamburghini) 5 | 6-8 |
| DRIVETRAIN | 3-5: everyday 3, sporty 4, Seven / Lamburghini 5 | 6-8 (the 4WD conversions at 8) |
| QUALITY | 7-8: from 2000 on 8, older 7 | ~8 |

EVERY STAT HAS HEADROOM (owner 12-01: "I'd like things like F1 to be 9 out of 10 on engine and stuff,
so every stat has a little bit of room for upgrade, just to keep it fun and playable"): NO CAR'S STOCK
LEVEL IS 10 on any stat - 9 at most, 10 always an upgrade.
EVERY CAR HAS STATS (owner 11-30, replacing "purpose-built cars stay fixed spec": "It should have stats
like every other car, even if they're all or mostly maxed out"): the purpose-built cars - Formula Won,
Formula Too, Toyoter TS010, Rebelion R13, Olsbugs RX Lite, Naffcar V8, BriSKA F2 Stocker, Autograss
Special, the Effing-150 Trophy Truck, BMV E36 Peak - have their own stock levels on the same ladder,
mostly 8-10 with headroom where it fits (the table below), QUALITY 8 (their fault rate as the old
fixed spec's); their upgrades work as any car's. ENGINE above a stock of 8 steps the swap headroom's
gentle ratio (9 -> 10: x1.09). Hoonigan's 911 later ("only sold in that state").

## How a level sets the car

ENGINE (owner 11-30: "the 8-10 engine stat is like an engine swap so it could in theory work but
just gently cap them is probs best"):
- Level 1 to stock: worn, 0.8 of the power at level 1 (kept as it was: the 1-2 banger band).
- LEVEL 8 IS THE CAR'S OWN REALISTIC PEAK: its own engine well tuned - its power x the gain a tuner
  gets from that kind of engine (naturally aspirated x1.3, turbo x1.6, diesel x1.4, a bus's,
  lorry's or tractor's heavy diesel x1.3, electric x1.2), held under what that kind reaches per litre
  well tuned (110, 150, 85 and 45 kW a litre), and at least 3 % a level over stock (an engine
  already at its peak per litre is blueprinted), so no two levels are the same (owner 11-30).
- A race build with the car's OWN engine as strong as that or stronger IS its level 8 (the Saxo VTR
  reaches the Saxo Max's 157 kW at 8; owner 11-30: spread from stock to 8); a weaker one is passed
  on the way at its level (the Cleo Cup at 6).
- Stock to 8: equal steps (x the same each level).
- 9-10: headroom above every car's race build (owner 11-30: "all cars have upgrades either
  pre-applied to their level ... and have headroom for more"). A race build with ANOTHER engine (an
  engine swap) reaches its power at 9 and a gentle step more at 10 (the Fiester RX's 454 kW at 9;
  the Fiester's 8 is its own 1.25 well tuned); any other car the gently capped headroom, x1.1 and
  x1.2 of the level-8 power. Vans, buses, lorries and the tractor the same.
- The final drive is geared for the power (x power^(-1/3)), so a stronger engine is not stopped at
  its redline in top gear.

```ts
// level 8: the car's own engine well tuned; 9-10 the swap headroom, gently capped
const peak = Math.max(1.03 ** (8 - stock),
  Math.min(stockKw * TUNE_GAIN[kind], litres * PEAK_KW_PER_LITRE[kind]) / stockKw);
mods.power = level <= 8 ? peak ** ((level - stock) / (8 - stock)) : peak * SWAP_HEADROOM[level - 9];
```

DRIVETRAIN: the gear change and the drivetrain's inertia step with the level (a sequential race box
at 8), worn below stock. The parts that are not multipliers (the race engine's rev range, the race
gearbox, 4WD, wings) come from the race build's row at its level (BRIEF: "Pip 10 (Level Up) ...
unlocks higher max revs, gear ratios").

SUSPENSION and BODY (step 2, built 11-30; carchassis.ts):
- SUSPENSION, usable grip: the measured stock grip of the roster's cars at each stock SUSPENSION
  level (carstats gripG medians: 3 0.95, 4 1.05, 6 1.27, 7 1.33, 8 1.36; 5 between 4 and 6; 9-10
  the 7 -> 8 step on) as a ladder; a level's grip over stock takes HALF that ladder's gain (the rest
  of the road -> race gap is the tyres, in the shop, and aero) - AGREED (owner 12-01). Worn (level 1) 0.92.
- SUSPENSION, how much the ground steers you: the dampers - the measured damping of road cars
  (0.40) to race builds (0.44), on to 0.456 at 10; worn dampers (level 1) 0.8.
- BODY, weight: 1.5 % stripped a level above stock, none below - AGREED (owner 12-01).
- BODY, TOUGHNESS (shown out of 10, NOT CAPPED - owner 11-30: a tractor "can go above 10/10 and show
  like 11.2/10, so it's super tough"; a 1,300 kg everyday car about 5, a flimsy one below 1; the bar's
  ten blue cells, then a gold cell a point over): each car takes a hit by its own build - the measured 50 km/h wall hit as it was
  for a 1,300 kg car, x (1,300 / its weight)^0.5 (an F1 car 1.28x, a Polo 1.10x, a tractor 0.34x;
  damage by weight AGREED, owner 12-01) -
  and a level's shell: x1.25 rusty at 1 ... 1 at 3, a cage from 4 (0.92), 0.66 at 8, 0.58 at 10;
  no effect on the puncture chance (owner 11-30: punctures are QUALITY's alone).
- THE LAUNCH FIGURE (owner 12-01): a car that never reaches 100 km/h (a tractor, a bus, a lorry)
  shows its 0-60 KM/H instead, measured the same way (carmeasure.ts); "—" if it never reaches 60.
- Springs: left as built (the race builds run softer on the loose, stiffer on circuits: no one way).

## Series (owner 11-30: "That's about it")

A series gates mainly on BODY (a minimum high enough for a roll cage, 4-6, and a maximum so the car is
not under weight or over spec) and an ENGINE range (not over spec). SUSPENSION and DRIVETRAIN only
loosely capped, if at all; QUALITY never ("they don't care if it falls apart or you have worn tyres").
Over a cap the car cannot enter: you downgrade it yourself (sell the part, some money back) or use or
buy another car (owner 11-30; "Upgrades and downgrades both exist"). AI cars' levels are spread
between a series' bottom and top limits (agreed).

## Faults and costs (owner 11-30)

- A banger gets a few faults in a normal race, falling steeply with QUALITY, so a stock road car
  (QUALITY 7-8) has very few; never overwhelming (11-30: first "5-10", then "too harsh": QUALITY 1
  about 3 a race, 5 and above 0.3 or better).
- AGREED (owner 11-30: "now let's try that"): faults in a normal race by QUALITY 1-10 - 3, 2, 1.2,
  0.6, 0.3, 0.2, 0.1, 0.05, 0.03, 0.02. A normal race is 12.75 km (step 0's 10-minute AI races: 8-16
  km a car); the chance comes with the distance driven, never parked.
- The mix: half POWER LOSSES of 1-30 s (the engine misfires, popping and smoking), a fifth SLOW
  PUNCTURES (a tyre sagging), the rest slow water or oil LEAKS (the car DRIPS on the road as it
  drives - water in the water cover's look, oil in its purple - plus steam, the gauges, the oil
  light; owner 11-30: "it should drip water around, be visible though, so you know to reset your
  car at a good point") - the faults the game already had from crashes, now also by chance. Shown by the car
  itself, no banner. The same rules for the AI (at their stock QUALITY until AI levels come);
  a fixed-spec car counts as QUALITY 8.
- A power loss's DEPTH is rolled (owner 11-30: "maybe vary up to half power loss, maybe up to full
  power, just a chance depending on how bad your quality is and how bad you roll"): a cut-out (all
  power) 2 % of the time at QUALITY 10 rising evenly to 12 % at QUALITY 1; otherwise 10-50 % of the
  power lost, mostly mild at good QUALITY (the roll squared at 10), even at 1. MEASURED (100,000
  rolls each): QUALITY 1 - cut out 12.1 %, under 25 % lost 33.2 %, 25-50 % lost 54.8 % (mean 38 %
  lost); QUALITY 5 - 7.5 %, 47.0 %, 45.5 % (32 %); QUALITY 8 - 4.3 %, 55.1 %, 40.6 % (28 %). AGREED
  (owner 12-01).
- A RESET mid race fixes the car's active faults. AGREED (owner 11-30): an unmended leak may seize
  the engine within a race; ENGINE levels at least 3 % apart.
- Fixing a banger is cheaper than fixing a fancy road car. A race car's body panels are cheap; its
  performance suspension, brakes and engine are costly to damage. Costs and stats vary logically.

## Prices (owner 12-01)

- The scale (owner 12-01: "price should start around £220 and can go up to like 10-20k ... scale
  it with real-world cost, so cheaper cars have cheaper parts and upgrades, but expensive or modded
  cars cost even more to upgrade"). AGREED: a level step's price = STEP x the stat's share x the
  car's tier, rounded to £5 under £100, £10 under £1,000, £50 above; several levels at once cost
  their steps summed.
- STEP, an everyday car's ENGINE step to each level, the same ratio (x1.69) each level: 2 £220,
  3 £370, 4 £630, 5 £1,050, 6 £1,800, 7 £3,100, 8 £5,200, 9 £8,850, 10 £15,000.
- The stats' shares: ENGINE 1, DRIVETRAIN 0.7, SUSPENSION 0.6, BODY 0.5, QUALITY 0.5 (performance
  parts dear, panels and servicing cheaper).
- BY EACH CAR'S VALUE (owner 12-02, AGREED; replaces the tiers below): the multiplier is (the car's
  UK used value / £4,000) ^ 0.27 - an everyday £3-5k car x1, the F1 car's £10m x8 - x0.9 / x1.1
  where its parts are notably cheap / dear; a road version (?roadversions) by its road car's value;
  a race car's BODY at most x1 (its panels are cheap). Values: src/carvalues.ts, generated from
  docs/specs/car-values.md (each figure's source or EST, and each car's price new).
- WAS (12-01): the car tiers, by the car's class (carclass.ts): banger x0.5 (the old city cars, folkrace,
  BriSCA, grass track), everyday x1, commercial x1.2 (vans, buses, trucks, the tractor), hot x1.5
  (the Sport bands, the 2.0-and-over hatches), performance x2 (the over-2.0 sports cars, SUVs and
  Sport saloons, muscle, the Seven), race x3 with BODY x1 (rally, RX, GT3, touring, drift, hill
  climb, the trophy truck: a race car's panels are cheap), supercar x3.5, pinnacle x8 (single
  seaters, prototypes, the Naffcar). By the car where its class does not say its cost (owner
  12-01): the Celica GT-Four, the AE86 and the Escort RS2000 hot / sports (x1.5); the MX-5 stays
  everyday ("they are cheap in real life"). Early Story money stays as it is ("you have to race to
  win money").
- TEST shows it, never charges it: the upgrade screen's level line reads "LEVEL n · £X · FREE IN
  TEST", the price in gold, the cost from the fitted level to the chosen one; a level at or below
  the fitted one shows none (a downgrade is free, no refund for now).
- AGREED (owner 12-01): the curve and tiers as set. In Story you can later SELL a part for less
  than you paid for it. The repair bill reuses the same car tiers, so a cheaper car is cheaper to
  fix.
## Visible upgrades (owner 12-01)

- "Make different body mods appear at different stages, so more often an upgrade has a visual
  result too. Makes it feel rewarding." AGREED (owner 12-01), the whole ladder below. A look shows
  only above the car's own stock level (a stronger stock shell is not drawn as a cage); QUALITY's
  worn looks show at its low levels whatever the stock ("I like that").
- BODY: 3 side skirts, 4 the roll cage (seen through the glass: hoops, an X across the rear glass,
  nets at the side windows), 5 arch flares and a lip spoiler, 6 the rally lamp pod ("they should
  always be there if body upgraded"), 7 the splitter, 8 the big rear wing (until AERO), 9 the wide
  body (drawn only: the physics width is the car's), 10 full aero (canards, diffuser fins).
- ENGINE: 5 a bigger exhaust, 6 bonnet pins, 7 bonnet vents (a roof scoop on a turbo), 8 twin
  pipes and a bigger intercooler in the nose, 9 a swap's bonnet bulge, 10 a side exit pipe.
- SUSPENSION: 4 lowered (a tighter, darker shadow: top-down shows no ride height), 5 big brakes
  (the night's brake glow sooner and brighter), 6 mud flaps, 7 a wider track (the wheels out to
  the arches).
- DRIVETRAIN: 4 a front tow strap, 6 a rear one, 8 a sequential box's pop at each upshift, 9 a
  bigger one: a lift at revs pops most of the time.
- QUALITY: 1-2 rust spots and a dent's crease, 3-4 faded paint; 9-10 a fresh shine.
- RUST BY QUALITY ONLY (owner 12-01: "when quality is low, like 1, the car is almost completely
  rusted ... only quality affects how the car looks"; ?rustgrade): 1 almost all rust (most of the
  paint in rust patches, holes eaten through), 2 heavy rust patches over a big share, 3 rust spots
  and a dent, 4 faded paint (the roof and details too; under the rust at 1-3), 5+ normal, 9-10 the
  shine. BODY adds no rust.
- PAINT LOCKED BEHIND QUALITY AND BODY (owner 12-01: "something you have to upgrade to, but only
  a few times"; ?paintlock): the garage's PAINT opens at QUALITY 5+ and BODY 3+ (the owner's
  ranges 4-5 and 3-4; one constant each, menu/paintlock.ts), read from the car's current levels -
  in TEST mode too ("unlock as you upgrade in the menu, like the visuals do now"), so TRY opens it
  at once and ?testreset's return to stock locks it again. Below them PAINT is greyed with what it
  needs ("NEEDS QUALITY 5 · BODY 3"). No banner. RIMS (owner 12-02: "locked but easier to
  unlock") the same at QUALITY 3+ and BODY 2+. A livery painted before a downgrade stays on the car
  (owner 12-02: you just cannot repaint until back above the limits).
- SPRING COLOURS (owner 12-02: "springs emitted in a crash should be the same colour as they
  should be for the upgrade. Each pip of upgrade should have a different spring colour after the
  stock level has been passed"; ?springcolours): SUSPENSION above the car's stock colours its
  springs, each level its own, the same on every car - 2 teal, 3 sky blue, 4 green, 5 yellow, 6
  orange, 7 red, 8 purple, 9 pink, 10 gold - on the strut left on a torn-off corner and the strut
  thrown in a crash; at stock the car's steel (render/springcolours.ts).
- Not drawable at the game's scale (17.3 px/m): a quick-release wheel, the diff cover.

## Rally and RX cars are road cars plus levels

The rally / RX cars built in batches 3 and 4 become the level targets of their road cars (to build,
real road figures); the pairs already in the roster merge the same way (Saxo VTR -> Saxo Max, Cleo RS
200 -> Cleo Cup, Fiester -> Fiester RX, Civvic -> Civvic BTCC). Folkrace cars are road cars at low
levels (BODY 5 for the cage, ENGINE up to stock).

- ONE CAR PER PAIR (owner 12-01: "surely we can just change livery and change the stats of those
  rally cars to be accurate for road"; ?roadversions): each batch 3 / 4 rally or RX car is its road
  car - its id kept (invisible), the road name, its real road figures, one stock road colour from
  the real car, road tyres - at the road twins' stock levels (the table below); its rally / RX
  build is reached by levels (the AI in its rally class run it there). The pairs whose engines
  differ take the rally car's engine row, so the rally level is reachable: ENGINE reaches the
  rally build's power at its level exactly (carlevels.ts rallyAnchor). The painted-in race parts
  show by level as the visible upgrades (flares and the small wing BODY 5, the big wing 8, flaps
  SUSPENSION 6, the scoop and vents ENGINE 7, a folkrace car's cage and board BODY 4); a road
  version has no stripes or number. The Olsbugs RX Lite (a spaceframe) stays as it is.
- AGREED (owner 12-01): no presets - a car changes only by your own upgrades; the class from the
  current levels (the Series rule: BODY and an ENGINE range), a car fitting more than one; the
  road name with a spec tag at the rally levels; tyres only from the tyre shop.
- AS BUILT (steps e-g, 12-02): a road version is filed under its road class (by its road
  figures: carclass.ts ROAD_CLASS_OF) and is a BUILD of its rally / RX class, which it joins when
  its BODY and ENGINE are within the class's range over its members' builds (buildClassAt); VS AI
  then deals that class, the road versions in it at their rally builds (their levels' mods, the
  rally box, their looks), each named with its spec tag ("Skode Flabia · R5 SPEC": the garage, the
  upgrade screen, the AI). A rally class of builds alone shows no car at stock. Tyres: the road
  cars already fit the rally tyres (gravel, soft gravel, tarmac rally fit road cars), their stock
  set the road one - nothing to change. The garage and the DRIVETRAIN screen show the build at
  the car's levels (owner 12-02, a bug): DRIVE (FWD -> 4WD for the conversions) and GEARBOX (e.g.
  6-SPD -> 5 SEQ) at the rally DRIVETRAIN level, marked as gains (short words: GAIN 4WD, SEQ);
  the top speed and 0-100 measured with the rally box.
- MEASURED (tools/scratch/_roadgaps.mjs, the road car at its rally levels against the rally car):
  power the same on all 20; top speed 13-72 % higher (the rally cars' short gearing); 0-100 within
  15 % except the Fabia +28 %, the DS3 +67 %, the C30 +53 % (4WD rally / RX cars, FWD road cars);
  mass -19 % (Fabia) to +16 % (Coupe).
- THE REBALANCE (owner 12-02: yes to all three; carlevels.ts rallyBuildSpec, rallyMassFloor): at
  the rally build's DRIVETRAIN level (when above the road stock) the rally car's gearbox and final
  drive - the final scaled to the road engine's lower limit, so each gear tops out where the rally
  car's does - and the Fabia, DS3 and C30 its 4WD (a conversion); at the rally BODY level the rally
  car's mass, a floor. MEASURED after: power and mass the same on all 20; top speed -12 % (the
  Seicento, its 5,600 limit against the kit car's 8,500) to +2.5 %; 0-100 -20 % (the Fabia) to +13
  % (the Megane); the folkrace cars within 5 %.

## The proposed stock levels, every car

ENGINE / BODY / SUSPENSION / DRIVETRAIN / QUALITY. kW/t from each row (the peak of its torque curve /
its mass); the road twins to build from the real road figures (EST until each build's checks). A RACE
TARGET row is the level its road car reaches that build at.

| car | kind | kW/t | ENGINE | BODY | SUSPENSION | DRIVETRAIN | QUALITY |
|---|---|---|---|---|---|---|---|
| Folksvagon Gulf GTEye | road | 120 | 5 | 3 | 4 | 4 | 8 |
| BMV Em135Aye | road | 175 | 7 | 3 | 4 | 4 | 8 |
| BMV 3 Serious | road | 117 | 5 | 3 | 3 | 3 | 8 |
| Subaroo WRZ | road | 138 | 6 | 3 | 4 | 4 | 8 |
| Volvoh V70 Arr | road | 138 | 6 | 3 | 4 | 4 | 8 |
| Chevvy Shovelle SS 454 | road | 158 | 6 | 3 | 3 | 3 | 7 |
| Ordi Sport Kwattro S1 | RACE TARGET: Group B, of road Sport quattro (to build) | 321 | 8 | 8 | 8 | 8 | 8 |
| Formula Won | purpose-built, its own levels | 934 | 9 | 9 | 9 | 9 | 8 |
| Naffcar V8 | purpose-built, its own levels | 325 | 8 | 8 | 8 | 8 | 8 |
| JCBee Fastrack 8330 | road (commercial: its own ladder) | 23 | 3 | 3 | 3 | 3 | 8 |
| Minnie Cooped S | road | 88 | 4 | 3 | 4 | 4 | 7 |
| Lamburghini Hurrikan | road | 289 | 7 | 3 | 5 | 5 | 8 |
| Nissun Mikra R1 | RACE TARGET: R1 club, of road Micra (to build) | 91 | 5 (owner: club 5-6, blueprinted) | 5 | 6 | 6 | 8 |
| Pugoat 306 Maxxi | RACE TARGET: F2 kit car, of road 306 GTI-6 (to build) | 217 | 7 | 7 | 8 | 7 | 8 |
| Fjord Fiester RX | RACE TARGET: RX Supercar, of Fjord Fiester (in the roster) | 349 | 8 | 8 | 8 | 8 | 8 |
| BriSKA F2 Stocker | purpose-built, its own levels | 120 | 5 | 8 | 6 | 6 | 8 |
| Autograss Special | purpose-built, its own levels | 343 | 8 | 7 | 7 | 7 | 8 |
| Nissun Sylvya S13 D | RACE TARGET: Pro drift, of road Silvia S13 (to build) | 364 | 8 | 6 | 7 | 7 | 8 |
| Formula Too | purpose-built, its own levels | 613 | 9 | 9 | 9 | 9 | 8 |
| Porch 911 GT3 Arr | RACE TARGET: GT3, of road 911 GT3 (to build) | 333 | 8 | 8 | 8 | 8 | 8 |
| Caterpillar Seven | road | 280 | 7 | 4 | 5 | 5 | 8 |
| Fjord Transfit MWB | road (commercial: its own ladder) | 54 | 3 | 3 | 3 | 3 | 8 |
| Fjord Effing-150 Trophy Truck | purpose-built, its own levels | 250 | 8 | 8 | 9 | 8 | 8 |
| Honder Civvic Type Arr BTCC | RACE TARGET: BTCC, of Honder Civvic Type Arr (in the roster) | 204 | 7 | 8 | 8 | 8 | 8 |
| Lend Rover Defunder 110 | road | 51 | 3 | 2 | 3 | 3 | 8 |
| Fjord Focust ST | road | 150 | 6 | 3 | 4 | 4 | 8 |
| Renolt Cleo Cup | RACE TARGET: Cleo Cup, of Renolt Cleo RS 200 (in the roster) | 133 | 6 | 6 | 7 | 7 | 8 |
| Renolt Cleo RS 200 | road | 122 | 5 | 3 | 4 | 4 | 8 |
| Fjord Transfit LWB | road (commercial: its own ladder) | 47 | 3 | 3 | 3 | 3 | 8 |
| Fjord Transfit SWB | road (commercial: its own ladder) | 54 | 3 | 3 | 3 | 3 | 8 |
| Toyoter TS010 | purpose-built, its own levels | 540 | 9 | 9 | 9 | 9 | 8 |
| AEC Routemonster | road (commercial: its own ladder) | 12 | 3 | 3 | 3 | 3 | 7 |
| Citrone Saxo Max | RACE TARGET: Kit car / S1600, of Citrone Saxo VTR (in the roster) | 165 | 7 | 7 | 7 | 7 | 8 |
| Strange Rover | road | 86 | 4 | 2 | 3 | 3 | 8 |
| Citrone Saxo VTR | road | 79 | 4 | 3 | 4 | 4 | 8 |
| Teslur Model Why | road | 176 | 7 | 3 | 3 | 3 | 8 |
| BMV M4 GT3 | RACE TARGET: GT3, of road M4 (to build) | 341 | 8 | 8 | 8 | 8 | 8 |
| Toyoter Corolla BTCC | RACE TARGET: BTCC, of road Corolla (to build) | 204 | 7 | 8 | 8 | 8 | 8 |
| Rebelion R13 | purpose-built, its own levels | 551 | 9 | 9 | 9 | 9 | 8 |
| Seat Ibeefa | road | 62 | 3 | 3 | 3 | 3 | 8 |
| Ordi A4 Avant | road | 66 | 3 | 3 | 3 | 3 | 8 |
| Fjord Transfit Custom | road (commercial: its own ladder) | 56 | 3 | 3 | 3 | 3 | 8 |
| BMV E36 Peak | purpose-built, its own levels | 583 | 9 | 8 | 9 | 9 | 8 |
| Skool Bus | road (commercial: its own ladder) | 17 | 3 | 3 | 3 | 3 | 8 |
| Scanyah R-Series | road (commercial: its own ladder) | 41 | 3 | 3 | 3 | 3 | 8 |
| Fjord Fiester | road | 57 | 3 | 3 | 3 | 3 | 8 |
| Vaxhaul Coarsa | road | 55 | 3 | 3 | 3 | 3 | 8 |
| Folksvagon Pollo | road | 42 | 3 | 3 | 3 | 3 | 8 |
| Vaxhaul Ashtray | road | 65 | 3 | 3 | 3 | 3 | 8 |
| Nissun Cashcow | road | 57 | 3 | 3 | 3 | 3 | 8 |
| Toyoter Yawris | road | 52 | 3 | 3 | 3 | 3 | 8 |
| Pugoat 106 | road | 54 | 3 | 4 | 3 | 3 | 7 |
| Kiya Sportsage | road | 71 | 4 | 3 | 3 | 3 | 8 |
| Skode Octayevia | road | 76 | 4 | 4 | 3 | 3 | 8 |
| Mershady Sprintah | road (commercial: its own ladder) | 46 | 3 | 3 | 3 | 3 | 8 |
| Madza MX-Fiver | road | 89 | 4 | 4 | 4 | 4 | 7 |
| BMV Em3 | road | 169 | 7 | 3 | 4 | 4 | 8 |
| Mitsubushy Lanced Evo VI | road | 154 | 6 | 3 | 4 | 4 | 7 |
| Honder Civvic Type Arr | road | 177 | 7 | 3 | 4 | 4 | 8 |
| Toyoter Truenoh AE86 | road | 100 | 5 | 4 | 4 | 4 | 7 |
| Vaxhaul Novice | road | 91 | 4 | 4 | 4 | 4 | 7 |
| Folksvagon Gulf GTEye Mk2 | road | 90 | 4 | 4 | 4 | 4 | 7 |
| Fjord Escourt RS2000 | road | 86 | 4 | 4 | 4 | 4 | 7 |
| Toyoter Silica GT-Fore | road | 131 | 6 | 3 | 4 | 4 | 7 |
| Fjord Sierrah RS Cossie | road | 125 | 5 | 3 | 4 | 4 | 7 |
| Pugoat 205 GTEye | road | 112 | 5 | 4 | 4 | 4 | 7 |
| Renolt Cinq GT Turbo | road | 102 | 5 | 4 | 4 | 4 | 7 |
| Fyat Sixcento Kit | RACE TARGET: R1 club, of Fiat Seicento Sporting | 117 | 5 (club 5-6) | 5 | 6 | 6 | 8 |
| Dyehatsu Sharade GTti | RACE TARGET: R1 club, of Daihatsu Charade GTti | 108 | 5 (club 5-6) | 5 | 6 | 6 | 8 |
| Vaxhaul Adumb R2 | RACE TARGET: Rally4 / R2, of Vauxhall Adam S | 136 | 6 | 6 | 7 | 6 | 8 |
| Pugoat 208 Rally4 | RACE TARGET: Rally4 / R2, of Peugeot 208 1.2 130 | 156 | 6 | 6 | 7 | 6 | 8 |
| Suzooki Swiff S1600 | RACE TARGET: Kit car / S1600, of Suzuki Swift Sport | 160 | 6 | 7 | 7 | 7 | 8 |
| Fjord Pumah S1600 | RACE TARGET: Kit car / S1600, of Ford Puma 1.7 | 158 | 6 | 7 | 7 | 7 | 8 |
| Renolt Meggarn Maxi | RACE TARGET: F2 kit car, of Renault Megane Coupe 2.0 | 217 | 7 | 7 | 8 | 7 | 8 |
| Hiyundai Coupay Kit | RACE TARGET: F2 kit car, of Hyundai Coupe 2.0 | 209 | 7 | 7 | 8 | 7 | 8 |
| Skode Flabia R5 | RACE TARGET: R5 / Group A 4WD, of Skoda Fabia 1.0 TSI | 230 | 7 | 7 | 8 | 8 | 8 |
| Lunchia Delta Intergrill | RACE TARGET: R5 / Group A 4WD, of Lancia Delta Integrale road | 229 | 7 | 7 | 8 | 8 | 8 |
| Lunchia 037 | RACE TARGET: Group B, of Lancia 037 Stradale | 246 | 7 | 8 | 8 | 8 | 8 |
| Ordi Ess1 RX Kwattro | RACE TARGET: RX Supercar, of Audi S1 | 317 | 8 | 8 | 8 | 8 | 8 |
| Citrone DeeEss3 RX | RACE TARGET: RX Supercar, of Citroen DS3 Racing | 338 | 8 | 8 | 8 | 8 | 8 |
| Volvoh See30 RX | RACE TARGET: RX Supercar, of Volvo C30 T5 | 323 | 8 | 8 | 8 | 8 | 8 |
| Olsbugs RX Lite | purpose-built, its own levels | 210 | 7 | 8 | 8 | 8 | 8 |
| Citrone See2 S1600 | RACE TARGET: RX Super 1600, of Citroen C2 VTS | 168 | 7 | 7 | 7 | 7 | 8 |
| Larder Kalina S1600 | RACE TARGET: RX Super 1600, of Lada Kalina Sport | 140 | 6 | 7 | 7 | 7 | 8 |
| Fyat Puntoh S1600 | RACE TARGET: RX Super 1600, of Fiat Punto HGT | 158 | 6 | 7 | 7 | 7 | 8 |
| Volvoh 240 Folkrace | RACE TARGET: Folkrace, of Volvo 240 GL | 74 | (road: capped) | 5 | 4 | 3 | - (not gated) |
| Sarb 900 Folkrace | RACE TARGET: Folkrace, of Saab 900 2.0i | 87 | (road: capped) | 5 | 4 | 3 | - (not gated) |
| Volvoh 740 Folkrace | RACE TARGET: Folkrace, of Volvo 740 GL | 73 | (road: capped) | 5 | 4 | 3 | - (not gated) |
| Citrone Too-See-Vee | road | 36 | 3 | 3 | 3 | 3 | 7 |
| Fyat 126 | road | 30 | 3 | 3 | 3 | 3 | 7 |
| Trabunt 601 | road | 31 | 3 | 3 | 3 | 3 | 7 |
| Fjord Kar | road | 58 | 3 | 3 | 3 | 3 | 7 |
| Honder Jass | road | 62 | 3 | 3 | 3 | 3 | 8 |
| Darcia Sandyro | road | 56 | 3 | 4 | 3 | 3 | 8 |
| Kiya Seed | road | 71 | 4 | 3 | 3 | 3 | 8 |
| Madza Free | road | 65 | 3 | 3 | 3 | 3 | 8 |
| Suzooki Capuchino | road | 65 | 3 | 3 | 4 | 4 | 7 |
| Honder Beet | road | 61 | 3 | 3 | 4 | 4 | 7 |
| Dyehatsu Copenn | road | 61 | 3 | 3 | 4 | 4 | 8 |
| Suzooki Jimminy | road | 59 | 3 | 3 | 3 | 3 | 8 |
| Fiat Seicento Sporting 1.1 (TO BUILD) | road twin of Fyat Sixcento Kit | 50 | 3 | 3 | 3 | 3 | 7 |
| Daihatsu Charade GTti (TO BUILD) | road twin of Dyehatsu Sharade GTti | 87 | 4 | 4 | 4 | 4 | 7 |
| Vauxhall Adam S 1.4T (TO BUILD) | road twin of Vaxhaul Adumb R2 | 93 | 4 | 3 | 4 | 4 | 8 |
| Peugeot 208 1.2 PureTech 130 (TO BUILD) | road twin of Pugoat 208 Rally4 | 83 | 4 | 3 | 3 | 3 | 8 |
| Suzuki Swift Sport 1.6 (TO BUILD) | road twin of Suzooki Swiff S1600 | 87 | 4 | 3 | 4 | 4 | 8 |
| Ford Puma 1.7 (TO BUILD) | road twin of Fjord Pumah S1600 | 88 | 4 | 4 | 4 | 4 | 7 |
| Renault Megane Coupe 2.0 16V (TO BUILD) | road twin of Renolt Meggarn Maxi | 91 | 4 | 3 | 4 | 4 | 7 |
| Hyundai Coupe 2.0 (TO BUILD) | road twin of Hiyundai Coupay Kit | 84 | 4 | 3 | 4 | 4 | 7 |
| Skoda Fabia 1.0 TSI 110 (TO BUILD) | road twin of Skode Flabia R5 | 74 | 4 | 3 | 3 | 3 | 8 |
| Lancia Delta Integrale Evo (TO BUILD) | road twin of Lunchia Delta Intergrill | 118 | 5 | 3 | 4 | 4 | 7 |
| Lancia 037 Stradale (TO BUILD) | road twin of Lunchia 037 | 129 | 5 | 3 | 4 | 4 | 7 |
| Audi S1 quattro (TO BUILD) | road twin of Ordi Ess1 RX Kwattro | 127 | 5 | 3 | 4 | 4 | 8 |
| Citroen DS3 Racing (TO BUILD) | road twin of Citrone DeeEss3 RX | 123 | 5 | 3 | 4 | 4 | 8 |
| Volvo C30 T5 (TO BUILD) | road twin of Volvoh See30 RX | 121 | 5 | 3 | 3 | 3 | 8 |
| Citroen C2 VTS 1.6 (TO BUILD) | road twin of Citrone See2 S1600 | 89 | 4 | 3 | 4 | 4 | 8 |
| Lada Kalina Sport 1.6 (TO BUILD) | road twin of Larder Kalina S1600 | 66 | 3 | 3 | 4 | 4 | 8 |
| Fiat Punto HGT 1.8 (TO BUILD) | road twin of Fyat Puntoh S1600 | 91 | 4 | 3 | 4 | 4 | 7 |
| Volvo 240 GL 2.3 (TO BUILD) | road twin of Volvoh 240 Folkrace | 65 | 3 | 3 | 3 | 3 | 7 |
| Saab 900 2.0i 16v (TO BUILD) | road twin of Sarb 900 Folkrace | 76 | 4 | 3 | 3 | 3 | 7 |
| Volvo 740 GL 2.3 (TO BUILD) | road twin of Volvoh 740 Folkrace | 64 | 3 | 3 | 3 | 3 | 7 |
