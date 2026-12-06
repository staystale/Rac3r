// newcars9.ts - CAR BATCH 7, DAKAR AND OFF-ROAD ROAD VEHICLES (owner 12-06: "we still need more
// vehicles"; the agreed order puts the Dakar vehicles first, the Dakar level being built in
// parallel): nine real ROAD vehicles whose race / raid versions are their upgrade targets, never
// second cars (NOTES.md ONE CAR, MANY SPECS): the Toyoter Hylux, the Strange Rover Classic, the
// Lend Rover Discoverer, the Nissun Patroll Y61 (the SUVs), the Pugoat 405 Mi16 (a saloon), the
// Citrone Zee-Ex 16V (a hatch), the Minnie Countryman Cooped S ALL4 (an SUV), the Kamass 4326 and
// the Mershady Unimug U1300 L (the trucks). The Fjord Effing-150 Trophy Truck (purpose built, no
// road version) and the Lend Rover Defunder 110 are already in the roster: not repeated.
// Each behind its own switch (core/fixes.ts) until the owner passes it; the cars in the UK
// traffic at their share of the licensed cars as batch 5 and 6 (SHARE_PER_CAR). The figures are
// published ones where a page gave them (each row's comment names it); every number marked EST is
// a guess and says why. The names are PROPOSED 12-06: the owner approves them (NOTES.md register).
import type { RosterRow } from './cars.ts';
import { FIX } from './core/fixes.ts';
import { dragOf, realCurve, tyreR } from './realcars.ts';

// a share of the traffic for each licensed car: the Fiester's 0.46 for its 1,270,805
const SHARE_PER_CAR = 0.46 / 1270805;

// Toyota Hilux 8th generation Double Cab 2.8 D-4D 4x4 (UK, six-speed manual; Toyota UK's tech spec
// sheet media.toyota.co.uk/.../220217M-Hilux-Tech-Spec.pdf (Feb 2022), auto-data.net Hilux Double
// Cab VIII facelift 2.8d 204hp 4x4 page 53909): the 1GD-FTV 2,755 cc common-rail turbo diesel four
// along the front, 150 kW (204 PS, the post-2020 tune) at 3,400, 420 Nm at 1,400-3,400 (the
// manual's); part-time 4WD (2H / 4H / 4L; driven here in 4H); 4.784 / 2.423 / 1.443 / 1.0 / 0.826
// / 0.643, final 3.583; 2,120-2,335 kg; 5,325 x 1,855, wheelbase 3,085, track 1,540 / 1,550;
// 265/65 R17; Cd 0.394; 175 km/h, 0-62 mph 10.13 s. EST: the kerb weight 2,200 (the sheet's range
// middle), 54 / 46 front, the 4H split (50 / 50), the 4,400 limit, the frontal area 2.9 m^2, the
// springs; ABS and stability control. Its raid version is the Overdrive / Gazoo Hilux (2019
// Dakar winner, Toyota UK media): the car's upgrade target, later.
const HYLUX: RosterRow = {
  id: 'toyoter-hylux', name: 'Toyoter Hylux 2.8 D-4D', kind: 'hylux', cls: 'road',
  rimIn: 17,   // its real rim, inches (what tyres fit)
  cg: 0.78, rideH: 0.24, cyl: 4,
  aids: { abs: true, tcs: true },
  mass: 2200, lf: 1.419, lr: 1.666, len: 5.325, wid: 1.855, trackWidth: 1.545,
  tyreWidth: 0.265, wheelR: tyreR(265, 65, 17),
  drive: 0.5, brakeBiasF: 0.64, caF: 140000, caR: 150000, mu: 0.98,
  curve: realCurve({ idle: 800, low: 0.55, nm: 420, nmFrom: 1400, nmTo: 2800,
    kw: 150, kwAt: 3400, redline: 4400 }),
  redline: 4400, upshiftRpm: 4000, downshiftRpm: 1800, idleRpm: 800,
  gears: [4.784, 2.423, 1.443, 1.0, 0.826, 0.643], finalDrive: 3.583, dragC: dragOf(0.394, 2.9),
  susF: 1.3, susZ: 0.42,
  // white, the black bumpers and arch flares (the second colour)
  paint: '#e6e7ea', trim: '#16181d', glass: '#2a2f38', rim: '#9aa0a8',
};

