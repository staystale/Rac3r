# Stadium Super Trucks (?sst=1) - plan, 12-07

Owner (TODO.md 3c item 4, 11-09): "keep it simple 5-10 tracks and a couple different trucks with
different specs"; street circuits, our circuits and stadiums, with jump ramps. Names to be agreed
before they ship (NOTES.md ONE PARODY PER REAL NAME). Everything marked ASSUMED is mine, for the owner.

## The real series (Wikipedia, Stadium Super Trucks, read 12-07)
- Spec trucks: 600 hp Chevrolet LS V8, 2,900 lb (1,315 kg), steel tube frame, fibreglass body, 4.09 m
  long, 1.57 m high, a THREE-speed gearbox, up to 140 mph (225 km/h), rear drive (ASSUMED: it is not
  stated in the article), long-travel suspension.
- Raced stadiums first (X Games Austin, Qualcomm / Las Vegas lots), then almost only STREET circuits (Long
  Beach, St. Petersburg, Detroit, Toronto, Adelaide, Surfers Paradise, Sydney) and a few permanent
  circuits (Barbagallo, Mid-Ohio, Sydney Motorsport Park).
- On the street courses ALUMINIUM RAMPS stand on the track: 17 ft 6 in (5.3 m) long, 2 ft 8 in (0.81 m)
  high, taken at about 70 mph (113 km/h). Adelaide 2020 came back with SMALLER ramps after the safety
  row. A wheel came off in a 2018 crash and hit a spectator bridge: the lesson is that a landing must be
  clear and a barrier must be well off it.

## What exists (reused; nothing is built twice)
- JUMPS: the terrain's `ramp` and `table` bumps (world/terrain.ts: a kicker that rises the whole way
  and then stops, a flat-topped landable deck; "no new physics, the suspension's own airtime"). L.A.
  Lively's gap jump (venues/lalively.ts LALIVELY_JUMP: five 10 m kickers 2 m high side by side, a
  16 m gap, a table) and Nitrous Nook's are the precedents; `tools/scratch/_gapjump.mjs` measures a
  jump (where a car leaves, lands, its airtime and the landing load). world/flipramps.ts is NOT a jump:
  it is the Lab's roll-over strip.
- VENUES: `venueLevel` / `rallycrossLevel` (world/venue.ts, levels/rallycross-venue.ts) build a level
  from a VenueSpec; a derived level is `{ ...level, id, name, bumps: prepBumps([...level.bumps,
  ...jumps]) }` (L.A. Lively and Nitrous Nook do exactly that). Registration behind a switch is
  `FIX.<name>` in core/fixes.ts and a block in levels/index.ts (as ?dakar), the menu category in
  levels/category.ts.
- STADIUMS (rallycross, tarmac and gravel, two lanes swapping over a bridge, `splitStart`): Wobbly
  Stadium (Wembley), Stade de Prance, The Bird's Mess, plus Crossover Cross (outdoors), L.A. Lively
  (the X Gayms: streets and lots round an arena, dirt lots, one bridge) and Nitrous Nook. STREET
  circuits: Moanaco (F1; 3.3 km, tunnels, too long for trucks), Bathworst (public road), the
  Dieatona road course. Permanent circuits with short layouts: Brands Snatch Indy, Snotterton 100,
  Cadwallop Club, Croughed Club, Anglesleazy Club.
- TRUCKS: NONE as SST. The roster has `effing-tt` (a 7.2 L trophy truck: family offroad, type Trophy
  truck; 5.6 x 2.35 m, 39 in tyres: carreal.ts / carpaint.ts) and the road trucks (Scanyah R450, Volvoh
  FH460: heavy lorries, not racers), and the road-truck / van / bus classes. A trophy truck is NOT an
  SST truck (longer, wider, far more travel). The tests below use `effing-tt` as a stand-in.
- AI, grid, timing, damage, resets and the results all run on any level; a truck is a roster row
  (cars.ts, carreal.ts, carpaint.ts, carbits.ts, carlevels.ts, carvalues.ts, carclass.ts, car looks).

