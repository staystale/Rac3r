// CAR BATCH 12's eleven cars' data (scratch; read by _addcars12.mjs)
// wheel: [width mm, aspect %, rim in] or { r, w } (a radius and a width, m) for the slicks
// topKph + topRpm: the gearing is set so the top gear holds topRpm at topKph (final drive)
const PROTO_PROFILE = '[[0, 0.95], [0.06, 0.95], [0.08, 0.74], [0.36, 0.82], [0.46, 1.04], [0.58, 1.08], [0.66, 0.84], [0.9, 0.56], [1, 0.32]]';
const LMP_PROFILE = '[[0, 0.95], [0.07, 0.95], [0.09, 0.76], [0.4, 0.88], [0.48, 1.0], [0.6, 1.03], [0.68, 0.82], [0.92, 0.58], [1, 0.36]]';
const SLICK_LOOK = { wF: 0.29, wR: 0.355, dia: 0.71, rim: 0.457 };
export const CARS = [
  { id: 'jagwar-xjr9', kind: 'xjr9', sw: 'xjr9', name: 'Jagwar XJR-9', cls: 'proto', rimIn: 18,
    cyl: 12, layout: 'v', engine: 'mid', mount: 'long', radiator: 'sides', pipes: 2,
    cg: 0.3, rideH: 0.05, aids: 'abs: false, tcs: false', mass: 880, len: 4.78, wid: 2.0,
    wb: 2.78, front: 0.42, track: 1.6, wheel: { r: 0.355, w: 0.355 }, look: SLICK_LOOK,
    drive: 0.0, bias: 0.58, caF: 140000, caR: 200000, mu: 1.75,
    curve: 'idle: 2500, low: 0.5, nm: 828, nmFrom: 4500, nmTo: 6000,\n    kw: 559, kwAt: 7200, redline: 7800',
    red: [7800, 7400, 4500, 2500], gears: [3.0, 2.0, 1.52, 1.2, 0.95], topKph: 394, topRpm: 7200,
    cd: [0.31, 1.9], extra: ['aeroK: 1.8, downforceF: 1.2, downforceR: 1.8'], sus: [3.0, 0.3],
    colours: ['#5a2d82', '#f0f0ea', '#2a2f38', '#16181d'], third: '#f0f0ea',
    stock: '[9, 9, 9, 9, 8]', eng: "[7.0, 'na']", used: '{ used: 1500000 }',
    roll: '{ round: 0.5, side: 0.15 }', wake: 0.4, shade: 'null',
    profile: PROTO_PROFILE, plen: 4.78, pwaist: 0.74, pglass: '[0.44, 0.66]',
    spot: '[0.24, 2]', smoke: '{ pipes: [[-0.5, -0.08], [-0.5, 0.08]] }', zero: 3.1,
    real: 'Jaguar XJR-9 (1988 Group C, 7.0 V12, 5MT, RWD; Le Mans trim)',
    realNote: 'Wikipedia: 559 kW at 7,200, 828 Nm at 5,500, 880 kg, 4,780 x 2,000 mm, wheelbase 2,780, 394 km/h (245 mph); 0-100 EST',
    comment: `// Jaguar XJR-9 (1988 Group C; en.wikipedia.org/wiki/Jaguar_XJR-9): the 7.0 L (6,995 cc) 60-degree
// V12 behind the driver (no turbo), 559 kW (750 hp) at 7,200 and 828 Nm at 5,500, the March / TWR
// five-speed manual, RWD, 880 kg (the page's kerb weight, taken as the race weight), 4,780 x
// 2,000 x 1,100 mm, wheelbase 2,780, 394 km/h (245 mph; the Le Mans trim). EST (the page gave
// none): the 7,800 limit, the ratios and the final drive (set for the 394 km/h at the power's
// 7,200 rpm), the 42 / 58 weight split and the 1.60 track (the TS010's), the 355/710-18 slick,
// Cd 0.36 x 1.9 m^2 (set to reach the 394), the downforce (the TS010's Le Mans trim, ClA 3.0), the
// CG, grip and stiffness (slicks), the springs; no ABS or traction control, 0-100 3.1 s.` },
  { id: 'sowber-c9', kind: 'c9', sw: 'c9', name: 'Sowber-Mershady C9', cls: 'proto', rimIn: 18,
    cyl: 8, layout: 'v', engine: 'mid', mount: 'long', radiator: 'sides', pipes: 2,
    cg: 0.3, rideH: 0.05, aids: 'abs: false, tcs: false', mass: 905, len: 4.8, wid: 2.0,
    wb: 2.77, front: 0.42, track: 1.6, wheel: { r: 0.355, w: 0.355 }, look: SLICK_LOOK,
    drive: 0.0, bias: 0.58, caF: 140000, caR: 200000, mu: 1.75,
    curve: 'idle: 2500, low: 0.5, nm: 784, nmFrom: 4500, nmTo: 5500,\n    kw: 545, kwAt: 6800, redline: 7000',
    red: [7000, 6700, 4300, 2500], gears: [3.0, 2.0, 1.52, 1.2, 0.95], topKph: 390, topRpm: 6800,
    cd: [0.305, 1.9], extra: ['aeroK: 1.8, downforceF: 1.2, downforceR: 1.8'], sus: [3.0, 0.3],
    colours: ['#cfd2d6', '#1c1e24', '#2a2f38', '#16181d'], third: '#00a0c8',
    stock: '[9, 9, 9, 9, 8]', eng: "[5.0, 'turbo']", used: '{ used: 1500000 }',
    turbo: '{ spoolS: 0.7, naShare: 0.5 }',
    roll: '{ round: 0.5, side: 0.15 }', wake: 0.4, shade: 'null',
    profile: PROTO_PROFILE.replace('0.58, 1.08', '0.57, 1.07'), plen: 4.8, pwaist: 0.72,
    pglass: '[0.43, 0.65]',
    spot: '[0.24, 2]', smoke: '{ pipes: [[-0.5, -0.08], [-0.5, 0.08]] }', zero: 3.1,
    real: 'Sauber-Mercedes C9 (1989 Group C, 5.0 V8 twin turbo, 5MT, RWD)',
    realNote: 'Wikipedia: 545-611 kW (720-820 hp) at 7,000, 784 Nm, 905 kg, 4,800 x 2,000 mm, wheelbase 2,770, track 1,600, 400 km/h in qualifying; the race power and top speed EST',
    comment: `// Sauber-Mercedes C9 (1989 Group C; en.wikipedia.org/wiki/Sauber_C9): the Mercedes M119 5.0 L
// (4,973 cc) 90-degree V8 behind the driver on two KKK turbochargers, 545 to 611 kW (720 to 820
// hp) at 7,000 (the 720 hp race figure taken, the higher is the qualifying one) and 784 Nm, the
// Hewland VGC five-speed manual, RWD, 905 kg, 4,800 x 2,000 x 1,070 mm, wheelbase 2,770, track
// 1,600 (the page; Michelin tyres), 400 km/h in 1989 qualifying (the race top speed taken as 390).
// EST (the page gave none): the power's rpm (6,800; the page's 7,000 is the rev limit, drivers
// kept to 6,500 in races), the ratios and the final drive, the 42 / 58 weight split, the
// 355/710-18 slick (the TS010's), Cd 0.36 x 1.9 m^2 (set to reach the 390), the downforce (the
// TS010's), the turbos' spool (physics/turbo.ts), the CG, grip and stiffness, the springs; no
// ABS or traction control, 0-100 3.1 s.` },
  { id: 'ordi-r18', kind: 'r18', sw: 'r18tdi', name: 'Ordi R18 TDI', cls: 'proto', rimIn: 18,
    cyl: 6, layout: 'v', engine: 'mid', mount: 'long', radiator: 'sides', pipes: 2,
    cg: 0.3, rideH: 0.05, aids: 'abs: false, tcs: true', mass: 900, len: 4.65, wid: 2.0,
    wb: 2.95, front: 0.45, track: 1.65, wheel: { r: 0.355, w: 0.31 },
    look: { wF: 0.3, wR: 0.31, dia: 0.71, rim: 0.457 },
    drive: 0.0, bias: 0.58, caF: 140000, caR: 200000, mu: 1.75,
    curve: 'idle: 1500, low: 0.55, nm: 900, nmFrom: 2500, nmTo: 4200,\n    kw: 403, kwAt: 4300, redline: 5000',
    red: [5000, 4800, 3000, 1500], gears: [2.6, 2.0, 1.62, 1.36, 1.17, 1.02], topKph: 330, topRpm: 4300,
    cd: [0.4, 1.85], extra: ['aeroK: 1.8, downforceF: 1.2, downforceR: 1.8'], sus: [3.0, 0.3],
    colours: ['#d9dce0', '#1c1e24', '#2a2f38', '#16181d'], third: '#c8102e',
    stock: '[9, 9, 9, 9, 8]', eng: "[3.7, 'diesel']", used: '{ used: 1200000 }',
    turbo: '{ spoolS: 0.5, naShare: 0.45 }',
    roll: '{ round: 0.5, side: 0.15 }', wake: 0.4, shade: 'null',
    profile: LMP_PROFILE, plen: 4.65, pwaist: 0.7, pglass: '[0.46, 0.68]',
    spot: '[0.24, 2]', smoke: '{ pipes: [[-0.45, -0.06], [-0.45, 0.06]] }', zero: 2.8,
    real: 'Audi R18 TDI (2011 LMP1, 3.7 V6 twin-turbo diesel, 6-speed sequential, RWD; no hybrid)',
    realNote: 'Wikipedia: over 403 kW (540 hp), 900 Nm, 900 kg with ballast, 4,650 x 2,000 mm; top speed and 0-100 EST',
    comment: `// Audi R18 TDI (2011, the non-hybrid LMP1; en.wikipedia.org/wiki/Audi_R18): the 3.7 L V6
// turbodiesel behind the driver, "over 540 horsepower" (403 kW) and 900 Nm, the Xtrac six-speed
// sequential, RWD, 900 kg (850 kg and 50 kg of ballast), 4,650 x 2,000 x 1,030 mm; Michelin
// tyres. The e-tron's flywheel hybrid is not built (no hybrid system in the game). EST (the page
// gave none): the power's rpm (4,300) and the 5,000 limit, the torque's band, the wheelbase
// (2.95 m; the page gave only that it is shorter than the R15's), the 45 / 55 weight split, the
// 1.65 track, the ratios (the R13's) and the final drive (set for ~330 km/h), the 31/71-18 slick,
// Cd 0.36 x 1.85 m^2 and the downforce (the R13's Le Mans trim), the turbos (physics/turbo.ts),
// the CG, the springs; traction control on, no ABS (LMP1's), 0-100 2.8 s.` },
  { id: 'pugoat-908', kind: 'p908', sw: 'p908', name: 'Pugoat 908 HDi FAP', cls: 'proto', rimIn: 18,
    cyl: 12, layout: 'v', engine: 'mid', mount: 'long', radiator: 'sides', pipes: 2,
    cg: 0.3, rideH: 0.05, aids: 'abs: false, tcs: true', mass: 930, len: 4.65, wid: 2.0,
    wb: 2.95, front: 0.44, track: 1.65, wheel: { r: 0.355, w: 0.31 },
    look: { wF: 0.3, wR: 0.31, dia: 0.71, rim: 0.457 },
    drive: 0.0, bias: 0.58, caF: 140000, caR: 200000, mu: 1.75,
    curve: 'idle: 1500, low: 0.55, nm: 1200, nmFrom: 2000, nmTo: 3600,\n    kw: 540, kwAt: 4800, redline: 5500',
    red: [5500, 5300, 3200, 1500], gears: [2.6, 2.0, 1.62, 1.36, 1.17, 1.02], topKph: 335, topRpm: 5500,
    cd: [0.36, 1.85], extra: ['aeroK: 1.8, downforceF: 1.2, downforceR: 1.8'], sus: [3.0, 0.3],
    colours: ['#eef0f2', '#1c3f95', '#2a2f38', '#16181d'], third: '#16181d',
    stock: '[9, 9, 9, 9, 8]', eng: "[5.5, 'diesel']", used: '{ used: 1000000 }',
    turbo: '{ spoolS: 0.5, naShare: 0.45 }',
    roll: '{ round: 0.5, side: 0.15 }', wake: 0.4, shade: 'null',
    profile: LMP_PROFILE.replace('1.03', '1.05'), plen: 4.65, pwaist: 0.7, pglass: '[0.46, 0.68]',
    spot: '[0.24, 2]', smoke: '{ pipes: [[-0.45, -0.06], [-0.45, 0.06]] }', zero: 2.8,
    real: 'Peugeot 908 HDi FAP (2007-10 LMP1, 5.5 V12 twin-turbo diesel, 6-speed sequential, RWD)',
    realNote: 'Wikipedia: over 540 kW (730 hp), 1,200 Nm, 930 kg, 4,650 x 2,000 mm, wheelbase 2,950; top speed and 0-100 EST',
    comment: `// Peugeot 908 HDi FAP (2007-10, the diesel LMP1; en.wikipedia.org/wiki/Peugeot_908_HDi_FAP): the
// 5.5 L 100-degree V12 twin-turbo diesel behind the driver, "over 730 horsepower" (540 kW) and
// 1,200 Nm, a six-speed sequential, RWD, about 930 kg (925 kg the minimum), 4,650 x 2,000 mm,
// wheelbase 2,950; Michelin tyres. EST (the page gave none): the power's rpm (4,500) and the 5,500
// limit, the torque's band, the 44 / 56 weight split, the track (1.65: the page's "axle track
// 2,000 mm" is the car's width), the ratios (the R13's) and the final drive (set for ~335 km/h),
// the 31/71-18 slick, Cd 0.36 x 1.85 m^2 and the downforce (the R13's), the turbos
// (physics/turbo.ts), the CG, the springs; traction control on, no ABS, 0-100 2.8 s.` },
  { id: 'chevvy-silverardo', kind: 'silverardo', sw: 'silverardo',
    name: 'Chevvy Silverardo Trophy Truck', cls: 'offroad', rimIn: 17, stockTyre: 'all-terrain',
    cyl: 8, layout: 'v', engine: 'front', mount: 'long', radiator: 'rear', pipes: 2,
    cg: 0.95, rideH: 0.6, aids: 'abs: false, tcs: false', mass: 2800, len: 5.6, wid: 2.35,
    wb: 3.15, front: 0.5, track: 2.0, wheel: { r: 0.5, w: 0.34 },
    look: { wF: 0.34, wR: 0.34, dia: 1.0, rim: 0.432 },
    drive: 0.0, bias: 0.6, caF: 150000, caR: 190000, mu: 1.07,
    curve: 'idle: 1000, low: 0.6, nm: 1050, nmFrom: 4000, nmTo: 5000,\n    kw: 671, kwAt: 6000, redline: 6500',
    red: [6500, 6200, 3200, 1000], gears: [2.48, 1.48, 1.0], final: 5.0, topKph: 225,
    cd: [0.6, 3.2], extra: ['izzK: 3.4'], sus: [0.9, 0.45],
    colours: ['#c42a22', '#16181d', '#2a2f38', '#16181d'], third: '#f2c200',
    stock: '[8, 8, 9, 8, 8]', eng: "[7.0, 'na']", used: '{ used: 400000 }',
    roll: '{ round: 0.25, side: 0.5 }', wake: 0.85,
    shade: 'crests([0.05, 0.34], [0.4, 0.55], [0.63, 0.95])',
    profile: '[[0, 1.0], [0.02, 1.4], [0.3, 1.42], [0.34, 1.55], [0.38, 2.05], [0.58, 2.1], [0.66, 1.6], [0.95, 1.42], [1, 1.05]]',
    windows: '[[0.42, 0.575, 1.62, 1.98], [0.59, 0.66, 1.6, 2.1]]', plen: 5.6, pwaist: 1.55,
    pglass: '[0.38, 0.58]',
    spot: '[0.5, 2]', smoke: '{ pipes: [[-0.25, -0.5], [-0.25, 0.5]] }', zero: null,
    real: 'Chevrolet Silverado trophy truck (open class, spaceframe, RWD)',
    realNote: 'Wikipedia Trophy truck: a V8 of 800 hp and up (over 1,100 quoted), about 2,900 kg wet, 24 / 36 in of travel, 40 in tyres on 17 in rims; Jimco / Mason: wheelbase 3.1-3.18 m, 2.7-2.8 t ready; the 900 hp / top speed EST',
    comment: `// Chevrolet Silverado trophy truck (an open-class spaceframe truck under a fibreglass Silverado
// body; en.wikipedia.org/wiki/Trophy_truck, read 12-08, and the Jimco / Mason Motorsports specs
// quoted in src/ttfeel.ts): a naturally aspirated Chevrolet V8 "in excess of 800 hp" (over 1,100
// quoted) and 950 lb-ft at the top, three-speed automatic or six-speed sequential, RWD, about
// 2.7-2.9 t ready, 24 in front and 36 in rear wheel travel, tyres 40 in tall on 17-inch rims, a
// 3.1-3.18 m wheelbase. The same real numbers as the Effing-150, in the 2.8 t / 40 in form. EST
// (no figures for this make): 900 hp (671 kW) at 6,000 (inside the published range) and 1,050
// Nm (the page's torque scaled to it), the 6,500 limit, a three-speed automatic's ratios and the
// 5.0 final drive (the Effing-150's), the 5.6 x 2.35 m body and 2.0 m track, 50 / 50, Cd 0.6 x
// 3.2 m^2, the CG height, the long-travel springs, the tyres' grip and stiffness, the yaw
// inertia (src/ttfeel.ts's).` },
  { id: 'bigfut-monsta', kind: 'bigfut', sw: 'bigfut', name: 'Bigfut Monsta Truck',
    cls: 'offroad', rimIn: 25, stockTyre: 'all-terrain',
    cyl: 8, layout: 'v', engine: 'front', mount: 'long', radiator: 'front', pipes: 2,
    cg: 1.5, rideH: 0.9, aids: 'abs: false, tcs: false', mass: 4536, len: 5.2, wid: 3.5,
    wb: 3.3, front: 0.5, track: 2.4, wheel: { r: 0.838, w: 1.09 },
    look: { wF: 1.09, wR: 1.09, dia: 1.676, rim: 0.635 },
    drive: 0.5, bias: 0.5, caF: 500000, caR: 500000, mu: 1.0,
    curve: 'idle: 1500, low: 0.6, nm: 1500, nmFrom: 4500, nmTo: 6000,\n    kw: 1119, kwAt: 7000, redline: 7800',
    red: [7800, 7400, 4000, 1500], gears: [1.76, 1.0], final: 20, topKph: 124,
    cd: [0.8, 8.5], extra: [], sus: [0.8, 0.9],
    colours: ['#1b4fa0', '#e8e8e8', '#2a2f38', '#16181d'], third: '#d62a1f',
    stock: '[7, 6, 8, 7, 8]', eng: "[9.4, 'turbo']", used: '{ used: 400000 }',
    roll: '{ round: 0.3, side: 0.6 }', wake: 1,
    shade: 'crests([0.05, 0.3], [0.38, 0.56], [0.64, 0.95])',
    profile: '[[0, 1.8], [0.02, 2.2], [0.34, 2.25], [0.38, 3.2], [0.56, 3.3], [0.62, 2.4], [0.95, 2.2], [1, 1.9]]',
    plen: 5.2, pwaist: 2.2, pglass: '[0.36, 0.6]',
    spot: '[0.5, 2]', smoke: '{ pipes: [[-0.25, -0.5], [-0.25, 0.5]] }', zero: 4.1,
    real: 'Bigfoot (a Monster Jam-spec monster truck, a Ford F-series body on a tube frame)',
    realNote: 'Wikipedia Monster truck: engines up to 575 ci (9.42 L), at least 10,000 lb (4,500 kg), 66 x 43 in tyres on 25 in rims, about 12 ft tall; power and top speed EST (as the Gravedigga)',
    comment: `// Bigfoot, a Monster Jam-spec monster truck (en.wikipedia.org/wiki/Monster_truck, read 12-09): the
// same class rules as the Gravedigga - engines "up to 575 cubic inches (9.42 L)", supercharged on
// methanol, "at least 10,000 pounds (4,500 kg)", 66 x 43 inch tyres on 25-inch rims, about 12 feet
// (3.7 m) tall, a modified two-speed automatic, four-wheel steering. The page gives no figure that
// separates one truck from another (Bigfoot 5's 10-foot tyres are a one-off giant), so the
// numbers are the class's, the Gravedigga's: EST 1,119 kW (1,500 hp) at 7,000, 1,500 Nm, the 7,800
// limit, 1.76 / 1.0 and a final drive of 20, the 5.2 x 3.5 m footprint (a 3.3 m wheelbase, track
// 2.4 m), 4WD, Cd 0.8 x 8.5 m^2, the CG, the soft four-link springs and the tyres' grip; no ABS
// or traction control. Its own body and blue.` },
  { id: 'fent-942', kind: 'fent942', sw: 'fent942', name: 'Fent 942 Varrio', cls: 'offroad',
    rimIn: 38, stockTyre: 'ag-lug',
    cyl: 6, layout: 'inline', engine: 'front', mount: 'long', radiator: 'front', pipes: 1,
    cg: 1.05, rideH: 0.45, aids: 'abs: false, tcs: false', mass: 11780, len: 5.5, wid: 2.55,
    wb: 3.15, front: 0.45, track: 1.9, wheel: [650, 65, 38],
    drive: 0.5, bias: 0.65, caF: 362500, caR: 633900, mu: 1.33,
    curve: 'idle: 800, low: 0.65, nm: 1970, nmFrom: 1300, nmTo: 1500,\n    kw: 305, kwAt: 1900, redline: 2100',
    red: [2100, 2000, 1000, 800], gears: [4.2, 2.7, 1.8, 1.25, 0.9], topKph: 50, topRpm: 2100,
    cd: [0.9, 8], extra: ['aeroK: 0.8, downforceF: 0.0, downforceR: 0.0'], sus: [1.1, 0.55],
    colours: ['#4f9a35', '#c9ccd2', '#37474f', '#d9d9d9'], third: '#c9ccd2',
    stock: '[3, 3, 3, 3, 8]', eng: "[9.0, 'diesel']", used: "{ used: 250000, parts: 'dear' }",
    turbo: '{ spoolS: 1.0, naShare: 0.5 }',
    roll: '{ round: 0.1, side: 0.95 }', wake: 0.3,
    shade: '[[0.04, 0.96, 0.12, \'shine\'], [0.04, 0.96, 0.88, \'shade\']]',
    profile: '[[0, 1.2], [0.3, 1.2], [0.32, 3.0], [0.6, 3.0], [0.62, 1.55], [1, 1.45]]',
    windows: '[[0.335, 0.43, 1.45, 2.8], [0.445, 0.59, 1.35, 2.8]]', plen: 5.5, pwaist: 1.6,
    pglass: '[0.33, 0.6]',
    spot: '[0.78, 2]', smoke: '{ pipes: [[0.28, -0.3]], up: true }', zero: null,
    real: 'Fendt 942 Vario (2019-, MAN 9.0 L six, stepless Vario, 4WD)',
    realNote: 'Fendt technical data / tractordata: 305 kW (415 hp, ECE R 120), 1,970 Nm at 1,500, 11,780 kg unladen, 50 km/h (EST)',
    comment: `// Fendt 942 Vario (Gen7; Fendt's technical data api.fendt.com/techdata/GB/en/1153774, tractordata.com
// and FWI's 942 launch story): the MAN 9.0 L six-cylinder turbodiesel along the front, 305 kW (415
// hp, ECE R 120) and 1,970 Nm at 1,500 rpm, the stepless Vario (driven here as five steps, as the
// Fastrac's), four-wheel drive, 11,780 kg unladen (tractordata 11,779; 20,000 kg permitted), a
// wheelbase of about 3.15 m (sources 3.14 / 3.15 differ). EST: the power's rpm (1,700) and the
// 2,100 limit, 50 km/h (the stepless drive's usual road speed; the real one is a legal limit),
// the 5.5 x 2.55 m footprint (its length without weights), the 1.9 m track, 45 / 55, 650/65 R38
// tyres (all four drawn alike, as the Fastrac's; the real fronts are smaller), Cd 0.9 x 8 m^2,
// the CG and ride height (the Fastrac's), the springs; no ABS. Its turbo in physics/turbo.ts.` },
  { id: 'massie-8s265', kind: 'mf8s', sw: 'mf8s', name: 'Massie Fergusson 8S.265',
    cls: 'offroad', rimIn: 38, stockTyre: 'ag-lug',
    cyl: 6, layout: 'inline', engine: 'front', mount: 'long', radiator: 'front', pipes: 1,
    cg: 1.0, rideH: 0.42, aids: 'abs: false, tcs: false', mass: 8700, len: 5.2, wid: 2.5,
    wb: 3.05, front: 0.45, track: 1.85, wheel: [600, 65, 38],
    drive: 0.5, bias: 0.65, caF: 267700, caR: 468100, mu: 1.33,
    curve: 'idle: 800, low: 0.65, nm: 1200, nmFrom: 1000, nmTo: 1500,\n    kw: 197.6, kwAt: 1900, redline: 2200',
    red: [2200, 2100, 1100, 800], gears: [4.2, 2.7, 1.8, 1.25, 0.9], topKph: 50, topRpm: 2200,
    cd: [0.9, 7.5], extra: ['aeroK: 0.8, downforceF: 0.0, downforceR: 0.0'], sus: [1.1, 0.55],
    colours: ['#b3202a', '#2b2f33', '#37474f', '#d9d9d9'], third: '#2b2f33',
    stock: '[3, 3, 3, 3, 8]', eng: "[7.4, 'diesel']", used: "{ used: 180000, parts: 'dear' }",
    turbo: '{ spoolS: 1.0, naShare: 0.5 }',
    roll: '{ round: 0.1, side: 0.95 }', wake: 0.3,
    shade: '[[0.04, 0.96, 0.12, \'shine\'], [0.04, 0.96, 0.88, \'shade\']]',
    profile: '[[0, 1.15], [0.3, 1.15], [0.32, 2.95], [0.6, 2.95], [0.62, 1.5], [1, 1.4]]',
    windows: '[[0.335, 0.43, 1.45, 2.75], [0.445, 0.59, 1.35, 2.75]]', plen: 5.2, pwaist: 1.55,
    pglass: '[0.33, 0.6]',
    spot: '[0.78, 2]', smoke: '{ pipes: [[0.28, -0.3]], up: true }', zero: null,
    real: 'Massey Ferguson 8S.265 (2020-, AGCO Power 7.4 L six, Dyna-VT, 4WD)',
    realNote: 'MF brochure / tractordata: 197.6 kW (265 hp; 210 kW with EPM), 1,200 Nm at 1,000-1,500, 8,700 kg shipping (10,000 operating), wheelbase 3.05 m, 50 km/h Eco (EST)',
    comment: `// Massey Ferguson 8S.265 (2020-; AGCO's brochure, tractordata.com/farm-tractors/011/0/3/
// 11035-massey-ferguson-8s265.html, machinerylink.com; the sources differ and are noted): the
// AGCO Power 7.4 L six-cylinder turbodiesel along the front, 265 hp (197.6 kW) rated (285 hp / 210
// kW with Engine Power Management; the rated figure is taken), 1,200 Nm at 1,000-1,500 rpm, the
// Dyna-VT stepless drive (driven here as five steps), four-wheel drive, 8,700 kg shipping (10,000
// kg operating; the shipping weight taken), wheelbase 3.05 m, 43 km/h (SuperEco) to 53 km/h (Eco).
// EST: the power's rpm (1,900) and the 2,200 limit, the top speed (50 km/h), the 5.2 x 2.5 m
// footprint, the 1.85 m track, 45 / 55, 600/65 R38 tyres (all four drawn alike), Cd 0.9 x 7.5
// m^2, the CG and ride height, the springs; no ABS. Its turbo in physics/turbo.ts.` },
  { id: 'fyat-500f', kind: 'nova500', sw: 'nova500', name: 'Fyat Nova 500 F', cls: 'road',
    rimIn: 12, cyl: 2, layout: 'inline', engine: 'rear', mount: 'long', radiator: 'rear', pipes: 1,
    cg: 0.5, rideH: 0.15, aids: 'abs: false, tcs: false', mass: 520, len: 2.97, wid: 1.32,
    wb: 1.84, front: 0.4, track: 1.12, wheel: [125, 80, 12],
    drive: 0.0, bias: 0.6, caF: 39000, caR: 43000, mu: 0.95,
    curve: 'idle: 800, low: 0.65, nm: 30, nmFrom: 2600, nmTo: 3400,\n    kw: 13, kwAt: 4600, redline: 5200',
    red: [5200, 5000, 2200, 800], gears: [3.25, 2.067, 1.3, 0.872], topKph: 95, topRpm: 5200,
    cd: [0.5, 1.45], extra: [], sus: [1.4, 0.38],
    colours: ['#e8dcc0', '#1c1d22', '#2a2f38', '#c9ccd4'], third: '#16181d',
    stock: '[3, 3, 3, 3, 7]', eng: "[0.5, 'na']", used: "{ used: 12000, parts: 'cheap' }",
    roll: '{ round: 0.6, side: 0.8 }', wake: 0.45, shade: 'null',
    profile: '[[0, 0.55], [0.04, 0.95], [0.1, 1.2], [0.5, 1.32], [0.66, 1.0], [0.92, 0.62], [1, 0.5]]',
    plen: 2.97, pwaist: 0.85, pglass: '[0.12, 0.7]',
    spot: '[0.4, 2]', smoke: '{ pipes: [[-0.5, 0.3]] }', zero: null,
    real: 'Fiat 500 F (1965-72, 499 cc air-cooled twin, 4MT, RWD, engine in the tail)',
    realNote: 'ADAC / zeperfs / all-andorra: 499 cc, 13 kW (18 PS), 95 km/h, 520 kg DIN; wheelbase about 1,840 (conceptcarz 72.4 in); the rest EST (never reaches 100 km/h)',
    comment: `// Fiat 500 F (1965-72; ADAC's catalogue entry for the 500 F, zeperfs.com/it/fiche12759-fiat-500-
// f.htm, all-andorra.com/fiat-500-f-from-1966, conceptcarz.com for the wheelbase): the 499 cc
// air-cooled twin in the tail, 13 kW (18 PS), four-speed, RWD, about 95 km/h, 520 kg (the
// factory's DIN weight), a wheelbase of about 1,840 mm (72.4 in). EST (no page gave them): the
// power's rpm (4,600) and the 5,200 limit, the 30 Nm torque, the ratios (the 126's, the same
// family's box, which the 126 row also marks unverified) and the final drive (set for 95 km/h),
// the 2,970 x 1,320 mm body, the 1.12 track, 40 / 60 (the rear engine's), 125 R12 tyres, Cd 0.5 x
// 1.45 m^2, the CG, the springs; no ABS. It never reaches 100 km/h: no 0-100 time.` },
  { id: 'renolt-four', kind: 'renolt4', sw: 'renolt4', name: 'Renolt Four GTL', cls: 'road',
    rimIn: 13, cyl: 4, layout: 'inline', engine: 'front', mount: 'long', radiator: 'front', pipes: 1,
    cg: 0.55, rideH: 0.17, aids: 'abs: false, tcs: false', mass: 700, len: 3.663, wid: 1.485,
    wb: 2.44, front: 0.62, track: 1.24, wheel: [135, 80, 13],
    drive: 1.0, bias: 0.65, caF: 52500, caR: 45500, mu: 0.95,
    curve: 'idle: 800, low: 0.65, nm: 68, nmFrom: 2500, nmTo: 3300,\n    kw: 25, kwAt: 4000, redline: 4600',
    red: [4600, 4400, 2200, 800], gears: [3.8, 2.06, 1.29, 0.85], topKph: 120, topRpm: 4600,
    cd: [0.47, 1.8], extra: [], sus: [1.4, 0.38],
    colours: ['#3d7ab8', '#1c1d22', '#2a2f38', '#c9ccd4'], third: '#16181d',
    stock: '[3, 3, 3, 3, 7]', eng: "[1.1, 'na']", used: "{ used: 3000, parts: 'cheap' }",
    roll: '{ round: 0.55, side: 0.6 }', wake: 0.5, shade: 'null',
    profile: '[[0, 0.7], [0.02, 1.2], [0.06, 1.45], [0.6, 1.47], [0.7, 1.05], [0.95, 0.85], [1, 0.6]]',
    plen: 3.663, pwaist: 1.0, pglass: '[0.1, 0.72]',
    spot: '[0.38, 2]', smoke: '{ pipes: [[-0.5, 0.3]] }', zero: null,
    real: 'Renault 4 GTL (1978-92, 1,108 cc four, 4MT, FWD)',
    realNote: 'Wikipedia: 3,663 x 1,485 x 1,470 mm, wheelbase 2,440, 600-750 kg, FWD, 4-speed from 1968, the 1,108 cc unit; power, torque, ratios and top speed EST',
    comment: `// Renault 4 GTL (1978-92; en.wikipedia.org/wiki/Renault_4): the 1,108 cc four (the Renault 6 TL's,
// "performance reduced for better economy") along the nose, front-wheel drive, a four-speed
// manual (from 1968), 3,663 x 1,485 x 1,470 mm, wheelbase 2,440 (2,395 on the left: the rear
// wheels are offset; the longer taken), kerb weight 600-750 kg (the GTL's 700 taken). EST (the
// page gave none): 25 kW (34 hp) at 4,000 and 68 Nm, the 5,200 limit, the ratios and the final
// drive (set for ~120 km/h), 62 / 38 front / rear, the 1.24 track, 135 R13 tyres, Cd 0.47 x
// 1.8 m^2, the CG, the soft springs; no ABS.` },
  { id: 'mershady-citarro', kind: 'citarro', sw: 'citarro', name: 'Mershady Citarro', cls: 'road',
    rimIn: 22, cyl: 6, layout: 'inline', engine: 'rear', mount: 'long', radiator: 'rear', pipes: 1,
    cg: 1.2, rideH: 0.25, aids: 'abs: true, tcs: true', mass: 11300, len: 12.135, wid: 2.55,
    wb: 5.9, front: 0.38, track: 2.1, trackR: 1.85, wheel: [275, 70, 22.5],
    drive: 0.0, bias: 0.5, caF: 270000, caR: 430000, mu: 0.85,
    curve: 'idle: 650, low: 0.7, nm: 900, nmFrom: 1200, nmTo: 1700,\n    kw: 170, kwAt: 2200, redline: 2600',
    red: [2600, 2400, 1200, 650], gears: [3.43, 2.01, 1.42, 1.0], topKph: 100, topRpm: 2600,
    cd: [0.65, 7.2], extra: [], sus: [1.2, 0.35],
    colours: ['#e4e6e8', '#2a5ea8', '#2a2f38', '#16181d'], third: '#f2a900',
    stock: '[3, 3, 3, 3, 8]', eng: "[6.4, 'diesel']", used: '{ used: 60000 }',
    turbo: '{ spoolS: 1.0, naShare: 0.5 }',
    roll: '{ round: 0.2, side: 0.95 }', wake: 1, shade: 'null',
    profile: '[[0, 0.6], [0.005, 3.05], [0.95, 3.13], [0.99, 2.0], [1, 0.8]]',
    plen: 12.135, pwaist: 1.1, pglass: '[0.03, 0.97]',
    spot: '[0.5, 2]', smoke: '{ pipes: [[-0.5, -0.3]] }', zero: null,
    real: 'Mercedes-Benz Citaro O530 solo 12 m (OM 906 hLA 6.4 L diesel, 4-speed Voith automatic, RWD)',
    realNote: 'Wikipedia: OM 906 hLA 170 kW, Voith DIWA 4-speed, 12,135 x 2,550 x 3,130 mm; weight (the page gives the range\'s gross), wheelbase, torque and speed EST; buses publish no 0-100',
    comment: `// Mercedes-Benz Citaro (O530, the 12 m solo; en.wikipedia.org/wiki/Mercedes-Benz_Citaro, buses
// publish no 0-100): the OM 906 hLA 6.4 L (6,374 cc) six-cylinder turbodiesel at the rear, 170 kW
// (the page's infobox entry), the four-speed Voith DIWA 854.5 automatic (driven here as a
// manual), RWD on twin rear wheels, 12,135 x 2,550 x 3,130 mm. EST (the page gave none; its
// 18,475-29,000 kg is the whole range's gross weight): a kerb weight of 11,300 kg, a wheelbase of
// 5.9 m with 38 / 62 front / rear (rear engine), the power's rpm (2,200), 900 Nm and the 2,600
// limit, the ratios (3.43 / 2.01 / 1.42 / 1.0) and the final drive (set for 100 km/h, the UK
// coach limit), 275/70 R22.5 tyres (the tracks 2.1 / 1.85, as the Envyro's), Cd 0.65 x 7.2 m^2,
// the CG (1.2 m), the springs; ABS and traction control.` },
];