// Range Rover Classic 3.9 V8 EFi (1989-94, R380 five-speed manual, permanent 4WD; auto-data.net
// Range Rover I 3.9 V8 188hp page 5215, workshop-manuals.com Range Rover Classic general
// specification (the R380's ratios, the LT230T's 1.206 high, the weights and the 205/80 R16)):
// the 3,950 cc V8 along the front, 134 kW (188 hp) at 4,750, 319 Nm at 3,100; 3.321 / 2.132 / 1.397
// / 1.0 / 0.731; 2,000 kg (the manual's 2,070 with a driver; auto-data 1,980), 4,447 x 1,781,
// wheelbase 2,540; 179 km/h, 0-100 10.7 s (auto-data). EST: the axle 3.54 (derived from the
// manual's overall 4.267 over the 1.206 high range), 48 / 52, the track 1.486 (the Discovery's),
// the 5,200 limit, Cd 0.40 x 2.7 m^2, the springs; no ABS on the manual. Its raid version is the
// 1981 Paris-Dakar winner's (a Range Rover V8, René Metge: recalled, not sourced): the upgrade
// target, later.
const RRCLASSIC: RosterRow = {
  id: 'strange-classic', name: 'Strange Rover Classic V8', kind: 'rrclassic', cls: 'road',
  rimIn: 16,   // its real rim, inches (what tyres fit)
  cg: 0.7, rideH: 0.2, cyl: 8,
  aids: { abs: false, tcs: false },
  mass: 2000, lf: 1.321, lr: 1.219, len: 4.447, wid: 1.781, trackWidth: 1.486,
  tyreWidth: 0.205, wheelR: tyreR(205, 80, 16),
  drive: 0.5, brakeBiasF: 0.62, caF: 116000, caR: 120000, mu: 0.98,
  curve: realCurve({ idle: 800, low: 0.6, nm: 319, nmFrom: 2400, nmTo: 3600,
    kw: 134, kwAt: 4750, redline: 5200 }),
  redline: 5200, upshiftRpm: 4900, downshiftRpm: 2200, idleRpm: 800,
  gears: [3.321, 2.132, 1.397, 1.0, 0.731], finalDrive: 4.269, dragC: dragOf(0.4, 2.7),
  susF: 1.2, susZ: 0.4,
  // Sahara sand, the dark grey bumpers and lower panels (the second colour)
  paint: '#c2b07a', trim: '#4a4d52', glass: '#2a2f38', rim: '#9aa0a8',
};