## The tracks (5 to 10; ASSUMED; the first is built)
Mostly existing venues with the jumps added, as the owner said ("our circuits and stadiums"), plus two
new street layouts, because the real series is mostly street:
1. **L.A. Lively SST** - the X Gayms streets and lots round the arena (923 m, a figure of eight, one
   bridge, 43 % dirt): the real SST ran X Games. The joker lane and its gap jump are dropped (SST has
   no joker); jumps on the main lap's straights. BUILT FIRST (phase 2): it already has the street and
   stadium look, a natural loose line, floodlights and street lamps, and the precedent for a jump.
2. **Nitrous Nook SST** - the outdoor Nitro-style course (1.3 km, half dirt, banked turns, the
   bridge, a real gap jump over the track): the jump stays, the joker goes, a second jump added.
3. **Wobbly Stadium SST** - Wembley's bowl (779 m, two lanes over the crossover bridge): the
   stadium trucks; jumps on the two long straights; the lanes are 13 m wide, so ramps are the lane's width.
4. **The Bird's Mess SST** - the Nest (1,015 m): the same, a second stadium so the bowls differ.
5. **Brands Snatch Indy SST** - an existing short circuit (the Indy loop) with two ramps (SST ran
   permanent circuits too); the cheapest "our circuits" example.
6. **Long Beech** (NEW street circuit; the Long Beach GP; ~1.6 km): a hand-laid street lap by the water,
   a long straight with a ramp, a hairpin, concrete walls (the generator `_lalivelydata.mjs`'s way).
7. **Adelaid Street** (NEW street circuit; the Adelaide 500; ~1.5 km): a park-lands street lap, a
   ramp in each of two straights.
8. (optional) **Stade de Prance SST** - the ROC bowl; 9. (optional) **Crossover Cross SST**; 10.
   (optional) **Snotterton 100 SST**. ASSUMED: build 1-7; the rest only if wanted.
Each one: a natural line, a props pass (paddock, stands, SST sponsor boards, flags, litter), a barrier
check, jump landings checked, framecheck, both seeds.

## The jumps (the owner's fairness rule: nothing invisible or unavoidable)
- Real ramp: 5.3 m long, 0.81 m high, ~113 km/h (ASSUMED as the design size; ours rises as t^2, the
  lip's slope is 2h/len = 0.31 rad, so at 113 km/h the lip throws a truck ~1.9 s and ~60 m: a
  LANDING table 25+ m long and a clear 70 m behind each ramp).
- Each ramp: PAINTED (a chequered / red lip as L.A. Lively's, a yellow arrow in the lane before it),
  on a straight with a clear view, with a table landing deck, no wall or turn inside the flight
  distance for the speed a truck can carry in, and a way AROUND it (the ramps are as wide as half the
  road at most; ASSUMED: the player may drive past the ramp, at a cost in time, never forced onto it).
- Measured with `_gapjump.mjs`-style runs at 60-130 km/h, the AI included (the AI's racing line must
  take or avoid each ramp consistently; ASSUMED: the AI line goes OVER the ramps, since the real
  trucks do, and slows for it).

## The trucks (a car-batch-style note for J)
Two purpose-built SST trucks, ONE class ('sst', family `sst`, type "Super truck", one-make; ASSUMED a new
family; they should not appear in the road / offroad grids), so a field is both of them:
- **SST-1 (the series spec):** 600 hp V8 (about 6.2 L, N/A), 1,315 kg, 4.09 x 2.0 m, three-speed
  sequential, top ~225 km/h, RWD, long-travel suspension (more than a trophy truck's? no: less; ASSUMED
  ~0.4 m wheel travel), 33 in tyres, steel-tube frame, a plain fibreglass hatchback-style truck body.
- **SST-2 (a lighter, twitchier build):** 540 hp, 1,200 kg, 3.9 m, a shorter final drive (top ~200
  km/h, quicker off the line), the same three speeds; ASSUMED: it needs the owner's "different specs"
  as speed against launch, light against heavy.
- Parody names for the register (ASSUMED, to be approved): "Stadium Super Trucks" -> "Stadium Supa
  Trux"; the trucks' own names are the owner's call. Needed rows (copy `effing-tt`): cars.ts
  roster (name, kind, cls), carreal.ts (len, wid, wheelbase lf / lr, trackWidth), carpaint.ts (wheels),
  carbits.ts (doors / bumpers / pipes), carlevels.ts (stock levels, engine litres), carvalues.ts (used
  price), carclass.ts (the class), the render looks. Until they exist the stand-in is `effing-tt`.

## The event format (ASSUMED)
- One round = a RACE of 8-10 trucks, 5 laps (3 on the longest), a standing start in two rows (no joker,
  no rolling start), damage and contact ON (the real series is a contact series), no pit stops, no
  tyre wear model beyond the game's; a RESULTS screen as any race. A SEASON of the 5-7 rounds with the
  usual points is the championship layer (3c: "the championships themselves", a later job).
- Reverse-grid races and the real series' two-race / main-event weekends are NOT proposed.

## Risks
- A jump at the wrong speed lands badly: AI, slow cars, a truck pushed off line, and the OWNER'S
  fairness rule - so measured jumps, landings with room, an escape lane.
- Ramps on a bridge crossover or a lane that is also the other lane's road (L.A. Lively's figure of
  eight): a ramp must not sit on a road the crossing traffic uses at ground level.
- Per-frame cost of many bumps (the bump grid handles hundreds) and of the dressing; framecheck.
- The `bumps` of a venue are prepared once (`prepBumps`); the AI line cache must be rebuilt with them.

## Questions for the owner
1. The track list (1-7 above): any to drop or add (a stadium you want, a street you want)?
2. Two trucks as "series spec" and "light and twitchy", or two different series' trucks (an old Mickey
   Thompson style truck as the second)? Names for the register.
