# Car batch 13 - research and plan (step 1; nothing built)

Status: PLAN FOR THE OWNER'S APPROVAL. No src change. Figures are published ones with the source
named; EST = my estimate, NOT FOUND = no source opened had it (the build step must find or EST it).
Names are PROPOSED. Written 12-12 on worker/k-batch13 (fb0825a6).

## 0. The short version (read this first)

1. TWO CLASHES with the owner's no-repeat rule, and TWO borderline ones (section 2):
   - Fjord RS200 is ALREADY IN THE ROSTER (`fjord-rs200`, "Fjord Arr-Ess 200", batch 9,
     src/newcars10.ts:88, road Sports over 2.0 L). Its row comment already names the Group B car as
     "the upgrade target, later".
   - Renolt Cleo V: the roster already has the Clio I (`renolt-cleo12`) and the Clio III
     (`cleo-rs200`, and its race car `cleo-cup`). A Clio V is "another generation of a roster car".
   - Borderline: Renolt Cinq Turbo 2 (roster has the Cinq GT Turbo, `cinq-gtturbo`; a different car,
     the same "Renault 5" family) and Subaroo 22B (roster has the Impreza WRX STI GD, `wrz-awd`; the
     22B is the 1998 GC8 coupe, another generation of the same model line).
2. HOW a road car reaches a series TODAY: only one way exists - the ROAD VERSION PAIR (batches 3/4:
   Skode Flabia, Pugoat 208). A plain road car has NO route into a rally/GT/BTCC class by upgrade
   levels; the only other link, `RACE_BUILDS` (carlevels.ts:178; e.g. civvic-fk8 -> civvic-btcc),
   anchors the ENGINE climb only and never changes the class. No series gate exists yet
   (`raceSpec()` returns null, game/aiupgrades.ts:27). So the five rally cars (i20 N, C3, Clio) fit the pair pattern
   exactly; the BTCC and GT3 pairs fit the class mechanics but hit THREE GAPS (section 3.4): slick
   tyres do not fit a `road` car, the race row's downforce/grip (mu) is not reached by levels, and
   the pair lists are code tables. I do not design a fix; the owner decides.
3. Class landings are provisional (by kW/t and 0-100 against tools/classcheck.mjs 12-12); the build
   step re-measures with tools/carstats.mjs and classcheck.

## 1. The 12 cars

Conventions: kW/t uses the figure I would put in the row (kerb mass). Classes are `family / type /
band` as carclass.ts. "Pair" = the batch 3/4 pattern (section 3.2).

### 1.1 Hiyundai i20 N (pair, Rally2)
Real: Hyundai i20 N (BC3, 2021-).
Road car (auto-data.net i20 III N 1.6 T-GDi 204hp; carexpert.com.au i20 N 2021; carsales i20 N review):
1,598 cc turbo four, 204 PS (150 kW) at 5,500-6,000, 275 Nm at 1,750-4,500; kerb 1,190-1,220 kg
(carsales 1,213); 4,075 x 1,775 x 1,440, wheelbase 2,580, track 1,544 / 1,541; 215/40 R18 on 7.5Jx18;
6-speed manual, final 3.941 (carexpert), ratios NOT FOUND; FWD (LSD EST); 229 km/h, 0-100 6.7 s;
ABS yes, ESP EST fitted.
Series version, i20 N Rally2 (motorsport.hyundai.com Rally2 tec spec - read through a search snippet,
the PDF was unreadable; ultimatecarpage.com spec 8068; Wikipedia i20 N Rally2): 1.6 turbo, 32 mm
restrictor; 216 kW (290 bhp) at 5,000 (Hyundai's PDF says 300 hp: conflict), 420 Nm at 4,000 (PDF
350: conflict); minimum 1,230 kg (Wikipedia 1,210); 5-speed sequential, 4WD (split NOT FOUND); 4,040
x 1,820, wheelbase 2,560, track 1,810; 8x18 tarmac wheels, gravel wheel/tyre NOT FOUND (EST 15 in).
Road class: road / Hatch / 2.0 L (150 kW / ~1,205 kg = 124 kW/t, 6.7 s: beside the Golf GTI 120,
Cleo RS 200 122, Cossie 125 kW/t). Could land in "over 2.0" if measured faster; classcheck decides.
Series class: rally / 4WD turbo (with the Flabia R5 and Delta; section 3).
Name: Hiyundai i20 N - Hiyundai is the register's (Hiyundai Coupay Kit). No clash.