// Land Rover Discovery 1 300Tdi 5-door (1994-98, R380 five-speed manual, permanent 4WD;
// ultimatespecs.com Land Rover Discovery Series I 300 Tdi page 7342, workshop-manuals.com
// Discovery 300Tdi dimensions / weights / engine pages, syncrogearboxes.com ratio table): the 2,495
// cc intercooled turbo diesel four along the front, 83 kW (113 PS) at 4,000, 265 Nm at 1,800;
// 3.692 / 2.132 / 1.397 / 1.0 / 0.77 (the diesel R380: one forum table, not opened; the V8's is
// 3.32 / 2.13 / 1.39 / 1 / 0.73); the LT230T 1.222 high (sources give 1.206 - 1.222) and the 3.54
// axle (a transmission shop's example); 2,100 kg (the manual's EEC with a driver; ultimatespecs
// 1,985), 4,540 x 1,790, wheelbase 2,540, track 1,486; 205/80 R16; 148 km/h, 0-100 18.5 s
// (ultimatespecs). EST: 49.5 / 50.5 (the manual's axle weights), the 4,600 limit, Cd 0.45 x 2.8
// m^2, the springs; no ABS. Its competition version is the Camel Trophy Discovery (the 1990
// Siberia Trophy's 200Tdi, cameltrophyclub.com): the upgrade target, later.
const DISCOVERER: RosterRow = {
  id: 'lend-discoverer', name: 'Lend Rover Discoverer 300Tdi', kind: 'discoverer', cls: 'road',
  rimIn: 16,   // its real rim, inches (what tyres fit)
  cg: 0.75, rideH: 0.22, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 2100, lf: 1.283, lr: 1.257, len: 4.54, wid: 1.79, trackWidth: 1.486,
  tyreWidth: 0.205, wheelR: tyreR(205, 80, 16),
  drive: 0.5, brakeBiasF: 0.6, caF: 120000, caR: 124000, mu: 0.96,
  curve: realCurve({ idle: 800, low: 0.55, nm: 265, nmFrom: 1800, nmTo: 2800,
    kw: 83, kwAt: 4000, redline: 4600 }),
  redline: 4600, upshiftRpm: 4200, downshiftRpm: 2000, idleRpm: 800,
  gears: [3.692, 2.132, 1.397, 1.0, 0.77], finalDrive: 4.326, dragC: dragOf(0.45, 2.8),
  susF: 1.2, susZ: 0.42,
  // Camel Trophy yellow (Sandglow), the grey bumpers and the black arch flares (the second colour)
  paint: '#d9b52e', trim: '#4a4d52', glass: '#2a2f38', rim: '#9aa0a8',
};

// Nissan Patrol GR Y61 5-door 4.8 (1997-2013, five-speed manual, part-time 4WD; auto-data.net
// Nissan Patrol V 5-door Y61 facelift 2004 4.8 251hp 4x4 page 43038 - the only Y61 5-door page
// with a full set; the UK sold the 2.8 and 3.0 diesels, so this is the export TB48DE: EST that no
// UK Y61 is one): the TB48DE 4,759 cc inline six along the front, 185 kW (251 hp) at 4,800, 420 Nm
// at 3,600; rear-biased part-time 4WD with a front clutch (30 % front here); 2,410 kg, 5,080 x
// 1,940, wheelbase 2,970; track 1,595 / 1,615 (carsales.com.au, a DX5 wagon); 275/70 R16.
// EST (no page gave them): the ratios 4.262 / 2.455 (one snippet) / 1.5 / 1.0 / 0.855, the 4.1
// final (a forum post, the TD42's), 54 / 46, the 5,600 limit, Cd 0.50 x 3.3 m^2, top speed
// (not found; the 4.2 TD's is 150 km/h), the springs; ABS. Its Dakar ancestor is the 1987
// Fanta Limon Patrol (Nissan news, 9th overall): the upgrade target, later.
const PATROLL: RosterRow = {
  id: 'nissun-patroll', name: 'Nissun Patroll Y61', kind: 'patroll', cls: 'road',
  rimIn: 16,   // its real rim, inches (what tyres fit)
  cg: 0.8, rideH: 0.24, cyl: 6,
  aids: { abs: true, tcs: false },
  mass: 2410, lf: 1.366, lr: 1.604, len: 5.08, wid: 1.94, trackWidth: 1.605,
  tyreWidth: 0.275, wheelR: tyreR(275, 70, 16),
  drive: 0.3, brakeBiasF: 0.64, caF: 150000, caR: 158000, mu: 0.98,
  curve: realCurve({ idle: 750, low: 0.6, nm: 420, nmFrom: 2800, nmTo: 4200,
    kw: 185, kwAt: 4800, redline: 5600 }),
  redline: 5600, upshiftRpm: 5200, downshiftRpm: 2400, idleRpm: 750,
  gears: [4.262, 2.455, 1.5, 1.0, 0.855], finalDrive: 4.1, dragC: dragOf(0.5, 3.3),
  susF: 1.2, susZ: 0.42,
  // Patrol silver-green, the grey bumpers and arch flares (the second colour)
  paint: '#7d8f86', trim: '#4a4d52', glass: '#2a2f38', rim: '#9aa0a8',
};

