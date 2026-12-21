# Car batch 18 - research and plan (step 1; nothing built)

Status: PLAN FOR THE OWNER'S APPROVAL, car by car. No src change. Names are PROPOSED. Written 12-21 on
worker/batch18plan (from 9fe642bb). Counts come from tools/scratch/_spread.mjs (run 12-21 on the roster
of 211 cars).
Figure status marks: READ = taken from a page opened for this job (named); ROW = the roster row / batch13-plan
already holds it; RECALL = from general knowledge, NOT checked against a page, the build step must check it;
EST = my estimate; NOT FOUND = no source opened had it.

ROUND 2 (12-21, after the owner rulings) is sections 10-14 at the end and SUPERSEDES sections 2-4 and 7 (kept as the round-1 record).

## 0. The short version (read this first)

1. COUNT TODAY (cars + builds, i.e. what an AI field could be dealt, carclass.ts after `moveRoadVersions`):
   rally 4WD turbo 4 (Flabia, Delta Integrale, i20 N, C3: all builds, `cars: []`); WRC-class 0 (no such class
   or type exists); touring BTCC 4 (Civvic BTCC, Corolla BTCC pure; Ashtray J, i30 N builds); GT3 5 (Porch GT3 Arr,
   BMV M4 GT3 pure; GT-Arr, Hurrikan, Vantage builds); RX Supercar 5 (Fiester RX pure; S1, DS3, C30, Pollo builds).
   To reach 10: 4WD turbo +6, WRC +10, BTCC +6, GT3 +5, RX Supercar +5 = 32 cars.
2. THE BIG FINDING: the strict no-repeat rule (owner 12-12: "not even another generation of a roster car"; 22B and
   Cleo V were dropped under it) leaves FEW real cars. The roster already holds the Fiesta, Polo, Fabia, 208, i20,
   C3, DS3, Yaris, Impreza, Evo, Focus, Corolla, Octavia, Countryman, Civic, Astra, Clio ... So most modern
   R5/Rally2/WRC/RX1 cars are either (A) another generation of a roster model, or (B) a SECOND race row on a road
   car that already has one (`PAIRS` is keyed by id: one race row per id; the 208 WRX was dropped for exactly this,
   NOTES 12-14). Section 2 lists them and asks for two rulings. WITHOUT a ruling the plan reaches: 4WD turbo 10
   (5 clean + 1 borderline), WRC 6 of 10, BTCC 10, GT3 10 (12 with extras), RX 2 verified + 2 unverified of 5.
3. THE CHEAPEST ROUTE: 15 of the picks are RACE BUILDS OF ROAD CARS ALREADY IN THE ROSTER (their road version is
   there; no new road car, no new painter body): Pulsah GTi-Arr, Lanced Evo VI, Silica ST205, Subaroo WRZ (Impreza
   WRC), Minnie Countryman (Mini WRC), Seat Leeon, BMV Em135Aye (125i), Mershady-AMG GT, MacLaren 720S, Ordi Arr8
   (R8 LMS) and the Super Touring option (section 3.3).
4. PAIR PATTERN (section 5): the gaps batch13-plan 3.4 found are mostly FIXED (race tyres and downforce by racegrip.ts,
   passed 12-19). Still there: pair lists as code tables (about ten), pit/fuel by row.cls, one race row per id, and
   the series TYPE gate (`SERIES_TYPES`) that excludes saloons / coupes / estates from the 4WD turbo and BTCC.
5. NEW NAMES for approval: section 6.

## 1. Count today, from the code (tools/scratch/_spread.mjs)

| Class (family / type) | Pure cars | Builds (road versions that join it) | Total | Needs for 10 |
|---|---|---|---|---|
| rally / 4WD turbo (R5/Rally2, Group A) | 0 | Skode Flabia, Lunchia Delta Intergrill, Hiyundai i20 N, Citrone See3 1.2 | 4 | +6 |
| rally / WRC (does not exist) | 0 | 0 | 0 | +10 (new type) |
| touring / BTCC | Civvic BTCC, Corolla BTCC | Vaxhaul Ashtray (J), Hiyundai i30 N Fastback | 4 | +6 |
| gt / GT3 | Porch 911 GT3 Arr, BMV M4 GT3 | Nissun GT-Arr R35, Lamburghini Hurrikan, Aston Martyr Vantage | 5 | +5 |
| rx / Supercar (RX1) | Fjord Fiester RX | Ordi Ess1 Kwattro (S1), Citrone DeeEss3, Volvoh See30 T5, Folksvagon Pollo | 5 | +5 |
Other, for reference: rally Group B 5 (Kwattro S1 pure + 4 builds); Rally4/R2 4 builds; Kit car 1.5-1.6 L 4, 2.0 L 4; touring
One-make 1 (Cleo Cup); rx Super 1600 4, Folkrace 4, RX Lites 1.
Link-only twins (a road car and a pure race car, NOT in the class by levels): `civvic-fk8` -> `civvic-btcc`, `cleo-rs200` -> `cleo-cup`,
`saxo-vtr` -> `saxo-kit`, `fiester-mk7` -> `rx-super` (carlevels.ts `RACE_BUILDS`, engine climb only), and `ordi-kwattro` / `rally-4x4`
(no link at all). Pure race rows with NO road twin in the roster: Porch 911 GT3 Arr, BMV M4 GT3, Toyoter Corolla BTCC, Pugoat 306 Maxxi,
Olsbugs RX Lite (the last is a real purpose-built car).

## 2. Clashes and the two rulings needed

Strict rule = the car's model is in the roster (another generation = a clash) or its road car already holds a race row.
Levels used below: A = clash (another generation of a roster model); B = second race row on a road car that already has one
(`PAIRS`/`rallyRowOf` give one race row per id); C = borderline (same generation, a variant: like the Maxxi beside the 306 Break).

