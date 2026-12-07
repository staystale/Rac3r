// CAR BATCH 11's ten cars' data (scratch; read by _addcars11.mjs)
const TWO = 'TWO', FOUR = 'FOUR';
export { TWO, FOUR };
const OPEN_DOORS = '{ doors: [], bumper: \'none\', mirrors: \'none\' }';
export const CARS = [
  { id: 'pugoat-306est', kind: 'break306', sw: 'break306', name: 'Pugoat 306 Break 1.6', cls: 'road', cyl: 4, layout: 'inline',
    engine: 'front', mount: 'trans', doors: FOUR, stock: '[2, 3, 3, 3, 8]', eng: "[1.6, 'na']", third: '#c9ccd4',
    tyre: [185, 65, 14], mass: 1120, lf: 0.98, lr: 1.6, len: 4.338, wid: 1.68, track: 1.43, drive: 1.0, bias: 0.66,
    cg: 0.52, rideH: 0.14, aids: 'abs: false, tcs: false', mu: 1.05,
    curve: 'idle: 850, low: 0.55, nm: 135, nmFrom: 2800, nmTo: 4200,\n    kw: 65, kwAt: 5600, redline: 6200',
    red: [6200, 5900, 3200, 850], gears: [3.417, 1.95, 1.357, 1.032, 0.82], cd: [0.33, 2.0], sus: [1.4, 0.38],
    colours: ['#b9bdc4', '#16181d', '#2a2f38', '#8a9099'], used: '{ used: 600 }', roll: '{ round: 0.5, side: 0.5 }', wake: 0.5,
    profile: '[[0, 0.62], [0.02, 1.0], [0.08, 1.3], [0.3, 1.4], [0.64, 1.415], [0.74, 1.0], [0.95, 0.8], [1, 0.55]]',
    pglass: '[0.06, 0.74]', pwaist: 0.92, spot: '[0.36, 2]', smoke: '{ pipes: [[-0.5, 0.3]] }', top: 172, zero: 13.5,
    from: 'estate-4x4', licensed: 6000,
    real: 'Peugeot 306 Break 1.6 (TU5, 1997-2002, 5MT, FWD)', realNote: 'dimensions Wikipedia; power, top speed and 0-100 EST (from memory)',
    comment: `// Peugeot 306 Break 1.6 (the Phase 2 estate, 1997-2002, five-speed manual, FWD;
// en.wikipedia.org/wiki/Peugeot_306): the 1,587 cc TU5 four across the nose; the estate's 4,338 x
// 1,680 mm, wheelbase 2,580 mm, height 1,415 mm. EST (the page gave no power, weight or figures): ~65
// kW (88 PS) at 5,600 and 135 Nm, the 6,200 limit, a kerb weight of 1,120 kg with 62 / 38, the
// ratios (3.417 / 1.95 / 1.357 / 1.032 / 0.82) and the final drive (set for ~172 km/h), 185/65 R14
// tyres, the 1.43 track, Cd 0.33 x 2.0 m^2, the CG, the springs; no ABS.` },
  { id: 'folks-passatt20', kind: 'passatt', sw: 'passatt', name: 'Folksvagon Passatt Variant 2.0 20v', cls: 'road', cyl: 4, layout: 'inline',
    engine: 'front', mount: 'trans', doors: FOUR, stock: '[3, 3, 3, 4, 8]', eng: "[2.0, 'na']", third: '#c9ccd4',
    tyre: [195, 65, 15], mass: 1400, lf: 1.027, lr: 1.676, len: 4.681, wid: 1.74, track: 1.5, drive: 1.0, bias: 0.64,
    cg: 0.55, rideH: 0.14, aids: 'abs: true, tcs: false', mu: 1.1,
    curve: 'idle: 850, low: 0.55, nm: 195, nmFrom: 3300, nmTo: 4500,\n    kw: 96, kwAt: 5700, redline: 6400',
    red: [6400, 6100, 3200, 850], gears: [3.78, 2.12, 1.36, 0.97, 0.76], cd: [0.3, 2.1], sus: [1.4, 0.36],
    colours: ['#7a7f87', '#16181d', '#2a2f38', '#c9ccd4'], used: '{ used: 1200 }', roll: '{ round: 0.5, side: 0.5 }', wake: 0.5,
    profile: '[[0, 0.65], [0.02, 1.05], [0.1, 1.32], [0.3, 1.42], [0.66, 1.49], [0.76, 1.05], [0.95, 0.82], [1, 0.58]]',
    pglass: '[0.06, 0.74]', pwaist: 0.95, spot: '[0.36, 2]', smoke: '{ pipes: [[-0.5, 0.3]] }', top: 204, zero: 10.3,
    from: 'estate-4x4', licensed: 15000,
    real: 'Volkswagen Passat B5.5 Variant 2.0 20v ALT 125 PS (2001-05, 5MT, FWD)', realNote: 'Wikipedia: 96 kW at 5,700, 195 Nm at 3,300, 204 km/h, 0-100 10.3 s',
    comment: `// Volkswagen Passat B5.5 Variant 2.0 20v (ALT, 2001-05, five-speed manual, FWD;
// en.wikipedia.org/wiki/Volkswagen_Passat_(B5)): the 2.0 20-valve four across the nose, 96 kW at
// 5,700 and 195 Nm at 3,300; 204 km/h, 0-100 10.3 s; the estate's 4,681 x 1,740 mm, wheelbase 2,703
// mm, height 1,488-1,496 mm; kerb weight 1,365-1,830 kg across the generation. EST (the page gave no
// ratios or weight): a kerb weight of 1,400 kg with 61 / 39, the 6,400 limit, the ratios (3.78 /
// 2.12 / 1.36 / 0.97 / 0.76) and the final drive (set for 204 km/h), 195/65 R15 tyres, the 1.50
// track, Cd 0.30 x 2.1 m^2, the CG, the springs; ABS.` },
  { id: 'fjord-mondayoest', kind: 'mondayoest', sw: 'mondayoest', name: 'Fjord Mondayo Estate 2.0', cls: 'road', cyl: 4, layout: 'inline',
    engine: 'front', mount: 'trans', doors: FOUR, stock: '[3, 3, 3, 4, 8]', eng: "[2.0, 'na']", third: '#c9ccd4',
    tyre: [205, 55, 16], mass: 1402, lf: 1.083, lr: 1.767, len: 4.83, wid: 1.886, track: 1.59, drive: 1.0, bias: 0.64,
    cg: 0.55, rideH: 0.15, aids: 'abs: true, tcs: false', mu: 1.1,
    curve: 'idle: 800, low: 0.55, nm: 190, nmFrom: 3500, nmTo: 5000,\n    kw: 107, kwAt: 6000, redline: 6500',
    red: [6500, 6200, 3200, 800], gears: [3.58, 2.05, 1.39, 1.03, 0.81], cd: [0.31, 2.2], sus: [1.4, 0.36],
    colours: ['#2a3a6a', '#16181d', '#2a2f38', '#c9ccd4'], used: '{ used: 1800 }', roll: '{ round: 0.5, side: 0.5 }', wake: 0.5,
    profile: '[[0, 0.65], [0.02, 1.05], [0.08, 1.34], [0.3, 1.44], [0.62, 1.512], [0.74, 1.05], [0.95, 0.85], [1, 0.6]]',
    pglass: '[0.06, 0.74]', pwaist: 0.95, spot: '[0.36, 2]', smoke: '{ pipes: [[-0.5, 0.3]] }', top: 210, zero: 9.9,
    from: 'estate-4x4', licensed: 60000,
    real: 'Ford Mondeo (Mk4) Estate 2.0 Duratec 145 PS (2007-10, 5MT, FWD)', realNote: 'auto-data.net Mondeo III wagon 2.0 i 16V 145hp: 210 km/h, 9.9 s, 1,402 kg',
    comment: `// Ford Mondeo Estate 2.0 (the 2007-10 car, five-speed manual, FWD; auto-data.net/en/ford-mondeo-iii-
// wagon-2.0-i-16v-145hp-7669): the 2.0 Duratec four across the nose, 145 hp (107 kW) at 6,000 and 190
// Nm at 4,500; kerb weight 1,402 kg; 4,830 x 1,886 mm, wheelbase 2,850 mm, height 1,512 mm, tracks
// 1,584 / 1,600 mm, 205/55 R16; 210 km/h, 0-100 9.9 s. EST (the page gave no ratios): the 6,500
// limit, a 61 / 39 weight split, the ratios (3.58 / 2.05 / 1.39 / 1.03 / 0.81) and the final drive
// (set for 210 km/h), Cd 0.31 x 2.2 m^2, the CG, the springs; ABS, no traction control. The roster's
// Mondayo (the Mk1 saloon) is a different car.` },
  { id: 'ordi-arrs4avant', kind: 'rs4', sw: 'rs4', name: 'Ordi Arr-Ess4 Avant', cls: 'road', cyl: 6, layout: 'v',
    engine: 'front', mount: 'long', doors: FOUR, stock: '[7, 6, 6, 5, 8]', eng: "[2.7, 'turbo']", third: '#16181d',
    tyre: [255, 35, 18], mass: 1620, lf: 0.99, lr: 1.617, len: 4.525, wid: 1.799, track: 1.52, drive: 0.5, bias: 0.62,
    cg: 0.52, rideH: 0.11, aids: 'abs: true, tcs: false', mu: 1.2,
    curve: 'idle: 850, low: 0.5, nm: 440, nmFrom: 2500, nmTo: 6000,\n    kw: 280, kwAt: 6100, redline: 7000',
    red: [7000, 6700, 3800, 850], gears: [3.5, 1.889, 1.32, 1.034, 0.806, 0.684], cd: [0.32, 2.15], sus: [1.9, 0.32],
    colours: ['#2a3f7a', '#16181d', '#2a2f38', '#c9ccd4'], used: "{ used: 18000, parts: 'dear' }", roll: '{ round: 0.5, side: 0.5 }', wake: 0.5,
    turbo: '{ spoolS: 0.5, naShare: 0.55 }',
    profile: '[[0, 0.65], [0.02, 1.05], [0.1, 1.28], [0.3, 1.38], [0.62, 1.386], [0.74, 1.0], [0.95, 0.8], [1, 0.58]]',
    pglass: '[0.06, 0.74]', pwaist: 0.95, spot: '[0.36, 2]', smoke: '{ pipes: [[-0.5, -0.3], [-0.5, 0.3]] }', top: 250, zero: 4.9,
    from: 'estate-4x4', licensed: 300,
    real: 'Audi RS 4 Avant B5 2.7 V6 biturbo 380 PS (2000-01, 6MT, quattro)', realNote: 'Wikipedia: 280 kW, 440 Nm, 1,620 kg, 250 km/h (limited), 0-100 4.9 s, 6-speed ratios, final 4.111, Torsen 50:50',
    comment: `// Audi RS 4 Avant B5 (2000-01, six-speed manual, quattro; en.wikipedia.org/wiki/Audi_RS_4): the 2.7
// V6 biturbo along the nose, 280 kW (380 PS; the page prints 7,000 rpm for the peak, taken from the
// 6,100 the engine is rated at) and 440 Nm at 6,000 (flat from ~2,500); kerb weight 1,620 kg;
// 4,525 x 1,799 mm, wheelbase 2,607 mm, height 1,386 mm; 255/35 ZR18; 250 km/h (limited), 0-100 4.9
// s; the box 3.500 / 1.889 / 1.320 / 1.034 / 0.806 / 0.684 and the 4.111 final; a Torsen centre
// differential, 50 / 50 by default. EST (not on the page): the 7,000 limit, a 62 / 38 weight split,
// Cd 0.32 x 2.15 m^2, the CG, the stiff springs; ABS. Its turbo in physics/turbo.ts (two small
// K03s, EST).` },
  { id: 'lotuss-eleven', kind: 'eleven', sw: 'eleven', name: 'Lotuss Too-Eleven', cls: 'road', cyl: 4, layout: 'inline',
    engine: 'mid', mount: 'trans', doors: 'OPEN', stock: '[7, 4, 6, 5, 8]', eng: "[1.8, 'turbo']", third: '#f2a900',
    tyre: [215, 45, 16], mass: 670, lf: 1.38, lr: 0.92, len: 3.822, wid: 1.735, track: 1.46, drive: 0.0, bias: 0.55,
    cg: 0.4, rideH: 0.09, aids: 'abs: false, tcs: false', mu: 1.3,
    curve: 'idle: 1000, low: 0.55, nm: 242, nmFrom: 5000, nmTo: 7000,\n    kw: 188, kwAt: 8000, redline: 8500',
    red: [8500, 8100, 4500, 1000], gears: [3.54, 2.08, 1.48, 1.17, 0.96, 0.82], cd: [0.55, 1.0], sus: [2.2, 0.3],
    colours: ['#d9d227', '#16181d', '#2a2f38', '#c9ccd4'], used: "{ used: 32000, parts: 'dear' }", roll: '{ round: 0.2, side: 0.15 }', wake: 0.25,
    turbo: '{ spoolS: 0.15, naShare: 0.7 }',
    profile: '[[0, 0.5], [0.04, 0.62], [0.2, 0.66], [0.3, 0.9], [0.38, 1.05], [0.44, 0.7], [0.58, 0.72], [0.9, 0.6], [1, 0.45]]',
    pglass: '[0.55, 0.6]', pwaist: 0.6, spot: '[0.68, 1]', smoke: '{ pipes: [[-0.5, 0.3]] }', top: 241, zero: 4.0,
    from: 'none', licensed: 0,
    real: 'Lotus 2-Eleven Supercharged (2007-11, Toyota 2ZZ-GE 1.8 + Eaton M62, 6MT, RWD)', realNote: 'Wikipedia: 188 kW at 8,000, 242 Nm at 7,000, 670 kg, 241 km/h, 0-60 mph 3.8 s (0-100 EST 4.0)',
    comment: `// Lotus 2-Eleven Supercharged (2007-11, six-speed manual, RWD; en.wikipedia.org/wiki/Lotus_2-Eleven):
// the 1.8 Toyota 2ZZ-GE four with an Eaton M62 supercharger and intercooler behind the seats, 188 kW
// (255 PS) at 8,000 and 242 Nm at 7,000; kerb weight 670 kg; 3,822 x 1,735 mm, wheelbase 2,300 mm,
// height 1,112 mm; 241 km/h (150 mph), 0-60 mph 3.8 s. EST (the page gave none): the 8,500 limit, a
// 40 / 60 weight split, the ratios (3.54 / 2.08 / 1.48 / 1.17 / 0.96 / 0.82) and the final drive
// (set for 241 km/h), 215/45 R16 tyres, the 1.46 track, Cd 0.55 x 1.0 m^2 (open), the CG, the stiff
// springs; no ABS. A supercharger counts as a turbo (physics/turbo.ts, EST).` },
  { id: 'bak-monno', kind: 'monno', sw: 'monno', name: 'Bak Monno', cls: 'road', cyl: 4, layout: 'inline',
    engine: 'mid', mount: 'trans', doors: 'OPEN', stock: '[8, 4, 6, 5, 8]', eng: "[2.3, 'na']", third: '#16181d',
    tyre: [265, 40, 17], mass: 540, lf: 1.539, lr: 1.026, len: 3.952, wid: 1.8, track: 1.5, drive: 0.0, bias: 0.55,
    cg: 0.35, rideH: 0.08, aids: 'abs: false, tcs: false', mu: 1.4,
    curve: 'idle: 1200, low: 0.55, nm: 296, nmFrom: 5000, nmTo: 7000,\n    kw: 209, kwAt: 7700, redline: 8200',
    red: [8200, 7800, 4500, 1200], gears: [2.92, 2.05, 1.58, 1.28, 1.07, 0.92], cd: [0.6, 1.0], sus: [2.4, 0.28],
    colours: ['#cfd2d6', '#16181d', '#2a2f38', '#16181d'], used: "{ used: 90000, parts: 'dear' }", roll: '{ round: 0.2, side: 0.15 }', wake: 0.2,
    profile: '[[0, 0.5], [0.04, 0.62], [0.2, 0.66], [0.3, 0.9], [0.38, 1.05], [0.44, 0.7], [0.58, 0.72], [0.9, 0.6], [1, 0.45]]',
    pglass: '[0.55, 0.6]', pwaist: 0.6, spot: '[0.68, 1]', smoke: '{ pipes: [[-0.5, 0.3]] }', top: 274, zero: 2.8,
    from: 'none', licensed: 0,
    real: 'BAC Mono (2011-15, 2.3 Cosworth-Ford, Hewland 6-speed sequential, RWD)', realNote: 'Wikipedia: 209 kW at 7,700, 540 kg, 274 km/h (170 mph), 0-62 mph 2.8 s',
    comment: `// BAC Mono (2011-15, six-speed Hewland sequential, RWD; en.wikipedia.org/wiki/BAC_Mono): the 2.3
// Cosworth-Ford four behind the single central seat, 209 kW (280 bhp) at 7,700; kerb weight 540 kg;
// 3,952 x 1,800 mm, wheelbase 2,565 mm, height 1,110 mm; 274 km/h (170 mph), 0-62 mph 2.8 s. EST
// (the page gave none): the torque (296 Nm at 5,000-7,000), the 8,200 limit, a 40 / 60 weight split,
// the ratios (2.92 / 2.05 / 1.58 / 1.28 / 1.07 / 0.92) and the final drive (set for 274 km/h),
// 265/40 R17 tyres, the 1.50 track, Cd 0.6 x 1.0 m^2 (open), the CG, the stiff springs; no ABS.` },
  { id: 'lamburghini-diabolo', kind: 'diabolo', sw: 'diabolo', name: 'Lamburghini Diabolo VT', cls: 'road', cyl: 12, layout: 'v',
    engine: 'mid', mount: 'long', doors: TWO, stock: '[7, 5, 6, 5, 7]', eng: "[5.7, 'na']", third: '#16181d',
    tyre: [335, 35, 17], mass: 1625, lf: 1.5105, lr: 1.1395, len: 4.46, wid: 2.04, track: 1.54, drive: 0.25, bias: 0.6,
    cg: 0.42, rideH: 0.1, aids: 'abs: false, tcs: false', mu: 1.2,
    curve: 'idle: 1000, low: 0.55, nm: 580, nmFrom: 4000, nmTo: 6200,\n    kw: 362, kwAt: 7000, redline: 7500',
    red: [7500, 7100, 4000, 1000], gears: [2.31, 1.49, 1.08, 0.85, 0.7], cd: [0.31, 1.95], sus: [1.8, 0.32],
    colours: ['#d9b21c', '#16181d', '#2a2f38', '#c9ccd4'], used: "{ used: 140000, parts: 'dear' }", roll: '{ round: 0.6, side: 0.4 }', wake: 0.4,
    profile: '[[0, 0.6], [0.05, 0.95], [0.2, 1.0], [0.32, 1.1], [0.46, 1.105], [0.6, 0.9], [0.85, 0.7], [1, 0.45]]',
    pglass: '[0.3, 0.64]', pwaist: 0.8, spot: '[0.5, 2]', smoke: '{ pipes: [[-0.5, -0.1], [-0.5, 0.1]] }', top: 325, zero: 4.5,
    from: 'none', licensed: 0,
    real: 'Lamborghini Diablo VT (1993-98, 5.7 V12, 5MT, viscous 4WD)', realNote: 'weight / size / 43:57 / 25% front Wikipedia; power 362 kW, torque, top speed 325 km/h and 0-100 4.5 s EST (from memory)',
    comment: `// Lamborghini Diablo VT (1993-98, five-speed manual, viscous four-wheel drive;
// en.wikipedia.org/wiki/Lamborghini_Diablo): the 5.7 V12 behind the seats, kerb weight 1,625 kg with
// 43 / 57 front / rear, up to 25% of the torque to the front under slip; 4,460 x 2,040 mm, wheelbase
// 2,650 mm, height 1,105-1,115 mm. EST (the page gave no VT power or figures): ~362 kW (492 PS) at
// 7,000, 580 Nm at 5,200, the 7,500 limit, 325 km/h and 0-100 4.5 s from memory, the ratios (2.31 /
// 1.49 / 1.08 / 0.85 / 0.70) and the final drive (set for 325 km/h), 335/35 R17 rear tyres (all four
// drawn alike), the 1.54 track, Cd 0.31 x 1.95 m^2, the CG, the springs; no ABS.` },
  { id: 'freeari-f355', kind: 'f355', sw: 'f355', name: 'Freeari F355 Berlinetta', cls: 'road', cyl: 8, layout: 'v',
    engine: 'mid', mount: 'long', doors: TWO, stock: '[7, 6, 6, 6, 8]', eng: "[3.5, 'na']", third: '#16181d',
    tyre: [265, 40, 18], mass: 1490, lf: 1.4216, lr: 1.0294, len: 4.249, wid: 1.9, track: 1.55, drive: 0.0, bias: 0.6,
    cg: 0.43, rideH: 0.1, aids: 'abs: true, tcs: false', mu: 1.25,
    curve: 'idle: 1000, low: 0.55, nm: 363, nmFrom: 5000, nmTo: 7000,\n    kw: 279, kwAt: 8250, redline: 8500',
    red: [8500, 8100, 4500, 1000], gears: [3.15, 2.18, 1.6, 1.27, 1.04, 0.85], cd: [0.34, 1.85], sus: [1.9, 0.32],
    colours: ['#c42a22', '#16181d', '#2a2f38', '#c9ccd4'], used: "{ used: 60000, parts: 'dear' }", roll: '{ round: 0.6, side: 0.4 }', wake: 0.4,
    profile: '[[0, 0.6], [0.04, 0.95], [0.2, 1.02], [0.32, 1.15], [0.48, 1.171], [0.62, 0.92], [0.85, 0.72], [1, 0.45]]',
    pglass: '[0.3, 0.64]', pwaist: 0.8, spot: '[0.5, 2]', smoke: '{ pipes: [[-0.5, -0.1], [-0.5, 0.1]] }', top: 295, zero: 4.7,
    from: 'none', licensed: 0,
    real: 'Ferrari F355 Berlinetta (1994-99, 3.5 V8 380 PS, 6MT, RWD)', realNote: 'Wikipedia: 279 kW at 8,250, 363 Nm at 6,000, 1,483-1,497 kg, 295 km/h claimed (288 tested), 0-100 4.7 s',
    comment: `// Ferrari F355 Berlinetta (1994-99, six-speed manual, RWD; en.wikipedia.org/wiki/Ferrari_F355): the
// 3.5 five-valve V8 behind the seats, 279 kW (380 PS) at 8,250 and 363 Nm at 6,000; kerb weight
// 1,483-1,497 kg; 4,249 x 1,900 mm, wheelbase 2,451 mm, height 1,171 mm; 225/40 ZR18 front, 265/40
// ZR18 rear; 295 km/h claimed (288 in independent tests), 0-100 4.7 s. EST (the page gave none):
// the 8,500 limit, a 42 / 58 weight split, the ratios (3.15 / 2.18 / 1.6 / 1.27 / 1.04 / 0.85) and
// the final drive (set for 295 km/h), the 1.55 track, Cd 0.34 x 1.85 m^2, the CG, the springs; ABS.` },
  { id: 'doge-challenga383', kind: 'challenga', sw: 'challenga', name: 'Doge Challenga R/T 383', cls: 'road', cyl: 8, layout: 'v',
    engine: 'front', mount: 'long', doors: TWO, stock: '[6, 3, 3, 5, 6]', eng: "[6.3, 'na']", third: '#16181d',
    tyre: [225, 70, 14], mass: 1655, lf: 1.229, lr: 1.565, len: 4.859, wid: 1.933, track: 1.59, drive: 0.0, bias: 0.62,
    cg: 0.55, rideH: 0.14, aids: 'abs: false, tcs: false', mu: 0.95,
    curve: 'idle: 800, low: 0.6, nm: 576, nmFrom: 3000, nmTo: 4200,\n    kw: 250, kwAt: 5200, redline: 5800',
    red: [5800, 5500, 3000, 800], gears: [2.66, 1.91, 1.39, 1.0], cd: [0.4, 2.1], sus: [0.9, 0.42],
    colours: ['#e8731a', '#16181d', '#2a2f38', '#8a9099'], used: "{ used: 70000, parts: 'dear' }", roll: '{ round: 0.5, side: 0.5 }', wake: 0.5,
    profile: '[[0, 0.7], [0.03, 1.0], [0.15, 1.05], [0.28, 1.12], [0.42, 1.293], [0.58, 1.293], [0.68, 1.0], [0.96, 0.95], [1, 0.7]]',
    pglass: '[0.28, 0.62]', pwaist: 0.9, spot: '[0.4, 2]', smoke: '{ pipes: [[-0.5, -0.3], [-0.5, 0.3]] }', top: 217, zero: 7.1,
    from: 'none', licensed: 0,
    real: 'Dodge Challenger R/T 383 Magnum (1970, 6.3 V8, 4-speed manual, RWD)', realNote: 'ultimatespecs.com: 250 kW (335 hp gross) at 5,200, 576 Nm at 3,400, 1,655 kg; top speed 135 mph and 0-60 mph ~6.8 s (encycarpedia.com, unlabelled)',
    comment: `// Dodge Challenger R/T 383 Magnum (1970, four-speed manual, RWD;
// ultimatespecs.com/car-specs/Dodge/133162/..., en.wikipedia.org/wiki/Dodge_Challenger): the 6,277 cc
// V8 along the nose, 250 kW (335 hp gross) at 5,200 and 576 Nm (424 lb-ft) at 3,400; kerb weight
// 1,655 kg; 4,859 x 1,933 mm, wheelbase 2,794 mm, height 1,293 mm, tracks 1,516 / 1,565 mm, F70-14
// tyres (taken as 225/70 R14); about 135 mph and 6.8 s to 60 mph (encycarpedia.com, unlabelled). EST:
// the 5,800 limit, a 56 / 44 weight split, the box (the A-833's 2.66 / 1.91 / 1.39 / 1.00) and the
// 3.55 axle a 4-speed car's listing quotes, set for ~217 km/h, Cd 0.40 x 2.1 m^2, the CG, the
// soft springs and bias-belted tyres' grip; no ABS. The gross rating is the page's figure.` },
  { id: 'bmv-eks5d', kind: 'eks5', sw: 'eks5', name: 'BMV Eks5 3.0d', cls: 'road', cyl: 6, layout: 'inline',
    engine: 'front', mount: 'long', doors: FOUR, stock: '[4, 5, 4, 5, 8]', eng: "[3.0, 'diesel']", third: '#c9ccd4',
    tyre: [235, 65, 17], mass: 2065, lf: 1.41, lr: 1.41, len: 4.666, wid: 1.872, track: 1.6, drive: 0.38, bias: 0.62,
    cg: 0.75, rideH: 0.2, aids: 'abs: true, tcs: true', mu: 1.0,
    curve: 'idle: 750, low: 0.55, nm: 500, nmFrom: 2000, nmTo: 3000,\n    kw: 160, kwAt: 4000, redline: 4800',
    red: [4800, 4400, 1800, 750], gears: [4.2, 2.49, 1.66, 1.24, 1.0, 0.83], cd: [0.36, 2.9], sus: [1.2, 0.42],
    colours: ['#2a2d34', '#16181d', '#2a2f38', '#c9ccd4'], used: '{ used: 2500 }', roll: '{ round: 0.5, side: 0.7 }', wake: 0.6,
    turbo: 'DIESEL_MODERN',
    profile: '[[0, 0.8], [0.02, 1.35], [0.1, 1.55], [0.3, 1.72], [0.62, 1.74], [0.74, 1.3], [0.95, 1.0], [1, 0.75]]',
    pglass: '[0.06, 0.74]', pwaist: 1.2, spot: '[0.38, 2]', smoke: '{ pipes: [[-0.5, 0.3]] }', top: 210, zero: 8.3,
    from: 'estate-4x4', licensed: 30000,
    real: 'BMW X5 E53 3.0d M57 218 PS (2003-06, 6MT, xDrive)', realNote: 'Wikipedia: 160 kW (218 PS), 0-100 8.3 s (manual), 4,666 x 1,872 mm, wheelbase 2,819 mm; torque, weight and top speed EST (from memory)',
    comment: `// BMW X5 3.0d (E53, 2003-06, six-speed manual, four-wheel drive; en.wikipedia.org/wiki/BMW_X5_(E53)):
// the M57 3.0 turbo diesel six along the nose, 160 kW (218 PS), 0-100 8.3 s (manual); 4,666 x
// 1,872 mm, height 1,707-1,760 mm, wheelbase 2,819 mm; the X5 sends 62% of
// the torque to the rear. EST (the page gave no rpm, torque or weight): the power's 4,000 rpm and
// 500 Nm at 2,000-3,000, the 4,800 limit, a kerb weight of 2,065 kg with 50 / 50, the ratios
// (4.20 / 2.49 / 1.66 / 1.24 / 1.0 / 0.83) and the final drive (set for ~210 km/h), 235/65 R17
// tyres, the 1.60 track, Cd 0.36 x 2.9 m^2, the CG, the springs; ABS and stability control.` },
];
