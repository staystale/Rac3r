# Car batch 19 - the classes still thin after batch 18 (plan only; nothing built)

Status: PLAN FOR THE OWNER'S APPROVAL, class by class. No src change. Names are PROPOSED. Written 12-22 on worker/batch19 (from
1a9c3b4d, the tip after batch 18 chunks 0-4a). The count is `tools/classcheck.mjs --grid` plus `CAR_CLASSES` (cars + builds) on that tip;
233 roster cars, 80 race versions.
Figure marks: READ = taken from a page opened for this plan; ROW = the roster row already holds it; RECALL = general knowledge, NOT
checked against a page (the build step checks it); EST = my estimate. THIS PLAN OPENED NO PAGE: every real-car claim below is RECALL, and
the build step of each chunk reads the figures and the generations before it writes a row (as chunks 1-4a did).
Owner rules used (NOTES / batch18 round 2): strict type + tight engine bands; one-make when a class is thin; no repeat cars, but ANOTHER
GENERATION of a roster model is a different car; ONE ROAD CAR MAY HAVE SEVERAL RACE VERSIONS; a road twin wherever a real one exists;
register names first; every road car (twins included) is sold in Story on the site that fits it.

## 0. The short version (read this first)

1. COUNT TODAY (cars + builds; what an AI field or a player's class holds). 52 classes. At 10 or more: Hatch 2.0 L (12), Hatch over 2.0 L (14),
   Hatch up to 1.2 L (14), Supercar (13), 4WD turbo (12), WRC (12), GT3 (12), BTCC (12), F1 (11). RX Supercar is 5 today and chunk 4b (another
   worker) takes it to 12: NOT in this plan. EVERYTHING ELSE IS UNDER 10: 42 classes, 10 of them with 1-3 cars.
   A VS AI field is 19 cars dealt from the player's class, so a class of N cars gives the player N different models and 19 / N repeats of each:
   a one-car class is 19 identical cars (one-make), a 4-car class repeats each model about 5 times. The grid check dealt 233 cars x 19 AI with
   no car dealt from another family (the "130 outside the class" lines are race builds dealt by key: they belong to their race class).
2. WHAT STORY NEEDS (docs/specs/story-requirements.md rows 67, 68, 144; NOTES 12-21 STORY SPREAD): 98 raceable venues - rally 32, circuits 27,
   rallycross 12, F1 8, ovals 6, SST 5, hill climbs 3, world 3, drift 1 - and road-car championships "by power band" (several open at once).
   Row 68: "5+ cars per race class where real life allows". Never rep-locked: grass track, small hill climbs, local rallies, street races, highway
   runs, club rallycross in cheap cars. So the cheap, OPEN classes (R1, Rally4 / R2, Kit cars, Super 1600, Folkrace, the hatch bands) are the
   ones every player sees first and are the ones that are thinnest.
3. THE PLAN: about 119 race-class cars (section 3, the sum of its additions) in 11 chunks of about 10, then the road-car bands (section 4: 24 bands
   under 10, about 80 cars to reach 8 and 150 to reach 10, LOWER PRIORITY, the owner picks the target). Order: rally ladder first (R1,
   Rally4 / R2, Kit cars, Group B), then rallycross (Super 1600, Folkrace, RX Lites), then touring one-make cups, hill climb, prototypes,
   ovals / single-seaters, off-road, then the road bands.
4. THE CHEAP ROUTE again: about a third of the cars are race versions of road cars ALREADY IN THE ROSTER (no new road car, no new painter body):
   see the "IN ROSTER" rows. About half need a new road twin (a new body painter each); the rest (prototypes, ovals, single-seaters, trucks,
   hill-climb specials) are purpose-built with no road car (a new body each: the largest art cost). I did not count them row by row.
5. CODE (not a batch): (a) SERIES_TYPES gates for the new types: One-make cups take any type, Group B takes Sports / Saloon, Folkrace and
   Super 1600 take Estate / Saloon; (b) a "Formula 3 / 4 / Ford" family under single-seater (section 3.10) needs the class table entries only;
   (c) NOTHING else: the build-key system (chunk 0) already carries several versions per road car.
6. NEW NAMES for approval: section 5. Everything not listed there is in the register already.
7. QUESTIONS for the owner: section 7 (which road-band target, whether Dakar T1 cars are one class, the single-seater ladder, the cup cars).

## 1. Count today, from the code (classcheck --grid; carclass.ts cars + builds)

Class (family / label): total [cars + builds]. A class under 10 is THIN; under 4 is marked **.
| Class | Total | Class | Total | Class | Total |
|---|---|---|---|---|---|
| road Estate 1.7-1.9 L | 1 ** | rally Rally up to 1.2 L | 3 ** | rx Super 1600 | 4 |
| rx RX Lites | 1 ** | offroad Monster truck | 3 ** | rx Folkrace | 4 |
| single F2 | 1 ** | offroad Trophy truck | 3 ** | rally Rally4 / R2 | 4 |
| touring One-make | 1 ** | rally Group B | 5 | rally Kit car 1.5-1.6 L | 4 |
| hillclimb Unlimited | 2 ** | proto Group C | 5 | rally Kit car 2.0 L | 4 |
| offroad Super truck | 2 ** | proto LMP1 | 4 | oval Naffcar | 4 |
| road Sports up to 1.2 L | 2 ** | drift Pro | 8 | offroad 4x4 / Tractor | 4 / 4 |
| road: Hatch City 5; 1.3-1.4 6; 1.3-1.4 Sport 6; 1.5-1.6 6; 1.5-1.6 Sport 5; 1.7-1.9 8 | | road: Saloon 2.0 9; over 2.0 7; over 2.0 Sport 6 | | road: Estate 1.5-1.6 5; 2.0 4; over 2.0 4 | |
| road: Sports 1.5-1.6 4; 2.0 6; over 2.0 9; Lightweight 4; Muscle 4 | | road: SUV 1.5-1.6 4; over 2.0 4 | | road: Van 9; Bus 4; Truck 4 | |
Not thin: Hatch up to 1.2 (14), Hatch 2.0 (12), Hatch over 2.0 (14), Supercar (13), 4WD turbo (12), WRC (12), GT3 (12), BTCC (12), F1 (11).
Findings from the same run: (1) the tip passes `classcheck` coverage (every car in exactly one class) since the Corolla GR Sport fix in chunk 4a;
(2) the dealt-field check has no real gap. (3) The F2 class (1) and the touring One-make (1) deal 19 identical cars.

## 2. Which Story events each class feeds (the "needed by Story" column of the order)

| Class | Story events (rows 67, 144) | Lock |
|---|---|---|
| Rally up to 1.2 L, Rally4 / R2, Kit car 1.6 / 2.0 | local and club rallies (rally 32 stages) | never locked: local rallies |
| Group B | national / historic rallies | rep + spec |
| Super 1600, Folkrace, RX Lites | club rallycross (rx 12) | never locked in cheap shared cars |
| One-make cups | circuit club races (circuits 27) | open (cheap cars) |
| Hill climb Unlimited | hill climbs (3): small ones open, Pikes Peak rep-locked | mixed |
| Group C, LMP1 | prototypes: assigned seats (works drives) | seat offered, not bought |
| Naffcar | ovals (6) | rep + spec |
| F2 (and F3 / F4 / Ford) | single-seater championships, ladder to F1 (8 F1 venues) | rep |
| Trophy truck, Super truck, Monster truck, 4x4, Tractor | SST (5), world / Dakar-like (3), truck and pulling events | mixed |
| Drift Pro | drift (1) | open |
| Road bands (Hatch / Saloon / Estate / Sports / SUV ...) | road-car championships by power band, grass track, street races, highway runs | open |

## 3. THE CARS, by class (race classes first)

Column "Road version": IN ROSTER (id) = the race car is a build of that roster road car (nothing to add); ADD = a new road car (road row, painter
body, levels, car-values price); SHARED = added once for two or more race versions; PURE = purpose-built, no road car. Mark RECALL unless said.

### 3.1 RALLY up to 1.2 L (R1 / Rally5 and 1.1-1.2 L club cars): 3 today -> 10 (+7)
| # | Real car | Proposed name | Road version | Mark |
|---|---|---|---|---|
| 1 | Toyota Aygo R1T | Toyoter Aygoh R1 | IN ROSTER `toyoter-aygoh` (1.0) | RECALL |
| 2 | Peugeot 107 R1 | Pugoat 107 R1 | ADD Peugeot 107 1.0 | RECALL |
| 3 | Citroen C1 R1 | Citrone See1 R1 | ADD C1 1.0 (SHARED with Peugeot 107's twin platform: two bodies) | RECALL |
| 4 | Renault Twingo I (R1 / Gr N) | Renolt Twingo 1.2 R1 | ADD Twingo I 1.2 (another generation of the roster Twingo II) | RECALL |
| 5 | Citroen AX GT Group A / N | Citrone Ay-Ex GT | ADD AX GT 1.4 (band: the AX GT 1.1 for the class) | RECALL (check displacement) |
| 6 | Fiat Panda 4x4 (Sisley Cup / club) | Fyat Pandah 4x4 R1 | IN ROSTER `fyat-pandah4x4` | RECALL |
| 7 | Peugeot 106 XSi / Rallye 1.1 (Gr N) | Pugoat 106 Rallye | IN ROSTER `pugoat-106` (second version) | RECALL |
Landing rally / Rally up to 1.2 L; road twins by pace in Hatch up to 1.2 L or Hatch City. Feeds: local rallies (never locked).
Reserves: Kia Picanto R1, Suzuki Alto, Ford Ka 1.3 (over the band).

### 3.2 RALLY4 / R2 (Rally4 and R2, up to ~1.6 L): 4 today -> 12 (+8)
| # | Real car | Proposed name | Road version | Mark |
|---|---|---|---|---|
| 1 | Renault Clio Rally4 (V, 2019-) | Renolt Cleo Rally4 | ADD Clio V 1.0 TCe (another generation of the roster Clio II) | RECALL |
| 2 | Opel Corsa Rally4 (F, 2020-) | Vaxhaul Coarsa Rally4 | ADD Corsa F 1.2 PureTech (another generation of the roster Corsa) | RECALL |
| 3 | Peugeot 208 R2 (208 I, 2013-) | Pugoat 208 R2 | ADD 208 I 1.6 VTi (SHARED with the 208 T16 / 208 WRX if ever) | RECALL |
| 4 | Skoda Fabia R2 / R2 EVO (Fabia III, 2015-) | Skode Flabia R2 | IN ROSTER `flabia-r5` (second version) | RECALL |
| 5 | Citroen C2 R2 Max (2006-) | Citrone See2 R2 | IN ROSTER `citrone-c2s16` (second version) | RECALL |
| 6 | Citroen DS3 R3T / R3 Max | Citrone DeeEss3 R3 | IN ROSTER `citrone-ds3rx` (fourth version) | RECALL |
| 7 | Fiat 500 Abarth R3T / Abarth 124 rally | Fyat 500 Abarth R3T | ADD Abarth 500 (595) 1.4 T | RECALL |
| 8 | Ford Fiesta R2 / R2T (Mk7) | Fjord Fiester R2 | IN ROSTER `fiester-mk7` (fourth version) | RECALL |
Reserves: Suzuki Swift R+ (IN ROSTER `swiff-s1600`, second), Peugeot 207 R3, Honda Civic R3, Mini JCW R3.
Landing rally / Rally4 / R2 (by pace: the Adam's 1.6 and the 208's 1.2 turbo race alike). Feeds: local and club rallies.

### 3.3 KIT CAR 1.5-1.6 L (Super 1600-era rally, 1.6 NA): 4 today -> 10 (+6)
| # | Real car | Proposed name | Road version | Mark |
|---|---|---|---|---|
| 1 | Renault Clio S1600 (Clio II, 2000-) | Renolt Cleo S1600 | IN ROSTER `renolt-cleo12` (build) | RECALL |
| 2 | Opel Corsa S1600 (Corsa C) | Vaxhaul Coarsa S1600 | IN ROSTER `coarsa-c` (road version; its RX S1600 row is another class) | RECALL |
| 3 | Ford Puma S1600 / Fiesta S1600 (Mk6) | Fjord Fiester S1600 | IN ROSTER `fiester-mk7` (another version) | RECALL |
| 4 | Fiat Punto S1600 (Punto II) | Fyat Puntoh S1600 | IN ROSTER `fyat-puntos16` (rally version beside its RX one) | RECALL |
| 5 | Skoda Fabia S1600 (Fabia I) | Skode Flabia S1600 | IN ROSTER `flabia-vrs` (Fabia I vRS, second version) | RECALL |
| 6 | Seat Ibiza S1600 / Cupra | Seat Ibeefa S1600 | IN ROSTER `seat-ibiza` (1.4) | RECALL |
Landing rally / Kit car 1.5-1.6 L. Feeds: local / national rallies.

### 3.4 KIT CAR 2.0 L (2.0 NA kit cars, Gr A / F2): 4 today -> 9 (+5)
| # | Real car | Proposed name | Road version | Mark |
|---|---|---|---|---|
| 1 | Seat Ibiza Kit Car 2.0 (1990s) | Seat Ibeefa Kit Car | IN ROSTER `seat-ibiza` (second) | RECALL |
| 2 | Citroen ZX Rallye Raid / ZX Kit Car | Citrone Zee-Ex Kit Car | IN ROSTER `citrone-zx16v` (build) | RECALL |
| 3 | Renault Clio Williams Maxi | Renolt Cleo Maxi | IN ROSTER `renolt-cleo12` (second) | RECALL |
| 4 | Ford Escort Maxi / Escort Kit | Fjord Escourt Kit Car | IN ROSTER `escourt-rs2000` (build) | RECALL |
| 5 | Peugeot 106 Maxi | Pugoat 106 Maxi | IN ROSTER `pugoat-106` (third) | RECALL |
Landing rally / Kit car 2.0 L (today: Saxo Max is in 1.6; 2.0 holds the 306 Maxi, Megane Maxi, Coupe Kit, Xsara Kit). Feeds: national rallies.
NOTE: only 5 clean real kit cars were recalled for this band; the owner may prefer folding both Kit bands into one class of 10 (question 3).

### 3.5 GROUP B: 5 today -> 10 (+5)
| # | Real car | Proposed name | Road version | Mark |
|---|---|---|---|---|
| 1 | Lancia Delta S4 (1985-86) | Lunchia Delta S4 | ADD Delta S4 Stradale (200 built) | RECALL |
| 2 | Peugeot 205 T16 (1984-86) | Pugoat 205 T16 | ADD 205 Turbo 16 road car (200 built); the roster 205 GTI is another car | RECALL |
| 3 | MG Metro 6R4 (1985-86) | Em-Gee Metrow 6R4 | IN ROSTER `emgee-metro` (the Metro Turbo) | RECALL |
| 4 | Citroen BX 4TC (1985-86) | Citrone Bee-Ex 4TC | ADD BX 4TC road car (200 built) | RECALL |
| 5 | Nissan 240RS (1983-84) | Nissun 240 Arr-Ess | ADD 240RS (200 built) | RECALL |
Reserves: Toyota Celica Twin-Cam Turbo TA64 (Safari), Mazda RX-7 Group B (SA22 / FB), Audi Quattro A2.
Landing rally / Group B (type Sports / Hatch). Feeds: historic rallies (rep + spec).

### 3.6 RX SUPER 1600: 4 today -> 10 (+6); RX SUPERCAR is chunk 4b (other worker)
| # | Real car | Proposed name | Road version | Mark |
|---|---|---|---|---|
| 1 | Renault Clio S1600 RX | Renolt Cleo RX | IN ROSTER `renolt-cleo12` (third version) | RECALL |
| 2 | Ford Fiesta S1600 RX | Fjord Fiester S1600 RX | IN ROSTER `fiester-mk7` | RECALL |
| 3 | Skoda Fabia S1600 RX | Skode Flabia S1600 RX | IN ROSTER `flabia-vrs` | RECALL |
| 4 | VW Polo S1600 RX | Folksvagon Pollo S1600 | ADD Polo 9N 1.4 (another generation of the roster Polo) | RECALL |
| 5 | Seat Ibiza S1600 RX | Seat Ibeefa RX | IN ROSTER `seat-ibiza` | RECALL |
| 6 | Mini Cooper S1600 RX | Minnie Cooped RX | IN ROSTER `mini-fwd` | RECALL |
Landing rx / Super 1600. Feeds: club rallycross (never locked in cheap shared cars).

### 3.7 RX FOLKRACE: 4 today -> 10 (+6)  (any cheap old saloon / estate, cage and roof board)
| # | Real car | Proposed name | Road version | Mark |
|---|---|---|---|---|
| 1 | Volvo 940 | Volvoh 940 Folkrace | ADD Volvo 940 2.3 | RECALL |
| 2 | Saab 9000 | Sarb 9000 Folkrace | ADD Saab 9000 2.3 turbo | RECALL |
| 3 | VW Passat B3 / B4 | Folksvagon Passatt B4 Folkrace | ADD Passat B4 estate 1.8 | RECALL |
| 4 | Opel Vectra A / Omega | Vaxhaul Omegah Folkrace | ADD Omega A 2.0 | RECALL |
| 5 | Ford Sierra / Granada | Fjord Granadah Folkrace | ADD Granada 2.0 | RECALL |
| 6 | Mercedes W124 | Mershady 200E Folkrace | ADD 200E W124 | RECALL |
Landing rx / Folkrace (Saloon / Estate). Feeds: club rallycross, bangers-style events.

### 3.8 RX LITES: 1 today -> 8 (+7)  (Lites: ~2.0-2.5 L spaceframe, Nordic / Swedish)
| # | Real car | Proposed name | Road version | Mark |
|---|---|---|---|---|
| 1-7 | Olsbergs MSE RX Lites / Cross-Car (the maker's Lites chassis, a few liveries) and Swedish Cross-Car class cars (Cross Car "Speedcar", Mini Cross) | purpose-built class cars: Olsbugs RX Lite (have) + 7 liveries / variants as separate cars (Lites Mk2, Cross Car 600, Cross Car 1000, Speed Car, Mini Cross) | PURE | RECALL (the class is one chassis; a second maker is needed for variety: ask) |
Question 4: RX Lites is one chassis in reality. Options: leave one-make (as now), or add the Cross-Car / Mini Cross classes as sibling cars.

### 3.9 TOURING ONE-MAKE (cup cars): 1 today -> 10 (+9)  (a class of one-make race cars, each a cheap road car's cup version)
| # | Real car | Proposed name | Road version | Mark |
|---|---|---|---|---|
| 1 | Renault Clio Cup (have: Cleo Cup) | - | roster | - |
| 2 | Mazda MX-5 Cup | Madza MX-Fiver Cup | IN ROSTER `mxfiver-na` | RECALL |
| 3 | Seat Ibiza Cup | Seat Ibeefa Cup | IN ROSTER `seat-ibiza` | RECALL |
| 4 | Ford Fiesta ST Cup | Fjord Fiester ST Cup | IN ROSTER `fiester-mk7` | RECALL |
| 5 | Toyota GT86 Cup / GR86 | Toyoter GT86 Cup | ADD GT86 (a car the roster lacks: Truenoh AE86 is its ancestor) | RECALL |
| 6 | Porsche Carrera Cup (911 GT3 Cup) | Porch 911 GT3 Cup | IN ROSTER `porch-911-992` | RECALL |
| 7 | MINI Challenge JCW | Minnie JCW Challenge | IN ROSTER `minnie-cooped` | RECALL |
| 8 | VW Scirocco R-Cup | Folksvagon Sirocco R-Cup | ADD Scirocco R | RECALL |
| 9 | Ginetta G40 Cup | Ginetta G40 Cup | PURE (a maker the register lacks: NEW name) | RECALL |
| 10 | Peugeot RCZ Cup | Pugoat RCZ Cup | ADD RCZ 1.6 THP | RECALL |
Landing touring / One-make (any body type). A one-make class is dealt one car per field today; with 10 it is a mixed cup field: the owner may prefer
it kept as "cups, one make per race" (question 5). Feeds: club circuit races (open).

### 3.10 SINGLE-SEATERS: F2 1 today; F1 11 is done. Proposed: F2 -> 8 (+7)  (purpose-built, PURE, no road car)
| # | Real car | Proposed name | Mark |
|---|---|---|---|
| 1 | Dallara F2 2018 (Mecachrome V6 T) | Formula Too (have) | - |
| 2-5 | Dallara F3 (2019-) / Dallara F3 2011 / Formula Renault 2.0 / Formula Ford 1600 | Dalara F3, Dalara F3 Mk1, Renolt Formula 2.0, Fjord Formula 1600 | RECALL |
| 6 | Formula 4 (Tatuus F4 T-421) | Tatoos F4 | RECALL |
| 7-8 | Indycar (Dallara IR-18) / Formula E Gen3 (Spark) | Dalara Indy, Formula Eee | RECALL |
Landing: F2 (single) as a ladder: put F3 / F4 / Ford in F2's class or three small classes (question 6). Feeds: single-seater championships (rep).

### 3.11 HILL CLIMB UNLIMITED: 2 today -> 10 (+8)
| # | Real car | Proposed name | Road version | Mark |
|---|---|---|---|---|
| 1 | Peugeot 405 T16 (Pikes Peak 1988-89) | Pugoat 405 T16 Peak | IN ROSTER `pugoat-405mi16` | RECALL |
| 2 | Audi Sport Quattro S1 E2 Pikes Peak (1987) | Ordi Kwattro S1 Peak | IN ROSTER `ordi-kwattro` / the Group B S1 | RECALL |
| 3 | Suzuki Escudo Pikes Peak (Tajima) | Suzooki Escoodo Peak | ADD Escudo 2.0 (Vitara) | RECALL |
| 4 | Peugeot 208 T16 Pikes Peak (2013) | Pugoat 208 T16 Peak | IN ROSTER `pugoat-208r4` (another version) | RECALL |
| 5 | Mitsubishi Lancer Evolution hill climb | Mitsubushy Lanced Evo Peak | IN ROSTER `lanced-evo9` | RECALL |
| 6 | Ford Escort / Sierra Cosworth hill climb | Fjord Cossie Peak | IN ROSTER `escourt-cossie` | RECALL |
| 7 | Norma M20 / Osella PA (hill-climb prototypes) | Norma M20 Climb, Osella PA Climb | PURE (makers: NEW names) | RECALL |
| 8 | Porsche 911 GT2 RS Clubsport hill climb / Lotus Elise hill-climb special | Porch GT2 Climb | IN ROSTER `porch-911-992` | RECALL |
Landing hillclimb / Unlimited. Feeds: hill climbs (3; Pikes Peak rep-locked, small ones open).

### 3.12 PROTOTYPES: Group C 5 today -> 10 (+5); LMP1 4 -> 10 (+6)  (PURE: no road car; assigned seats)
Group C (1982-92): Nissan R90CK (Nissun R90CK), Peugeot 905 (Pugoat 905), Lancia LC2 (Lunchia LC2), Mercedes-Benz C11 (Mershady C11), Mazda 767B (Madza 767B).
LMP1 (2000-2020): Audi R15 TDI (Ordi R15), Toyota TS050 Hybrid (Toyoter TS050), Porsche 919 Hybrid (Porch 919), Nissan GT-R LM Nismo (Nissun LM), Bentley
EXP Speed 8 (Bentlee Speed 8), Toyota TS030 (Toyoter TS030). All RECALL, PURE. Feeds: prototype championships (assigned seats, circuits 27).

### 3.13 OVAL / NAFFCAR: 4 today -> 10 (+6)  (PURE-style, one body per make and era)
Dodge Charger NASCAR (Doge Chargah NASCAR), Ford Taurus (Fjord Torus), Chevrolet Monte Carlo (Chevvy Monte Carlo), Pontiac Grand Prix (NEW make Pontyak),
Dodge Intrepid (Doge Intrepit), Toyota Camry 2010 (Toyoter Camree Mk1). The Next Gen 2022 cars are the four in the roster. RECALL.
Feeds: ovals (6; rep + spec).

### 3.14 OFF-ROAD: Trophy truck 3 -> 8 (+5); Monster truck 3 -> 8 (+5); Super truck 2 -> 6 (+4); 4x4 4 -> 10 (+6); Tractor 4 -> 8 (+4)
Trophy: Dodge Ram 1500 TT (Doge Ram), Nissan Frontier TT (Nissun Frontear), Jimco Spec TT, Hummer H3 TT (Hammer H3), Mini JCW Rally (Dakar; Minnie). Monster:
Monster Mutt, Max-D, Zombie, Megalodon, Bounty Hunter (all NEW or generic names: see 5). Super truck: Stadium Super Truck variants by team (Ford F-150 SST, Toyota Tundra SST,
Ram SST, Chevrolet Silverado SST). 4x4: Toyota Land Cruiser J70 (Toyoter Land Cruzer), Jeep Wrangler (Jeap Wrangla), Mercedes G-Class (Mershady Gee-Class), Lada Niva
(Larder Neevah), Ford Bronco (Fjord Bronko), Suzuki Samurai (Suzooki Samurye). Tractor: Claas Axion, New Holland T7, Case IH Magnum, Kubota M7. All RECALL.
Feeds: SST (5), world / Dakar-like (3), truck and pulling events.

### 3.15 DRIFT PRO: 8 today -> 12 (+4): Toyota GT86 (Toyoter GT86 D), Nissan Silvia S14 (Nissun Sylvya S14 D), Mazda RX-8 (Madza RX-Eight D), Ford Mustang RTR (Fjord Mustung RTR D). Feeds: drift (1).

## 4. ROAD BANDS (the road-car championships; LOWER PRIORITY; the owner picks the target: 6, 8 or 10)

27 bands are under 10. To reach 8 each needs: Hatch City +3 (Daihatsu Cuore, Suzuki Alto, Fiat Panda 141, Citroen AX, Peugeot 104, Honda Today / Kei), Hatch 1.3-1.4 +2,
Hatch 1.3-1.4 Sport +2, Hatch 1.5-1.6 +2, Hatch 1.5-1.6 Sport +3, Hatch 1.7-1.9 0, Saloon 2.0 0, Saloon over 2.0 +1, Saloon over 2.0 Sport +2, Estate 1.5-1.6 +3,
Estate 1.7-1.9 +7, Estate 2.0 +4, Estate over 2.0 +4, Sports up to 1.2 +6, Sports 1.5-1.6 +4, Sports 2.0 +2, Muscle +4, Lightweight +4, SUV 1.5-1.6 +4, SUV over 2.0 +4, Bus +4,
Truck +4, Van 0, Supercar 0 = about 80 cars to 8, 150 to 10. Candidate real cars per band are well known and plentiful (every one has several: e.g. Estate 1.7-1.9:
Volkswagen Golf Estate 1.8, Ford Escort Estate, Peugeot 405 Estate, Toyota Corolla Wagon, Honda Civic Tourer (have), Opel Astra Caravan, Renault Laguna Estate, Saab 9-3 Estate;
Sports up to 1.2: Honda Beat, Suzuki Cappuccino, Daihatsu Copen, Austin-Healey Sprite, Fiat X1/9 1.3 (over), Autobianchi A112 Abarth, Mini Moke, Smart Fortwo Brabus;
Muscle: Pontiac GTO / Firebird, Plymouth Barracuda / Road Runner, AMC Javelin, Ford Torino, Chevrolet Chevelle). A candidate table per band is the second half of
this file once the owner picks the target: I did not write 150 rows nobody has chosen to want (question 2).
Road cars are sold in Story by the site that fits them (owner 12-22), so each new road car also needs a price (car-values.md).

## 5. NEW names for approval (everything else reuses the register)

Make parodies (NEW): Pontiac = Pontyak, Hummer = Hammer, Ginetta = Ginetta (unchanged), Dallara = Dalara, Tatuus = Tatoos, Norma = Norma (unchanged), Osella =
Osella (unchanged), Suzuki Escudo = Suzooki Escoodo, Jeep = Jeap, Lada = Larder (REGISTER: Larder Kalina), Dodge = Doge (REGISTER), Ford = Fjord (REGISTER).
Model parodies (NEW, by the register's habit): Peugeot 107 = Pugoat 107, Citroen C1 = Citrone See1, AX = Ay-Ex, BX = Bee-Ex, Delta S4 = Delta S4, 240RS = 240 Arr-Ess,
Scirocco = Sirocco, Granada = Granadah, Omega = Omegah, Intrepid = Intrepit, Frontier = Frontear, Wrangler = Wrangla, Bronco = Bronko, Samurai = Samurye,
Niva = Neevah, Land Cruiser = Land Cruzer, G-Class = Gee-Class, GT86 = GT86 (unchanged), RCZ = RCZ (unchanged), Abarth = Abarth (unchanged: a trim, as AMG).
Monster truck names: Monster Mutt / Max-D / Zombie / Megalodon / Bounty Hunter are real truck brands, not car makes: parody them as Monsta Mutt, Max-Dee, Zombee,
Megalodon, Bounty Hunta, or use only generic Monsta Trucks (question 7).
Reused as they are: Pugoat, Citrone, Renolt, Vaxhaul, Fyat, Fjord, Skode, Seat, Madza, Toyoter, Mitsubushy, Subaroo, Honder, Nissun, Suzooki, Minnie, Mershady, Porch,
Ordi, Lunchia, Em-Gee, Volvoh, Sarb, Folksvagon, Larder, Lend Rover, Chevvy, Doge, Bentlee, Freeari, Lamburghini.

## 6. BUILD ORDER (chunks of about 10 cars, thinnest and most needed by Story first; each one worker job)

Needs no code except where noted. Same process and proof as chunks 1-4 (racerowscheck --diff --additions, classcheck coverage, sprite and garage sheets, a class field).
- CHUNK 5: R1 +7 (3.1) and Rally4 / R2 +3 (3.2 rows 4, 5, 8: the builds on roster cars). Feeds the first local rallies. (The Twingo I, 107, C1, AX are 4 new road cars.)
- CHUNK 6: Rally4 / R2 +5 (3.2 rows 1, 2, 3, 6, 7) and Kit car 1.6 +5 (3.3 rows 1-5).
- CHUNK 7: Kit car 1.6 +1, Kit car 2.0 +5 (3.4), Group B +4 (3.5 rows 1-4): 10 cars.
- CHUNK 8: Group B +1, RX Super 1600 +6 (3.6), Folkrace +3 (3.7 rows 1-3).
- CHUNK 9: Folkrace +3, RX Lites +7 (3.8; after question 4).
- CHUNK 10: touring One-make +9 (3.9; after question 5). Code: SERIES_TYPES entry for touring/One-make.
- CHUNK 11: hill climb Unlimited +8 (3.11).
- CHUNK 12: Group C +5, LMP1 +5 (3.12; PURE: ten new bodies; the largest art cost).
- CHUNK 13: Naffcar +6, F2 / ladder +4 (3.13, 3.10).
- CHUNK 14: off-road +10 (trophy, 4x4, tractor; 3.14), CHUNK 15: off-road +10 (monster, super truck, drift +4).
- CHUNKS 16+: the road bands (section 4), to the target the owner picks, thinnest first (Estate 1.7-1.9, Sports up to 1.2, Estate 2.0 / over 2.0, SUV, Muscle, Lightweight).
Fields after each chunk: after 5 the R1 and Rally4 classes are 10 / 7; after 6 Rally4 12 and Kit 1.6 9; after 8 Super 1600 10; after 11 hill climb 10; after 12 prototypes
10 and 9. Story's rally (32 stages) and circuits (27) fill earliest (chunks 5-10); rallycross (12) from chunk 8; ovals and single-seaters last.

## 7. QUESTIONS for the owner

1. Is the target 10 for every race class (12 for the busy ones), as batch 18? Several real classes have fewer than 10 well-known cars (Kit 2.0 5, Group B 9 real, Lites 1 chassis).
2. Road bands: target 6, 8 or 10 (about 60, 80 or 150 cars)? Or only the bands a Story road championship will actually use first?
3. Merge Kit car 1.5-1.6 L and 2.0 L into one class of 10 (the real kit cars straddle the band)?
4. RX Lites: leave one-make, or add Cross-Car / Mini Cross siblings?
5. Touring One-make: a mixed cup class (any one-make car), or one class per make (each dealt a one-make field of 19 identical cars, as today)?
6. Single-seater ladder: F3 / F4 / Ford in F2's class, or three classes?
7. Monster truck and super truck names: parody the real trucks, or generic names?
8. May I check the figures with web reads (generic User-Agent) when each chunk starts? (This plan opened no page; chunks 1-4 mostly did not either, and their rows say RECALL / EST.)

## 8. What was not found / limits
No page was opened for this plan. Generations, years and the existence of road twins (the 200 built Group B road cars, the Pikes Peak specials, the cup cars' road cars) are RECALL
and must be checked per chunk. The 119-car count is the sum of section 3's additions (R1 7, Rally4 8, Kit 1.6 6, Kit 2.0 5, Group B 5, Super 1600 6, Folkrace 6, Lites 7, One-make 9, F2 7, hill climb 8, Group C 5,
LMP1 6, Naffcar 6, trophy 5, monster 5, super truck 4, 4x4 6, tractor 4, drift 4); some rows are placeholders for a class real life has few cars in.

ANSWERS (owner 12-22): 1. aim for 10 a class; never invent cars to get there. 2. road cars 5-10 per
maker for our makers and sponsors, common modern road cars first. 3. the two kit car classes stay
two smaller classes. 4. RX Lites: add similar cars from across classes. 5. touring cups mixed makes,
plus some one-make cups (Clio Cup, Yaris, Ka) on smaller tracks. 6. only F2 and F1: no F3 / F4 /
Ford classes. 7. parody names. 8. web reads for car figures allowed (generic User-Agent). The cars
and the new names approved.

## OWNER 12-24 ADDITION: PORSCHES
At least one PORSCHE among the ARDS test car choices (the road `porch-911-992` exists, plus `porch-gt3r` GT and `porch-962c` proto);
a couple more PORSCHE ROAD CARS; and a PORSCHE ONE-MAKE CUP (the real cup championship) as a touring one-make class - cup cars as race
versions of a Porch road car where one exists (the cheap route). Plan them in the touring one-make cups chunk.