| Real car (race) | Roster car it hits | Level | Where it would go |
|---|---|---|---|
| Ford Fiesta R5 / Rally2 / RS WRC / Fiesta WRC | `fiester-mk7` (Fiesta Mk7, holds Rally4 row; RX via RACE_BUILDS) | B (R5 and RS WRC are Mk7; Rally2 and WRC 2017 are Mk8: A) | 4WD turbo / WRC |
| VW Polo GTI R5, Polo R WRC | `pollo-6r` (Polo 6R, holds the RX race row; R5 is the 6C: A) | B / A | 4WD turbo / WRC |
| Peugeot 208 T16 R5 (208 I), 208 WRX | `pugoat-208r4` (208 II, Rally4 row) | A / B (WRX was dropped 12-14) | 4WD turbo / RX |
| Peugeot 206 WRC | `pugoat-206` (206 S1600 row) | B | WRC |
| Citroen Xsara WRC | `citrone-xsarah` (Xsara VTS, Kit Car row) | B | WRC |
| Citroen DS3 R5 / DS3 WRC | `citrone-ds3rx` (DS3 RX row) | B | 4WD turbo / WRC |
| Skoda Fabia WRC (Fabia I) | `flabia-r5` (Fabia III) | A | WRC |
| Skoda Octavia WRC (Octavia I) | `octayevia-mk3` (Mk3 estate) | A | WRC |
| Toyota Corolla WRC (E110) | `toyoter-corolla` (E210, BTCC pure) | A | WRC |
| Toyota Yaris WRC / GR Yaris Rally1 / Rally2 | `yawris-xp90` (XP90) | A | WRC / 4WD turbo |
| Hyundai i20 R5 / i20 Coupe WRC | `hiyundai-i20n` (i20 N BC3, one row) | A / B | 4WD turbo / WRC |
| Mitsubishi Lancer WRC05, Evo IX / X R4 | `lanced-evo6` (Evo VI) | A | WRC / 4WD turbo |
| Subaru Impreza 555 / S3-S9 WRC (GC8 / GD early) | `wrz-awd` (STI GD 2005; WRC S11 is its build) | A for GC8 | 4WD turbo / WRC |
| Ford Escort RS Cosworth Group A, Escort WRC | `escourt-rs2000` (Mk2) | A | 4WD turbo / WRC |
| Ford Focus RS WRC (Mk1 / Mk2) | `fjord-fokuss` (Focus Mk1 1.6 Zetec), `focust-st` (Mk4) | C for the Mk1-based WRC cars | WRC |
| Ford Focus RS RX (Hoonigan) | the same (Mk3) | A | RX |
| Ford Sierra Cosworth 4x4 Group A | `sierrah-cossie` (1986-87 RS Cosworth, RWD) | C | 4WD turbo |
| Honda Civic Type R FK2 / Tourer BTCC | `civvic-fk8` | A | BTCC |
| BMW 330i G20 / 320si E90 BTCC | `saloon-rwd` (E46 330i) | A | BTCC |
| Vauxhall Astra K BTCC | `ashtray-j` (Astra J) | A | BTCC |
| Audi A1 quattro EKS (RX) | `ordi-s1rx` (S1, 8X) | C | RX |
| Mazda 323 GT-R | `madza-free` (Mazda3 BK, the 323's successor) | C (name line only) | 4WD turbo |
| Porsche 911 GT3 R (991) | `porch-gt3r` (992) | A | GT3 |
| Aston V12 Vantage GT3 | `aston-vantage` (2018) | A | GT3 |
| Ford Mustang GT3 | `fjord-mustung` (1968), Naffcar Mustung | A | GT3 |
RULING 1 (generations): may an AI class hold another generation of a roster model (Octavia WRC beside the Mk3 estate)?
RULING 2 (second race row): may a road car carry a second race version (Fiesta: Rally4 + RS WRC + RX)? That needs `PAIRS` to key by
(id, series) - a code change, not asked here.
If ruling 1 is YES the WRC class and RX reach 10 with real, well-known cars; if both are NO they stay at 6 / 4 and the owner picks a
smaller target or a bigger one-make filler.

## 3. THE CARS, by class

Conventions: class landing = family / type / band (carclass.ts). "Road: in roster" = it is a race build of that roster car, the pair
pattern (race row id kept; the road row is the current roster row, as batch 14/15). "Road: ADD" = a new road car (its road row +
the race build). Race-version figures for GT3 / BTCC / WRC / RX are the SERIES' rules (the build step re-checks):
GT3 ~ 400-450 kW, 1,250-1,300 kg, RWD (ROW: the roster's GT3 rows; EST); BTCC NGTC 350 bhp = 261 kW, min 1,270 kg FWD / 1,300 RWD,
6-speed Xtrac sequential, >= 4.4 m long, 1.875 m wide (ROW: batch13-plan 1.4); WRC 1999-2010: 2.0 turbo, 34 mm restrictor, ~235 kW
(315 bhp, READ en.wikipedia Citroen_C4_WRC), 1,230 kg minimum, 4WD, 5-6 speed sequential; RX1 Supercar: 2.0 turbo 45 mm
restrictor, ~430-450 kW, ~1,300 kg with driver, 4WD, 6-speed sequential (READ en.wikipedia FIA_World_Rallycross_Championship).

### 3.1 RALLY 4WD turbo (R5 / Rally2 / Group A): 4 today, +6 -> 10

| # | Real car (make model gen, years) | Proposed name | Road version | Key figures (source) | Clash |
|---|---|---|---|---|---|
| 1 | Nissan Pulsar GTI-R (N14) Group A, WRC 1991-92 | Nissun Pulsah GTi-Arr Group A | IN ROSTER `nissun-pulsah` (build) | Road ROW: 2.0 SR20DET turbo, 4WD, 1,220 kg (READ en.wikipedia Nissan_Pulsar: 1,220 kg GTI-R, 4,146 x 1,660, wb 2,430). Race: Group A 2.0 turbo ~220-235 kW, ~1,200 kg, sequential: EST | none |
| 2 | Mitsubishi Lancer Evolution VI Group A (T. Makinen), 1999-2001 | Mitsubushy Lanced Evo VI Group A | IN ROSTER `lanced-evo6` (build) | Road ROW (newcars3.ts, 280 PS 4WD). Race Group A ~224 kW (300 bhp) 1,230 kg: RECALL/EST | none |
| 3 | Toyota Celica GT-Four ST205 Group A, WRC 1994-95 | Toyoter Silica GT-Fore Group A | IN ROSTER `silica-st205` (build) | Road ROW (newcars3.ts, 3S-GTE 242 PS AWD). Race ~224 kW 1,200 kg: EST | none |
| 4 | Subaru Legacy RS Group A (BC, 1989-94), WRC 1990-93 (Prodrive) | Subaroo Legassy RS Group A | ADD (Legacy 2.0 turbo 4WD saloon) | READ en.wikipedia Subaru_Legacy_(first_generation): wb 2,581 mm (101.6 in), width 1,689 (66.5 in), saloon length 4,511-4,544 (177.6-178.9 in). Engine 2.0 flat-four turbo ~162 kW (220 PS): RECALL; mass NOT FOUND (EST 1,250 kg) | none (Subaroo has only the Impreza GD) |
| 5 | Mitsubishi Galant VR-4 Group A (1988-92) | Mitsubushy Galont VR-4 Group A | ADD (Galant VR-4 turbo 4WD saloon) | 2.0 4G63 turbo ~148-151 kW (200-205 PS), 4WD, ~1,300 kg: RECALL/EST; dimensions NOT FOUND | none (Galant not in roster) |
| 6 | Mazda 323 GT-R / GT-X (BG, 1992-94) Group A | Madza 323 GT-R Group A | ADD (323 GT-R 1.8 turbo 4WD) | 1.8 BP turbo ~154 kW (210 PS), 4WD, ~1,200 kg: RECALL/EST | C (name line: `madza-free` is the Mazda3, the 323's successor; owner call) |
Class landing: rally / 4WD turbo. Road classes by pace: Pulsah is already road / Hatch over 2.0 L; Evo VI road Saloon over 2.0 L Sport;
ST205 road Sports 2.0 L; Legacy / Galant road / Saloon over 2.0 L Sport (EST ~130-140 kW/t); 323 GT-R road / Hatch 1.7-1.9 L Sport...
(the build step measures with tools/carstats.mjs and classcheck).
GATE: `SERIES_TYPES['rally/4WD turbo']` is `['Hatch']` only; picks 2-6 are Saloon / Sports types, so that entry needs widening (data) - section 5.
Builds of roster cars: 3 (1-3). New road cars: 3 (4-6).
RESERVES (need a ruling or a make): Impreza 555 GC8 Group A (McRae's 1995 title car: A clash); Ford Escort RS Cosworth Group A (A);
Toyota GR Yaris Rally2 (A); Ford Fiesta Rally2 (A/B); Proton Iriz R5 (2015-, clean; NEW make "Prowton"; RECALL, low profile).
Why these six: all have a real road twin, real 4WD turbo Group A / WRC history, and none is in the roster except as the road car.

### 3.2 RALLY WRC (new type; the top cars): 0 today, +10 -> 10

PROPOSED new `rally / WRC` type (the 1997-2010 World Rally Cars, 2.0 turbo, ~235 kW / 1,230 kg = ~190 kW/t; the 4WD turbo cars race
within ~10% of each other, so mixing them into 4WD turbo would put the WRC cars ~30% above Rally2). OWNER CALL: a separate type, or the
WRC cars into 4WD turbo as one class (then 4WD turbo = 16).
| # | Real car | Proposed name | Road version | Key figures (source) | Clash |
|---|---|---|---|---|---|
| 1 | Subaru Impreza WRC (S11 2005 / S12 2006, on the GD STI) | Subaroo Impreza WRC | IN ROSTER `wrz-awd` (build; the roster is the 2005 STI GD) | Road ROW 206 kW, 1,495 kg. Race: 2.0 turbo, ~235 kW, 1,230 kg, wb ~2,540, sequential: EST (the Wikipedia page for it had no specs) | none |
| 2 | Mini John Cooper Works WRC (Prodrive, 2011-12, on the Countryman R60) | Minnie Countryman WRC | IN ROSTER `minnie-countryman` (R60, 2010-16: same generation) | READ en.wikipedia Mini_John_Cooper_Works_WRC: 1.6 turbo (BMW Motorsport), 1,200 kg, 4,110 x 1,820, Xtrac 6-speed sequential, 4WD; power NOT FOUND (EST ~220-235 kW) | none |
| 3 | Citroen C4 WRC (2007-10; Loeb) | Citrone See4 WRC | ADD (C4 VTS 2.0 16v coupe / hatch, 2004-10) | READ en.wikipedia Citroen_C4_WRC: 2.0 XU7JP4 turbo, 315 bhp = 235 kW at 5,500, 580 Nm at 2,750, 1,230 kg, 4,274 x 1,800, wb 2,608, 4WD. Road C4: RECALL 2.0 16V 138 PS | none |
| 4 | Hyundai Accent WRC (2000-03) | Hiyundai Accent WRC | ADD (Accent 1.6 / 1.5 GSi, 3-door) | READ en.wikipedia Hyundai_Accent_WRC: 2.0 G4GF turbo, 4WD, 6-speed sequential, 1,230 kg, 4,200 x 1,770, wb 2,440; power NOT FOUND (EST 235 kW) | none (only the Coupay and i20 N) |
| 5 | SEAT Cordoba WRC (1998-2000/01) | Seat Cordobah WRC | ADD (Cordoba 1.6 / 2.0 16V) | READ en.wikipedia SEAT_Cordoba_WRC: 1,995 cc turbo, 6-speed sequential 4WD, 1,230 kg, 4,135-4,172 x 1,770, wb 2,443; power NOT FOUND (EST 235 kW) | none |
| 6 | Peugeot 307 WRC (2004-05) | Pugoat 307 WRC | ADD (307 1.6 / 2.0 16V) | READ en.wikipedia Peugeot_307_WRC: 2.0 XU7JP4 turbo, 4WD, 1,230 kg, 4,344 x 1,770, wb 2,610, sequential 4/5-speed; power NOT FOUND (EST 235 kW) | none (the roster has the 106, 205, 206, 208, 306, 405, 406, 908) |
| 7 | Ford Focus RS WRC (1999-2010) | Fjord Focust RS WRC | ADD (Focus RS Mk1 2002; or Mk2 RS 2009) | READ en.wikipedia Ford_Focus_RS_WRC: 2.0 Duratec turbo, 34 mm restrictor, permanent 4WD, 5-speed sequential; the rest NOT FOUND (EST 235 kW, 1,230 kg) | C (needs ruling: the roster Fokuss is the same Mk1) |
| 8 | Skoda Octavia WRC (1999-2003) | Skode Octayevia WRC | ADD (Octavia RS) | RECALL: 2.0 turbo, ~1,230 kg; NOT FOUND | A (the roster Octayevia is the Mk3 estate) |
| 9 | Toyota Corolla WRC (1997-99) | Toyoter Corolla WRC | ADD (Corolla E110 1.8 / 2.0 GT-ish) | RECALL; NOT FOUND | A (the BTCC Corolla is the E210) |
| 10 | Mitsubishi Lancer WRC05 (2005) | Mitsubushy Lanced WRC | IN ROSTER only as the Evo VI, so ADD a Lancer 2.0 | RECALL; NOT FOUND | A (the Evo VI's Lancer line) |
Picks 1-6 are clean (3 builds of roster cars reach 2 of them: 1 and 2; 4 new road cars: 3-6). Picks 7-10 need ruling 1.
RESERVES: Fabia WRC (A), Xsara WRC / DS3 WRC / 206 WRC / Fiesta RS WRC / Polo R WRC (B: second race row - ruling 2), i20 Coupe WRC (A/B).
Landing: rally / WRC; road classes: Accent / Cordoba / 307 / C4 road / Hatch (1.5-1.6 L to 2.0 L), Focus Hatch, Octavia, Corolla Hatch,
Impreza Saloon over 2.0 L Sport, Countryman SUV (its road class is SUV 1.5-1.6 L; `SERIES_TYPES` has no SUV allowance for a
rally series - section 5).

### 3.3 TOURING (BTCC): 4 today, +6 -> 10 (plus an optional Super Touring type)

NGTC picks (the BTCC rule 2012-: 350 bhp 261 kW, FWD 1,270 kg / RWD 1,300 kg; ROW batch13-plan 1.4):
| # | Real car | Proposed name | Road version | Key figures | Clash |
|---|---|---|---|---|---|
| 1 | SEAT Leon Cupra NGTC (Team HARD, 2021-25 per batch13-plan; the BTCC Leon is a later body than the roster's 5F) | Seat Leeon BTCC | IN ROSTER `seat-leeon` (213 kW, 1,320 kg, FWD, 4,271 x 1,816; ROW batch13-plan) | NGTC rules | C (the race car's generation differs; the build is of the 5F row) |
| 2 | BMW 125i M Sport NGTC (West Surrey Racing, 2013-15; READ search: WSR ran 125i M Sports) | BMV 125Aye M Sport BTCC | IN ROSTER `hatch-rwd` (M135i F20; ROW cars.ts: 320 hp, 450 Nm, 1,425 kg, RWD) | RWD NGTC 1,300 kg, 261 kW | none (same F20 platform) |
| 3 | Chevrolet Cruze 1.6T NGTC / BTCC (RML, 2010-11; Andy Neate 2013) | Chevvy Crooze BTCC | ADD (Cruze 1.6 T, 2009-) | RECALL road 1.4-1.6 T; NGTC rules | none (Chevvy: Shovelle, Camarro NASCAR only) |
| 4 | Toyota Avensis NGTC (Speedworks / Handy, 2011-17; READ search) | Toyoter Avensiss BTCC | ADD (Avensis T27 2.0 / 1.8, 2009-18) | RECALL road; NGTC rules | none |
| 5 | Subaru Levorg GT NGTC (Team BMR, 2016-; READ search: first Levorg built for 2016) | Subaroo Levvorg GT BTCC | ADD (Levorg 1.6 GT / 2.0 STI Sport estate) | RECALL road; NGTC rules; ESTATE type | none |
| 6 | MG6 GT NGTC (Triple Eight, 2012-; READ search) | Em-Gee Six GT BTCC | ADD (MG6 1.8 T hatch / fastback) | RECALL road; NGTC rules | none (Em-Gee: the Metrow only) |
Class landing: touring / BTCC. All six are road / Hatch or Saloon over 2.0 L (or 1.5-1.9 L turbo by pace), measured by the build step.
GATE: `SERIES_TYPES['touring/BTCC']` is `['Saloon','Hatch']`; the Levorg is an estate (`Estate` must be added).
RESERVES: Mershady A-Class NGTC (Ciceley, 2014-18, READ search; ADD "Mershady Aye-Class"); Volvoh 850 T-5 Arr Estate -> the TWR 850 Estate
(1994, Super Touring; build of `volvoh-850t5r`, estate gate again); Renolt Lagoona -> Williams Laguna Super Touring (1995-98, build of
`renolt-lagoona`, Laguna I 1994-2001: same generation).
OPTIONAL TYPE "Super Touring" (1990s; the same pace as NGTC by kW/t ~210 vs ~205: RECALL): builds of eight roster saloons, NO new road car:
Vaxhaul Cavaleer (Cavalier Mk3), Vaxhaul Vectrah (Vectra B), Fjord Mondayo 2.0 (Mondeo Mk1 ST24: same gen), Renolt Lagoona, Honder Accorde
(6th gen, 1998), Alpha Romero 155 TS, Nissun Primerah (P10; the BTCC car was mostly the P11: check), Volvoh 850 Estate. Owner call.

### 3.4 GT3: 5 today, +5 -> 10 (recommended +7 -> 12)

| # | Real car | Proposed name | Road version | Key figures (source) | Clash |
|---|---|---|---|---|---|
| 1 | Mercedes-AMG GT3 (2016-; 6.2 NA M159 V8, 404 kW, ~1,285-1,300 kg; ROW batch13-plan 1.6) | Mershady-AMG GT3 | IN ROSTER `mershady-amggt` (build; an engine SWAP as RACE_BUILDS does) | ROW | none |
| 2 | McLaren 720S GT3 (2019-; 4.0 V8 TT, ~1,250 kg unconfirmed; ROW batch13-plan 1.8) | MacLaren 720S GT3 | IN ROSTER `maclaren-720s` (build) | ROW | none |
| 3 | Audi R8 LMS (2009-15; on the Mk1 R8) | Ordi Arr8 LMS | IN ROSTER `ordi-arr8` (R8 V10 Mk1 2009-12: same generation; newcars8.ts) | race figures NOT FOUND (GT3 rules EST) | none |
| 4 | Bentley Continental GT3 (2018-; 4.0 V8 TT, based on the 2018 Continental GT) | Bentlee Continentle GT3 | ADD (Continental GT V8 / W12) | READ en.wikipedia Bentley_Continental_GT3 (road page, 2018-24): 4.0 V8 TT 550 PS / 770 Nm or W12 635-659 PS / 900 Nm; 2,164-2,244 kg; 4,850 x 1,954, wb 2,851; 8-speed PDK. GT3 race ~1,290 kg, V8: RECALL/EST | none; NEW make |
| 5 | Ferrari 488 GT3 (2016-) | Freeari 488 GT3 | ADD (488 GTB) | READ en.wikipedia Ferrari_488: 3.9 V8 TT 493 kW, 760 Nm, 1,470 kg EU, 4,568 x 1,952, wb 2,650, 7-speed DCT, RWD (mid). GT3 ~1,250 kg: EST | none (Freeari has the F355) |
| 6 | Honda NSX GT3 (Evo, 2017-) | Honder NSX GT3 | ADD (NSX 2016-21) | READ en.wikipedia Honda_NSX: 3.5 V6 TT + 3 motors 427 kW system, 1,725-1,796 kg, 4,470 x 1,938, wb 2,630, 9-speed DCT, AWD. GT3 is not hybrid and RWD: ~410 kW EST | none |
| 7 | Chevrolet Corvette Z06 GT3.R (2024-) | Chevvy Corvett Z06 GT3 Arr | ADD (Z06 C8) | READ en.wikipedia Chevrolet_Corvette_(C8): 5.5 LT6 NA 500 kW, 624 Nm, 1,663 kg, 4,630 x 1,933, wb 2,723, 8-speed DCT. GT3.R race data NOT FOUND (EST ~410 kW, 1,300 kg) | none (Chevvy: Shovelle, Camarro NASCAR) |
Picks 1-5 reach 10; 6-7 give 12. Builds of roster cars: 3; new road cars: 4. Landing: gt / GT3; road class: Supercar (or Sports):
the `SERIES_TYPES` gate for GT3 is `['Sports','Supercar']` (fine).
RESERVES: BMW M6 GT3 (2016-, ADD an M6); Lexus RC F GT3 (2015-, NEW make); Maserati GranTurismo MC GT3 (NEW make). All RECALL.
The two pure GT3 rows have no road twin: Porch 911 GT3 Arr (992 GT3), BMV M4 GT3 (M4 Competition G82): your call to add them.

### 3.5 RALLYCROSS Supercar (RX1): 5 today, +5 -> 10

| # | Real car | Proposed name | Road version | Key figures (source) | Clash |
|---|---|---|---|---|---|
| 1 | Hyundai Veloster Turbo (Rhys Millen Racing, Global Rallycross 2012-14; READ search: tuned Veloster Turbo, 600+ hp) | Hiyundai Velostar RX | ADD (Veloster Turbo 1.6 T-GDI, 2012-) | RX1/GRC spec ~447 kW, ~1,300 kg, 4WD (READ search; GRC 2013 spec); road RECALL | none |
| 2 | Dodge Dart (GRC 2013-14; READ search: a custom 600 hp Dart) | Doge Dartt RX | ADD (Dart GT, US-built) | as above; road RECALL | none |
| 3 | Chevrolet Sonic (GRC 2012-14) | Chevvy Sonnick RX | ADD (Sonic RS 1.4 T) | RECALL, NOT verified on any page: the search found nothing for the Sonic; verify before building | none |
| 4 | Mini Countryman Supercar | Minnie Countryman RX | IN ROSTER `minnie-countryman` | RECALL, NOT verified (no page found); drop if not a real Supercar | none |
| 5 | Ford Focus RS RX (2016-18) | Fjord Focust RS RX | ADD (Focus RS Mk3) | RECALL; needs ruling 1 (A) | A |
RESERVES (rulings): Pugoat 208 WRX (B: dropped 12-14), Subaroo WRX STI GRC (A), Ordi A1 quattro EKS (C), Skode Fabia RX, Renolt Megane RS RX / Clio RX (A),
Opel Corsa Supercar. The World RX models I could read (READ en.wikipedia FIA_World_Rallycross_Championship): DS3, Fiesta ST, 208, S1, Polo GTI/R, Polo -
all in the roster. So the RX class can only reach 10 with GRC-era US cars or a ruling. GATE: `SERIES_TYPES['rx/Supercar']` is `['Hatch','Saloon']`
(Countryman is an SUV).

## 4. Counts after the plan

| Class | Today | + recommended (clean) | + needs ruling | Total possible |
|---|---|---|---|---|
| 4WD turbo | 4 | +5 (+1 borderline: 323 GT-R) = 10 | reserves | 10 |
| WRC (new) | 0 | +6 | +4 (picks 7-10) | 10 |
| BTCC | 4 | +6 | reserves | 10 (13 with the A-Class, 850, Laguna) |
| GT3 | 5 | +5 (7 recommended) | - | 10-12 |
| RX Supercar | 5 | +2 verified, +2 unverified | +1 (Focus RS RX) | 10 at best |
The 20-car grid: a class of 10 fills it by dealing doubles (AI ids carry a `#n`: grid.ts aiCarIds); I did not run a grid.

## 5. How a road car reaches a race class today, and the batch13-plan 3.4 gaps (read from the code, 12-21; no fix designed)

The one way is still the ROAD VERSION PAIR, now used for far more than rally: PAIRS (roadversions.ts) lists 40+ ids, among them the GT3
builds (nissun-gtarr, lambo-awd, aston-vantage) and BTCC builds (ashtray-j, hiyundai-i30n) added in batch 15 as "race builds of roster
cars" - so a race build of an existing road car needs: a race row (same id), PAIRS stock levels, ROAD_CLASS_OF, SPEC_TAG, STOCK_LEVELS,
ENGINE_SPECS, SERIES_OF (racegrip.ts), RALLY_4WD_CONVERSIONS where it changes drive, the class `cars` entry, a `rallyRowOf` batch list.
Status of the gaps:
- G1 TYRES - FIXED: `tyreFits` (cars.ts) now accepts `tyre.cars` and racegrip.ts `SERIES_OF` / `carsOnTyre` give each build its series tyre
  (gt3-slick, btcc-slick, gravel, rx-tyre); passed 12-19 (NOTES l.356); a tyre never changes unless fitted in the shop.
- G2 AERO / GRIP - FIXED for downforce: `raceAeroOf` hands the race row's aeroK / downforceF/R (or the series' EST aero) at the race BODY level
  (carlevels.ts rallyBuildSpec); the grip is the tyre type's. I did not measure the result.
- G3 CODE TABLES - STILL THERE and more of them: PAIRS, ROAD_CLASS_OF, SPEC_TAG (carclass.ts), SERIES_OF (racegrip.ts), STOCK_LEVELS,
  ENGINE_SPECS, RALLY_4WD_CONVERSIONS (carlevels.ts), the `rallyRowOf` batch list (BATCH3..17), ROAD_ROWS / ROAD_TYRE_LOOK, SERIES_TYPES: about ten
  literal tables edited per car.
- G4 BODY LOOKS - unchanged (ownRaceLooks gives flares/lip/wing/scoop/vents for every road version): not checked for GT3 / WRC kits.
- G5 PITS / FUEL - STILL THERE: fuel.ts RATES and pitrow.ts PIT_CLASSES read `row.cls`; a GT3 or BTCC BUILD keeps cls 'road', so it fuels and pits
  as a road car (60 L, 0.12 L/km); the pure GT3 rows ('gt') use 120 L, 1.0 L/km.
- NEW G6 ONE RACE ROW PER ID: PAIRS and `rallyRowOf` give a road car one race version, so Fiesta, Polo, 206, Xsara, DS3 cannot carry a second one
  (section 2, ruling 2).
- NEW G7 SERIES TYPE GATE: `SERIES_TYPES` (seriestypes.ts) lets only Hatch into 4WD turbo and RX Supercar, Saloon / Hatch into BTCC; picks that are
  Saloon / Sports / Estate / SUV (Evo VI, ST205, Legacy, Galant, Levorg, Countryman) would not enter by levels until their types are added (data).
- NEW G8 LINK-ONLY TWINS: civvic-fk8 / cleo-rs200 / saxo-vtr / fiester-mk7 reach their race cars by `RACE_BUILDS` (engine climb) but are not in the
  class by levels (`buildClassAt` needs PAIRS); ordi-kwattro and rally-4x4 are unlinked.

## 6. NEW names for approval (everything else reuses the register)

Make parodies: Bentley = Bentlee (NEW make), Proton = Prowton (reserve), Lexus, Maserati = Maserarti (reserves). Model parodies (NEW, by the
register's -ah / -a / double-letter habit): Legacy = Legassy, Galant = Galont, Accent = Accent (unchanged), Cordoba = Cordobah, Avensis = Avensiss,
Levorg = Levvorg, Cruze = Crooze, Continental GT = Continentle GT, Corvette = Corvett, Sonic = Sonnick, Dart = Dartt, Veloster = Velostar, 307 = 307
(unchanged), C4 = See4 (the register: See2 = C2, See3 = C3, DeeEss3 = DS3), MG6 = Em-Gee Six, A-Class = Aye-Class. Reused: Subaroo, Mitsubushy, Madza,
Hiyundai, Seat, Pugoat, Citrone, Fjord, Focust, Chevvy, Doge, Toyoter, Skode, Honder, Mershady, MacLaren, Ordi, Freeari, BMV, Minnie, Nissun, Lanced,
Silica, Pulsah, Leeon, Octayevia. The model's R = Arr (Corvett Z06 GT3 Arr, as the Porch GT3 Arr); "Evo" kept as the register has it.

## 7. Suggested build order (cheapest first)
1. Builds of roster cars, no new body: Pulsah, Evo VI, ST205 (4WD turbo), Subaroo Impreza WRC, Minnie Countryman WRC, Seat Leeon, BMV 125Aye,
   AMG GT3, 720S GT3, Arr8 LMS (10 cars, but each needs its race body kit painter work).
2. New road cars with a WRC / Group A twin: See4, Accent, Cordobah, 307, Legassy, Galont, 323 GT-R.
3. New GT3 / BTCC / RX cars: Bentlee, 488, NSX, Corvett; Crooze, Avensiss, Levvorg, Em-Gee Six; Velostar, Dartt.
4. After the two rulings: WRC picks 7-10, RX Focus RS, Super Touring type.
Before 1: the `SERIES_TYPES` widening and (if ruling 2 is yes) the PAIRS (id, series) change are code, not a batch.

## 8. What was not found
The race versions' power / mass / tyres for nearly every car (only the C4 WRC, Mini WRC, Accent, Cordoba, 307 WRC pages gave mass and size; only the
C4 gave power); the road Cruze / Avensis / Levorg / MG6 / Veloster / Dart / Sonic / Legacy / Galant / 323 GT-R / Accent / Cordoba / 307 / C4 figures
(RECALL: the build step reads them); whether a Mini Countryman and a Chevrolet Sonic raced as Supercars (unverified); the Impreza WRC page had no
figures; Wikipedia rate-limited a bulk fetch (so the rest was by single page and two web searches).

## 9. Sources
en.wikipedia.org: Citroen_C4_WRC, Hyundai_Accent_WRC, SEAT_Cordoba_WRC, Peugeot_307_WRC, Mini_John_Cooper_Works_WRC, Ford_Focus_RS_WRC,
Subaru_WRX, Subaru_Legacy_(first_generation), Nissan_Pulsar, Mitsubishi_Galant (no VR-4 figures), Bentley_Continental_GT3 (road page),
Ferrari_488, Honda_NSX, Chevrolet_Corvette_(C8), FIA_World_Rallycross_Championship; two web searches (BTCC NGTC cars by team; Global Rallycross
Supercar cars: autocar.co.uk 2017 BTCC entry list, touringcartimes, supercars.net, carscoops). This repo: NOTES.md (ONE CAR MANY SPECS l.162, register
l.168-262, STORY SPREAD l.331), docs/specs/batch13-plan.md, src/carclass.ts, carlevels.ts, roadversions.ts, racegrip.ts, seriestypes.ts, cars.ts,
game/fuel.ts, menu/pitrow.ts, newcars*.ts row comments; tools/scratch/_spread.mjs.

## 10. ROUND 2: the owner's rulings (12-21) and what they change

(1) Another generation of a roster model IS a different car (allowed). (2) One road car MAY have several race versions (allowed; a code
change first, section 13). (3) WRC is its OWN class above Rally2 / Group A (sponsors and rep sway which WRC seat is offered: a Story rule, not
a car). (4) All round-1 new names are approved (Bentlee; Legassy, Galont, Cordobah, Avensiss, Levvorg, Crooze, Continentle GT, Corvett,
Sonnick, Dartt, Velostar, Em-Gee Six, Aye-Class, See4; reserves Prowton, Lexus, Maserarti). So the clash levels A and B of section 2 are gone; level C
(same generation, another variant) is no longer a question either. Figures: the round-1 marks still apply (READ / ROW / RECALL / EST / NOT FOUND);
for the cars new in round 2 I opened no new page, so every figure for them is RECALL or EST and the build step reads them.

NEW names in round 2 (not on the owner's approved list; for approval): Ordi Aye1 (Audi A1; Aye3 is the register's), Fjord Fiester R5 /
RS WRC (reuse), Toyoter GR Yawris (Yawris is the register's), Hiyundai i20 Coupay (Coupay is the register's), Pollo GTEye (Gulf GTEye is the
register's), Pugoat 208 GTi, Folksvagon Pollo GTEye, Subaroo WRX STI, Subaroo Impreza Turbo 2000, Fjord Escourt RS Cosworth, Renolt Meggarn Arr-Ess (Megane RS),
Doge Dartt and the rest as in round 1. Everything else reuses the register.
How to read the "Road version" column: IN ROSTER (id) = the race version is a build of that roster road car, nothing to add; ADD = a new road
car (its road row, painter body, levels, car-values); SHARED = the road car is added once for two or more race versions.

## 11. FINAL LIST: 12 per class (at least 10; 2-3 reserves each)

Totals: 4WD turbo 4 -> 12 (+8), WRC 0 -> 12 (+12), BTCC 4 -> 12 (+8), GT3 5 -> 12 (+7), RX Supercar 5 -> 12 (+7): 42 new race cars,
of which 14 are builds of 13 road cars already in the roster and 28 need a road car added (26 new road cars, 2 shared, plus 3 twins for existing pure rows = 29 road cars). Why 12: it reaches 10 with
two cars of slack if one is cut, and a 12-car class deals a 20-car grid with fewer doubles.

### 11.1 RALLY 4WD turbo (Rally2 / R5 / Group A): 4 + 8 = 12
| # | Real car | Proposed name | Road version | Landing |
|---|---|---|---|---|
| 1 | Mitsubishi Lancer Evo VI Group A (1999-2001) | Mitsubushy Lanced Evo VI Group A | IN ROSTER `lanced-evo6` | rally / 4WD turbo |
| 2 | Toyota Celica GT-Four ST205 Group A (1994-95) | Toyoter Silica GT-Fore Group A | IN ROSTER `silica-st205` | same |
| 3 | Subaru Impreza 555 Group A (GC8, 1993-96) | Subaroo Impreza Turbo 2000 Group A (NEW) | ADD Impreza Turbo / WRX GC8 | same |
| 4 | Ford Escort RS Cosworth Group A (1993-96) | Fjord Escourt RS Cosworth Group A (NEW) | ADD Escort RS Cosworth | same |
| 5 | Ford Fiesta R5 (2013-19, on the Mk7) | Fjord Fiester R5 | IN ROSTER `fiester-mk7` (second race version) | same |
| 6 | VW Polo GTI R5 (2014-; Polo 6C) | Folksvagon Pollo GTEye R5 (NEW) | ADD Polo GTI 6C | same |
| 7 | Toyota GR Yaris Rally2 (2021-) | Toyoter GR Yawris Rally2 | ADD GR Yaris (SHARED with the WRC Rally1 car) | same |
| 8 | Hyundai i20 R5 (2016-) | Hiyundai i20 Coupay R5 | ADD i20 II 3-door (SHARED with the i20 Coupe WRC) | same |
Reserves: Nissan Pulsar GTI-R Group A (Nissun Pulsah GTi-Arr Group A; IN ROSTER `nissun-pulsah`); Citroen DS3 R5 (Citrone DeeEss3 R5; IN ROSTER
`citrone-ds3rx`, third race version); Peugeot 208 T16 R5 (Pugoat 208 GTi R5; ADD 208 I GTi, SHARED with the 208 WRX).
Also still approved from round 1 (reserves 4-5): Subaroo Legassy RS, Mitsubushy Galont VR-4 (ADD).
Why: Evo, Celica, Escort Cosworth, Impreza 555 are the Group A UK/WRC stars; Fiesta, Polo, Yaris, i20 are the real R5/Rally2 entry lists.

### 11.2 RALLY WRC (own class above Rally2 / Group A): 0 + 12 = 12
2.0 turbo, 34 mm restrictor, ~235 kW (READ en.wikipedia Citroen_C4_WRC: 315 bhp), 1,230 kg minimum, 4WD, 5/6-speed sequential (the 1997-2010
cars); the 2011-16 WRC (1.6) and 2017-21 WRC cars are ~280-300 kW (RECALL), the 2022 Rally1 hybrid ~500 hp total (RECALL).
| # | Real car | Proposed name | Road version | Landing |
|---|---|---|---|---|
| 1 | Subaru Impreza WRC (S11/S12, 2005-06) | Subaroo Impreza WRC | IN ROSTER `wrz-awd` | rally / WRC |
| 2 | Ford Focus RS WRC (1999-2010) | Fjord Focust RS WRC | ADD Focus RS (Mk1 2002 or Mk2 2009) | same |
| 3 | Ford Fiesta RS WRC (2011-16, Mk7) | Fjord Fiester RS WRC | IN ROSTER `fiester-mk7` (third race version) | same |
| 4 | Citroen Xsara WRC (2001-06) | Citrone Xsarah WRC | IN ROSTER `citrone-xsarah` (second) | same |
| 5 | Citroen C4 WRC (2007-10) | Citrone See4 WRC | ADD C4 VTS | same |
| 6 | Citroen DS3 WRC (2011-16) | Citrone DeeEss3 WRC | IN ROSTER `citrone-ds3rx` (second) | same |
| 7 | VW Polo R WRC (2013-16; Polo 6R) | Folksvagon Pollo R WRC | IN ROSTER `pollo-6r` (second) | same |
| 8 | Hyundai i20 Coupe WRC (2017-19) | Hiyundai i20 Coupay WRC | ADD i20 II 3-door (SHARED with 11.1 #8) | same |
| 9 | Toyota GR Yaris Rally1 (2022-) | Toyoter GR Yawris Rally1 | ADD GR Yaris (SHARED with 11.1 #7) | same |
| 10 | Mitsubishi Lancer WRC05 (2005) | Mitsubushy Lanced WRC | ADD Lancer Evo IX (2005) | same |
| 11 | Skoda Fabia WRC (2003-05; Fabia I) | Skode Flabia WRC | ADD Fabia I vRS | same |
| 12 | Mini John Cooper Works WRC (2011-12; Countryman R60; READ en.wikipedia Mini_John_Cooper_Works_WRC) | Minnie Countryman WRC | IN ROSTER `minnie-countryman` | same |
Reserves: Peugeot 206 WRC (Pugoat 206 WRC; IN ROSTER `pugoat-206`, second), Peugeot 307 WRC (Pugoat 307 WRC; ADD), Hyundai Accent WRC (Hiyundai
Accent WRC; ADD); also Cordoba WRC, Octavia WRC, Corolla WRC (names approved/reused), M-Sport Puma Rally1 (name clash with the Pumah: Fjord Pumah ST, ADD Puma 2019).
Sponsor/rep seats: Story (not this plan). The WRC class also needs a TYPE entry (13.3).

### 11.3 TOURING (BTCC): 4 + 8 = 12
NGTC rules (ROW batch13-plan 1.4): 350 bhp = 261 kW, 1,270 kg FWD / 1,300 kg RWD, 6-speed sequential, >= 4.4 m, 1.875 m wide.
| # | Real car | Proposed name | Road version | Landing |
|---|---|---|---|---|
| 1 | SEAT Leon Cupra NGTC (Team HARD, 2021-25) | Seat Leeon BTCC | IN ROSTER `seat-leeon` | touring / BTCC |
| 2 | BMW 125i M Sport NGTC (WSR, 2013-15) | BMV 125Aye M Sport BTCC | IN ROSTER `hatch-rwd` (M135i F20) | same |
| 3 | BMW 330i M Sport G20 NGTC (WSR, 2019-) | BMV 3 Serious M Sport (G20) BTCC | ADD 330i G20 (a second 3 Serious: the roster one is the E46) | same |
| 4 | Honda Civic Tourer / Type R FK2 NGTC (Team Dynamics / Eurotech, 2013-15) | Honder Civvic Tourer BTCC | ADD Civic Tourer 1.6 / FK2 | same |
| 5 | Subaru Levorg GT NGTC (Team BMR, 2016-) | Subaroo Levvorg GT BTCC | ADD Levorg (an ESTATE) | same |
| 6 | Toyota Avensis NGTC (Speedworks / Handy, 2011-17) | Toyoter Avensiss BTCC | ADD Avensis T27 | same |
| 7 | MG6 GT NGTC (Triple Eight, 2012-) | Em-Gee Six GT BTCC | ADD MG6 | same |
| 8 | Mercedes-Benz A-Class NGTC (Ciceley, 2014-18) | Mershady Aye-Class BTCC | ADD A250 / A45 AMG | same |
Reserves: Chevrolet Cruze (Chevvy Crooze BTCC, ADD), Vauxhall Astra K (Vaxhaul Ashtray K BTCC, ADD), Ford Focus ST Mk3 NGTC (Fjord Focust ST BTCC, ADD).
Also: ADD the Toyota Corolla GR Sport road car as the road twin of the EXISTING pure Corolla BTCC row (no new race car).
OPTIONAL "Super Touring" type (builds of roster saloons, no new road car; section 3.3 of round 1) stays an owner call.

### 11.4 GT3: 5 + 7 = 12
| # | Real car | Proposed name | Road version | Landing |
|---|---|---|---|---|
| 1 | Mercedes-AMG GT3 (2016-) | Mershady-AMG GT3 | IN ROSTER `mershady-amggt` | gt / GT3 |
| 2 | McLaren 720S GT3 (2019-) | MacLaren 720S GT3 | IN ROSTER `maclaren-720s` | same |
| 3 | Audi R8 LMS (2009-15) | Ordi Arr8 LMS | IN ROSTER `ordi-arr8` | same |
| 4 | Bentley Continental GT3 (2018-) | Bentlee Continentle GT3 | ADD Continental GT | same |
| 5 | Ferrari 488 GT3 (2016-) | Freeari 488 GT3 | ADD 488 GTB | same |
| 6 | Honda NSX GT3 (2017-) | Honder NSX GT3 | ADD NSX | same |
| 7 | Chevrolet Corvette Z06 GT3.R (2024-) | Chevvy Corvett Z06 GT3 Arr | ADD Z06 C8 | same |
Reserves: BMW M6 GT3 (BMV Em6 GT3, ADD M6), Aston V12 Vantage GT3 (Aston Martyr V12 Vantage GT3, ADD V12 Vantage S; another generation now allowed),
Ford Mustang GT3 (Fjord Mustung GT3, ADD Mustang GT 2024). Porsche 911 GT3 R 991 (Porch 911 GT3 Arr (991)) is now allowed too but looks like the 992; skipped.
Road twins to ADD for the two EXISTING pure rows: Porch 911 GT3 (992) and BMV M4 Competition (G82).

### 11.5 RALLYCROSS Supercar (RX1): 5 + 7 = 12
~430-450 kW, ~1,300 kg with driver, 4WD, 45 mm restrictor (READ en.wikipedia FIA_World_Rallycross_Championship).
| # | Real car | Proposed name | Road version | Landing |
|---|---|---|---|---|
| 1 | Peugeot 208 WRX (Team Peugeot-Hansen, 2014-) | Pugoat 208 WRX | ADD 208 I GTi (the roster 208 is the 208 II; another generation now allowed) | rx / Supercar |
| 2 | Ford Focus RS RX (Hoonigan, 2016-18) | Fjord Focust RS RX | ADD Focus RS Mk3 | same |
| 3 | Hyundai Veloster Turbo (Rhys Millen Racing, GRC 2012-14; READ search) | Hiyundai Velostar RX | ADD Veloster Turbo | same |
| 4 | Dodge Dart (GRC 2013-14; READ search) | Doge Dartt RX | ADD Dart GT | same |
| 5 | Subaru WRX STI (GRC, 2012-17) | Subaroo WRX STI RX | ADD WRX STI VA | same |
| 6 | Renault Megane RS RX (GCK, 2018-19; RECALL) | Renolt Meggarn Arr-Ess RX (NEW) | ADD Megane IV RS | same |
| 7 | Audi A1 quattro EKS RX (2013-14; RECALL) | Ordi Aye1 RX (NEW) | ADD A1 | same |
Reserves (RECALL, unverified as Supercar entries): Chevrolet Sonic (Chevvy Sonnick RX, ADD), Hyundai i20 (Hiyundai i20 Coupay RX, SHARED road car), Renault Clio RS
(Renolt Cleo Arr-Ess RX, ADD Clio IV RS). The Mini Countryman RX is not verified: dropped.

## 12. THE ROAD VERSIONS TO ADD (together; the owner wants a road twin wherever a real one exists)

29 road cars (class by pace is the build step's measure):
- Rally / WRC: Impreza Turbo 2000 GC8; Escort RS Cosworth; Polo GTI (6C); GR Yaris (shared: Rally2 and Rally1); i20 II 3-door (shared: R5 and Coupe WRC);
  Focus RS (Mk1 or Mk2); Citroen C4 VTS; Lancer Evo IX; Fabia I vRS (9 cars).
- BTCC: BMW 330i G20; Civic Tourer / FK2; Levorg; Avensis; MG6; A-Class; Corolla GR Sport (the twin of the existing Corolla BTCC row) (7).
- GT3: Continental GT; 488 GTB; NSX; Corvette Z06; plus the twins of the two existing pure rows: 911 GT3 (992), M4 Competition (6).
- RX: 208 I GTi; Focus RS Mk3; Veloster Turbo; Dart GT; WRX STI VA; Megane IV RS; Audi A1 (7).
(The two shared road cars are counted once: 9 + 7 + 6 + 7 = 29 road cars; 3 of them (Corolla GR Sport, 911 GT3 992, M4 Competition) are twins of existing pure rows, 26 serve the 28 new race cars.) Already in the roster as the road car of a build: wrz-awd, fiester-mk7, citrone-xsarah, citrone-ds3rx, pollo-6r,
minnie-countryman, lanced-evo6, silica-st205, seat-leeon, hatch-rwd, mershady-amggt, maclaren-720s, ordi-arr8 (13 ids; 14 builds).
Existing race rows with no road twin that this list would also fix: Corolla BTCC, Porch 911 GT3 Arr, BMV M4 GT3.

## 13. THE CODE CHANGE NEEDED FIRST (described from the code at 36c8e23e; not built)

13.1 SEVERAL RACE VERSIONS PER ROAD ID. Today ONE id is both the road car and its one race version:
- roadversions.ts: `PAIRS` (stock levels of the road row, keyed by id); `isRoadVersion(id)` = `id in PAIRS` (26 uses in 9 files).
- carlevels.ts: `STOCK_LEVELS[id]` is the race build's levels (`rallyLevels(id)`, 26 uses in 13 files); `rallyRowOf(id)` finds the race row by
  `row.id === id` in the BATCH3..17 lists (11 uses in 5 files); `ENGINE_SPECS[id]`, `RALLY_4WD_CONVERSIONS` (a Set of ids), `rallyBuildSpec`, `rallyAnchor`.
- carclass.ts: `CarClass.builds` is a list of road ids; `seriesOf(id)` returns the one class holding the id (listingsOf, buildpick, garage); `buildClassAt(id, levels)`;
  `SPEC_TAG[id]`; `ROAD_CLASS_OF[id]`.
- racegrip.ts: `SERIES_OF[id]` -> tyre and aero (one series per id).
- menu/garage.ts, menu/buildpick.ts, game/grid.ts, upgradevariety.ts, seriesspec.ts, levelspec.ts: read those by the road id; the saved profile keys levels by car id
  (profile.levels[carId]) and the build pick is a flag (`asBuild`), not a series.
CHANGE (design for the owner's yes; a smaller one may exist): introduce a BUILD KEY (road id + series, e.g. `citrone-xsarah:wrc`) for the race side. The race row,
STOCK_LEVELS race entry, ENGINE_SPECS, SPEC_TAG, SERIES_OF and the class `builds` entries are keyed by the build key; PAIRS stays keyed by road id (the road stock);
`seriesOf`, `rallyRowOf`, `rallyLevels`, `rallyBuildSpec`, `buildClassAt` take the build key (the road-id signatures stay for the single-version cars, resolving to
their only key); the garage and buildpick list one entry per key; the profile stores the picked key next to the levels; the AI deal (`classMates`, grid.ts
`spawnAI`) puts an AI road version on the key of the class it is dealt from. EST size: about 14 files (the 13 above plus profile.ts), 250-350 lines changed,
no new system; risk: the ids reach the painters, saves and hashes (a `#n` AI id and a `:series` key must not collide) - a hash / proof pass and the old-save
test are needed. This is the L part.
13.2 SERIES_TYPES (seriestypes.ts, 27 lines; read by carclass.ts bandOfClass line 298): add the body types the list needs: 4WD turbo Saloon / Sports / Hatch (Evo VI
Saloon, Celica Sports, Escort Cosworth Hatch/Saloon, Impreza Saloon/Hatch); WRC the same plus SUV (the Countryman is road type SUV); BTCC Estate (Levorg, Civic Tourer);
RX Supercar Saloon / Sports / SUV where the list has them (Dart saloon). EST: 1 file, about 10-14 lines, no logic.
13.3 THE WRC CLASS/TYPE: carclass.ts `ALL_CLASSES` gets `{ family: 'rally', type: 'WRC', band: '', cars: [...] }` between 4WD turbo and Group B (about 8 lines + the
build ids), `ROAD_CLASS_OF` entries for each new build (about 12 lines), `SPEC_TAG` 'WRC' (about 12 lines), racegrip.ts a `wrc` series (gravel tyre, aero [1.4, 0.2, 0.5] EST,
about 6 lines + SERIES_OF), the typetext / pickerType label if the garage lists by type (menu/garage.ts, a few lines); seriesspec needs no change (the band comes from the
members). The 4WD-turbo field is unaffected (WRC cars race ~190 kW/t, the R5 ~175: classcheck will say whether it needs a split by pace). EST: 3-4 files, 40-60 lines.
13.4 PIT / FUEL BY ROW.CLS for GT3 / BTCC BUILDS: game/fuel.ts `RATES[row.cls]` (line 76) and menu/pitrow.ts `PIT_CLASSES` (line 13) read the ROAD ROW's cls, so a GT3 or
BTCC build fuels as a road car (60 L, 0.12 L/km; no pit stop offered). The pure GT3 rows ('gt') use 120 L / 1.0 L/km. CHANGE: read the cls of the race row of the BUILD
KEY the car is running (rallyRowOf(key).cls) where the car is a road version at its race levels (buildClassAt non-null), else the row's own. EST: 2-3 files
(fuel.ts, pitstop.ts / pitrow.ts, carlevels or carclass for one helper), 15-25 lines. BTCC and rally builds need nothing (their classes have no pit rule: PIT_CLASSES
is single / gt / proto), so the gap bites GT3 builds only (the 3 existing GT3 builds and the 7 new).
TOTAL: about 17 files, 320-450 lines, one worker job (chunk 0), plus a proof (classcheck --grid, carstats on the 15 existing pairs, a save-load test). Chunk 0 must
land before any chunk below that has a second race version (the Fiesta, Xsara, DS3, Polo, GR Yaris, i20 cars).

## 14. SUGGESTED BUILD ORDER (chunks of 10-12 cars; each chunk one worker job; most needed first)

- CHUNK 0 (code, section 13): build keys, SERIES_TYPES, the WRC class, pit/fuel by build.
- CHUNK 1, WRC (empty class, most needed): 12 cars: Impreza WRC, Mini WRC (the two single-version roster builds), Fiester RS WRC, Xsarah WRC, DeeEss3 WRC, Pollo R WRC
  (roster, second versions), See4 WRC, Lanced WRC, Flabia WRC, Focust RS WRC (4 road cars to add), GR Yawris Rally1 and i20 Coupay WRC (the two shared road cars,
  added here, reused in chunk 2). Road cars to add in this chunk: C4, Evo IX, Fabia I, Focus RS, GR Yaris, i20 II (6).
- CHUNK 2, 4WD turbo (4 -> 12): 8 cars: Evo VI GpA, ST205 GpA, Fiester R5 (roster builds), Impreza 555, Escort Cosworth, Pollo GTEye R5 (3 road cars), GR Yawris Rally2 and
  i20 Coupay R5 (race versions on chunk 1's road cars); plus the BTCC roster builds Leeon and 125Aye (10 cars).
- CHUNK 3, BTCC and GT3 builds: BTCC 6 (330 Serious G20, Civvic Tourer, Levvorg, Avensiss, Em-Gee Six, Aye-Class) + the three GT3 roster builds (AMG GT3, 720S GT3, Arr8 LMS) +
  the Corolla road twin (10 cars; 7 road cars).
- CHUNK 4, GT3 new + RX (11 cars): GT3 4 (Continentle, 488, NSX, Corvett Z06) + RX 7 (208 WRX, Focust RS RX, Velostar, Dartt, WRX STI RX, Meggarn RS RX, Aye1 RX) = 11 cars,
  11 road cars; the twins Porch 911 GT3 (992) and BMV M4 Competition can ride in chunk 4 or a later small job.
Fields after each chunk: after 1 WRC 12 (Story: the top rally seats can open); after 2 4WD turbo 12; after 3 BTCC 12 and GT3 8; after 4 GT3 12, RX 12. Story's rally
(32 stages) and touring/GT (27 circuits) fields fill earliest from chunks 1-3; rallycross (12 tracks) last because it needs the most new road cars. A worker job per chunk is
the foreman's call; if one worker per chunk is too heavy, split chunk 1 into 1a (the 6 roster builds, no road car) and 1b (6 with road cars).