3. Ramp height: the real 0.81 m or the smaller Adelaide-2020 kind; may a player drive AROUND a ramp?
4. Damage and contact as the real series (ramming allowed), or soft contact?
5. Is a 5-lap, 8-10-truck race the round, with a points season later?

## Built: L.A. Lively SST (?sst=1), 12-07
- world/levels/sst-venues.ts (the level), venues/sst-lalively.ts (the ramps), category 'sst' (TEST MODE >
  SUPER TRUCKS). The venue with its joker lane and gap jump dropped (one lane, 347 tyres against 585), 922.7 m;
  three ramps (6 m long, 1.4 m high, 8 m across: the real 5.3 m x 0.81 m hangs too little in this model, measured)
  at lap 680 m (south street), 325 m (avenue past the bridge), 548 m (north lot dirt), each a red lip, a JUMP
  board 34 m before it and a crowd by it.
- MEASURED (tools/scratch/_sstjump.mjs, the trophy truck held to a speed): 40-85 km/h: 0.5-0.8 s in the air, down
  7-21 m past the lip, landing load 2.1-2.6, no drift; up to 110 km/h on the avenue 28 m (it ends 36 m on).
  The underpass portal stands 25 m beyond the south street landing.
- Drivable lap (lapdriver): effing-tt 70.4 s, rally-4x4 59.8 s, hatch-rwd 64.6 s, 0.0 s off the road. AI race
  (_sstrace.mjs, 7 AI + you, both seeds, 150 s): every truck jumps, none stuck longer than the level without
  ramps (0-10.5 s against 0-9.8 s), no page errors. barriercheck, propcheck, venueaudit as the venue's own.
- A ramp that is NOT built: the west lot diagonal (a bend: the driver left the line), the start straight (the
  grid stands on it).