// Peugeot 405 Mi16 (1989-92, five-speed manual; auto-data.net Peugeot 405 I 1.9 Sport Mi 16 147hp
// page 5597): the XU9J4Z 1,905 cc 16-valve four across the front, 108 kW (147 hp, the catalysed
// car's; non-cat UK cars 160 hp, Parkers) at 6,500, 170 Nm at 5,000; FWD; 1,085 kg; 4,408 x 1,714,
// wheelbase 2,669, track 1,450 / 1,443; 195/55 R15; Cd 0.30; 214 km/h, 0-100 8.6 s. EST (no page
// gave them): the ratios 3.25 / 1.93 / 1.28 / 0.97 / 0.76 and the 4.06 final (a forum's guess at
// the 405 GR box), the 6,800 limit, 62 / 38, the frontal area 1.9 m^2, the springs; no ABS. Its
// raid version is the 405 T16 Grand Raid (1989 and 1990 Paris-Dakar winner, Ari Vatanen: the
// Wikipedia 405 Turbo 16 page, not opened): the upgrade target, later.
const P405MI16: RosterRow = {
  id: 'pugoat-405mi16', name: 'Pugoat 405 Mi16', kind: 'p405', cls: 'road',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.13, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1085, lf: 1.014, lr: 1.655, len: 4.408, wid: 1.714, trackWidth: 1.447,
  tyreWidth: 0.195, wheelR: tyreR(195, 55, 15),
  drive: 1.0, brakeBiasF: 0.7, caF: 84000, caR: 72000, mu: 1.08,
  curve: realCurve({ idle: 850, low: 0.5, nm: 170, nmFrom: 4200, nmTo: 5600,
    kw: 108, kwAt: 6500, redline: 6800 }),
  redline: 6800, upshiftRpm: 6500, downshiftRpm: 3600, idleRpm: 850,
  gears: [3.25, 1.93, 1.28, 0.97, 0.76], finalDrive: 4.06, dragC: dragOf(0.3, 1.9),
  susF: 1.6, susZ: 0.36,
  // Rouge Vallelunga, the black trim
  paint: '#a8242a', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Citroen ZX 16V (1992-97, five-speed manual; ultimatespecs.com Citroen ZX 16v page 4223,
// zeperfs.com fiche503): the XU10J4 1,998 cc 16-valve four across the front, 114 kW (155 PS) at
// 6,500, 186 Nm at 3,500; FWD; final 4.43; 1,150 kg; 4,085 x 1,718, wheelbase 2,540; 195/55 R15;
// Cd 0.31; 220 km/h, 0-100 8.5 s (ultimatespecs). EST (no page gave them): the ratios 2.923 / 1.85
// / 1.28 / 0.969 / 0.757 (a forum teardown of the XU10J4RS box; they give 216 km/h at the limit),
// the track 1.45, 62 / 38, the 6,800 limit, the frontal area 1.9 m^2, the springs; no ABS. Its
// raid version is the ZX Rallye Raid (the 1991 Paris-Dakar winner, Ari Vatanen; 1994-96 Lartigue:
// Wikipedia Citroën ZX): the upgrade target, later.
const ZX16V: RosterRow = {
  id: 'citrone-zx16v', name: 'Citrone Zee-Ex 16V', kind: 'zx16v', cls: 'road',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.46, rideH: 0.13, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 1150, lf: 0.965, lr: 1.575, len: 4.085, wid: 1.718, trackWidth: 1.45,
  tyreWidth: 0.195, wheelR: tyreR(195, 55, 15),
  drive: 1.0, brakeBiasF: 0.7, caF: 82000, caR: 70000, mu: 1.1,
  curve: realCurve({ idle: 850, low: 0.6, nm: 186, nmFrom: 3300, nmTo: 5000,
    kw: 114, kwAt: 6500, redline: 6800 }),
  redline: 6800, upshiftRpm: 6500, downshiftRpm: 3500, idleRpm: 850,
  gears: [2.923, 1.85, 1.28, 0.969, 0.757], finalDrive: 4.43, dragC: dragOf(0.31, 1.9),
  susF: 1.6, susZ: 0.36,
  // white, the black trim and the grey bumpers
  paint: '#dcdcd6', trim: '#16181d', glass: '#2a2f38', rim: '#c9ccd4',
};

// Mini Countryman R60 Cooper S ALL4 (2010-16, six-speed manual; ultimatespecs.com Mini Countryman
// R60 Cooper S ALL4 page 9886, paultan.org Countryman Cooper S ALL4, BMW press sheet 03/2012 via a
// search snippet for the ratios): the N18 1,598 cc (EST: from memory) turbo four across the front,
// 135 kW (184 PS) at 5,500, 240 Nm at 1,600-5,000; ALL4 front-biased (85 % front here: EST, no
// split found); 3.308 / 2.130 / 1.483 / 1.139 / 0.949 / 0.816, final 3.706; 1,455 kg (auto-data's
// automatic 1,405); 4,110 x 1,789, wheelbase 2,595; 205/55 R17; Cd 0.37; 210 km/h, 0-100 7.9 s.
// EST: the track 1.50 (the R60's not found), 60 / 40, the 6,500 limit (not published), the
// frontal area 2.3 m^2, the springs; ABS and stability control. Its turbo in physics/turbo.ts. Its
// raid version is the X-raid Mini All4 Racing (Dakar winner 2012-15, x-raid.de, not opened): the
// upgrade target, later.
const COUNTRYMAN: RosterRow = {
  id: 'minnie-countryman', name: 'Minnie Countryman Cooped S ALL4', kind: 'countryman',
  cls: 'road',
  rimIn: 17,   // its real rim, inches (what tyres fit)
  cg: 0.58, rideH: 0.17, cyl: 4,
  aids: { abs: true, tcs: true },
  mass: 1455, lf: 1.038, lr: 1.557, len: 4.11, wid: 1.789, trackWidth: 1.5,
  tyreWidth: 0.205, wheelR: tyreR(205, 55, 17),
  drive: 0.85, brakeBiasF: 0.66, caF: 104000, caR: 96000, mu: 1.12,
  curve: realCurve({ idle: 800, low: 0.75, nm: 240, nmFrom: 1600, nmTo: 5000,
    kw: 135, kwAt: 5500, redline: 6500 }),
  redline: 6500, upshiftRpm: 6200, downshiftRpm: 2800, idleRpm: 800,
  gears: [3.308, 2.13, 1.483, 1.139, 0.949, 0.816], finalDrive: 3.706, dragC: dragOf(0.37, 2.3),
  susF: 1.5, susZ: 0.38,
  // Chili red, the white roof and mirror caps (the second colour)
  paint: '#b5262c', trim: '#e8e8ea', glass: '#2a2f38', rim: '#c9ccd4',
};

// KamAZ 4326 (4x4, 1990s-): en.wikipedia.org/wiki/KamAZ-4326 gives only the size - 7,935 x 2,500
// (height 2,945), wheelbase 4,200; the V8 diesel, the gearbox and the weights come from its 6x6
// sister, the KamAZ-43118 (en.wikipedia.org/wiki/KamAZ-43118, fb.ru/article/75148): the 740.30-260
// 10,850 cc turbo V8 diesel under the cab, 191 kW (260 PS), 1,060 Nm; the 10-speed manual and a
// transfer case; 425/85 R21 (1,260 mm across); 90 km/h (the cab-over's governed top); the 4,326's
// own weight and engine are not on a page. EST: the engine's rpm (191 kW at 2,200, torque 1,100 -
// 1,700, limit 2,600: the family's), the 10 ratios 7.82 ... 0.815 (the KamAZ-14 box from memory:
// none read) with the 7.22 axle (confirmed for the 43105 only) which put 90 km/h at 2,300 rpm,
// 8,300 kg (the 43118's 10,400 less its third axle), 48 / 52, the track 2.0 (not found), 50 / 50
// front-rear drive, Cd 0.75 x 7.0 m^2, the springs; no ABS. Four wheels only (the game draws a
// truck's four): the 6x6 is not drawn. Not in the UK traffic. Its raid version is the Kamaz-master
// Dakar truck (19 wins by 2022, en.wikipedia.org/wiki/Kamaz_Master; the 2016 truck a 12.5 L,
// 980 hp, 16-speed ZF: redbull.com): the upgrade target, later.
const KAMASS: RosterRow = {
  id: 'kamass-4326', name: 'Kamass 4326', kind: 'kamass', cls: 'road',
  rimIn: 21,   // its real rim, inches (what tyres fit)
  cg: 1.2, rideH: 0.4, cyl: 8,
  aids: { abs: false, tcs: false },
  mass: 8300, lf: 2.2, lr: 2.0, len: 7.935, wid: 2.5, trackWidth: 2.0,
  tyreWidth: 0.425, wheelR: tyreR(425, 85, 21),
  drive: 0.5, brakeBiasF: 0.5, caF: 300000, caR: 380000, mu: 0.85,
  curve: realCurve({ idle: 650, low: 0.6, nm: 1060, nmFrom: 1100, nmTo: 1700,
    kw: 191, kwAt: 2200, redline: 2600 }),
  redline: 2600, upshiftRpm: 2300, downshiftRpm: 1300, idleRpm: 650,
  gears: [7.82, 6.38, 4.03, 3.29, 2.5, 2.04, 1.53, 1.25, 1.0, 0.815], finalDrive: 7.22,
  dragC: dragOf(0.75, 7.0), susF: 1.1, susZ: 0.5,
  // army green, the cab roof and the tilt the second colour
  paint: '#5d6b3f', trim: '#7f8a55', glass: '#2a2f38', rim: '#3a3d44',
};

// Mercedes-Benz Unimog U 1300 L (type 435, 1975-: en.wikipedia.org/wiki/Unimog_435; the portal
// axle's ratios from pirate4x4.com Unimog threads, enthusiast posts: not a Mercedes document): the
// OM 353 5,675 cc naturally aspirated diesel six under the cab (Wikipedia's OM 353.959; 97 x 128
// mm), 96 kW (131 PS), 363 Nm; the 8-speed synchromesh manual; rear drive with selectable 4WD and
// lockable differentials (drive 0.5 here); axle 3.143 and portal hubs 2.077 = 6.527; the long
// wheelbase 3,850 (the L/37); 2.3 wide, 5.5-6.1 long, 2.875 high; 4.5-5.5 t; 80-110 km/h by gearbox
// and axle. EST (no page gave them): the engine's rpm (96 kW at 2,800 governed, torque at 1,800),
// the 8 ratios (a geometric progression with the top set for ~85 km/h at 2,800), the tyre 12.5 R20
// (one forum post: 0.556 m rolling radius), 5,000 kg, 5.9 m long, 48 / 52, the track 1.65, Cd 0.8
// x 5.0 m^2, the springs; no ABS. Not in the UK traffic. Unimogs won the 1982 Paris-Dakar's truck
// class and a U 1300 pair the 1985 Dakar (Mercedes-Benz Trucks history pages, snippets only): the
// upgrade target, later.
const UNIMUG: RosterRow = {
  id: 'mershady-unimug', name: 'Mershady Unimug U1300 L', kind: 'unimug', cls: 'road',
  rimIn: 20,   // its real rim, inches (what tyres fit)
  cg: 1.15, rideH: 0.44, cyl: 6,
  aids: { abs: false, tcs: false },
  mass: 5000, lf: 1.85, lr: 2.0, len: 5.9, wid: 2.3, trackWidth: 1.65,
  tyreWidth: 0.318, wheelR: tyreR(318, 95, 20),
  drive: 0.5, brakeBiasF: 0.5, caF: 220000, caR: 260000, mu: 0.9,
  curve: realCurve({ idle: 700, low: 0.6, nm: 363, nmFrom: 1400, nmTo: 2200,
    kw: 96, kwAt: 2800, redline: 3000 }),
  redline: 3000, upshiftRpm: 2700, downshiftRpm: 1500, idleRpm: 700,
  gears: [7.0, 5.2, 3.9, 2.9, 2.15, 1.6, 1.3, 1.06], finalDrive: 6.527,
  dragC: dragOf(0.8, 5.0), susF: 1.0, susZ: 0.55,
  // Unimog green, the cab roof and the bed's tilt the second colour
  paint: '#3f6b3a', trim: '#7f8a55', glass: '#2a2f38', rim: '#3a3d44',
};

/** One batch-7 car: its row, its switch, its UK licensed count and the generic car it comes off. */
interface Batch7Car { row: RosterRow; isOn: boolean; licensed: number; from: string }

// the licensed counts (UK; none for the two trucks, not road traffic). Where a page gave a
// number: the Range Rover Classic 1,683 licensed (theclassicvaluer.com, 2022, the whole Classic,
// unconfirmed), the Countryman Cooper S ALL4 3,823 (howrareismycar.co.uk). EST, no model-level
// count found (DfT VEH0120 was not available offline): the Hylux 2.8 Double Cab 20,000 (a common
// pickup; the Hilux alone is far larger), the Discoverer 300Tdi 3,000 (the whole Discovery
// nameplate is 279,477 taxed: the 1994-98 share EST), the Patroll Y61 400 (all Patrols: 634
// licensed, howrareismycar 2025 Q4; the Y61 diesels most of them), the 405 Mi16 150 and the ZX 16V
// 120 (whole-model 217 and 230 still on the road: the sporting versions a small share).
const CARS: Batch7Car[] = [
  { row: HYLUX, isOn: FIX.hylux, licensed: 20000, from: 'estate-4x4' },
  { row: RRCLASSIC, isOn: FIX.rrclassic, licensed: 1683, from: 'estate-4x4' },
  { row: DISCOVERER, isOn: FIX.discoverer, licensed: 3000, from: 'estate-4x4' },
  { row: PATROLL, isOn: FIX.patroll, licensed: 400, from: 'estate-4x4' },
  { row: P405MI16, isOn: FIX.p405, licensed: 150, from: 'saloon-rwd' },
  { row: ZX16V, isOn: FIX.zx16v, licensed: 120, from: 'hatch-rwd' },
  { row: COUNTRYMAN, isOn: FIX.countryman, licensed: 3823, from: 'estate-4x4' },
  { row: KAMASS, isOn: FIX.kamass, licensed: 0, from: 'none' },
  { row: UNIMUG, isOn: FIX.unimug, licensed: 0, from: 'none' },
];

/** Car batch 7's rows that are switched on (newcars.ts NEW_CARS takes them). */
export const BATCH7_CARS: RosterRow[] = CARS.filter((car) => car.isOn).map((car) => car.row);

/** Batch 7's traffic weights (ai/trafficCtx.ts VEH), each off its generic car's. */
export const BATCH7_TRAFFIC: { carId: string; weight: number; from: string }[] = CARS
  .filter((car) => car.isOn && car.licensed > 0)
  .map((car) => ({ carId: car.row.id, weight: car.licensed * SHARE_PER_CAR, from: car.from }));

/**
 * The traffic weight batch 7 takes off a generic car.
 * @param genericId the generic car's roster id
 * @returns the weight
 */
export const batch7Share = (genericId: string): number => BATCH7_TRAFFIC
  .filter((car) => car.from === genericId).reduce((sum, car) => sum + car.weight, 0);
