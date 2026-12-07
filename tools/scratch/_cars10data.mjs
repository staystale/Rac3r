// CAR BATCH 10's ten cars' data (scratch; read by _addcars10.mjs)
const TWO = 'TWO', FOUR = 'FOUR';
export { TWO, FOUR };
export const CARS = [
  { id: 'folks-beetel1200', kind: 'beetel', sw: 'beetel', name: 'Folksvagon Beetel 1200', cls: 'road', cyl: 4, layout: 'flat',
    engine: 'rear', mount: 'long', doors: TWO, stock: '[2, 3, 3, 3, 6]', eng: "[1.2, 'na']", third: '#c9ccd4',
    tyre: [165, 80, 15], mass: 800, lf: 1.44, lr: 0.96, len: 4.07, wid: 1.54, track: 1.31, drive: 0.0, bias: 0.55,
    cg: 0.5, rideH: 0.17, aids: 'abs: false, tcs: false', mu: 0.95,
    curve: 'idle: 700, low: 0.5, nm: 80, nmFrom: 2000, nmTo: 3000,\n    kw: 22, kwAt: 3400, redline: 4200',
    red: [4200, 4000, 1500, 700], gears: [3.8, 2.06, 1.26, 0.89], cd: [0.48, 1.85], sus: [1.2, 0.4],
    colours: ['#7aa6c2', '#2a2d34', '#2a2f38', '#8a9099'], used: '{ used: 6000 }', roll: '{ round: 0.6, side: 0.7 }', wake: 0.5,
    profile: '[[0, 0.6], [0.03, 0.85], [0.2, 1.1], [0.32, 1.42], [0.5, 1.5], [0.62, 1.35], [0.68, 0.9], [0.92, 0.85], [1, 0.6]]',
    pglass: '[0.2, 0.66]', pwaist: 0.9, spot: '[0.38, 2]', smoke: '{ pipes: [[-0.5, 0.2]] }', top: 115, zero: 29,
    real: 'Volkswagen Beetle 1200 (1,192 cc, 30 PS, 1960s-70s, 4MT, RWD, engine in the tail)',
    realNote: 'power Wikipedia (22 kW); top speed and 0-100 EST (from memory)',
    comment: `// Volkswagen Beetle 1200 (1960s-70s, four-speed manual, RWD; en.wikipedia.org/wiki/Volkswagen_Beetle):
// the 1,192 cc air-cooled flat four behind the rear axle, 22 kW (30 PS; the 1965 1200A kept it);
// kerb weight 730-930 kg, 4,079-4,140 x 1,539-1,585 mm, wheelbase 2,400-2,420 mm, height 1,500 mm,
// a fully synchronised four-speed from 1961. EST (the page gave none): the power's 3,400 rpm and the
// torque (80 Nm at 2,000-3,000), the 4,200 limit, a kerb weight of 800 kg with 40 / 60 front / rear,
// the ratios (3.80 / 2.06 / 1.26 / 0.89) and the final drive (set for ~115 km/h), 165/80 R15 tyres,
// the 1.31 track, Cd 0.48 x 1.85 m^2, the CG, the swing-axle springs; no ABS. A City-tier car (the
// 2CV, the 126 and the Trabant's).` },
  { id: 'fyat-uno11', kind: 'uno', sw: 'uno', name: 'Fyat Uno 1.1', cls: 'road', cyl: 4, layout: 'inline',
    engine: 'front', mount: 'trans', doors: TWO, stock: '[2, 3, 3, 3, 7]', eng: "[1.1, 'na']", third: '#16181d',
    tyre: [145, 70, 13], mass: 780, lf: 0.898, lr: 1.464, len: 3.645, wid: 1.549, track: 1.33, drive: 1.0, bias: 0.66,
    cg: 0.5, rideH: 0.13, aids: 'abs: false, tcs: false', mu: 1.05,
    curve: 'idle: 900, low: 0.55, nm: 86, nmFrom: 2500, nmTo: 3500,\n    kw: 40, kwAt: 5600, redline: 6200',
    red: [6200, 5900, 3000, 900], gears: [3.909, 2.056, 1.28, 0.935, 0.76], cd: [0.34, 1.8], sus: [1.4, 0.38],
    colours: ['#b52a2a', '#16181d', '#2a2f38', '#8a9099'], used: '{ used: 800 }', roll: '{ round: 0.5, side: 0.6 }', wake: 0.45,
    profile: '[[0, 0.65], [0.02, 1.0], [0.08, 1.38], [0.55, 1.42], [0.68, 1.0], [0.95, 0.8], [1, 0.55]]',
    pglass: '[0.06, 0.7]', pwaist: 0.92, spot: '[0.38, 2]', smoke: '{ pipes: [[-0.5, 0.3]] }', top: 150, zero: 14.5,
    real: 'Fiat Uno 1.1 55 PS (1983-85, 4/5MT, FWD)', realNote: 'power / torque Wikipedia (40 kW, 86 Nm); top speed and 0-100 EST (from memory)',
    comment: `// Fiat Uno 1.1 (1983-85, five-speed manual, FWD; en.wikipedia.org/wiki/Fiat_Uno): the 1,116 cc four
// across the nose, 40 kW (55 PS) at 5,600 and 86 Nm at 2,900; kerb weight 711-910 kg, 3,645 x
// 1,549 mm, wheelbase 2,362 mm, height 1,405-1,422 mm. EST (the page gave none): the 6,200 limit, a
// kerb weight of 780 kg with 62 / 38 on the front, the ratios (3.909 / 2.056 / 1.28 / 0.935 / 0.76)
// and the final drive (set for ~150 km/h), 145/70 R13 tyres, the 1.33 track, Cd 0.34 x 1.8 m^2, the
// CG, the springs; no ABS.` },
  { id: 'renolt-cleo12', kind: 'cleo12', sw: 'cleo12', name: 'Renolt Cleo 1.2 RN', cls: 'road', cyl: 4, layout: 'inline',
    engine: 'front', mount: 'trans', doors: TWO, stock: '[2, 3, 3, 3, 8]', eng: "[1.2, 'na']", third: '#c9ccd4',
    tyre: [155, 70, 13], mass: 930, lf: 0.939, lr: 1.533, len: 3.709, wid: 1.616, track: 1.4, drive: 1.0, bias: 0.66,
    cg: 0.5, rideH: 0.13, aids: 'abs: false, tcs: false', mu: 1.05,
    curve: 'idle: 850, low: 0.55, nm: 83, nmFrom: 2800, nmTo: 4000,\n    kw: 40, kwAt: 6000, redline: 6400',
    red: [6400, 6100, 3000, 850], gears: [3.727, 2.048, 1.321, 0.97, 0.76], cd: [0.35, 1.8], sus: [1.4, 0.38],
    colours: ['#2e5da8', '#16181d', '#2a2f38', '#8a9099'], used: '{ used: 700 }', roll: '{ round: 0.5, side: 0.55 }', wake: 0.45,
    profile: '[[0, 0.6], [0.02, 1.0], [0.1, 1.3], [0.5, 1.36], [0.68, 1.0], [0.95, 0.78], [1, 0.55]]',
    pglass: '[0.1, 0.68]', pwaist: 0.9, spot: '[0.38, 2]', smoke: '{ pipes: [[-0.5, 0.3]] }', top: 155, zero: 14.5,
    real: 'Renault Clio I 1.2 (E7F 54 PS, 1990-97, 5MT, FWD)', realNote: 'power / torque / weight Wikipedia (40 kW at 6,000, 83 Nm at 3,500, 930 kg); top speed and 0-100 EST (from memory)',
    comment: `// Renault Clio I 1.2 (1990-97, five-speed manual, FWD; en.wikipedia.org/wiki/Renault_Clio): the E7F
// 1,171 cc four across the nose, 40 kW (54 PS) at 6,000 and 83 Nm at 3,500; kerb weight 930 kg,
// 3,709 x 1,616 mm, wheelbase 2,472 mm, height 1,360 mm. EST (the page gave none): the 6,400 limit,
// the 62 / 38 split, the ratios (3.727 / 2.048 / 1.321 / 0.97 / 0.76) and the final drive (set for
// ~155 km/h), 155/70 R13 tyres, the 1.40 track, Cd 0.35 x 1.8 m^2, the CG, the springs; no ABS.` },
  { id: 'fyat-pandah4x4', kind: 'pandah', sw: 'pandah', name: 'Fyat Pandah 4x4', cls: 'road', cyl: 4, layout: 'inline',
    engine: 'front', mount: 'trans', doors: TWO, stock: '[2, 4, 3, 3, 7]', eng: "[1.1, 'na']", third: '#16181d',
    tyre: [145, 80, 13], mass: 790, lf: 0.82, lr: 1.34, len: 3.38, wid: 1.46, track: 1.26, drive: 0.5, bias: 0.64,
    cg: 0.55, rideH: 0.19, aids: 'abs: false, tcs: false', mu: 1.05,
    curve: 'idle: 900, low: 0.55, nm: 79, nmFrom: 2500, nmTo: 3500,\n    kw: 37, kwAt: 5500, redline: 6000',
    red: [6000, 5700, 3000, 900], gears: [4.0, 2.06, 1.3, 0.95, 0.77], cd: [0.42, 1.7], sus: [1.3, 0.42],
    colours: ['#e8e2d0', '#2a2d34', '#2a2f38', '#8a9099'], used: '{ used: 2500 }', roll: '{ round: 0.5, side: 0.9 }', wake: 0.4,
    profile: '[[0, 0.6], [0.01, 1.0], [0.04, 1.4], [0.6, 1.445], [0.74, 1.0], [0.97, 0.9], [1, 0.6]]',
    pglass: '[0.04, 0.76]', pwaist: 0.95, spot: '[0.38, 2]', smoke: '{ pipes: [[-0.5, 0.3]] }', top: 130, zero: 19,
    real: 'Fiat Panda 4x4 (1983-2003, 1.1 50 PS, 5MT, selectable 4WD)', realNote: 'power Wikipedia (37 kW, the 1992-on 1,108 cc); top speed and 0-100 EST (from memory)',
    comment: `// Fiat Panda 4x4 (first generation, 1983-2003, five-speed manual, selectable four-wheel drive;
// en.wikipedia.org/wiki/Fiat_Panda): the 1,108 cc four across the nose (from 1992), 37 kW (50 PS;
// the 965 cc of 1983 gave 36 kW); 3,380 x 1,460 mm, wheelbase 2,160 mm, height 1,445 mm; the box has
// an ultra-low first gear. The drive is taken as 4WD with the system engaged (50 / 50, EST: the
// game has no selector). EST (the page gave none): the 5,500 rpm and the torque (79 Nm), the 6,000
// limit, a kerb weight of 790 kg with 62 / 38, the ratios (4.0 / 2.06 / 1.3 / 0.95 / 0.77) and the
// final drive (set for ~130 km/h), 145/80 R13 tyres, the 1.26 track, Cd 0.42 x 1.7 m^2, the long
// springs; no ABS.` },
  { id: 'toyoter-aygoh', kind: 'aygoh', sw: 'aygoh', name: 'Toyoter Aygoh 1.0', cls: 'road', cyl: 3, layout: 'inline',
    engine: 'front', mount: 'trans', doors: TWO, stock: '[3, 3, 3, 3, 8]', eng: "[1.0, 'na']", third: '#16181d',
    tyre: [155, 65, 14], mass: 840, lf: 0.9, lr: 1.44, len: 3.405, wid: 1.615, track: 1.4, drive: 1.0, bias: 0.66,
    cg: 0.52, rideH: 0.14, aids: 'abs: true, tcs: false', mu: 1.05,
    curve: 'idle: 900, low: 0.55, nm: 93, nmFrom: 3000, nmTo: 4200,\n    kw: 50, kwAt: 6000, redline: 6500',
    red: [6500, 6200, 3200, 900], gears: [3.545, 1.913, 1.31, 0.973, 0.804], cd: [0.37, 1.9], sus: [1.5, 0.36],
    colours: ['#e0602a', '#16181d', '#2a2f38', '#c9ccd4'], used: '{ used: 1800 }', roll: '{ round: 0.5, side: 0.5 }', wake: 0.4,
    profile: '[[0, 0.55], [0.02, 0.95], [0.07, 1.38], [0.5, 1.46], [0.7, 0.9], [0.95, 0.7], [1, 0.5]]',
    pglass: '[0.04, 0.72]', pwaist: 0.9, spot: '[0.36, 2]', smoke: '{ pipes: [[-0.5, 0.3]] }', top: 157, zero: 14.2,
    real: 'Toyota Aygo 1.0 VVT-i 68 PS (2005-14, 5MT, FWD)', realNote: 'all EST (from memory: 50 kW, 93 Nm, 157 km/h, 14.2 s); no page read',
    comment: `// Toyota Aygo 1.0 (2005-14, five-speed manual, FWD; no page read, so EST throughout - the 1KR-FE
// 998 cc three across the nose, ~50 kW (68 PS) at 6,000 and 93 Nm at 3,600, ~840 kg, 3,405 x 1,615
// mm, wheelbase 2,340 mm; top speed ~157 km/h, 0-100 ~14.2 s as the makers quote): the 6,500 limit,
// the 62 / 38 split, the ratios (3.545 / 1.913 / 1.31 / 0.973 / 0.804) and the final drive (set
// for ~157 km/h), 155/65 R14 tyres, the 1.40 track, Cd 0.37 x 1.9 m^2, the CG, the springs; ABS.` },
  { id: 'nissun-mikra13', kind: 'mikra13', sw: 'mikra13', name: 'Nissun Mikra 1.3 (K11)', cls: 'road', cyl: 4, layout: 'inline',
    engine: 'front', mount: 'trans', doors: TWO, stock: '[3, 3, 3, 3, 8]', eng: "[1.3, 'na']", third: '#c9ccd4',
    tyre: [155, 65, 13], mass: 850, lf: 0.9, lr: 1.46, len: 3.745, wid: 1.585, track: 1.38, drive: 1.0, bias: 0.66,
    cg: 0.5, rideH: 0.14, aids: 'abs: false, tcs: false', mu: 1.05,
    curve: 'idle: 850, low: 0.55, nm: 108, nmFrom: 3500, nmTo: 4500,\n    kw: 55, kwAt: 6000, redline: 6500',
    red: [6500, 6200, 3200, 850], gears: [3.545, 1.947, 1.296, 0.971, 0.756], cd: [0.35, 1.8], sus: [1.4, 0.38],
    colours: ['#c8cacc', '#16181d', '#2a2f38', '#8a9099'], used: '{ used: 900 }', roll: '{ round: 0.55, side: 0.5 }', wake: 0.4,
    profile: '[[0, 0.6], [0.03, 0.95], [0.12, 1.3], [0.3, 1.42], [0.55, 1.43], [0.68, 1.0], [0.95, 0.75], [1, 0.55]]',
    pglass: '[0.1, 0.68]', pwaist: 0.88, spot: '[0.38, 2]', smoke: '{ pipes: [[-0.5, 0.3]] }', top: 165, zero: 12.5,
    real: 'Nissan Micra K11 1.3 (CG13DE 75 PS, 1992-2002, 5MT, FWD)', realNote: 'power Wikipedia (55 kW); top speed and 0-100 EST (from memory)',
    comment: `// Nissan Micra K11 1.3 (1992-2002, five-speed manual, FWD; en.wikipedia.org/wiki/Nissan_Micra): the
// CG13DE 1.3 four across the nose, 55 kW (75 PS), the K11's 3,695-3,746 x 1,585-1,595 mm, wheelbase
// 2,360 mm, height 1,430-1,440 mm, 175/60 R13 on the Super S. EST (the page gave none): the power's
// 6,000 rpm and the torque (108 Nm at 3,500-4,500), the 6,500 limit, a kerb weight of 850 kg with
// 62 / 38, the ratios (3.545 / 1.947 / 1.296 / 0.971 / 0.756) and the final drive (set for ~165
// km/h), 155/65 R13 tyres (the standard ones), the 1.38 track, Cd 0.35 x 1.8 m^2, the CG, the
// springs; no ABS.` },
  { id: 'fjord-fiestah', kind: 'fiestah', sw: 'fiestah', name: 'Fjord Fiestah 1.25 Zetec', cls: 'road', cyl: 4, layout: 'inline',
    engine: 'front', mount: 'trans', doors: TWO, stock: '[3, 3, 3, 3, 8]', eng: "[1.25, 'na']", third: '#c9ccd4',
    tyre: [165, 65, 13], mass: 960, lf: 0.93, lr: 1.516, len: 3.832, wid: 1.634, track: 1.42, drive: 1.0, bias: 0.66,
    cg: 0.5, rideH: 0.13, aids: 'abs: false, tcs: false', mu: 1.05,
    curve: 'idle: 850, low: 0.55, nm: 110, nmFrom: 3500, nmTo: 4500,\n    kw: 55, kwAt: 5500, redline: 6200',
    red: [6200, 5900, 3200, 850], gears: [3.58, 1.93, 1.28, 0.95, 0.76], cd: [0.35, 1.9], sus: [1.4, 0.38],
    colours: ['#2a6a46', '#16181d', '#2a2f38', '#8a9099'], used: '{ used: 700 }', roll: '{ round: 0.5, side: 0.55 }', wake: 0.45,
    profile: '[[0, 0.6], [0.02, 1.0], [0.1, 1.28], [0.5, 1.32], [0.66, 0.98], [0.95, 0.8], [1, 0.55]]',
    pglass: '[0.08, 0.68]', pwaist: 0.9, spot: '[0.38, 2]', smoke: '{ pipes: [[-0.5, 0.3]] }', top: 168, zero: 13.2,
    real: 'Ford Fiesta Mk4 1.25 Zetec 75 PS (1995-2002, 5MT, FWD)', realNote: 'all EST (from memory: 55 kW, 110 Nm, 168 km/h, 13.2 s); no page read',
    comment: `// Ford Fiesta Mk4 1.25 Zetec (1995-2002, five-speed manual, FWD; no page read, so EST throughout -
// the Zetec-SE 1,242 cc four across the nose, ~55 kW (75 PS) at 5,500 and 110 Nm at 4,000, ~960
// kg, 3,832 x 1,634 mm, wheelbase 2,446 mm; ~168 km/h, ~13.2 s): the 6,200 limit, the 62 / 38 split,
// the ratios (3.58 / 1.93 / 1.28 / 0.95 / 0.76) and the final drive (set for ~168 km/h), 165/65 R13
// tyres, the 1.42 track, Cd 0.35 x 1.9 m^2, the CG, the springs; no ABS. Its newer cousin is the
// roster's Fiester (the Mk7).` },
  { id: 'fjord-fokuss', kind: 'fokuss', sw: 'fokuss', name: 'Fjord Fokuss 1.6 Zetec', cls: 'road', cyl: 4, layout: 'inline',
    engine: 'front', mount: 'trans', doors: FOUR, stock: '[3, 3, 4, 4, 8]', eng: "[1.6, 'na']", third: '#16181d',
    tyre: [195, 60, 15], mass: 1180, lf: 1.0, lr: 1.615, len: 4.175, wid: 1.7, track: 1.48, drive: 1.0, bias: 0.64,
    cg: 0.53, rideH: 0.14, aids: 'abs: true, tcs: false', mu: 1.1,
    curve: 'idle: 850, low: 0.55, nm: 145, nmFrom: 3500, nmTo: 4500,\n    kw: 74, kwAt: 6000, redline: 6500',
    red: [6500, 6200, 3200, 850], gears: [3.58, 2.05, 1.39, 1.04, 0.81], cd: [0.33, 2.0], sus: [1.5, 0.36],
    colours: ['#3a5d94', '#16181d', '#2a2f38', '#c9ccd4'], used: '{ used: 1200 }', roll: '{ round: 0.5, side: 0.5 }', wake: 0.5,
    profile: '[[0, 0.65], [0.02, 1.05], [0.08, 1.36], [0.52, 1.44], [0.68, 1.05], [0.95, 0.82], [1, 0.58]]',
    pglass: '[0.1, 0.68]', pwaist: 0.92, spot: '[0.38, 2]', smoke: '{ pipes: [[-0.5, 0.3]] }', top: 185, zero: 11.3,
    real: 'Ford Focus Mk1 1.6 Zetec 100 PS (1998-2004, 5MT, FWD)', realNote: 'Wikipedia: 74 kW, 145 Nm, 185 km/h, 0-62 mph 10.9 s (0-100 EST ~11.3)',
    comment: `// Ford Focus Mk1 1.6 Zetec (1998-2004, five-speed IB5 manual, FWD; en.wikipedia.org/wiki/Ford_Focus_
// (first_generation)): the 1.6 four across the nose, 74 kW (100 PS) and 145 Nm; kerb weight 1,150-
// 1,364 kg by model, 4,175 x 1,700 mm hatchback, wheelbase 2,615 mm, height 1,440 mm; top speed 185
// km/h (115 mph), 0-62 mph 10.9 s. EST (the page gave none): the power's 6,000 rpm and the torque's
// band (3,500-4,500), the 6,500 limit, a kerb weight of 1,180 kg with 62 / 38, the ratios (3.58 /
// 2.05 / 1.39 / 1.04 / 0.81) and the final drive (set for 185 km/h), 195/60 R15 tyres, the 1.48
// track, Cd 0.33 x 2.0 m^2, the CG, the springs; ABS, no traction control.` },
  { id: 'honder-crex', kind: 'crex', sw: 'crex', name: 'Honder CRX 1.6 VTi', cls: 'road', cyl: 4, layout: 'inline',
    engine: 'front', mount: 'trans', doors: TWO, stock: '[5, 4, 5, 4, 8]', eng: "[1.6, 'na']", third: '#16181d',
    tyre: [195, 55, 15], mass: 1000, lf: 0.95, lr: 1.42, len: 3.99, wid: 1.695, track: 1.46, drive: 1.0, bias: 0.62,
    cg: 0.43, rideH: 0.11, aids: 'abs: false, tcs: false', mu: 1.2,
    curve: 'idle: 900, low: 0.6, nm: 155, nmFrom: 5000, nmTo: 6000,\n    kw: 110, kwAt: 6400, redline: 7800',
    red: [7800, 7400, 4500, 900], gears: [3.23, 2.105, 1.458, 1.107, 0.848], cd: [0.32, 1.7], sus: [2.0, 0.32],
    colours: ['#c42a22', '#16181d', '#2a2f38', '#c9ccd4'], used: '{ used: 6000 }', roll: '{ round: 0.6, side: 0.4 }', wake: 0.45,
    profile: '[[0, 0.7], [0.04, 1.0], [0.2, 1.15], [0.32, 1.25], [0.5, 1.25], [0.66, 0.92], [0.95, 0.7], [1, 0.45]]',
    pglass: '[0.18, 0.66]', pwaist: 0.85, spot: '[0.4, 2]', smoke: '{ pipes: [[-0.5, 0.3]] }', top: 205, zero: 8.3,
    real: 'Honda CR-X 1.6i-VT B16A 150 PS (1992-97, 5MT, FWD)', realNote: 'power Wikipedia (the European 1.6i-VT, 110 kW); top speed and 0-100 EST (from memory)',
    comment: `// Honda CR-X 1.6i-VT (1992-97, five-speed manual, FWD; en.wikipedia.org/wiki/Honda_CR-X): the B16A
// VTEC 1.6 four across the nose, the European 1.6i-VT's 110 kW (150 PS; the Japanese SiR 118 kW).
// EST (the page gave no figures for the car): the power's 6,400 rpm and the torque (155 Nm at
// 5,000-6,000), the 7,800 limit, a kerb weight of 1,000 kg with 62 / 38, 3,990 x 1,695 mm,
// wheelbase 2,370 mm, height 1,250 mm, the ratios (3.23 / 2.105 / 1.458 / 1.107 / 0.848) and the
// final drive (set for ~205 km/h), 195/55 R15 tyres, the 1.46 track, Cd 0.32 x 1.7 m^2, the CG,
// the stiff springs; no ABS. ~205 km/h, ~8.3 s (EST, from memory). Its race version (the Group A /
// N CRX) is the upgrade target, later.` },
  { id: 'nissun-pulsah', kind: 'pulsah', sw: 'pulsah', name: 'Nissun Pulsah GTi-Arr', cls: 'road', cyl: 4, layout: 'inline',
    engine: 'front', mount: 'trans', doors: TWO, stock: '[6, 5, 4, 4, 8]', eng: "[2.0, 'turbo']", third: '#16181d',
    tyre: [205, 55, 15], mass: 1220, lf: 0.97, lr: 1.46, len: 4.146, wid: 1.66, track: 1.43, drive: 0.5, bias: 0.64,
    cg: 0.5, rideH: 0.13, aids: 'abs: true, tcs: false', mu: 1.15,
    curve: 'idle: 900, low: 0.5, nm: 284, nmFrom: 3800, nmTo: 5000,\n    kw: 169, kwAt: 6400, redline: 7000',
    red: [7000, 6700, 3800, 900], gears: [3.214, 1.909, 1.392, 1.0, 0.743], cd: [0.34, 1.9], sus: [1.8, 0.34],
    colours: ['#e4e5e8', '#16181d', '#2a2f38', '#c9ccd4'], used: "{ used: 12000, parts: 'dear' }", roll: '{ round: 0.5, side: 0.5 }', wake: 0.5,
    turbo: '{ spoolS: 0.7, naShare: 0.5 }',
    profile: '[[0, 0.7], [0.02, 1.1], [0.1, 1.32], [0.5, 1.4], [0.68, 1.0], [0.95, 0.8], [1, 0.55]]',
    pglass: '[0.1, 0.68]', pwaist: 0.92, spot: '[0.4, 2]', smoke: '{ pipes: [[-0.5, 0.3]] }', top: 232, zero: 5.4,
    real: 'Nissan Pulsar GTI-R (N14, 1990-94, SR20DET 230 PS, 5MT, ATTESA 4WD)', realNote: 'Wikipedia: 169 kW at 6,400, 284 Nm at 4,800, 1,220 kg, 232 km/h, 0-100 5.4 s',
    comment: `// Nissan Pulsar GTI-R (N14, 1990-94, five-speed manual, ATTESA four-wheel drive;
// en.wikipedia.org/wiki/Nissan_Pulsar): the SR20DET 2.0 turbo four across the nose, 169 kW (230 PS)
// at 6,400 and 284 Nm at 4,800; kerb weight 1,220 kg; 232 km/h (the maker's claim), 0-100 5.4 s; the
// N14's 4,146 x 1,660 mm, wheelbase 2,430 mm, height 1,400 mm. The Group A rally homologation base.
// EST (the page gave none): the 7,000 limit, a 50 / 50 drive split (ATTESA's split not stated), the
// 62 / 38 weight split, the ratios (3.214 / 1.909 / 1.392 / 1.0 / 0.743) and the final drive (set
// for 232 km/h), 205/55 R15 tyres, the 1.43 track, Cd 0.34 x 1.9 m^2, the CG, the springs; ABS, no
// traction control. Its turbo in physics/turbo.ts (a small single, EST). Its rally version is the
// upgrade target, later.` },
];