## Built: Nitrous Nook SST and Wobbly Stadium SST (?sst=1), 12-07
Both in world/levels/sst-venues.ts (`withRamps`: a venue's level, ramps, and dressing), TEST MODE > SUPER TRUCKS.
- **Nitrous Nook SST** (1,349 m, half dirt, banked turns, the crossover bridge): no joker; the venue's own gap
  jump on its north straight is kept (it is part of the lap). Four ramps at lap 262 (east lot dirt straight),
  690 and 745 (the long dirt straight up the east side) and 945 (the tarmac diagonal before the crossover
  under-pass; 1.1 m high). 6 m long, 1.4 m high, 8 m across.
- **Wobbly Stadium SST** (779 m, two lanes over the crossover bridge): the one path as a file of trucks (the venue's
  two-lane head-to-head `splitStart` is off); two ramps at lap 392 (the inner lane's gravel straight) and 676
  (the east side), 1.2 m high. Tried and not built: the west side (its straight is 25 m) and the start straight.
- MEASURED with `_sstjump.mjs` for the trophy truck AND the hatch-rwd (held to 30-100 km/h): 0.3-1.1 s in the air,
  down 4-32 m past the lip (the hatchback flies about a third further), landing load 2.0-2.6. A ramp's landing is
  at least 25 m short of the next corner or the under-pass portal at the speeds a truck reaches there (the
  hatchback at 100 km/h on Nitrous Nook's 945 ramp lands 17 m short of the portal).
- DRESSING: a JUMP board before a ramp where one fits (26-110 m back, either side of the road; it is an 18 m solid,
  so a bend or a barrier can leave no room) and a crowd by the take-off where one fits (sst-venues.ts `fits`, the
  venue audit's own rules). 8 of the 9 ramps have a board (L.A. Lively's corner-exit ramp, lap 680, has its board
  90 m back, up the north lot; Wobbly's east-side ramp, 676, has none) and 8 have a crowd (Nitrous Nook's 262 has
  none). Every ramp has the terrain's red lip and its hill-shading.

## Built: The Bird's Mess SST, the trucks, the class (?sst=1), 12-07
- **The Bird's Mess SST** (1,015 m): the Nest as one file of trucks (no split start), ramps at lap 262 (the west
  side after the north-west hairpin), 372 (the south side's sweeper) and 526 (the gravel straight on the east,
  0.8 m high). A nest has no straights (the longest, 20 m, is a corner's exit), so the ramps stand in sweepers and
  are low; speeds there are 35-65 km/h. Not built: the bridge deck and the under-pass, the start straight, a ramp at
  lap 474 (its landing reaches the hairpin).
- **Dressing gaps closed:** `Prop.signW` (a board's width; the usual is 18 m) lets a SHORT 7 m JUMP board stand where
  the 18 m one fits nowhere (Wobbly's east ramp), and a small crowd (9 x 3 m, 12 people) where the full one does not
  (Nitrous Nook's 262). Every one of the 12 ramps on the four tracks now has a board and a crowd.
- **The two trucks** (J's, `?sst1` / `?sst2`: Stadyum Supa Truck SST-1 and SST-2 Lite) measured over the real ramps
  (`_sstjump.mjs`, held to 30-100 km/h): 0.3-1.1 s in the air, down 4-32 m past the lip, landing load 1.9-2.6, line
  drift under 3 m except at the bend after a ramp where the held-speed driver does not brake (at most 9 m).
- **The class:** the trucks are one class, Offroad / Super truck (carclass.ts). The AI grid deals from YOUR class
  (game/grid.ts `aiCarIds`: `classMates`), so in a Super truck the field is both trucks (one truck's one-make with
  only one switch on); in any other car it is that car's class. Choosing a SUPER TRUCKS track now selects the first
  Super truck when yours is not one and a truck exists (menu/tracks.ts `adoptSuperTruck`); with neither switch on
  your own car stays.

## Built: Brands Snatch Indy SST; the Wobbly east-corner jam measured (?sst=1), 12-08
- **Brands Snatch Indy SST** (974 m, the real venue's Indy loop at half size, kerbs, a pit lane): ramps at lap 226 (the
  Cooper Straight after the first corners), 487 and 548 (the back straight), 6 m x 8 m x 1.4 m. MEASURED with the
  trophy truck, hatch-rwd and both SST trucks, held to 60-140 km/h: 0.7-1.45 s in the air, down 13-54.5 m past the lip,
  landing load 2.3-2.6. Not built: the start straight (the grid), a ramp at lap 196 (the landing sits in the next
  corner's approach), one at 500 (it lands on the next ramp's foot at 120 km/h).
- The placement check (`fits` in sst-venues.ts) now also keeps boards and crowds off the venue's kerb strips and
  rows of garages (this venue has both).
- **The Wobbly Stadium SST east hairpin (17 m radius), 10 trucks (`tools/scratch/_sstjam.mjs`: the seconds cars stand
  still under 1.5 m/s in a box round the corner, 5 s after the green):** jams happen on the BASE Wobbly venue with the
  same field too (a 17 car-second pile of 3 trucks locked mid-road at t = 28 s), so the corner is not made worse by
  the SST level or its ramps (a no-ramp copy jams as well; the east ramp stands on the OTHER lane and the inner lane's
  ramp is past the corner). Left as it is.