### 1.2 Citrone See3 1.2 (pair, Rally2)
Real: Citroen C3 III 1.2 PureTech 110 S&S, 6MT (2016-).
Road car (auto-data.net C3 III phase I 1.2 PureTech 110hp): 1,199 cc turbo three, 110 PS (81 kW EST
from PS) at 5,500, 205 Nm at 1,750 (top of the band NOT FOUND); kerb 1,085-1,090 kg; 3,996 x 1,749 x
1,474, wheelbase 2,539, track 1,471-1,483 / 1,471-1,480; tyres NOT FOUND (16 or 17 in wheels); 6-speed
manual, ratios NOT FOUND; FWD; 193 km/h (Autoscout24 198), 0-100 9.4 s; ABS, ESP EST.
Series version, C3 Rally2 (Wikipedia Citroen C3 Rally2; Stellantis press Citroen Racing; Race&Rally
order form 09/2023): 1.6 direct-injection turbo, 32 mm flange, 210 kW (282 bhp) at 5,000, 420 Nm at
4,000; minimum 1,230 kg (1,390 with crew); SADEV 5-speed sequential; 4WD (split NOT FOUND); 3,996 x
1,820, wheelbase 2,567, axle track 1,618; tyre sizes NOT FOUND.
Road class: road / Hatch / up to 1.2 L (75 kW/t, 9.4 s: the Skode Flabia road car sits there at 76 kW/t, 9.2 s - the C3 is its
twin by the numbers, so it follows the Flabia's path exactly: same 1.2 turbo -> 1.6 turbo, FWD -> 4WD).
Series class: rally / 4WD turbo.
Name: Citrone See3 1.2 (register: Citrone, See2 = C2, DeeEss3 = DS3). No clash (no C3 in the roster).

### 1.3 Renolt Cleo V 1.3 TCe (pair, Rally4) - CLASHES WITH THE NO-REPEAT RULE
Real: Renault Clio V 1.3 TCe 140 manual (2019-; a TCe 130 manual was NOT FOUND, every 130 is an EDC).
Road car (zeperfs.com fiche 9653; auto-data.net Clio V 1.3 TCe 130 EDC for the body): 1,333 cc turbo
four, 140 PS (103 kW) (rpm NOT FOUND), 260 Nm (rpm NOT FOUND); kerb 1,115 kg DIN / 1,190 kg EU; 4,050
x 1,798 x 1,440, wheelbase 2,583 (130 EDC page), track NOT FOUND; 195/55 R16; 6-speed manual EST;
FWD; 205 km/h; 0-100 NOT FOUND (EST ~8.3 s); ABS yes, ESP EST.
Series version, Clio Rally4 (ultimatecarpage.com spec 8146; Wikipedia Renault Clio Rally4;
cliorally.com brochure - read through a snippet only): 1.3 TCe turbo, 30 mm restrictor, 160 kW (215
bhp) with a 6,500 limit, 350 Nm (rpm NOT FOUND); minimum 1,080 kg; Sadev sequential, 5 gears
(Wikipedia/Renault; ultimatecarpage says 6: conflict); FWD; 4,050 long, wheelbase 2,579, track 1,500 /
1,490; 6x15 gravel, 7x17 tarmac wheels, tyre sizes NOT FOUND.
Road class: road / Hatch / 1.3-1.4 L Sport (103 kW / 1,190 kg = 87 kW/t: the Pugoat 208, the
Rally4 pair, is 85 kW/t, 8.6 s).
Series class: rally / Rally4 / R2 (with the Adumb R2 and Pugoat 208).
Name: Renolt Cleo V 1.3 TCe (register: Cleo). REPEAT: the roster has the Clio I
(`renolt-cleo12`, src/newcars13.ts:43) and Clio III (`cleo-rs200`, `cleo-cup`, src/newcars.ts:262,288).
Owner rule 12-12 ("not even another generation of a roster car") excludes it. If it goes, Rally4 stays
at two cars (Adumb R2, Pugoat 208): a thin class; I found no other Rally4 car outside the roster
(not researched: other Rally4 cars would be repeats of roster models except the i20 N, which is batch 13's own Rally2 car: a Rally4 version of it is an owner question, suggestion only).

### 1.4 Seat Leeon 2.0 TSI (BTCC)
Real: SEAT Leon Cupra 2.0 TSI 290 PS (5F, 2015-16; the 300 PS 2017-20, 221 kW, 380 Nm, is the stronger pick).
Road car (auto-data.net Leon III Cupra 2.0 TSI 290hp 22731; Wikipedia SEAT Leon): 1,984 cc turbo four
(EA888), 290 PS (213 kW) at 5,900-6,400, 350 Nm at 1,700-5,800 (300 PS: 380 Nm); kerb 1,320 kg (EST EU incl. driver);
4,271 x 1,816 x 1,435 (1,975 with mirrors), wheelbase 2,631, track 1,536 / 1,510; 225/40 R18 (or
235/35 R19); 6-speed manual (ratios NOT FOUND); FWD; 250 km/h limited, 0-100 5.9 s; ABS yes, ESP EST.
BTCC version: the NGTC rules, not one team's car. btcc.net technical overview (search snippet,
page 429): FWD minimum 1,270 kg with driver and kit (RWD 1,300), 2.0 turbo, "over 300 / 350+ bhp",
Xtrac 6-speed sequential, 1,875 mm wide, 4.4 m minimum length, 18-inch centre-lock wheels, a
specified splitter, flat floor and rear wing; the engine is a TOCA/M-Sport unit or a team's, so the
power is the SERIES' (350 bhp = 261 kW as the roster's Civvic and Corolla), not the road engine's.
Correction to the brief: I found no Team Dynamics Leon in 2014-19. The Leon in the BTCC is the Cupra
Leon Competicion of Team HARD, 2021-25 (touringcartimes.com 2020-09-04; Wikipedia NGTC, 2023 BTCC),
its generation NOT FOUND; a Special Tuning NGTC Leon ran in 2010. Mass/torque/wheelbase/track/slick
sizes of the race car NOT FOUND (EST: road wheelbase; the roster's BTCC row, 265/660 R18 Goodyear).
Road class: road / Hatch / over 2.0 L (213 kW / 1,320 kg = 161 kW/t, 5.9 s: Focust ST 150 / 5.5 s,
Civvic Type Arr 177 / 5.2 s).
Series class: touring / BTCC (with Civvic BTCC, Corolla BTCC).
Name: Seat Leeon 2.0 TSI (Seat unchanged in the register: the Seat Ibeefa). No clash (no Leon).

### 1.5 Hiyundai i30 N (BTCC)
Real: Hyundai i30 N Performance (PD, 2.0 T-GDi 275 PS, 6MT, 2017-). RECOMMENDATION: base the road
car on the i30 FASTBACK N, because that is the body that raced (below) - one body for the road car
and the race car.
Road car (auto-data.net i30 III N Performance 275hp 30086; Fastback 34461; Wikipedia Hyundai i30 N):
1,999 cc turbo four, 275 PS (202 kW) at 6,000, 353 Nm at 1,450-4,500 (Wikipedia 1,500-4,700); kerb
1,429-1,509 kg hatch, 1,441-1,520 kg Fastback (EU incl. driver EST); hatch 4,335 x 1,795 x 1,447-1,451,
Fastback 4,455 x 1,795 x 1,417-1,419, wheelbase 2,650, track 1,573 / 1,564 (Hyundai AU sheet,
snippet; Fastback 1,556 / 1,564); 225/40 R18 or 235/35 R19; 6-speed manual (ratios NOT FOUND);
FWD with an e-LSD; 250 km/h, 0-100 6.1 s; ABS yes, ESP EST.
BTCC version (Excelr8 / Hyundai, i30 Fastback N Performance, 2020-; Tom Ingram champion 2022):
NGTC rules as 1.4; the Fastback because the rule's 4.4 m minimum length is longer than the 4,335 mm
hatch (Wikipedia Hyundai i30 N). Race-car mass/torque/track/slicks NOT FOUND (EST as 1.4).
Road class: road / Hatch / over 2.0 L (202 / ~1,480 = 137 kW/t, 6.1 s: between the Pulsah GTi-Arr
143 / 5.7 and the Delta 119 / 6.6).
Series class: touring / BTCC.
Name: Hiyundai i30 N. No clash.

### 1.6 Mershady-AMG GT (GT3)
Real: Mercedes-AMG GT (C190, 2015-), 4.0 V8 biturbo; the GT S (510 PS) is the better-documented.
Road car (Wikipedia Mercedes-AMG GT; MBUSA 2018 specification sheet, search snippet; auto-data.net
GT S track): 3,982 cc V8 biturbo, GT 340 kW (462 PS) at 6,000, 600 Nm at 1,600-5,000; GT S 375 kW
(510 PS) at 6,250, 650 Nm at 1,750-4,750; mass 1,554-1,645 kg across the range (variant NOT FOUND);
4,546 x 1,939 x 1,288, wheelbase 2,630, GT S track 1,680 / 1,651; GT 255/35 R19 + 295/30 R19, GT S
265/35 R19 + 295/30 R20; 7-speed dual-clutch, ratios 3.40 / 2.19 / 1.63 / 1.29 / 1.03 / 0.84 / 0.63
(MBUSA, snippet), final NOT FOUND; RWD; GT 300 / GT S 310 km/h, 0-100 4.0 / 3.8 s; ABS/ESP EST.
GT3 version (Wikipedia Mercedes-AMG GT3; hauptracingteam.de): the 6.2 L (6,208 cc) NA M159 V8 of the
SLS GT3 - NOT the road car's 4.0 biturbo; 404 kW (550 PS) at 7,300 (BoP range NOT FOUND), ~650 Nm at
4,800; under 1,285-1,300 kg (BoP); sequential 6-speed (ratios NOT FOUND); RWD; 4,746 x 2,049 x 1,238
(mirror status unknown), wheelbase and track NOT FOUND; 18-inch forged wheels, slick sizes NOT FOUND
(EST the roster's 30/68-18 / 31/71-18); 332 km/h, 3.0 s (Wikipedia); ABS and adjustable TC.
Engine note: the GT3 has ANOTHER engine from the road car (NA 6.2 vs 4.0 TT), so the road car's
ENGINE ladder must reach a 404 kW NA unit: a swap; carlevels' RACE_BUILDS covers that case (an
engine swap's power at ENGINE 9), the pair table does not (rallyAnchor assumes the same row).
Road class: road / Supercar (the road type that holds GT cars: 340-375 kW / ~1,600 kg = 210-235
kW/t, 3.8-4.0 s; Supercar spread 187-289 kW/t, 3.1-5.1 s).
Series class: gt / GT3 (with Porch GT3 Arr, BMV M4 GT3).
Name: Mershady-AMG GT (Mershady in the register: Sprintah, Unimug, Citarro). No clash.

### 1.7 Aston Martyr Vantage (GT3)
Real: Aston Martin Vantage (2018-), AMG 4.0 V8 biturbo, 510 PS.
Road car (Wikipedia Aston Martin Vantage (2018); ultimatespecs.com Vantage 2019): 3,982 cc V8 biturbo
(AMG M177), 375 kW (510 PS) at 6,000, 685 Nm at 2,000-5,000; 1,530 kg (ultimatespecs; Wikipedia 1,630
kerb / 1,530 dry); 4,465 x 1,942 x 1,272, wheelbase 2,704; track NOT FOUND; 255/40 R20 + 295/35 R20;
ZF 8-speed automatic (reverse 3.32, final 2.93, other ratios NOT FOUND); RWD e-diff; 314 km/h, 0-100
3.6 s; ABS/ESP EST.
GT3 version, Vantage AMR GT3 (2019-; conceptcarz.com s29613; 51GT3 snippet; Aston Martin press, snippet):
4.0 V8 twin-turbo with BorgWarner turbos; 399 kW (535 hp) 700 Nm (2021 car; the 2019 BoP range NOT FOUND);
mass NOT FOUND; Xtrac 6-speed sequential, RWD, LSD; 4,385 x 1,865, wheelbase 2,600 (conceptcarz,
inches converted - the race car is 100 mm shorter in wheelbase than the road car); track and slicks
NOT FOUND (EST).
Road class: road / Supercar (375 kW / 1,530 kg = 245 kW/t, 3.6 s).
Series class: gt / GT3.
Name: Aston Martyr Vantage - PROPOSED Aston Martin = Aston Martyr (new register entry). No clash (no Aston).

### 1.8 MacLaren 720S (GT3)
Real: McLaren 720S (2017-).
Road car (Wikipedia McLaren 720S): 3,994 cc V8 biturbo (M840T), mid, 530 kW (720 PS) at 7,500, 770 Nm
at 5,500; 1,419 kg (standard unstated; dry NOT FOUND); 4,544 x 2,161 WITH mirrors (without NOT FOUND,
McLaren ~1,930) x 1,196, wheelbase 2,670; track, tyres, ratios NOT FOUND; 7-speed dual-clutch; RWD;
341 km/h, 0-100 ~2.9 s; ABS/ESP EST.
GT3 version, 720S GT3 / Evo (ultimatecarpage.com spec 6972; McLaren spec sheet, snippet): 4.0 V8
twin-turbo; power/torque/mass NOT FOUND (a 1,250 kg figure in an FIA GT World Cup BoP document is
unconfirmed); 6-speed sequential, RWD; 4,664 x 2,040, wheelbase 2,696, track 1,745 / 1,716 (the
roster's other GT3 cars are 2.0-2.05 wide); Pirelli, sizes NOT FOUND; McLaren states ~90 % of parts
differ from the road car (Wikipedia).
Road class: road / Supercar (530 kW / 1,419 kg = 373 kW/t, 2.9 s: above the class's 289 top, level
with the Bak Monno in Lightweight (402); the Supercar spread widens - a class-rule note, section 4).
Series class: gt / GT3.
Name: MacLaren 720S (MacLaren: the F1 team car's register entry). No clash (MacLaren has an F1 car only).

### 1.9 Fjord RS200 - ALREADY BUILT (a repeat)
Roster: `fjord-rs200` "Fjord Arr-Ess 200" (batch 9, newcars10.ts:88). Its row: 1,803 cc BDT turbo, 184 kW
(247 bhp) at 6,500, 291 Nm, 1,180 kg, 4,000 x 1,753, wheelbase 2,540 (row comment; Wikipedia Ford RS200
and evo.co.uk/ford/rs200 agree), 4WD 33:67, 241 km/h; road class Sports over 2.0 L (158 kW/t, 6.2 s).
Real (re-checked, evo.co.uk, Wikipedia): 246 bhp (183 kW), 215 lb ft (291 Nm) at 4,000-5,000, 1,180 kg,
5 gears 3.23 / 2.14 / 1.68 / 1.36 / 1.14, 200 built, 5.0 s 0-60 mph. The comp car is 350-450 PS.
So the RS200 is not a new car: if the owner wants its Group B build, that is the PAIR route on the
existing car (section 3.5) - no new body, painter or road row.

### 1.10 Renolt Cinq Turbo 2 (limited run, its own car) - borderline repeat
Real: Renault 5 Turbo 2 (1983-86, mid-engined RWD, 3,167 built; Turbo 1 1,820).
(Wikipedia Renault 5 Turbo; ultimatespecs.com Renault 5 Turbo 2; autozine.org R5 Turbo): 1,397 cc
four (Cleon-Fonte, OHV), mid/rear, Garrett T3 turbo, 118 kW (160 PS) at 6,000, 220 Nm at 3,250;
kerb 970 kg (Encycarpedia 1,050); 3,660 x 1,750 x 1,320, wheelbase 2,430, track NOT FOUND; tyres
conflict: 190/55 HR 340 + 220/55 VR 365 TRX (autozine) or 195/55 R13 + 225/55 R14 (ultimatespecs);
5-speed (type 369) ratios NOT FOUND; RWD; 200-203 km/h, 0-100 6.9-7.7 s (EST ~7.0); brakes 260 mm
discs, ABS none (EST). "Sold already modified": a bespoke mid-engined car - the engine behind the
driver, rear-drive, rear arches 11 cm wider each side, A310 rear suspension; only the door panels
are shared with the R5 (autozine).
Repeat check: the roster's `cinq-gtturbo` ("Renolt Cinq GT Turbo", newcars3.ts:291, 1.4 turbo,
front-engined FWD Supercinq 1985-91) is a different car (autozine: "relative sharing the name and
the Supercinq body": a different engine layout, drive, era and production). Same "Renault 5 Turbo"
line though; I count it as NOT a repeat but the owner decides.
Road class: road / Hatch / 1.3-1.4 L Sport (122 kW/t at 7.0 s - above the class's 83-102 kW/t, 7.8-10.8 s,
beside the 2.0 L Hatch band's 120-125); NEEDS MEASURING: it may warrant "Hatch 2.0 L" by pace (the
class doc says a turbo goes where its pace puts it, never below its size band; that rule reads
"size band" as the floor, so 1.3-1.4 Sport is the lowest it may be).
Name: Renolt Cinq Turbo 2 (register: Cinq). 

### 1.11 Mershady 190E 2.5-16 Evo II (limited run, its own car)
Real: Mercedes-Benz 190E 2.5-16 Evolution II (W201, 1990, 502 built).
(mb190e16v.com technics; ultimatespecs.com 190 E 2.5-16 Evolution II; Wikipedia Mercedes-Benz W201): 2,463
cc four, DOHC 16v, NA, 173 kW (235 PS) at 7,200, 245 Nm at 5,000, 10.5:1, 7,700 rpm; kerb 1,340 kg;
4,540 x 1,720 x 1,342, wheelbase 2,664, track NOT FOUND; 245/40 ZR17 on 8.25Jx17; 5-speed dogleg(?)
4.08 / 2.52 / 1.77 / 1.26 / 1.00, final 3.46; RWD (LSD EST); 250 km/h, 0-100 7.1 s; ABS option only
(EST none standard); brakes 300 / 277 mm. Sold already modified: Evo I -> Evo II = power 204 -> 235
PS, a Cd 0.29 body kit with a big adjustable wing (Eppler), 17-inch wheels, final drive 3.27 -> 3.46,
driver-adjustable ride height.
Road class: road / Saloon / over 2.0 L (173 kW / 1,340 kg = 129 kW/t, 7.1 s: beside the BMV Em3 E30
119 / 6.7 and the 3 Serious 117 / 6.6; the Sport tier starts at 138 kW/t, ~5 s).
Name: Mershady 190E 2.5-16 Evo II. No clash (the W201 is not in the roster; the E30 M3 is its DTM rival).

### 1.12 Subaroo 22B (limited run, its own car) - borderline repeat
Real: Subaru Impreza 22B STi (1998, 400 + extras, 2-door GC8 widebody).
(rallycars.com 22B specs; goo-net-exchange.com 22B; thinktuning.com, snippet; autozine.org Impreza Mk1): 2,212
cc flat-four turbo (EJ22G), 206 kW (280 PS) at 6,000 (rallycars: 6,500), 363 Nm at 3,200; kerb 1,270
kg; 4,365 x 1,770 x 1,390, wheelbase 2,520, track 1,480 / 1,500 (probably the standard car's: EST for
the widebody, whose flares are ~80 mm wider, unverified); 235/40 ZR17 on 8.5x17 BBS; 5-speed 3.083 /
2.062 / 1.545 / 1.151 / 0.825, final 4.44; 4WD, planetary centre diff, 35:65 to 50:50 (DCCD-like);
top speed NOT FOUND (JDM limited ~180 km/h, unverified); 0-100 NOT FOUND (EST ~5.0 s); ABS NOT FOUND.
Sold already modified: the 2-door WRX STi Type R shell, hand-widened, the 2.2 stroker in place of the 2.0.
Repeat check: roster `wrz-awd` = Impreza WRX STI GD (2005, 2.5 turbo, rally family cls 'rally',
road Saloon over 2.0 L Sport). The 22B is the GC8 (1998), another generation of the same model line:
under the strict reading a repeat; the owner decides (the 22B is widely regarded as its own car).
Road class: road / Saloon / over 2.0 L Sport (206 kW / 1,270 kg = 162 kW/t, ~5.0 s: WRZ 138, Lanced
Evo VI 154).
Name: Subaroo 22B ("Impreza" has no register entry; 22B alone avoids a new pun).

## 2. Repeat check (grep of src/cars.ts and src/newcars*.ts, plus carclass / carlevels)

Method: every `id:` and `name:` of the roster read; grep for rs200, 190, 22b, cinq, cleo/clio, i20,
i30, leon/leeon, vantage, 720, amg, c3/see3, impreza, wrz, aston, maclaren, hiyundai, seat.
| Batch 13 car | In the roster | Verdict |
|---|---|---|
| Fjord RS200 | `fjord-rs200` "Fjord Arr-Ess 200", newcars10.ts:88; levels carlevels.ts:85, engine 1.8 turbo :230, class carclass.ts:92 | REPEAT (the same car) |
| Renolt Cleo V 1.3 TCe | `renolt-cleo12` (Clio I 1.2), `cleo-rs200` (Clio III 200 Cup), `cleo-cup` (Clio III Cup race car) | REPEAT (another generation) |
| Renolt Cinq Turbo 2 | `cinq-gtturbo` "Renolt Cinq GT Turbo" (R5 GT Turbo, front-engined) | borderline: same family, different car |
| Subaroo 22B | `wrz-awd` "Subaroo WRZ" (Impreza WRX STI GD) | borderline: another Impreza generation |
| Mershady 190E Evo II | none (`bmv-em3e30` is the E30 M3, its DTM rival; Mershady has Sprintah, Unimug, Citarro) | clear |
| Hiyundai i20 N | none (Hiyundai: `coupay-kit` Coupe only) | clear |
| Hiyundai i30 N | none | clear |
| Citrone See3 1.2 | none (Citrone: Saxo, C2 `citrone-c2s16`, DS3 `citrone-ds3rx`, ZX, Xsara, 2CV, Berlingo; no C3) | clear |
| Seat Leeon | none (`seat-ibiza` only) | clear |
| Mershady-AMG GT | none | clear |
| Aston Martyr Vantage | none | clear |
| MacLaren 720S | none (`f1t-maclaren` only, an F1 car) | clear |
Also: the Cleo V's loss leaves Rally4 / R2 with 2 pair cars and BTCC / GT3 / 4WD turbo gain 2, 3 and 2.
Register additions needed: Aston Martin = Aston Martyr; Hyundai i20/i30 N as above (Hiyundai exists).

## 3. HOW each car reaches its series (existing systems only)

### 3.1 What exists today (read, with lines)
- A class (carclass.ts:19-22, 40-186) has `cars` (members at stock) and optional `builds`.
  `moveRoadVersions` (carclass.ts:209-222) moves every car that `isRoadVersion` AND is in
  `ROAD_CLASS_OF` (carclass.ts:190-201) out of its rally class's `cars` into its `builds`, and pushes
  it into the ROAD class named by the `[type, band]` pair. So "Skode Flabia" is filed Hatch up to
  1.2 L (carclass.ts:191) and is a BUILD of rally / 4WD turbo (carclass.ts:133-134).
- The pair's three rows: (1) the RALLY row, e.g. FLABIA in src/newcars4.ts:223-238 (id flabia-r5,
  the Skode Flabia R5, 210 kW, 4WD), listed in `BATCH3_RALLY` (newcars4.ts:296); (2) the ROAD row,
  ROAD_FLABIA_R5 in src/roadrows.ts:179-193 (same id and `kind` so the same painter, "Skode Flabia",
  cls 'road', 81 kW 1.2 turbo three, FWD, 1,057 kg), registered in `ROAD_ROWS` (roadrows.ts:426) and
  tyre look `ROAD_TYRE_LOOK` (roadrows.ts:436-445); (3) the roster gets the road row: `BATCH3_CARS =
  BATCH3_RALLY.map(roadOr)` (newcars4.ts:300, `roadOr` roadrows.ts:464) when `isRoadVersion`.
- The pair is switched on by `PAIRS` (src/roadversions.ts:9-30): `'flabia-r5': [4, 3, 3, 3, 8]` is
  the ROAD car's stock levels [ENGINE, BODY, SUSPENSION, DRIVETRAIN, QUALITY]; the RALLY car's
  levels stay the old stock row `'flabia-r5': [7, 7, 8, 8, 8]` (carlevels.ts:59, read by
  `rallyLevels`, carlevels.ts:408); engine kind `'flabia-r5': [1.6, 'turbo']` (carlevels.ts:208);
  the road car's FWD becomes the rally 4WD at the rally DRIVETRAIN level via
  `RALLY_4WD_CONVERSIONS` (carlevels.ts:427); the spec tag `SPEC_TAG` ('flabia-r5': 'R5',
  carclass.ts:289) gives "Skode Flabia - R5 SPEC".
- The Pugoat 208 is the same shape with a 1.2 turbo three on both sides: PUGOAT208 newcars4.ts:97-112
  (Rally4: 153 kW FWD, 1,080 kg), ROAD_PUGOAT_208R4 roadrows.ts:77-95 (96 kW), PAIRS roadversions.ts:14
  `[4, 3, 3, 3, 8]`, rally levels carlevels.ts:57 `[6, 6, 7, 6, 8]`, class carclass.ts:125 (Rally4 / R2)
  and ROAD_CLASS_OF carclass.ts:193 (Hatch 1.3-1.4 L Sport), tag 'RALLY4' (carclass.ts:288).
- ENTRY: `buildClassAt` (carclass.ts:270-283): a road version joins its rally class when its BODY and
  ENGINE levels are within [min, max] over the class members' rally levels
  (SUSPENSION/DRIVETRAIN/QUALITY never gate: the Series rule). `classMates` (carclass.ts:253-260) then
  deals the AI from `build.cars + build.builds`. The ENGINE climb reaches the rally row's power at its
  rally level exactly (`rallyAnchor`/`engineClimb`, carlevels.ts:489, 611); the box, final drive and
  4WD at the rally DRIVETRAIN level (`rallyBuildSpec`, carlevels.ts:455); mass at the rally BODY level
  (`rallyMassFloor`, carlevels.ts:476).
- The AI grid: `aiCarIds` (game/grid.ts:223-227) deals class mates; `spawnAI` (grid.ts:354) puts AI
  road versions on their rally build when the player is in a rally class. No series gates exist:
  `raceSpec()` is null (game/aiupgrades.ts:27) - "the series come with Story".
- THE ONLY OTHER LINK, `RACE_BUILDS` (carlevels.ts:178-181: saxo-vtr -> saxo-kit, cleo-rs200 ->
  cleo-cup, fiester-mk7 -> rx-super, civvic-fk8 -> civvic-btcc): anchors the ENGINE climb to the race
  car's power (and an engine swap's power at level 9 for another engine). It does NOT put the road car
  into the race class: `buildClassAt` returns null for anything not in PAIRS (carclass.ts:272), and
  the road car's row stays cls 'road'. So the Civvic FK8 at ENGINE 8 never joins the BTCC.

### 3.2 Pattern PAIR - what a new pair needs (the Flabia / 208 shape)
1. the race row (kind, painter shared) in a rally/RX list that `rallyRowOf` reads
   (`[...BATCH3_RALLY, ...BATCH4_RALLY]`, carlevels.ts:422 - a batch 13 list must be added to that
   spread: one expression in an existing function, not a new system);
2. the road row in roadrows.ts (+ ROAD_ROWS, ROAD_TYRE_LOOK);
3. PAIRS (roadversions.ts), STOCK_LEVELS (the race build's levels), ENGINE_SPECS, SPEC_TAG,
   ROAD_CLASS_OF, the class's `cars` entry (the race class lists the id: it is moved to builds),
   RALLY_4WD_CONVERSIONS for the FWD->4WD ones;
4. the standard per-car files (section 5).

### 3.3 Which pattern each car follows
| Car | Route | Series class (existing) | Notes |
|---|---|---|---|
| Hiyundai i20 N | PAIR | rally / 4WD turbo | exactly the Flabia: FWD road -> 4WD Rally2; add to RALLY_4WD_CONVERSIONS |
| Citrone See3 1.2 | PAIR | rally / 4WD turbo | the Flabia's twin (1.2 turbo three -> 1.6 turbo, 81 kW -> 210 kW) |
| Renolt Cleo V 1.3 TCe | PAIR (if kept) | rally / Rally4 / R2 | the Pugoat 208's shape (FWD stays FWD); a REPEAT |
| Seat Leeon 2.0 TSI | PAIR candidate | touring / BTCC | GAPS 3.4 |
| Hiyundai i30 N | PAIR candidate | touring / BTCC | GAPS 3.4; the Fastback body |
| Mershady-AMG GT | PAIR candidate | gt / GT3 | GAPS 3.4 + an engine swap (NA 6.2 over the 4.0 TT) |
| Aston Martyr Vantage | PAIR candidate | gt / GT3 | GAPS 3.4 |
| MacLaren 720S | PAIR candidate | gt / GT3 | GAPS 3.4 |
| Cinq Turbo 2, 190E Evo II, 22B | plain road car | none (road classes only) | "sold already modified": one car, its figures are the modified ones |
| Fjord RS200 | already built | (optional pair, 3.5) | |

The class table check (what the rally pairs do to class fields): the pair's class lists
`cars: []` + builds, so at STOCK the 4WD turbo class shows no car (carclass.ts:336 `familyTypes`
filters it); its field is the builds only - it fills when the player's road version is in range.
Because `classMates` of a car that is NOT a road version returns `carClass.cars` only
(carclass.ts:259), a PURE racer in GT3 (Porch GT3 Arr) or BTCC (Civvic BTCC) deals only
{porch-gt3r, bmv-m4gt3} and {civvic-btcc, toyoter-corolla}: the pair cars do NOT thicken THEIR fields,
only the pair cars' own. (It is an existing behaviour: e.g. the Group B pure Kwattro S1 races one-make.)
If the owner wants the thin classes thickened for everyone, GT3/BTCC cars must be PURE rows (3.6).

### 3.4 GT3 and BTCC today, and what a new entry needs (the gaps)
Today's AI fields: GT3 = `['porch-gt3r', 'bmv-m4gt3']` (carclass.ts:177); BTCC = `['civvic-btcc',
'toyoter-corolla']` (carclass.ts:178); One-make `['cleo-cup']`. They are PURE purpose-built rows
(cls 'gt' / 'touring'; newcars.ts: PORCH :49, CIVVIC :196, M4GT3 :470, COROLLA :496) at levels
[8,8,8,8,8] (porch, m4gt3) and [7,8,8,8,8] (civvic-btcc, corolla) (carlevels.ts:40-60); aiCarIds deals
them by class. A new PURE GT3/BTCC row would need only: its row, a carclass entry, STOCK_LEVELS
and ENGINE_SPECS, the usual per-car files, and turbo.ts/wake.ts entries - no new system.
A PAIR into GT3/BTCC would need these, none of which exists:
- G1 TYRES: `tyreFits` (cars.ts:336-340) takes the roster row's `cls`. The slicks (p-soft, p-medium,
  p-wet: fits `['single','oval',...NEW_CLS_IDS]`, cars.ts:292-301) do not fit cls 'road'; a road
  version's cls is 'road' (roadrows.ts). The rally pairs get away with it because "the road cars
  already fit the rally tyres" (upgrades.md); `semi-slick` and `kum-wet` fit 'gt'/'touring' AND 'road'
  but are not the race tyres. So a GT3/BTCC road version would be on semi-slicks at best.
- G2 AERO AND GRIP: `rallyBuildSpec` (carlevels.ts:455-466) hands over gears, final drive and drive only;
  SUSPENSION's grip share (carchassis.ts) only covers part of the road-to-race gap (the rest "is the
  tyres"). The race rows' `aeroK`, `downforceF/R`, `mu` (e.g. PORCH aeroK 1.3, downforce 0.85/1.27,
  mu 1.6; CIVVIC aeroK 1.2, mu 1.5) are row fields, not level mods, so a road version at its GT3 levels
  races without downforce unless a field is added. (To be measured by a tools/scratch/_roadgaps.mjs-style
  check at build time; I did NOT measure.)
- G3 TABLES: `rallyRowOf` reads only BATCH3/BATCH4 lists (carlevels.ts:422); PAIRS and SPEC_TAG are
  literal tables in two files; the class range gate uses BODY and ENGINE only, over members' rally
  levels (carlevels rows 59-60: GT3 [8,8,8,8,8] -> a road car needs BODY 8 and ENGINE 8; BTCC [7,8,...]
  -> BODY 8, ENGINE 7). All data, no new system, but a code edit per list.
- G4 BODY/looks: the pair's race parts show by level (flares, lip, wing, scoop, vents: roadversions.ts
  `ownRaceLooks`); a GT3 widebody + swan-neck wing and a BTCC splitter + wing are bigger than a rally
  car's kit - the existing looks may or may not cover them (painter work).
- G5 PITS/FUEL: fuel rates and pit rules read `row.cls` (game/fuel.ts:76, game/pitstop.ts:66,
  menu/pitrow.ts:13: single/gt/proto): a road-cls pair car in GT3 would fuel and pit as a road car.
So the BTCC and GT3 PAIRS would need a system (race tyres/aero/pit class by build) the game does not
have. I do not design it. Owner choices: (A) build the 5 race cars as PURE rows in GT3/BTCC (the
GT3 and BTCC fields thicken for everyone; no repeats of the race car itself, but the road car is a
SECOND car per model: against ONE CAR MANY SPECS unless the road car is also built as a plain road car
anchored with RACE_BUILDS like civvic-fk8 -> civvic-btcc, an existing link; two rows per model, no
class entry); (B) the pair route with the gaps above fixed by a later, separately approved job;
(C) ship the road cars first as plain road cars (section 1 classes) and leave the series version for
that later job.

### 3.5 The Fjord RS200 (already built) and Group B
If the owner wants the Group B RS200: the pair pattern on the EXISTING car - an RS200 Group B row
(RS200 E2: ~350-450 PS, ~1,050 kg, rally record per Wikipedia), its road row = the current
`fjord-rs200` row moved into roadrows.ts (it is the sold-modified car), a PAIRS entry, `rallyLevels`
(like the Lunchia 037's [7,8,8,8,8]), ROAD_CLASS_OF `['Sports', OVER_20]` (carclass.ts:92 today), the
`Group B` class gets the id (carclass.ts:136, with `rally-4x4`, `lunchia-037`). That is an edit of a
passed car, not a new car: needs the owner's yes.

### 3.6 Pure rows (the limited-run cars)
Cinq Turbo 2, 190E Evo II, 22B: plain road rows, each in its road class (section 1), no series route;
nothing further is promised. Each is sold "already modified" - its stock levels start high where the
real car was: e.g. 22B ENGINE 7, BODY 4, SUSPENSION 5, DRIVETRAIN 5 (EST; as `fjord-rs200` [7,4,5,5,7]).

## 4. Class rules and the landings (summary)
carclass.ts bands: up to 1.2 | 1.3-1.4 | 1.5-1.6 | 1.7-1.9 | 2.0 | over 2.0; turbo/EV by pace, never below
the size band; classcheck 12-12 spreads used above. Landing table:
| Car | Class | Basis |
|---|---|---|
| i20 N | road / Hatch 2.0 L | 124 kW/t, 6.7 s (Golf GTI 120/6.4, Cleo RS 200 122/7.1) |
| See3 1.2 | road / Hatch up to 1.2 L | 75 kW/t, 9.4 s (Flabia 76/9.2) |
| Cleo V 1.3 | road / Hatch 1.3-1.4 L Sport | 87 kW/t (208: 85/8.6) |
| Leeon 2.0 TSI | road / Hatch over 2.0 L | 161 kW/t, 5.9 s |
| i30 N | road / Hatch over 2.0 L | 137 kW/t, 6.1 s |
| AMG GT / Vantage / 720S | road / Supercar | 210-245 / 245 / 373 kW/t - the 720S exceeds the class's current top (289); needs the owner's note: keep in Supercar (no new class) |
| Cinq Turbo 2 | road / Hatch 1.3-1.4 L Sport | pace may argue 2.0 L: measure |
| 190E Evo II | road / Saloon over 2.0 L | 129 kW/t, 7.1 s |
| 22B | road / Saloon over 2.0 L Sport | 162 kW/t, ~5.0 s |
| RS200 | Group B only by the pair route (3.5) | road Sports over 2.0 L already |
The Group B question: the RS200's rally class is Group B (rally-4x4 Kwattro S1, Lunchia 037) - the other three
limited-run cars are road classes only (a homologation special's competition career is not in any
existing series class: the 190E Evo II's is DTM, the 22B's is WRC Group A, the Turbo 2's is Group 4:
none exists here).

## 5. Per-car build checklist (from batch 12's footprint: src/newcars17.ts, the files grep'd for
smurt-roadstar / fyat-500f) 
Row in a newcarsNN.ts (its comment: figures, sources, EST); core/fixes.ts switch; carclass.ts
(class + ROAD_CLASS_OF + SPEC_TAG for pairs); carlevels.ts (STOCK_LEVELS, ENGINE_SPECS, RALLY_4WD_
CONVERSIONS where it applies); roadversions.ts PAIRS + roadrows.ts (pairs); carbits*.ts (crash parts,
doors, mirrors, exhaust), carpaint.ts (third colour, tyre look), carreal.ts (body size), carstats*.ts
(measured by tools/carstats.mjs), carvalues.ts (+ docs/specs/car-values.md), physics/turbo.ts,
physics/wake.ts, physics/rollshape.ts, physics/limiter.ts where limited, render/carprofile*.ts,
render/carshade.ts, render/newcarlooks*.ts (a painter per body: pairs share one), tools/lib/realfigures.mjs,
the sound row, src/testlist.ts, NOTES.md register, TODO.md. Proof: tools/classcheck.mjs --grid,
tools/carstats.mjs (and `--measure`), a visual at 844x390 for each body.

## 6. Size and build order
S = a pair's second row on a body whose painter exists; M = one new body + rows + tables; L = new body +
pair + a gap (3.4) or an engine swap.
| Order | Car | Size | Why |
|---|---|---|---|
| 1 | Hiyundai i20 N (pair, Rally2) | M | follows the Flabia exactly; fills the 4WD turbo class |
| 2 | Citrone See3 1.2 (pair, Rally2) | M | the Flabia's twin; with 1 the class has 4 builds |
| 3 | Mershady 190E 2.5-16 Evo II | M | plain road car, no gaps |
| 4 | Subaroo 22B (owner's yes on the repeat) | M | plain road car |
| 5 | Renolt Cinq Turbo 2 (owner's yes) | M | plain road car, a mid-engine layout like the RS200's |
| 6 | Seat Leeon 2.0 TSI | M (road) + L (the BTCC pair) | the road car alone is M |
| 7 | Hiyundai i30 N (Fastback) | M + L | |
| 8 | Mershady-AMG GT | M + L | the pair needs an engine swap |
| 9 | Aston Martyr Vantage | M + L | |
| 10 | MacLaren 720S | M + L | |
| - | Fjord RS200 | 0 (built); Group B pair S-M if wanted | |
| - | Renolt Cleo V | M, DROP unless the owner overrules the rule | |
Rationale: rally pairs first (zero gaps, proven pattern), then plain road cars, then GT3/BTCC (decide
A/B/C of 3.4 first).

## 7. What was not found
Gear ratios of the C3, Clio V, i20 N, Leon, i30 N, Vantage, 720S, 190E tables (190E has), Cinq Turbo 2;
the race cars' tyre sizes (i20 N, C3, Clio Rally4, the three GT3s' slicks, BTCC); track of the C3
Rally2 front/rear, Cinq Turbo 2, 190E, Vantage, 720S road car; 22B top speed and 0-100; the Vantage
GT3 2019 BoP power and mass; 720S GT3 power, torque, mass; AMG GT3 wheelbase and track; i20 N Rally2
gravel tyres and the road car's gear ratios; i30 N and Leon 0-100 are the makers' claims; the BTCC
Leon's generation. The Hyundai Rally2 and Clio Rally4 PDFs were read only through search snippets
(saved locally by the research helper, not read). The build step must find or EST these.

## 8. Sources (site + page)
- Hyundai i20 N: auto-data.net/en/hyundai-i20-iii-n-1.6-t-gdi-204hp-43685; carexpert.com.au/hyundai/i20/2021-n-a782532f;
  carsales.com.au/editorial/details/hyundai-i20-n-2021-review-132948; motorsport.hyundai.com/rally/rally-2/tecspec (+ its Tech Specs PDF);
  ultimatecarpage.com/spec/8068/Hyundai-i20-N-Rally2.html; en.wikipedia.org/wiki/Hyundai_i20_N_Rally2.
- Citroen C3: auto-data.net/en/citroen-c3-iii-phase-i-2016-1.2-puretech-110hp-38813; en.wikipedia.org/wiki/Citro%C3%ABn_C3_Rally2;
  media.stellantis.com (Citroen Racing, C3 Rally2 technical upgrades); raceandrally.com C3 Rally2 order form 09/2023.
- Renault Clio: zeperfs.com/en/fiche9653-renault-clio-v-1-3-tce.htm; auto-data.net/en/renault-clio-v-phase-i-1.3-tce-130hp-edc-36963;
  ultimatecarpage.com/spec/8146/Renault-Clio-Rally4.html; en.wikipedia.org/wiki/Renault_Clio_Rally4; cliorally.com Clio Rally4 brochure 2022.
- Leon / i30 / BTCC: auto-data.net/en/seat-leon-iii-cupra-2.0-tsi-290hp-22731 (+ facelift 35789);
  en.wikipedia.org/wiki/SEAT_Le%C3%B3n; auto-data.net/en/hyundai-i30-iii-n-performance-2.0-t-gdi-275hp-30086 (+ Fastback 34461);
  en.wikipedia.org/wiki/Hyundai_i30_N and /Hyundai_i30; en.wikipedia.org/wiki/NGTC and /2023_British_Touring_Car_Championship;
  btcc.net/about/technical-overview (snippet); touringcartimes.com/2020/09/04/team-hard-bring-cupra-brand-btcc;
  chrissmiley.co.uk/cars; au.motorsport.com/btcc/news/weight-ballast-reduced-tyre-rules-hybrid/3214156; hyundai.com/au i30 N specification sheet (snippet).
- GT3: en.wikipedia.org/wiki/Mercedes-AMG_GT and /Mercedes-AMG_GT3; hauptracingteam.de/en/mercedes-amg-gt3.html;
  auto-data.net (AMG GT S compare 20895); media.mbusa.com 2018 AMG GT specifications (snippet); en.wikipedia.org/wiki/Aston_Martin_Vantage_(2018);
  ultimatespecs.com Aston Martin Vantage 2019 AMR; conceptcarz.com/s29613 (Vantage GT3); 51gt3.com Aston Martin Vantage GT3 2021 (snippet);
  en.wikipedia.org/wiki/McLaren_720S and /McLaren_720S_GT3; ultimatecarpage.com/spec/6972/McLaren-720S-GT3.html.
- Limited run: en.wikipedia.org/wiki/Ford_RS200; evo.co.uk/ford/rs200; carandclassic.com Ford RS200 buyer guide (snippet);
  en.wikipedia.org/wiki/Renault_5_Turbo; ultimatespecs.com Renault 5 Turbo 2; autozine.org/Archive/Renault/classic/R5_Turbo.html;
  mb190e16v.com/technics; ultimatespecs.com Mercedes 190 E 2.5-16 Evolution II; en.wikipedia.org/wiki/Mercedes-Benz_W201;
  rallycars.com Subaru Impreza STi 22B specs; goo-net-exchange.com 22B; thinktuning.com/subaru-impreza-22b-sti (snippet);
  autozine.org Impreza Mk1.
- This repo: NOTES.md "ONE CAR, MANY SPECS" (l.122) and the register (l.128-210); TODO.md CAR BATCH 13 (l.612) and "RACE
  CONVERSIONS AND SERIES ENTRY" (l.618); TODO-DONE.md "THE ROAD VERSIONS" (l.364); docs/specs/upgrades.md (Series l.103,
  road versions l.215-240); src/carclass.ts, carlevels.ts, roadversions.ts, roadrows.ts, newcars4.ts, newcars5.ts,
  newcars10.ts, newcars17.ts, cars.ts (tyres l.225-340), game/grid.ts, game/aiupgrades.ts; tools/classcheck.mjs (run 12-12).
Research was done by helper agents on the web; every figure marked as read from a "snippet" was not seen on a full page and
should be rechecked at build time.
