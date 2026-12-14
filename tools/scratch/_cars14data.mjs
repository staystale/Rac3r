// CAR BATCH 14's cars' data (scratch; read by _addcars14.mjs). front = the share of the weight on
// the front axle (lr = front x wheelbase). A pair's `rally` object overrides the road car's fields
// for the race row (same id: one car, its race spec reached by levels). `existing: true` = the
// road car is already in the roster (its row is not written, only the race row).
// Every figure marked EST is a guess; the rest is a maker's or a page's published figure.
const TWO = 'TWO', FOUR = 'FOUR';
export { TWO, FOUR };
const GEARS_RALLY = [2.85, 2.06, 1.62, 1.33, 1.13];
const RALLY_BASE = {
  cls: 'rally', cyl: 4, layout: 'inline', tyre: [205, 65, 15], drive: 1.0, bias: 0.62, caF: 110000,
  caR: 112000, mu: 1.43, cg: 0.5, rideH: 0.17, aids: 'abs: false, tcs: false', front: 0.62,
  red: [8200, 7900, 4800, 1200], gears: [3.0, 2.2, 1.75, 1.45, 1.22, 1.05], final: 4.6,
  cd: [0.36, 1.9], sus: [1.15, 0.44],
};
const RX_SIX = [2.6, 2.0, 1.62, 1.35, 1.15, 1.0];
export const CARS = [
  { id: 'kiya-pickanto', kind: 'pickanto', sw: 'pickanto', name: 'Kiya Pickanto 1.0', cls: 'road',
    cyl: 3, layout: 'inline', engine: 'front', mount: 'trans', doors: FOUR, stock: '[2, 3, 3, 3, 8]',
    eng: "[1.0, 'na']", third: '#16181d', tyre: [165, 60, 14], mass: 860, wb: 2.385, front: 0.62,
    len: 3.595, wid: 1.595, track: 1.4, drive: 1.0, bias: 0.68, cg: 0.55, rideH: 0.15,
    aids: 'abs: true, tcs: false', mu: 1.0,
    curve: 'idle: 800, low: 0.7, nm: 95, nmFrom: 3500, nmTo: 4500,\n    kw: 51, kwAt: 6200, redline: 6600',
    red: [6600, 6300, 2500, 800], gears: [3.55, 1.9, 1.19, 0.88, 0.71], cd: [0.33, 1.95],
    sus: [1.3, 0.4], colours: ['#c8102e', '#16181d', '#2a2f38', '#c9ccd4'],
    used: "{ used: 3500, parts: 'cheap' }", roll: '{ round: 0.55, side: 0.6 }', wake: 0.6,
    profile: '[[0, 0.6], [0.02, 1.0], [0.08, 1.35], [0.16, 1.46], [0.55, 1.48], [0.68, 1.05], [0.95, 0.8], [1, 0.55]]',
    pglass: '[0.06, 0.7]', pwaist: 0.93, spot: '[0.38, 2]',
    smoke: '{ pipes: [[-0.5, 0.3]] }', top: 161, zero: 14.3,
    from: 'hatch-fwd', licensed: 120000,
    real: 'Kia Picanto TA 1.0 (2011-17, 5MT, FWD)',
    realNote: 'maker / auto-data.net: 51 kW (69 PS) at 6,200, 95 Nm at 3,500, ~860 kg, 3,595 x 1,595, wheelbase 2,385, 161 km/h, 0-100 14.3 s; all EST (no page opened)',
    comment: `// Kia Picanto TA 1.0 (2011-17, five-door, five-speed manual, FWD; the maker's and auto-data.net's
// 1.0 MPI sheets, recalled and not reopened): the 998 cc three across the nose, 51 kW (69 PS) at
// 6,200 and 95 Nm at 3,500; about 860 kg; 3,595 x 1,595 mm, wheelbase 2,385; 161 km/h, 0-100 14.3
// s. EST (no page opened for any of it): every figure above to the page's rounding, the 62 / 38
// split, the 1.40 track, 165/60 R14, the 6,600 limit, the ratios (3.55 / 1.90 / 1.19 / 0.88 /
// 0.71) and the final drive (set for 161 km/h), Cd 0.33 x 1.95 m^2, the CG, the springs; ABS, no
// stability control on the base car. The learner car of the planned Test Centre. Its UK traffic
// count is an EST (120,000).` },
  { id: 'fyat-tiposw', kind: 'tiposw', sw: 'tiposw', name: 'Fyat Tipo SW', cls: 'road', cyl: 4,
    layout: 'inline', engine: 'front', mount: 'trans', doors: FOUR, stock: '[3, 3, 3, 3, 8]',
    eng: "[1.6, 'diesel']", third: '#16181d', tyre: [205, 55, 16], mass: 1345, wb: 2.638,
    front: 0.6, len: 4.571, wid: 1.792, track: 1.545, trackR: 1.548, drive: 1.0, bias: 0.68,
    cg: 0.55, rideH: 0.14, aids: 'abs: true, tcs: true', mu: 1.1,
    curve: 'idle: 850, low: 0.55, nm: 320, nmFrom: 1750, nmTo: 2500,\n    kw: 88, kwAt: 3750, redline: 4800',
    red: [4800, 4400, 1600, 850], gears: [3.909, 2.158, 1.345, 0.976, 0.755, 0.62],
    cd: [0.31, 2.2], sus: [1.5, 0.38], colours: ['#7c8087', '#16181d', '#2a2f38', '#c9ccd4'],
    used: '{ used: 9000 }', roll: '{ round: 0.35, side: 0.8 }', wake: 0.7,
    turbo: '{ spoolS: 0.6, naShare: 0.45 }',
    profile: '[[0, 0.7], [0.02, 1.0], [0.06, 1.35], [0.14, 1.5], [0.52, 1.514], [0.66, 1.05], [0.95, 0.8], [1, 0.55]]',
    pglass: '[0.04, 0.72]', pwaist: 0.93, spot: '[0.38, 2]',
    smoke: '{ pipes: [[-0.5, 0.3]] }', top: 200, zero: 10.3,
    from: 'estate-4x4', licensed: 14000,
    real: 'Fiat Tipo SW 1.6 MultiJet 120 (2016-, 6MT, FWD)',
    realNote: 'maker / auto-data.net: 88 kW (120 PS) at 3,750, 320 Nm at 1,750, 4,571 x 1,792, wheelbase 2,638, 200 km/h, 0-100 10.3 s; ~1,345 kg EST; the UK count EST',
    comment: `// Fiat Tipo Station Wagon 1.6 MultiJet 120 (2016-, six-speed manual, FWD; the maker's and
// auto-data.net's sheets, recalled and not reopened): the 1,598 cc diesel four across the nose,
// 88 kW (120 PS) at 3,750 and 320 Nm at 1,750; 4,571 x 1,792 mm, wheelbase 2,638; 200 km/h,
// 0-100 10.3 s. EST: the kerb weight (1,345 kg, the brief's), the 60 / 40 split, the 1.545 /
// 1.548 track, 205/55 R16, the 2,500 end of the torque's band, the 4,800 limit, the ratios (3.909
// / 2.158 / 1.345 / 0.976 / 0.755 / 0.62) and the final drive (set for 200 km/h), Cd 0.31 x 2.2
// m^2, the CG, the springs; ABS and ESP fitted. The turbo's spool as the other modern diesels'
// (physics/turbo.ts). Its UK traffic count is an EST (14,000).` },
  { id: 'ordi-aye3', kind: 'a3t', sw: 'a3t', name: 'Ordi Aye3 1.8T', cls: 'road', cyl: 4,
    layout: 'inline', engine: 'front', mount: 'trans', doors: TWO, stock: '[4, 3, 4, 4, 7]',
    eng: "[1.8, 'turbo']", third: '#16181d', tyre: [205, 55, 16], mass: 1200, wb: 2.513,
    front: 0.61, len: 4.152, wid: 1.735, track: 1.513, trackR: 1.497, drive: 1.0, bias: 0.66,
    cg: 0.53, rideH: 0.13, aids: 'abs: true, tcs: false', mu: 1.15,
    curve: 'idle: 850, low: 0.55, nm: 210, nmFrom: 1750, nmTo: 4600,\n    kw: 110, kwAt: 5700, redline: 6500',
    red: [6500, 6200, 2800, 850], gears: [3.78, 2.12, 1.36, 1.03, 0.82], cd: [0.32, 2.05],
    sus: [1.5, 0.38], colours: ['#c9ccd4', '#16181d', '#2a2f38', '#c9ccd4'],
    used: '{ used: 2500 }', roll: '{ round: 0.5, side: 0.6 }', wake: 0.55,
    turbo: '{ spoolS: 0.7, naShare: 0.5 }',
    profile: '[[0, 0.62], [0.02, 0.95], [0.1, 1.25], [0.2, 1.39], [0.52, 1.421], [0.66, 1.0], [0.95, 0.78], [1, 0.55]]',
    pglass: '[0.06, 0.7]', pwaist: 0.93, spot: '[0.38, 2]',
    smoke: '{ pipes: [[-0.5, 0.3]] }', top: 216, zero: 8.4,
    from: 'hatch-fwd', licensed: 9000,
    real: 'Audi A3 8L 1.8 T 150 PS (1996-2003, 5MT, FWD)',
    realNote: 'maker / auto-data.net: 110 kW (150 PS) at 5,700, 210 Nm at 1,750-4,600, ~1,200 kg, 4,152 x 1,735, wheelbase 2,513, 216 km/h, 0-100 8.4 s; its UK count EST',
    comment: `// Audi A3 (8L, 1996-2003, three-door, five-speed manual, FWD) 1.8 T 150 PS (the maker's and
// auto-data.net's sheets, recalled and not reopened): the 1,781 cc 20-valve turbo four across the
// nose, 110 kW (150 PS) at 5,700 and 210 Nm at 1,750-4,600; about 1,200 kg; 4,152 x 1,735 mm,
// wheelbase 2,513, track 1,513 / 1,497; 216 km/h, 0-100 8.4 s. EST: the 61 / 39 split, 205/55
// R16, the 6,500 limit, the ratios (3.78 / 2.12 / 1.36 / 1.03 / 0.82) and the final drive (set for
// 216 km/h), Cd 0.32 x 2.05 m^2, the CG, the springs; ABS, no stability control. The turbo's
// spool (0.7 s, a 1990s KKK K03) and its UK traffic count (9,000) are ESTs.` },
  { id: 'ordi-arrs2avant', kind: 'rs2', sw: 'rs2avant', name: 'Ordi Arr-Ess2 Avant', cls: 'road',
    cyl: 5, layout: 'inline', engine: 'front', mount: 'long', doors: FOUR,
    stock: '[6, 5, 5, 5, 8]', eng: "[2.2, 'turbo']", third: '#16181d', tyre: [245, 40, 17],
    mass: 1595, wb: 2.61, front: 0.61, len: 4.49, wid: 1.73, track: 1.46, drive: 0.5, bias: 0.62,
    cg: 0.5, rideH: 0.11, aids: 'abs: true, tcs: false', mu: 1.2,
    curve: 'idle: 850, low: 0.5, nm: 410, nmFrom: 3000, nmTo: 5000,\n    kw: 232, kwAt: 6500, redline: 7000',
    red: [7000, 6700, 3800, 850], gears: [3.5, 2.0, 1.4, 1.1, 0.88, 0.72], cd: [0.33, 2.1],
    sus: [1.9, 0.32], colours: ['#1f3a7a', '#16181d', '#2a2f38', '#c9ccd4'],
    used: "{ used: 70000, parts: 'dear' }", roll: '{ round: 0.5, side: 0.5 }', wake: 0.5,
    turbo: '{ spoolS: 0.7, naShare: 0.45 }',
    profile: '[[0, 0.75], [0.02, 1.0], [0.06, 1.3], [0.12, 1.4], [0.55, 1.423], [0.68, 1.0], [0.95, 0.78], [1, 0.55]]',
    pglass: '[0.05, 0.74]', pwaist: 0.95, spot: '[0.38, 2]',
    smoke: '{ pipes: [[-0.5, -0.3], [-0.5, 0.3]] }', top: 262, zero: 4.8,
    from: 'estate-4x4', licensed: 40,
    real: 'Audi RS2 Avant (1994-95, 2.2 20v turbo five, 6MT, quattro 4WD)',
    realNote: 'Wikipedia / the maker: 232 kW (315 PS) at 6,500, 410 Nm at 3,000-5,000, 1,595 kg, 262 km/h, 0-100 4.8 s; size, track, ratios EST; its UK count EST',
    comment: `// Audi RS2 Avant (1994-95, 2,891 built, six-speed manual, quattro four-wheel drive with a Torsen
// centre differential; the Porsche-built estate; en.wikipedia.org/wiki/Audi_RS2_Avant, recalled and
// not reopened): the 2,226 cc 20-valve turbo five ahead of the front axle, 232 kW (315 PS) at
// 6,500 and 410 Nm at 3,000-5,000; 1,595 kg; 262 km/h limited, 0-100 4.8 s. EST (no page opened):
// the size (4,490 x 1,730 mm, wheelbase 2,610), the 1.46 track, the 61 / 39 split, 245/40 R17,
// the 7,000 limit, the ratios (3.50 / 2.00 / 1.40 / 1.10 / 0.88 / 0.72) and the final drive (set
// for 262 km/h), Cd 0.33 x 2.1 m^2, the CG, the springs; ABS, no stability control; the
// turbo's spool (0.7 s, a 1990s KKK K26) and its UK traffic count (40). The drive 0.5 as the RS4's.` },
  // THE PAIRS: the road car (what the roster holds) and its race row (`rally`), one id
  { id: 'vaxhaul-manta400', kind: 'manta400', sw: 'manta400', name: 'Vaxhaul Mantah 400',
    cls: 'road', cyl: 4, layout: 'inline', engine: 'front', mount: 'long', doors: TWO,
    stock: '[7, 8, 8, 8, 8]', roadStock: '[4, 3, 4, 4, 7]', eng: "[2.4, 'na']", third: '#c8102e',
    tyre: [205, 55, 15], mass: 1000, wb: 2.518, front: 0.54, len: 4.4, wid: 1.7, track: 1.44,
    drive: 0.0, bias: 0.62, cg: 0.48, rideH: 0.12, aids: 'abs: false, tcs: false', mu: 1.15,
    curve: 'idle: 900, low: 0.6, nm: 220, nmFrom: 4000, nmTo: 5000,\n    kw: 106, kwAt: 5200, redline: 6500',
    red: [6500, 6200, 3400, 900], gears: [3.32, 2.0, 1.4, 1.0, 0.85], cd: [0.34, 1.9],
    sus: [1.6, 0.36], colours: ['#eceeea', '#16181d', '#2a2f38', '#c9ccd4'],
    used: "{ used: 90000, parts: 'dear' }", roll: '{ round: 0.5, side: 0.55 }', wake: 0.5,
    profile: '[[0, 0.6], [0.03, 0.95], [0.15, 1.15], [0.3, 1.3], [0.5, 1.32], [0.66, 1.0], [0.95, 0.72], [1, 0.5]]',
    pglass: '[0.12, 0.66]', pwaist: 0.94, spot: '[0.38, 2]',
    smoke: '{ pipes: [[-0.5, 0.3]] }', top: 200, zero: 7.5,
    from: 'hatch-rwd', licensed: 40,
    real: 'Opel Manta 400 road car (1983-84, 2.4 16v, 5MT, RWD); rally: Manta 400 Group B (1984-86, RWD)',
    realNote: 'the brief: road 2.4 L 16v ~106 kW EST, ~1,000 kg EST, RWD; Group B ~200 kW EST, ~960 kg; every other figure EST (no page opened)',
    rally: { ...RALLY_BASE, name: 'Vaxhaul Mantah 400 Group B', rimIn: 15, drive: 0.0, mass: 960,
      wb: 2.518, front: 0.52, len: 4.4, wid: 1.76, track: 1.5, mu: 1.4,
      curve: 'idle: 1300, low: 0.5, nm: 290, nmFrom: 6000, nmTo: 7000,\n    kw: 200, kwAt: 7500, redline: 8500',
      gears: [2.5, 1.8, 1.4, 1.15, 1.0], final: 4.1,
      colours: ['#f0f0ea', '#c8102e', '#2a2f38', '#f0f0ea'], third: '#16181d',
      realNote: 'EST from the brief (~200 kW, ~960 kg)', topKph: 200, used: "{ used: 250000, parts: 'dear' }" },
    comment: `// Opel Manta 400 road car (1983-84, 245 built for the Group B homologation, five-speed manual,
// RWD; the brief's figures, no page opened): the 2.4 L 16-valve four ahead of the cabin, ~106 kW
// (EST), ~1,000 kg (EST), 4,400 x 1,700 mm (EST: the widened body), wheelbase 2,518; the
// brief gave no top speed or 0-100: 200 km/h and 7.5 s are ESTs. EST: every other number - the
// torque (220 Nm at 4,000-5,000), the 54 / 46 split, the 1.44 track, 205/55 R15, the 6,500 limit,
// the ratios (3.32 / 2.00 / 1.40 / 1.00 / 0.85) and the final drive (set for 200 km/h), Cd 0.34
// x 1.9 m^2, the CG, the springs; no aids. Its UK traffic count is an EST (40). The rally build
// is its Group B row (newcars21.ts).`,
    rallyComment: `// Opel Manta 400 Group B (1984-86; the brief's figures, no page opened): the 2.4 L 16-valve
// four, ~200 kW (EST), ~960 kg, rear-wheel drive with a five-speed dog-leg box. EST: every
// number - the power's 7,500 rpm and the 8,500 limit, the torque (290 Nm at 6,000-7,000), the
// width on its flares (1.76 m) and the 1.50 track, 205/65 R15 gravel tyres, the ratios and final
// drive (the Group B class's ~200 km/h set), Cd 0.36 x 1.9 m^2, 52 / 48, the CG, the grip and
// springs (the Group A cars'); no aids.` },
  { id: 'pugoat-206', kind: 'p206', sw: 'pug206', name: 'Pugoat 206 XS', cls: 'road', cyl: 4,
    layout: 'inline', engine: 'front', mount: 'trans', doors: TWO, stock: '[6, 7, 7, 7, 8]',
    roadStock: '[3, 3, 3, 3, 8]', eng: "[1.6, 'na']", third: '#16181d', tyre: [185, 55, 15],
    mass: 1030, wb: 2.442, front: 0.62, len: 3.835, wid: 1.652, track: 1.435, trackR: 1.43,
    drive: 1.0, bias: 0.68, cg: 0.52, rideH: 0.14, aids: 'abs: true, tcs: false', mu: 1.08,
    curve: 'idle: 800, low: 0.6, nm: 147, nmFrom: 3500, nmTo: 4500,\n    kw: 80, kwAt: 5800, redline: 6500',
    red: [6500, 6200, 2700, 800], gears: [3.42, 1.81, 1.28, 0.97, 0.76], cd: [0.33, 1.95],
    sus: [1.4, 0.4], colours: ['#2b6cb8', '#16181d', '#2a2f38', '#c9ccd4'],
    used: "{ used: 1800, parts: 'cheap' }", roll: '{ round: 0.55, side: 0.6 }', wake: 0.55,
    profile: '[[0, 0.62], [0.02, 0.97], [0.1, 1.3], [0.18, 1.41], [0.5, 1.43], [0.66, 1.02], [0.95, 0.78], [1, 0.55]]',
    pglass: '[0.06, 0.7]', pwaist: 0.93, spot: '[0.38, 2]',
    smoke: '{ pipes: [[-0.5, 0.3]] }', top: 192, zero: 10.3,
    from: 'hatch-fwd', licensed: 25000,
    real: 'Peugeot 206 1.6 16V 110 (1998-2009, 5MT, FWD); rally: 206 S1600 (2002-05, sequential, FWD)',
    realNote: 'the brief: ~80 kW, ~1,030 kg; S1600 1.6 NA ~150 kW EST, ~1,000 kg; every other figure EST (no page opened)',
    rally: { ...RALLY_BASE, name: 'Pugoat 206 S1600', rimIn: 15, mass: 1000, wb: 2.442, front: 0.62,
      len: 3.835, wid: 1.76, track: 1.55, mu: 1.43,
      curve: 'idle: 1300, low: 0.45, nm: 175, nmFrom: 6500, nmTo: 7500,\n    kw: 150, kwAt: 8000, redline: 8800',
      gears: [3.0, 2.2, 1.75, 1.45, 1.22, 1.05], final: 5.4,
      colours: ['#f0f0ea', '#16181d', '#2a2f38', '#f0f0ea'], third: '#c8102e',
      realNote: 'EST from the brief (~150 kW, ~1,000 kg)', topKph: 195, used: "{ used: 90000 }" },
    comment: `// Peugeot 206 1.6 16V 110 (1998-2009, three-door, five-speed manual, FWD; the brief's ~80 kW and
// ~1,030 kg, no page opened): the 1,587 cc 16-valve four across the nose. EST: the size (3,835 x
// 1,652 mm, wheelbase 2,442), the torque (147 Nm at 3,500-4,500), the 62 / 38 split, the 1.435 /
// 1.430 track, 185/55 R15, the 6,500 limit, the ratios (3.42 / 1.81 / 1.28 / 0.97 / 0.76) and
// the final drive (set for 192 km/h), 192 km/h and 0-100 10.3 s, Cd 0.33 x 1.95 m^2, the CG,
// the springs; ABS, no stability control. Its UK traffic count is an EST (25,000). The rally
// build is its 206 S1600 row (newcars21.ts).`,
    rallyComment: `// Peugeot 206 S1600 (2002-05; the brief's ~150 kW and ~1,000 kg, no page opened): the 1.6
// L 16-valve NA four, a sequential box, FWD. EST: every number - the power's 8,000 rpm and the
// 8,800 limit, the torque (175 Nm at 6,500-7,500), the width on its flares (1.76 m) and the 1.55
// track, 205/65 R15 gravel tyres, the six ratios and the final drive (the S1600 class's ~195
// km/h set), Cd 0.36 x 1.9 m^2, 62 / 38, the CG, the grip and springs (the Swift S1600's); no
// aids.` },
  // THE RACE ROWS OF CARS THE ROSTER ALREADY HOLDS (existing: the road car's row is kept as it is)
  { id: 'citrone-xsarah', kind: 'xsarah', sw: 'xsarakit', existing: true,
    name: 'Citrone Xsarah VTS', stock: '[7, 7, 8, 7, 8]', roadStock: '[5, 3, 4, 4, 8]',
    rally: { ...RALLY_BASE, name: 'Citrone Xsarah Kit Car', rimIn: 15, mass: 1050, wb: 2.54,
      front: 0.62, len: 4.188, wid: 1.77, track: 1.5, mu: 1.43,
      curve: 'idle: 1300, low: 0.5, nm: 260, nmFrom: 6500, nmTo: 7500,\n    kw: 220, kwAt: 8000, redline: 8800',
      gears: [3.0, 2.2, 1.75, 1.45, 1.22, 1.05], final: 4.5, cd: [0.34, 1.9],
      colours: ['#f0f0ea', '#c8102e', '#2a2f38', '#f0f0ea'], third: '#1d3f9a' },
    licensed: 0, from: '',
    real: 'Citroen Xsara VTS 2.0 16V (1998-2004); rally: Xsara Kit Car (2.0 NA, FWD, sequential)',
    realNote: 'the brief: Kit car 2.0 NA ~220 kW EST, ~1,050 kg, FWD, sequential; the road car is the roster row',
    top: 215, zero: 5.0, topKph: 215,
    rallyComment: `// Citroen Xsara Kit Car (the brief's 2.0 NA, ~220 kW EST, ~1,050 kg, FWD, a sequential box;
// no page opened): the road car is the roster's Xsarah VTS (newcars10.ts), its race build this
// row, reached by levels as the Hyundai Coupe Kit's. EST: every number - the power's 8,000 rpm and
// the 8,800 limit, the torque (260 Nm at 6,500-7,500), the width on its flares (1.77 m) and the
// 1.50 track, 205/65 R15 gravel tyres, the six ratios and the final drive (the 2.0 kit cars' ~210
// km/h set), Cd 0.34 x 1.9 m^2, 62 / 38, the CG, the grip and springs (the Coupe Kit's); no aids.` },
  { id: 'pollo-6r', kind: 'pollo', sw: 'polorx', existing: true, name: 'Folksvagon Pollo',
    stock: '[8, 8, 8, 8, 8]', roadStock: '[3, 3, 3, 3, 8]',
    rally: { ...RALLY_BASE, cls: 'rx', name: 'Folksvagon Pollo R Supercar', rimIn: 17, mass: 1300,
      wb: 2.47, front: 0.58, len: 3.97, wid: 1.82, track: 1.6, drive: 0.45, mu: 1.48,
      tyre: [235, 40, 17], caF: 112000, caR: 118000, rideH: 0.2, bias: 0.65,
      curve: 'idle: 1500, low: 0.55, nm: 900, nmFrom: 3400, nmTo: 4300,\n    kw: 440, kwAt: 5500, redline: 6250',
      red: [6250, 6000, 3300, 1500], gears: RX_SIX, final: 3.65, cd: [0.6, 1],
      aero: 'aeroK: 1.4, downforceF: 0.6, downforceR: 1.2, ',
      colours: ['#f0f0ea', '#1d3f9a', '#2a2f38', '#16181d'], third: '#c8102e' },
    licensed: 0, from: '',
    real: 'VW Polo 6R (2009-); rally: Polo R Supercar (2.0 turbo, 4WD, FIA Supercar)',
    realNote: 'the brief: RX Supercar 2.0 turbo ~440 kW EST, ~1,300 kg, 4WD (the FIA Supercar spec the DS3 RX row also takes); the road car is the roster row',
    top: 210, zero: 1.9, topKph: 210,
    rallyComment: `// Volkswagen Polo R Supercar (the brief's FIA Supercar spec: 2.0 turbo, ~440 kW EST, ~1,300 kg
// with the driver, four-wheel drive; no page opened): the road car is the roster's Pollo, its
// race build this row, reached by levels as the DS3 RX's (a 1.2 three at 44 kW climbs to 440 kW:
// the engine ladder's anchor does it). The Polo R's body is the 6R's 3,970 x ~1,820 mm (EST),
// wheelbase 2,470. EST: every number - the 5,500 peak and the 6,250 limit, the torque (900 Nm at
// 3,400-4,300), the 1.60 track, 235/40 R17, the box and final drive (the DS3 RX row's), the
// aero and Cd 0.60 (the class's), 58 / 42, the CG, the grip and springs (the DS3 RX row's); no
// aids.` },
];
