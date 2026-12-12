// CAR BATCH 13's nine cars' data (scratch; read by _addcars13.mjs). front = the share of the weight
// on the front axle (lr = front x wheelbase). A pair's `rally` object overrides the road car's
// fields for the rally row (same id: one car, its rally spec reached by levels).
const TWO = 'TWO', FOUR = 'FOUR';
export { TWO, FOUR };
const GEARS_RALLY = [2.85, 2.06, 1.62, 1.33, 1.13];
const RALLY_BASE = {
  cls: 'rally', cyl: 4, layout: 'inline', tyre: [205, 65, 15], drive: 0.45, bias: 0.62, caF: 110000,
  caR: 112000, mu: 1.43, cg: 0.5, rideH: 0.17, aids: 'abs: false, tcs: false', front: 0.58,
  red: [7000, 6700, 4000, 1500], gears: GEARS_RALLY, final: 3.8, cd: [0.42, 2.0], sus: [1.15, 0.44],
};
export const CARS = [
  { id: 'seat-leeon', kind: 'leeon', sw: 'leeon', name: 'Seat Leeon 2.0 TSI', cls: 'road', cyl: 4,
    layout: 'inline', engine: 'front', mount: 'trans', doors: FOUR, stock: '[7, 3, 4, 4, 8]',
    eng: "[2.0, 'turbo']", third: '#b87333', tyre: [225, 40, 18], mass: 1320, wb: 2.631,
    front: 0.62, len: 4.271, wid: 1.816, track: 1.536, trackR: 1.51, drive: 1.0, bias: 0.65,
    cg: 0.53, rideH: 0.12, aids: 'abs: true, tcs: true', mu: 1.3,
    curve: 'idle: 800, low: 0.6, nm: 350, nmFrom: 1700, nmTo: 5800,\n    kw: 213, kwAt: 6100, redline: 6800',
    red: [6800, 6500, 3000, 800], gears: [3.62, 1.95, 1.27, 0.96, 0.78, 0.65], cd: [0.32, 2.2],
    sus: [1.5, 0.38], colours: ['#b9bdc4', '#16181d', '#2a2f38', '#c9ccd4'],
    used: '{ used: 15000 }', roll: '{ round: 0.5, side: 0.5 }', wake: 0.5,
    turbo: '{ spoolS: 0.5, naShare: 0.6 }',
    profile: '[[0, 0.62], [0.02, 0.95], [0.1, 1.3], [0.2, 1.43], [0.52, 1.435], [0.66, 1.0], [0.95, 0.78], [1, 0.55]]',
    pglass: '[0.07, 0.7]', pwaist: 0.92, spot: '[0.38, 2]',
    smoke: '{ pipes: [[-0.5, -0.3], [-0.5, 0.3]] }', top: 250, zero: 5.9,
    from: 'hatch-fwd', licensed: 197211, limiter: 250,
    real: 'SEAT Leon Cupra 290 2.0 TSI (5F, 2015-16, 6MT, FWD)',
    realNote: 'auto-data.net / Wikipedia: 213 kW (290 PS) at 5,900-6,400, 350 Nm at 1,700-5,800, 4,271 x 1,816, wheelbase 2,631, 250 km/h limited, 0-100 5.9 s (the maker\'s claim); kerb weight EST',
    comment: `// SEAT Leon Cupra 290 (5F, 2015-16, six-speed manual, FWD; auto-data.net Leon III Cupra 2.0 TSI
// 290hp, en.wikipedia.org/wiki/SEAT_Le%C3%B3n): the 1,984 cc EA888 turbo four across the nose, 213
// kW (290 PS) at 5,900-6,400 (6,100 taken) and 350 Nm at 1,700-5,800; 4,271 x 1,816 (1,975 with the
// mirrors) x 1,435 mm, wheelbase 2,631, track 1,536 / 1,510; 225/40 R18; 250 km/h limited, 0-100
// 5.9 s (the maker's claims). EST (no page had them): a kerb weight of 1,320 kg with 62 / 38,
// the 6,800 limit, the ratios (3.62 / 1.95 / 1.27 / 0.96 / 0.78 / 0.65) and the final drive (set
// for 250 km/h), Cd 0.32 x 2.2 m^2, the CG, the springs, ESP fitted. The page's 300 PS car is
// not this one.` },
  { id: 'hiyundai-i30n', kind: 'i30n', sw: 'i30n', name: 'Hiyundai i30 N Fastback', cls: 'road',
    cyl: 4, layout: 'inline', engine: 'front', mount: 'trans', doors: FOUR,
    stock: '[6, 3, 4, 4, 8]', eng: "[2.0, 'turbo']", third: '#c8102e', tyre: [235, 35, 19],
    mass: 1480, wb: 2.65, front: 0.62, len: 4.455, wid: 1.795, track: 1.573, trackR: 1.564,
    drive: 1.0, bias: 0.65, cg: 0.52, rideH: 0.12, aids: 'abs: true, tcs: true', mu: 1.3,
    curve: 'idle: 800, low: 0.6, nm: 353, nmFrom: 1500, nmTo: 4700,\n    kw: 202, kwAt: 6000, redline: 6500',
    red: [6500, 6200, 3000, 800], gears: [3.615, 1.95, 1.36, 1.05, 0.86, 0.69], cd: [0.3, 2.2],
    sus: [1.5, 0.38], colours: ['#2b6cb8', '#16181d', '#2a2f38', '#2a2d34'],
    used: '{ used: 17000 }', roll: '{ round: 0.5, side: 0.5 }', wake: 0.5,
    turbo: '{ spoolS: 0.5, naShare: 0.6 }',
    profile: '[[0, 0.62], [0.02, 0.95], [0.1, 1.15], [0.24, 1.36], [0.5, 1.418], [0.66, 1.0], [0.95, 0.78], [1, 0.55]]',
    pglass: '[0.06, 0.72]', pwaist: 0.92, spot: '[0.38, 2]',
    smoke: '{ pipes: [[-0.5, -0.3], [-0.5, 0.3]] }', top: 250, zero: 6.1,
    from: 'hatch-fwd', licensed: 107194,
    real: 'Hyundai i30 Fastback N Performance 2.0 T-GDi (PD, 2018-, 6MT, FWD)',
    realNote: 'Wikipedia: 202 kW (275 PS) at 6,000, 353 Nm at 1,500-4,700, 4,455 x 1,795, wheelbase 2,650, 250 km/h, 0-100 6.1 s; kerb weight and track EST',
    comment: `// Hyundai i30 Fastback N Performance (PD, 2018-, six-speed manual, FWD, the Fastback because it
// is the body that raced in the BTCC; en.wikipedia.org/wiki/Hyundai_i30_N, auto-data.net i30 III N
// Performance 275hp 30086 and Fastback 34461): the 1,999 cc turbo four across the nose, 202 kW (275
// PS) at 6,000 and 353 Nm at 1,500-4,700; 4,455 x 1,795 x 1,418 mm, wheelbase 2,650; 250 km/h,
// 0-100 6.1 s. The kerb weight (1,441-1,520 kg across the Fastback; auto-data) and the 1,573 / 1,564
// track (a Hyundai sheet seen only as a search snippet) are not from a full page. EST: a kerb weight
// of 1,480 kg with 62 / 38, the 235/35 R19 of the Performance pack, the 6,500 limit, the ratios
// (3.615 / 1.95 / 1.36 / 1.05 / 0.86 / 0.69) and the final drive (set for 250 km/h), Cd 0.30 x 2.2
// m^2, the CG, the springs, ESP fitted; the e-LSD is not modelled.` },
  { id: 'mershady-amggt', kind: 'amggt', sw: 'amggt', name: 'Mershady-AMG GT S', cls: 'road',
    cyl: 8, layout: 'v', engine: 'front', mount: 'long', doors: TWO, stock: '[7, 4, 5, 5, 8]',
    eng: "[4.0, 'turbo']", third: '#16181d', tyre: [265, 35, 19], mass: 1600, wb: 2.63,
    front: 0.47, len: 4.546, wid: 1.939, track: 1.68, trackR: 1.651, drive: 0.0, bias: 0.6,
    cg: 0.45, rideH: 0.1, aids: 'abs: true, tcs: true', mu: 1.35,
    curve: 'idle: 900, low: 0.5, nm: 650, nmFrom: 1750, nmTo: 4750,\n    kw: 375, kwAt: 6250, redline: 7000',
    red: [7000, 6700, 3500, 900], gears: [3.4, 2.19, 1.63, 1.29, 1.03, 0.84, 0.63],
    cd: [0.36, 1.95], sus: [1.9, 0.32], colours: ['#8a9099', '#16181d', '#2a2f38', '#2a2d34'],
    look: { wF: 0.265, wR: 0.295, dia: 0.668, rim: 0.483 },
    used: "{ used: 75000, parts: 'dear' }", roll: '{ round: 0.5, side: 0.45 }', wake: 0.45,
    turbo: '{ spoolS: 0.35, naShare: 0.6 }',
    profile: '[[0, 0.6], [0.03, 0.95], [0.1, 1.08], [0.22, 1.2], [0.38, 1.288], [0.5, 1.25], [0.6, 1.0], [0.8, 0.82], [0.97, 0.7], [1, 0.55]]',
    pglass: '[0.2, 0.62]', pwaist: 0.86, spot: '[0.4, 2]',
    smoke: '{ pipes: [[-0.5, -0.1], [-0.5, 0.1]] }', top: 310, zero: 3.8,
    from: 'lambo-awd', licensed: 183,
    real: 'Mercedes-AMG GT S (C190, 2015-, 4.0 V8 biturbo, 7DCT, RWD)',
    realNote: 'Wikipedia: 375 kW (510 PS) at 6,250, 650 Nm at 1,750-4,750, kerb weight 1,554-1,645 kg across the range, 4,546 x 1,939 x 1,288, wheelbase 2,630, 310 km/h, 0-100 3.8 s; the weight (1,600) EST within that range',
    comment: `// Mercedes-AMG GT S (C190, 2015-, seven-speed dual-clutch, RWD; en.wikipedia.org/wiki/Mercedes-AMG_GT,
// auto-data.net GT S): the 3,982 cc V8 biturbo ahead of the cabin, 375 kW (510 PS) at 6,250 and
// 650 Nm at 1,750-4,750; kerb weight 1,554-1,645 kg across the range (the variant not given: 1,600
// taken, EST); 4,546 x 1,939 x 1,288 mm, wheelbase 2,630, track 1,680 / 1,651; 265/35 R19 front,
// 295/30 R20 rear (the 19-inch size taken, the rear drawn wider); 310 km/h, 0-100 3.8 s; the
// gear ratios 3.40 / 2.19 / 1.63 / 1.29 / 1.03 / 0.84 / 0.63 (MBUSA 2018 sheet, seen as a
// search snippet only). EST: the 47 / 53 weight split, the 7,000 limit, the final drive (set for
// 310 km/h), Cd 0.36 x 1.95 m^2, the CG, the grip, the springs, ABS and ESP fitted. The GT3 car
// has another engine (a 6.2 NA): not this row.` },
  { id: 'aston-vantage', kind: 'vantage', sw: 'vantage', name: 'Aston Martyr Vantage', cls: 'road',
    cyl: 8, layout: 'v', engine: 'front', mount: 'long', doors: TWO, stock: '[7, 4, 5, 5, 8]',
    eng: "[4.0, 'turbo']", third: '#16181d', tyre: [255, 40, 20], mass: 1630, wb: 2.704,
    front: 0.49, len: 4.465, wid: 1.942, track: 1.66, trackR: 1.62, drive: 0.0, bias: 0.6,
    cg: 0.45, rideH: 0.1, aids: 'abs: true, tcs: true', mu: 1.35,
    curve: 'idle: 900, low: 0.5, nm: 685, nmFrom: 2000, nmTo: 5000,\n    kw: 375, kwAt: 6000, redline: 7000',
    red: [7000, 6700, 3500, 900], gears: [4.696, 3.13, 2.104, 1.667, 1.285, 1.0, 0.839, 0.667],
    final: 2.93, cd: [0.34, 2.0], sus: [1.9, 0.32],
    colours: ['#2d5a3d', '#16181d', '#2a2f38', '#c9ccd4'],
    look: { wF: 0.255, wR: 0.295, dia: 0.712, rim: 0.508 },
    used: "{ used: 85000, parts: 'dear' }", roll: '{ round: 0.5, side: 0.45 }', wake: 0.45,
    turbo: '{ spoolS: 0.35, naShare: 0.6 }',
    profile: '[[0, 0.6], [0.03, 0.92], [0.1, 1.05], [0.22, 1.18], [0.4, 1.272], [0.52, 1.24], [0.62, 0.98], [0.8, 0.8], [0.97, 0.66], [1, 0.52]]',
    pglass: '[0.2, 0.62]', pwaist: 0.86, spot: '[0.4, 2]',
    smoke: '{ pipes: [[-0.5, -0.12], [-0.5, 0.12]] }', top: 314, zero: 3.6,
    from: 'lambo-awd', licensed: 6879,
    real: 'Aston Martin Vantage (2018-, 4.0 V8 biturbo, 8AT, RWD)',
    realNote: 'Wikipedia / ultimatespecs.com: 375 kW (510 PS) at 6,000, 685 Nm at 2,000-5,000, kerb 1,630 kg (1,530 dry), 4,465 x 1,942 x 1,272, wheelbase 2,704, 314 km/h, 0-100 3.6 s; final 2.93',
    comment: `// Aston Martin Vantage (2018-, ZF eight-speed automatic, RWD with an electronic diff;
// en.wikipedia.org/wiki/Aston_Martin_Vantage_(2018), ultimatespecs.com Vantage 2019): the AMG 3,982
// cc V8 biturbo ahead of the cabin, 375 kW (510 PS) at 6,000 and 685 Nm at 2,000-5,000; 1,630 kg
// kerb (1,530 dry; the kerb taken, as the AMG GT's); 4,465 x 1,942 x 1,272 mm, wheelbase 2,704;
// 255/40 R20 front, 295/35 R20 rear; the final drive 2.93; 314 km/h, 0-100 3.6 s. EST (not on the
// pages): the 49 / 51 weight split, the track (1.66 / 1.62), the 7,000 limit, the ratios (the ZF
// 8HP's usual set, 4.696 down to 0.667), Cd 0.34 x 2.0 m^2, the CG, the grip, the springs, ABS and
// ESP fitted. The GT3 car (a 535 hp race build) is not this row.` },
  { id: 'maclaren-720s', kind: 's720', sw: 's720', name: 'MacLaren 720S', cls: 'road', cyl: 8,
    layout: 'v', engine: 'mid', mount: 'long', doors: TWO, stock: '[9, 6, 6, 6, 8]',
    eng: "[4.0, 'turbo']", third: '#16181d', tyre: [245, 35, 19], mass: 1419, wb: 2.67,
    front: 0.42, len: 4.544, wid: 1.93, track: 1.64, trackR: 1.6, drive: 0.0, bias: 0.58,
    cg: 0.4, rideH: 0.09, aids: 'abs: true, tcs: true', mu: 1.4,
    curve: 'idle: 1000, low: 0.45, nm: 770, nmFrom: 5000, nmTo: 6500,\n    kw: 530, kwAt: 7500, redline: 8000',
    red: [8000, 7700, 4500, 1000], gears: [3.9, 2.55, 1.85, 1.4, 1.1, 0.88, 0.7],
    cd: [0.33, 1.9], sus: [1.9, 0.32], colours: ['#e8731a', '#16181d', '#2a2f38', '#2a2d34'],
    look: { wF: 0.245, wR: 0.305, dia: 0.657, rim: 0.483 },
    used: "{ used: 150000, parts: 'dear' }", roll: '{ round: 0.6, side: 0.4 }', wake: 0.4,
    turbo: '{ spoolS: 0.3, naShare: 0.6 }',
    profile: '[[0, 0.55], [0.04, 0.9], [0.2, 0.98], [0.34, 1.1], [0.5, 1.196], [0.64, 0.95], [0.85, 0.7], [1, 0.45]]',
    pglass: '[0.3, 0.66]', pwaist: 0.78, spot: '[0.5, 2]',
    smoke: '{ pipes: [[-0.5, -0.1], [-0.5, 0.1]] }', top: 341, zero: 2.9,
    from: 'lambo-awd', licensed: 520,
    real: 'McLaren 720S (2017-, 4.0 V8 biturbo, 7DCT, RWD)',
    realNote: 'Wikipedia: 530 kW (720 PS) at 7,500, 770 Nm at 5,500, 1,419 kg, 4,544 x 2,161 with mirrors x 1,196, wheelbase 2,670, 341 km/h, 0-100 ~2.9 s; width without mirrors, track, tyres, ratios EST',
    comment: `// McLaren 720S (2017-, seven-speed dual-clutch, RWD; en.wikipedia.org/wiki/McLaren_720S): the
// 3,994 cc M840T V8 biturbo behind the seats, 530 kW (720 PS) at 7,500 and 770 Nm at 5,500; 1,419
// kg (the page does not say which); 4,544 x 1,196 mm (2,161 wide WITH the mirrors), wheelbase
// 2,670; 341 km/h, 0-100 ~2.9 s. EST (the page gave none): the 1.93 width without mirrors (the
// maker's figure, not on the page), the 1.64 / 1.60 track, 245/35 R19 front and 305/30 R20 rear
// (from memory), the torque's band (5,000-6,500), the 8,000 limit, the ratios and the final drive
// (set for 341 km/h), the 42 / 58 split, Cd 0.33 x 1.9 m^2, the CG, the grip, the springs, ABS and
// ESP fitted. At 373 kW/t it is above the Supercar class's 289 top: kept in it, no class made.` },
  { id: 'mershady-190e', kind: 'w190', sw: 'w190evo2', name: 'Mershady 190E 2.5-16 Evo II',
    cls: 'road', cyl: 4, layout: 'inline', engine: 'front', mount: 'long', doors: FOUR,
    stock: '[5, 4, 5, 4, 7]', eng: "[2.5, 'na']", third: '#16181d', tyre: [245, 40, 17],
    mass: 1340, wb: 2.664, front: 0.55, len: 4.54, wid: 1.72, track: 1.43, drive: 0.0, bias: 0.62,
    cg: 0.5, rideH: 0.11, aids: 'abs: false, tcs: false', mu: 1.25,
    curve: 'idle: 900, low: 0.6, nm: 245, nmFrom: 4500, nmTo: 5500,\n    kw: 173, kwAt: 7200, redline: 7700',
    red: [7700, 7400, 4000, 900], gears: [4.08, 2.52, 1.77, 1.26, 1.0], final: 3.46,
    cd: [0.29, 1.95], sus: [1.7, 0.34], colours: ['#1b1f2a', '#16181d', '#2a2f38', '#2a2d34'],
    used: "{ used: 120000, parts: 'dear' }", roll: '{ round: 0.5, side: 0.5 }', wake: 0.5,
    profile: '[[0, 0.8], [0.03, 1.02], [0.1, 1.08], [0.22, 1.16], [0.34, 1.33], [0.56, 1.342], [0.66, 1.05], [0.9, 0.85], [1, 0.62]]',
    pglass: '[0.22, 0.68]', pwaist: 0.93, spot: '[0.38, 2]',
    smoke: '{ pipes: [[-0.5, 0.3]] }', top: 250, zero: 7.1,
    from: 'saloon-rwd', licensed: 47,
    real: 'Mercedes-Benz 190 E 2.5-16 Evolution II (W201, 1990, 5MT, RWD)',
    realNote: 'mb190e16v.com / ultimatespecs.com: 173 kW (235 PS) at 7,200, 245 Nm at 5,000, 1,340 kg, 4,540 x 1,720 x 1,342, wheelbase 2,664, ratios 4.08 / 2.52 / 1.77 / 1.26 / 1.00 final 3.46, 250 km/h, 0-100 7.1 s',
    comment: `// Mercedes-Benz 190 E 2.5-16 Evolution II (W201, 1990, 502 built, five-speed manual, RWD; sold
// already modified: the Evo II's body kit and wing, 17-inch wheels; mb190e16v.com/technics,
// ultimatespecs.com 190 E 2.5-16 Evolution II, en.wikipedia.org/wiki/Mercedes-Benz_W201): the 2,463
// cc 16-valve four, 173 kW (235 PS) at 7,200, 245 Nm at 5,000, a 7,700 limit; 1,340 kg; 4,540 x
// 1,720 x 1,342 mm, wheelbase 2,664; 245/40 ZR17; ratios 4.08 / 2.52 / 1.77 / 1.26 / 1.00 and the
// final drive 3.46; 250 km/h, 0-100 7.1 s; Cd 0.29. EST (not on the pages): the track (1.43),
// the torque's band, the 55 / 45 split, the 1.95 m^2, the CG and the springs; ABS was an option
// only: none here, no traction control. Its UK traffic count is the base 2.5-16's (47 licensed,
// 2022: the Evo II's own is 0-2).` },
  { id: 'renolt-cinqt2', kind: 'cinqt2', sw: 'cinq2', name: 'Renolt Cinq Turbo 2', cls: 'road',
    cyl: 4, layout: 'inline', engine: 'mid', mount: 'long', doors: TWO, stock: '[5, 4, 5, 4, 7]',
    eng: "[1.4, 'turbo']", third: '#c8102e', tyre: [195, 55, 13], mass: 970, wb: 2.43,
    front: 0.37, len: 3.66, wid: 1.75, track: 1.42, trackR: 1.5, drive: 0.0, bias: 0.6,
    cg: 0.45, rideH: 0.12, aids: 'abs: false, tcs: false', mu: 1.1,
    curve: 'idle: 900, low: 0.4, nm: 220, nmFrom: 3250, nmTo: 4500,\n    kw: 118, kwAt: 6000, redline: 6500',
    red: [6500, 6200, 3500, 900], gears: [3.82, 2.23, 1.48, 1.03, 0.79],
    cd: [0.38, 1.75], sus: [1.4, 0.38], colours: ['#9aa0a8', '#16181d', '#2a2f38', '#c9ccd4'],
    look: { wF: 0.195, wR: 0.225, dia: 0.545, rim: 0.33 },
    used: "{ used: 90000, parts: 'dear' }", roll: '{ round: 0.5, side: 0.55 }', wake: 0.45,
    turbo: '{ spoolS: 0.7, naShare: 0.45 }',
    profile: '[[0, 0.62], [0.03, 0.95], [0.12, 1.15], [0.3, 1.3], [0.55, 1.32], [0.68, 1.0], [0.95, 0.78], [1, 0.55]]',
    pglass: '[0.08, 0.68]', pwaist: 0.9, spot: '[0.38, 2]',
    smoke: '{ pipes: [[-0.5, 0.3]] }', top: 200, zero: 7.0,
    from: 'hatch-rwd', licensed: 20,
    real: 'Renault 5 Turbo 2 (1983-86, 1.4 turbo, 5MT, mid-engined RWD)',
    realNote: 'Wikipedia / ultimatespecs.com / autozine.org: 118 kW (160 PS) at 6,000, 220 Nm at 3,250, 970 kg, 3,660 x 1,750 x 1,320, wheelbase 2,430, 200-203 km/h, 0-100 6.9-7.7 s (7.0 taken); its UK count EST',
    comment: `// Renault 5 Turbo 2 (1983-86, 3,167 built, five-speed manual, the engine behind the driver, RWD;
// sold already modified: the Turbo's own body and arches; en.wikipedia.org/wiki/Renault_5_Turbo,
// ultimatespecs.com Renault 5 Turbo 2, autozine.org R5_Turbo): the 1,397 cc Cleon-Fonte four with a
// Garrett T3 turbo, 118 kW (160 PS) at 6,000, 220 Nm at 3,250; 970 kg (Encycarpedia 1,050); 3,660 x
// 1,750 x 1,320 mm, wheelbase 2,430; 195/55 R13 front, 225/55 R14 rear (ultimatespecs; autozine
// gives 190/55 HR 340 and 220/55 VR 365 TRX); 200-203 km/h, 0-100 6.9-7.7 s (7.0 taken). EST (no
// page had them): the track (1.42 / 1.50, the rear arches 11 cm wider each side per autozine),
// the 4,500 end of the torque's band, the 6,500 limit, the ratios (3.82 / 2.23 / 1.48 / 1.03 /
// 0.79) and the final drive (set for 200 km/h), the 37 / 63 split, Cd 0.38 x 1.75 m^2, the CG
// and the springs; no ABS. Its UK traffic count is an EST of 20 (no page had the Turbo 2's).` },
  // THE PAIRS: the road car (what the roster holds) and its rally row (`rally`), one id
  { id: 'hiyundai-i20n', kind: 'i20n', sw: 'i20n', name: 'Hiyundai i20 N', cls: 'road', cyl: 4,
    layout: 'inline', engine: 'front', mount: 'trans', doors: FOUR, stock: '[7, 7, 8, 8, 8]',
    roadStock: '[5, 3, 4, 4, 8]', eng: "[1.6, 'turbo']", third: '#16181d', tyre: [215, 40, 18],
    mass: 1213, wb: 2.58, front: 0.62, len: 4.075, wid: 1.775, track: 1.544, trackR: 1.541,
    drive: 1.0, bias: 0.64, cg: 0.53, rideH: 0.12, aids: 'abs: true, tcs: true', mu: 1.25,
    curve: 'idle: 800, low: 0.6, nm: 275, nmFrom: 1750, nmTo: 4500,\n    kw: 150, kwAt: 5750, redline: 6500',
    red: [6500, 6200, 2800, 800], gears: [3.62, 1.95, 1.3, 0.98, 0.84, 0.74], final: 3.941,
    cd: [0.32, 2.1], sus: [1.5, 0.38], colours: ['#2b6cb8', '#2b6cb8', '#2a2f38', '#c9ccd4'],
    used: '{ used: 20000 }', roll: '{ round: 0.5, side: 0.65 }', wake: 0.55,
    turbo: '{ spoolS: 0.4, naShare: 0.55, antiLag: true }',
    profile: '[[0, 0.62], [0.02, 1.0], [0.08, 1.34], [0.16, 1.42], [0.5, 1.44], [0.63, 0.95], [0.95, 0.76], [1, 0.5]]',
    pglass: '[0.07, 0.65]', pwaist: 0.93, spot: '[0.38, 2]',
    smoke: '{ pipes: [[-0.5, 0.3]] }', top: 229, zero: 6.7,
    from: 'hatch-fwd', licensed: 140688, roadTyre: [215, 40, 18],
    real: 'Hyundai i20 N (BC3, 2021-, 1.6 T-GDi, 6MT, FWD); rally: i20 N Rally2 (2021-, 5-speed sequential, 4WD)',
    realNote: 'road: auto-data.net / carexpert.com.au / carsales.com.au: 150 kW (204 PS) at 5,500-6,000, 275 Nm at 1,750-4,500, 1,213 kg, 4,075 x 1,775 x 1,440, wheelbase 2,580, final 3.941, 229 km/h, 0-100 6.7 s; Rally2: ultimatecarpage.com 216 kW at 5,000, 420 Nm at 4,000, 1,230 kg',
    rally: { ...RALLY_BASE, name: 'Hiyundai i20 N Rally2', rimIn: 15, mass: 1230, wb: 2.56,
      len: 4.04, wid: 1.82, track: 1.6,
      curve: 'idle: 1500, low: 0.55, nm: 420, nmFrom: 3500, nmTo: 4750,\n    kw: 216, kwAt: 5000, redline: 7000',
      colours: ['#f0f0ea', '#1b3f9a', '#2a2f38', '#f0f0ea'], third: '#c8102e', cyl: 4,
      realNote: 'ultimatecarpage.com spec 8068', topKph: 200, used: '{ used: 180000 }' },
    comment: `// Hyundai i20 N (BC3, 2021-, six-speed manual, FWD; auto-data.net i20 III N 1.6 T-GDi 204hp,
// carexpert.com.au, carsales.com.au): the 1,598 cc turbo four across the nose, 150 kW (204 PS) at
// 5,500-6,000 (5,750 taken) and 275 Nm at 1,750-4,500; 1,213 kg (1,190-1,220 across the sources);
// 4,075 x 1,775 x 1,440 mm, wheelbase 2,580, track 1,544 / 1,541; 215/40 R18; the final drive
// 3.941; 229 km/h, 0-100 6.7 s. EST (the pages' ratios were not found): the ratios (3.62 / 1.95 /
// 1.30 / 0.98 / 0.84 / 0.74), the 6,500 limit, the 62 / 38 split, Cd 0.32 x 2.1 m^2, the CG, the
// springs, ESP fitted; the LSD is not modelled. The rally build is its Rally2 row (newcars18.ts).`,
    rallyComment: `// Hyundai i20 N Rally2 (2021-; ultimatecarpage.com spec 8068, en.wikipedia.org/wiki/Hyundai_i20_N_Rally2):
// the 1.6 turbo four on its 32 mm restrictor, 216 kW (290 bhp) at 5,000 (Hyundai's own sheet, seen
// only as a search snippet, says 300 hp: the page's figure taken) and 420 Nm at 4,000, a 5-speed
// sequential, four-wheel drive, 1,230 kg (the class minimum; Wikipedia 1,210), 4,040 x 1,820 mm,
// wheelbase 2,560. The pages' 1,810 mm "track" equals the body width: not a wheel-centre track,
// so 1.60 is used (EST, the Flabia's). EST: the 7,000 limit, the torque's band, the ratios and the
// final drive (the Flabia's set, for ~200 km/h), 205/65 R15 gravel tyres (the page gave only the
// 8x18 tarmac wheel), Cd 0.42 x 2.0 m^2, 58 / 42, the CG, the turbo's spool and anti-lag
// (physics/turbo.ts), the grip and springs; no aids. The drive 0.45 as the Flabia's (a fixed split
// rides a little rear-ward under power: EST).` },
  { id: 'citrone-see3', kind: 'see3', sw: 'see3', name: 'Citrone See3 1.2', cls: 'road', cyl: 4,
    layout: 'inline', engine: 'front', mount: 'trans', doors: FOUR, stock: '[7, 7, 8, 8, 8]',
    roadStock: '[4, 3, 3, 3, 8]', eng: "[1.6, 'turbo']", third: '#16181d', tyre: [195, 55, 16],
    mass: 1088, wb: 2.539, front: 0.6, len: 3.996, wid: 1.749, track: 1.477, trackR: 1.476,
    drive: 1.0, bias: 0.66, cg: 0.54, rideH: 0.15, aids: 'abs: true, tcs: true', mu: 1.05,
    curve: 'idle: 800, low: 0.5, nm: 205, nmFrom: 1750, nmTo: 3500,\n    kw: 81, kwAt: 5500, redline: 6000',
    red: [6000, 5700, 2500, 800], gears: [3.77, 1.96, 1.28, 0.97, 0.78, 0.64],
    cd: [0.33, 2.1], sus: [1.5, 0.4], colours: ['#3c6fa8', '#3c6fa8', '#2a2f38', '#c9ccd4'],
    used: '{ used: 8000 }', roll: '{ round: 0.5, side: 0.65 }', wake: 0.55,
    turbo: '{ spoolS: 0.4, naShare: 0.55, antiLag: true }',
    profile: '[[0, 0.6], [0.02, 1.02], [0.06, 1.38], [0.12, 1.46], [0.55, 1.474], [0.68, 1.05], [0.95, 0.8], [1, 0.55]]',
    pglass: '[0.06, 0.7]', pwaist: 0.93, spot: '[0.38, 2]',
    smoke: '{ pipes: [[-0.5, 0.3]] }', top: 193, zero: 9.4,
    from: 'hatch-fwd', licensed: 259672,
    real: 'Citroen C3 III 1.2 PureTech 110 (2016-, 6MT, FWD); rally: C3 Rally2 (2021-, 5-speed sequential, 4WD)',
    realNote: 'road: auto-data.net C3 III 1.2 PureTech 110hp: 81 kW (110 PS) at 5,500, 205 Nm at 1,750, 1,085-1,090 kg, 3,996 x 1,749 x 1,474, wheelbase 2,539, 193 km/h, 0-100 9.4 s; Rally2: Wikipedia 210 kW, 1,230 kg, wheelbase 2,567, track 1,618',
    rally: { ...RALLY_BASE, name: 'Citrone See3 Rally2', rimIn: 15, mass: 1230, wb: 2.567,
      len: 3.996, wid: 1.82, track: 1.618,
      curve: 'idle: 1500, low: 0.55, nm: 420, nmFrom: 3500, nmTo: 4750,\n    kw: 210, kwAt: 5000, redline: 7000',
      colours: ['#f0f0ea', '#c8102e', '#2a2f38', '#f0f0ea'], third: '#16181d',
      realNote: 'Wikipedia Citroen C3 Rally2; stellantis press', topKph: 200, used: '{ used: 170000 }' },
    comment: `// Citroen C3 III 1.2 PureTech 110 (2016-, six-speed manual, FWD; auto-data.net C3 III phase I
// 2016 1.2 PureTech 110hp): the 1,199 cc turbo three across the nose, 110 PS = 81 kW at 5,500 and
// 205 Nm at 1,750 (the band's top end not given); 1,085-1,090 kg (1,088 taken); 3,996 x 1,749 x
// 1,474 mm, wheelbase 2,539, track 1,471-1,483 / 1,471-1,480; 193 km/h, 0-100 9.4 s. EST (not on
// the page): the 195/55 R16 tyres, the 3,500 end of the torque's band, the 6,000 limit, the
// ratios (the Flabia road car's 1.0 turbo set) and the final drive, the 60 / 40 split, Cd 0.33 x
// 2.1 m^2, the CG, the springs, ESP fitted. The Flabia's twin by the numbers (76 kW/t, 9.2 s).
// The rally build is its Rally2 row (newcars18.ts).`,
    rallyComment: `// Citroen C3 Rally2 (2021-; en.wikipedia.org/wiki/Citro%C3%ABn_C3_Rally2, Stellantis press
// "Citroen Racing", Race&Rally order form 09/2023): the 1,598 cc direct-injection turbo four on its
// 32 mm restrictor, 210 kW (282 bhp) at 5,000 and 420 Nm at 4,000, a SADEV five-speed sequential,
// four-wheel drive, 1,230 kg, 3,996 x 1,820 mm, wheelbase 2,567, axle track 1,618. EST (the pages
// gave none): the 7,000 limit, the torque's band, the ratios and the final drive (the Flabia's
// set, for ~200 km/h), 205/65 R15 gravel tyres, Cd 0.42 x 2.0 m^2, 58 / 42, the CG, the turbo's
// spool and anti-lag, the grip and springs; no aids. The drive 0.45 as the Flabia's.` },
];
