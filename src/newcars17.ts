// newcars17.ts - CAR BATCH 12, THE THIN CLASSES: eleven real vehicles for the classes with one to
// three cars: two Group C cars (the Jagwar XJR-9, the Sowber-Mershady C9), two non-hybrid LMP1s
// (the Ordi R18 TDI, the Pugoat 908 HDi FAP), a second trophy truck (the Chevvy Silverardo) and
// monster truck (Bigfut), two tractors (the Fent 942 Varrio, the Massie Fergusson 8S.265), two
// city cars (the Fyat Nova 500 F, the Renolt Four GTL) and a bus (the Mershady Citarro). Not
// built: the Porsche 962C (its page gave no figures), the Porsche 919 and the Toyota TS050
// (hybrids: no hybrid system exists), the Mini 850 (the same model line as the roster's Minnie
// Cooped S: one car, many specs). Each behind its own switch (core/fixes.ts) until the owner
// passes it; the two road cars in the UK traffic at their licensed share 
// (BATCH12_TRAFFIC). The figures are published ones
// where a page gave them (each row's comment names it); every number marked EST is a guess and
// says why. The names are PROPOSED (NOTES.md register).
import type { RosterRow } from './cars.ts';
import { dragOf, realCurve, tyreR } from './realcars.ts';

// Jaguar XJR-9 (1988 Group C; en.wikipedia.org/wiki/Jaguar_XJR-9): the 7.0 L (6,995 cc) 60-degree
// V12 behind the driver (no turbo), 559 kW (750 hp) at 7,200 and 828 Nm at 5,500, the March / TWR
// five-speed manual, RWD, 880 kg (the page's kerb weight, taken as the race weight), 4,780 x
// 2,000 x 1,100 mm, wheelbase 2,780, 394 km/h (245 mph; the Le Mans trim). EST (the page gave
// none): the 7,800 limit, the ratios and the final drive (set for the 394 km/h at the power's
// 7,200 rpm), the 42 / 58 weight split and the 1.60 track (the TS010's), the 355/710-18 slick,
// Cd 0.31 x 1.9 m^2 (set to reach the 394), the downforce (the TS010's Le Mans trim, ClA 3.0), the
// CG, grip and stiffness (slicks), the springs; no ABS or traction control, 0-100 3.1 s.
const XJR9: RosterRow = {
  id: 'jagwar-xjr9', name: 'Jagwar XJR-9', kind: 'xjr9', cls: 'proto', maker: 'jagwar',
  rimIn: 18,   // its real rim, inches (what tyres fit)
  cg: 0.3, rideH: 0.05, cyl: 12,
  aids: { abs: false, tcs: false },
  mass: 880, lf: 1.6124, lr: 1.1676, len: 4.78, wid: 2,
  trackWidth: 1.6,
  tyreWidth: 0.355, wheelR: 0.355,
  drive: 0, brakeBiasF: 0.58, caF: 140000,
  caR: 200000, mu: 1.75,
  curve: realCurve({ idle: 2500, low: 0.5, nm: 828, nmFrom: 4500, nmTo: 6000,
    kw: 559, kwAt: 7200, redline: 7800 }),
  redline: 7800, upshiftRpm: 7400, downshiftRpm: 4500, idleRpm: 2500,
  gears: [3, 2, 1.52, 1.2, 0.95], finalDrive: 2.57,
  dragC: dragOf(0.31, 1.9),
  aeroK: 1.8, downforceF: 1.2, downforceR: 1.8,
  susF: 3, susZ: 0.3,
  paint: '#5a2d82', trim: '#f0f0ea', glass: '#2a2f38', rim: '#16181d',
};
// Sauber-Mercedes C9 (1989 Group C; en.wikipedia.org/wiki/Sauber_C9): the Mercedes M119 5.0 L
// (4,973 cc) 90-degree V8 behind the driver on two KKK turbochargers, 545 to 611 kW (720 to 820
// hp) at 7,000 (the 720 hp race figure taken, the higher is the qualifying one) and 784 Nm, the
// Hewland VGC five-speed manual, RWD, 905 kg, 4,800 x 2,000 x 1,070 mm, wheelbase 2,770, track
// 1,600 (the page; Michelin tyres), 400 km/h in 1989 qualifying (the race top speed taken as 390).
// EST (the page gave none): the power's rpm (6,800; the page's 7,000 is the rev limit, drivers
// kept to 6,500 in races), the ratios and the final drive, the 42 / 58 weight split, the
// 355/710-18 slick (the TS010's), Cd 0.305 x 1.9 m^2 (set to reach the 390), the downforce (the
// TS010's), the turbos' spool (physics/turbo.ts), the CG, grip and stiffness, the springs; no
// ABS or traction control, 0-100 3.1 s.
const SAUBER_C9: RosterRow = {
  id: 'sowber-c9', name: 'Sowber-Mershady C9', kind: 'c9', cls: 'proto', maker: 'sowbermershady',
  rimIn: 18,   // its real rim, inches (what tyres fit)
  cg: 0.3, rideH: 0.05, cyl: 8,
  aids: { abs: false, tcs: false },
  mass: 905, lf: 1.6066, lr: 1.1634, len: 4.8, wid: 2,
  trackWidth: 1.6,
  tyreWidth: 0.355, wheelR: 0.355,
  drive: 0, brakeBiasF: 0.58, caF: 140000,
  caR: 200000, mu: 1.75,
  curve: realCurve({ idle: 2500, low: 0.5, nm: 784, nmFrom: 4500, nmTo: 5500,
    kw: 545, kwAt: 6800, redline: 7000 }),
  redline: 7000, upshiftRpm: 6700, downshiftRpm: 4300, idleRpm: 2500,
  gears: [3, 2, 1.52, 1.2, 0.95], finalDrive: 2.46,
  dragC: dragOf(0.305, 1.9),
  aeroK: 1.8, downforceF: 1.2, downforceR: 1.8,
  susF: 3, susZ: 0.3,
  paint: '#cfd2d6', trim: '#1c1e24', glass: '#2a2f38', rim: '#16181d',
};
// Audi R18 TDI (2011, the non-hybrid LMP1; en.wikipedia.org/wiki/Audi_R18): the 3.7 L V6
// turbodiesel behind the driver, "over 540 horsepower" (403 kW) and 900 Nm, the Xtrac six-speed
// sequential, RWD, 900 kg (850 kg and 50 kg of ballast), 4,650 x 2,000 x 1,030 mm; Michelin
// tyres. The e-tron's flywheel hybrid is not built (no hybrid system in the game). EST (the page
// gave none): the power's rpm (4,300) and the 5,000 limit, the torque's band, the wheelbase
// (2.95 m; the page gave only that it is shorter than the R15's), the 45 / 55 weight split, the
// 1.65 track, the ratios (the R13's) and the final drive (set for ~330 km/h), the 31/71-18 slick,
// Cd 0.40 x 1.85 m^2 (set to the ~330) and the downforce (the R13's Le Mans trim), the turbos
// (physics/turbo.ts), the CG, the springs; traction control on, no ABS (LMP1's), 0-100 2.8 s.
const R18: RosterRow = {
  id: 'ordi-r18', name: 'Ordi R18 TDI', kind: 'r18', cls: 'proto', maker: 'ordi',
  rimIn: 18,   // its real rim, inches (what tyres fit)
  cg: 0.3, rideH: 0.05, cyl: 6,
  aids: { abs: false, tcs: true },
  mass: 900, lf: 1.6225, lr: 1.3275, len: 4.65, wid: 2,
  trackWidth: 1.65,
  tyreWidth: 0.31, wheelR: 0.355,
  drive: 0, brakeBiasF: 0.58, caF: 140000,
  caR: 200000, mu: 1.75,
  curve: realCurve({ idle: 1500, low: 0.55, nm: 900, nmFrom: 2500, nmTo: 4200,
    kw: 403, kwAt: 4300, redline: 5000 }),
  redline: 5000, upshiftRpm: 4800, downshiftRpm: 3000, idleRpm: 1500,
  gears: [2.6, 2, 1.62, 1.36, 1.17, 1.02], finalDrive: 1.71,
  dragC: dragOf(0.4, 1.85),
  aeroK: 1.8, downforceF: 1.2, downforceR: 1.8,
  susF: 3, susZ: 0.3,
  paint: '#d9dce0', trim: '#1c1e24', glass: '#2a2f38', rim: '#16181d',
};
// Peugeot 908 HDi FAP (2007-10, the diesel LMP1; en.wikipedia.org/wiki/Peugeot_908_HDi_FAP): the
// 5.5 L 100-degree V12 twin-turbo diesel behind the driver, "over 730 horsepower" (540 kW) and
// 1,200 Nm, a six-speed sequential, RWD, about 930 kg (925 kg the minimum), 4,650 x 2,000 mm,
// wheelbase 2,950; Michelin tyres. EST (the page gave none): the power's rpm (4,800) and the 5,500
// limit, the torque's band, the 44 / 56 weight split, the track (1.65: the page's "axle track
// 2,000 mm" is the car's width), the ratios (the R13's) and the final drive (set for ~335 km/h
// at the limit), the 31/71-18 slick, Cd 0.36 x 1.85 m^2 (the top gear at the 5,500 limit: ~335
// km/h) and the downforce (the R13's), the turbos (physics/turbo.ts), the CG, the springs;
// traction control on, no ABS, 0-100 2.8 s.
const P908: RosterRow = {
  id: 'pugoat-908', name: 'Pugoat 908 HDi FAP', kind: 'p908', cls: 'proto', maker: 'pugoat',
  rimIn: 18,   // its real rim, inches (what tyres fit)
  cg: 0.3, rideH: 0.05, cyl: 12,
  aids: { abs: false, tcs: true },
  mass: 930, lf: 1.652, lr: 1.298, len: 4.65, wid: 2,
  trackWidth: 1.65,
  tyreWidth: 0.31, wheelR: 0.355,
  drive: 0, brakeBiasF: 0.58, caF: 140000,
  caR: 200000, mu: 1.75,
  curve: realCurve({ idle: 1500, low: 0.55, nm: 1200, nmFrom: 2000, nmTo: 3600,
    kw: 540, kwAt: 4800, redline: 5500 }),
  redline: 5500, upshiftRpm: 5300, downshiftRpm: 3200, idleRpm: 1500,
  gears: [2.6, 2, 1.62, 1.36, 1.17, 1.02], finalDrive: 2.15,
  dragC: dragOf(0.36, 1.85),
  aeroK: 1.8, downforceF: 1.2, downforceR: 1.8,
  susF: 3, susZ: 0.3,
  paint: '#eef0f2', trim: '#1c3f95', glass: '#2a2f38', rim: '#16181d',
};
// Chevrolet Silverado trophy truck (an open-class spaceframe truck under a fibreglass Silverado
// body; en.wikipedia.org/wiki/Trophy_truck, read 12-08, and the Jimco / Mason Motorsports specs
// quoted in src/ttfeel.ts): a naturally aspirated Chevrolet V8 "in excess of 800 hp" (over 1,100
// quoted) and 950 lb-ft at the top, three-speed automatic or six-speed sequential, RWD, about
// 2.7-2.9 t ready, 24 in front and 36 in rear wheel travel, tyres 40 in tall on 17-inch rims, a
// 3.1-3.18 m wheelbase. The same real numbers as the Effing-150, in the 2.8 t / 40 in form. EST
// (no figures for this make): 900 hp (671 kW) at 6,000 (inside the published range) and 1,050
// Nm (the page's torque scaled to it), the 6,500 limit, a three-speed automatic's ratios and the
// 5.0 final drive (the Effing-150's), the 5.6 x 2.35 m body and 2.0 m track, 50 / 50, Cd 0.6 x
// 3.2 m^2, the CG height, the long-travel springs, the tyres' grip and stiffness, the yaw
// inertia (src/ttfeel.ts's).
const SILVERARDO: RosterRow = {
  id: 'chevvy-silverardo', name: 'Chevvy Silverardo Trophy Truck', kind: 'silverardo',
  maker: 'chevvy',
  cls: 'offroad',
  rimIn: 17,   // its real rim, inches (what tyres fit)
  stockTyre: 'all-terrain',
  cg: 0.95, rideH: 0.6, cyl: 8,
  aids: { abs: false, tcs: false },
  mass: 2800, lf: 1.575, lr: 1.575, len: 5.6, wid: 2.35,
  trackWidth: 2,
  tyreWidth: 0.34, wheelR: 0.5,
  drive: 0, brakeBiasF: 0.6, caF: 150000,
  caR: 190000, mu: 1.07,
  curve: realCurve({ idle: 1000, low: 0.6, nm: 1050, nmFrom: 4000, nmTo: 5000,
    kw: 671, kwAt: 6000, redline: 6500 }),
  redline: 6500, upshiftRpm: 6200, downshiftRpm: 3200, idleRpm: 1000,
  gears: [2.48, 1.48, 1], finalDrive: 5,
  dragC: dragOf(0.6, 3.2),
  izzK: 3.4,
  susF: 0.9, susZ: 0.45,
  paint: '#c42a22', trim: '#16181d', glass: '#2a2f38', rim: '#16181d',
};
// Bigfoot, a Monster Jam-spec monster truck (en.wikipedia.org/wiki/Monster_truck, read 12-09): the
// same class rules as the Gravedigga - engines "up to 575 cubic inches (9.42 L)", supercharged on
// methanol, "at least 10,000 pounds (4,500 kg)", 66 x 43 inch tyres on 25-inch rims, about 12 feet
// (3.7 m) tall, a modified two-speed automatic, four-wheel steering. The page gives no figure that
// separates one truck from another (Bigfoot 5's 10-foot tyres are a one-off giant), so the
// numbers are the class's, the Gravedigga's: EST 1,119 kW (1,500 hp) at 7,000, 1,500 Nm, the 7,800
// limit, 1.76 / 1.0 and a final drive of 20, the 5.2 x 3.5 m footprint (a 3.3 m wheelbase, track
// 2.4 m), 4WD, Cd 0.8 x 8.5 m^2, the CG, the soft four-link springs and the tyres' grip; no ABS
// or traction control. Its own body and blue.
const BIGFUT: RosterRow = {
  id: 'bigfut-monsta', name: 'Bigfut Monsta Truck', kind: 'bigfut', cls: 'offroad', maker: 'bigfut',
  rimIn: 25,   // its real rim, inches (what tyres fit)
  stockTyre: 'all-terrain',
  cg: 1.5, rideH: 0.9, cyl: 8,
  aids: { abs: false, tcs: false },
  mass: 4536, lf: 1.65, lr: 1.65, len: 5.2, wid: 3.5,
  trackWidth: 2.4,
  tyreWidth: 1.09, wheelR: 0.838,
  drive: 0.5, brakeBiasF: 0.5, caF: 500000,
  caR: 500000, mu: 1,
  curve: realCurve({ idle: 1500, low: 0.6, nm: 1500, nmFrom: 4500, nmTo: 6000,
    kw: 1119, kwAt: 7000, redline: 7800 }),
  redline: 7800, upshiftRpm: 7400, downshiftRpm: 4000, idleRpm: 1500,
  gears: [1.76, 1], finalDrive: 20,
  dragC: dragOf(0.8, 8.5),
  susF: 0.8, susZ: 0.9,
  paint: '#1b4fa0', trim: '#e8e8e8', glass: '#2a2f38', rim: '#16181d',
};
// Fendt 942 Vario (Gen7; Fendt technical data api.fendt.com/techdata/GB/en/1153774,
// tractordata.com
// and FWI's 942 launch story): the MAN 9.0 L six-cylinder turbodiesel along the front, 305 kW (415
// hp, ECE R 120) and 1,970 Nm at 1,500 rpm, the stepless Vario (driven here as five steps, as the
// Fastrac's), four-wheel drive, 11,780 kg unladen (tractordata 11,779; 20,000 kg permitted), a
// wheelbase of about 3.15 m (sources 3.14 / 3.15 differ). EST: the power's rpm (1,900) and the
// 2,100 limit, 50 km/h (the stepless drive's usual road speed; the real one is a legal limit),
// the 5.5 x 2.55 m footprint (its length without weights), the 1.9 m track, 45 / 55, 650/65 R38
// tyres (all four drawn alike, as the Fastrac's; the real fronts are smaller), Cd 0.9 x 8 m^2,
// the CG and ride height (the Fastrac's), the springs; no ABS. Its turbo in physics/turbo.ts.
const FENT942: RosterRow = {
  id: 'fent-942', name: 'Fent 942 Varrio', kind: 'fent942', cls: 'offroad', maker: 'fent',
  rimIn: 38,   // its real rim, inches (what tyres fit)
  stockTyre: 'ag-lug',
  cg: 1.05, rideH: 0.45, cyl: 6,
  aids: { abs: false, tcs: false },
  mass: 11780, lf: 1.7325, lr: 1.4175, len: 5.5, wid: 2.55,
  trackWidth: 1.9,
  tyreWidth: 0.65, wheelR: tyreR(650, 65, 38),
  drive: 0.5, brakeBiasF: 0.65, caF: 362500,
  caR: 633900, mu: 1.33,
  curve: realCurve({ idle: 800, low: 0.65, nm: 1970, nmFrom: 1300, nmTo: 1500,
    kw: 305, kwAt: 1900, redline: 2100 }),
  redline: 2100, upshiftRpm: 2000, downshiftRpm: 1000, idleRpm: 800,
  gears: [4.2, 2.7, 1.8, 1.25, 0.9], finalDrive: 15.92,
  dragC: dragOf(0.9, 8),
  aeroK: 0.8, downforceF: 0.0, downforceR: 0.0,
  susF: 1.1, susZ: 0.55,
  paint: '#4f9a35', trim: '#c9ccd2', glass: '#37474f', rim: '#d9d9d9',
};
// Massey Ferguson 8S.265 (2020-; AGCO's brochure, tractordata.com/farm-tractors/011/0/3/
// 11035-massey-ferguson-8s265.html, machinerylink.com; the sources differ and are noted): the
// AGCO Power 7.4 L six-cylinder turbodiesel along the front, 265 hp (197.6 kW) rated (285 hp / 210
// kW with Engine Power Management; the rated figure is taken), 1,200 Nm at 1,000-1,500 rpm, the
// Dyna-VT stepless drive (driven here as five steps), four-wheel drive, 8,700 kg shipping (10,000
// kg operating; the shipping weight taken), wheelbase 3.05 m, 43 km/h (SuperEco) to 53 km/h (Eco).
// EST: the power's rpm (1,900) and the 2,200 limit, the top speed (50 km/h), the 5.2 x 2.5 m
// footprint, the 1.85 m track, 45 / 55, 600/65 R38 tyres (all four drawn alike), Cd 0.9 x 7.5
// m^2, the CG and ride height, the springs; no ABS. Its turbo in physics/turbo.ts.
const MF8S: RosterRow = {
  id: 'massie-8s265', name: 'Massie Fergusson 8S.265', kind: 'mf8s', cls: 'offroad',
  maker: 'massie',
  rimIn: 38,   // its real rim, inches (what tyres fit)
  stockTyre: 'ag-lug',
  cg: 1, rideH: 0.42, cyl: 6,
  aids: { abs: false, tcs: false },
  mass: 8700, lf: 1.6775, lr: 1.3725, len: 5.2, wid: 2.5,
  trackWidth: 1.85,
  tyreWidth: 0.6, wheelR: tyreR(600, 65, 38),
  drive: 0.5, brakeBiasF: 0.65, caF: 267700,
  caR: 468100, mu: 1.33,
  curve: realCurve({ idle: 800, low: 0.65, nm: 1200, nmFrom: 1000, nmTo: 1500,
    kw: 197.6, kwAt: 1900, redline: 2200 }),
  redline: 2200, upshiftRpm: 2100, downshiftRpm: 1100, idleRpm: 800,
  gears: [4.2, 2.7, 1.8, 1.25, 0.9], finalDrive: 16.09,
  dragC: dragOf(0.9, 7.5),
  aeroK: 0.8, downforceF: 0.0, downforceR: 0.0,
  susF: 1.1, susZ: 0.55,
  paint: '#b3202a', trim: '#2b2f33', glass: '#37474f', rim: '#d9d9d9',
};
// Fiat 500 F (1965-72; ADAC's catalogue entry for the 500 F, zeperfs.com/it/fiche12759-fiat-500-
// f.htm, all-andorra.com/fiat-500-f-from-1966, conceptcarz.com for the wheelbase): the 499 cc
// air-cooled twin in the tail, 13 kW (18 PS), four-speed, RWD, about 95 km/h, 520 kg (the
// factory's DIN weight), a wheelbase of about 1,840 mm (72.4 in). EST (no page gave them): the
// power's rpm (4,600) and the 5,200 limit, the 30 Nm torque, the ratios (the 126's, the same
// family's box, which the 126 row also marks unverified) and the final drive (set for 95 km/h),
// the 2,970 x 1,320 mm body, the 1.12 track, 40 / 60 (the rear engine's), 125 R12 tyres, Cd 0.5 x
// 1.45 m^2, the CG, the springs; no ABS. It never reaches 100 km/h: no 0-100 time.
const NOVA500: RosterRow = {
  id: 'fyat-500f', name: 'Fyat Nova 500 F', kind: 'nova500', cls: 'road', maker: 'fyat',
  rimIn: 12,   // its real rim, inches (what tyres fit)
  cg: 0.5, rideH: 0.15, cyl: 2,
  aids: { abs: false, tcs: false },
  mass: 520, lf: 1.104, lr: 0.736, len: 2.97, wid: 1.32,
  trackWidth: 1.12,
  tyreWidth: 0.125, wheelR: tyreR(125, 80, 12),
  drive: 0, brakeBiasF: 0.6, caF: 39000,
  caR: 43000, mu: 0.95,
  curve: realCurve({ idle: 800, low: 0.65, nm: 30, nmFrom: 2600, nmTo: 3400,
    kw: 13, kwAt: 4600, redline: 5200 }),
  redline: 5200, upshiftRpm: 5000, downshiftRpm: 2200, idleRpm: 800,
  gears: [3.25, 2.067, 1.3, 0.872], finalDrive: 5.96,
  dragC: dragOf(0.5, 1.45),
  susF: 1.4, susZ: 0.38,
  paint: '#e8dcc0', trim: '#1c1d22', glass: '#2a2f38', rim: '#c9ccd4',
};
// Renault 4 GTL (1978-92; en.wikipedia.org/wiki/Renault_4): the 1,108 cc four (the Renault 6 TL's,
// "performance reduced for better economy") along the nose, front-wheel drive, a four-speed
// manual (from 1968), 3,663 x 1,485 x 1,470 mm, wheelbase 2,440 (2,395 on the left: the rear
// wheels are offset; the longer taken), kerb weight 600-750 kg (the GTL's 700 taken). EST (the
// page gave none): 25 kW (34 hp) at 4,000 and 68 Nm, the 4,600 limit, the ratios and the final
// drive (set for ~120 km/h), 62 / 38 front / rear, the 1.24 track, 135 R13 tyres, Cd 0.47 x
// 1.8 m^2, the CG, the soft springs; no ABS.
const RENOLT4: RosterRow = {
  id: 'renolt-four', name: 'Renolt Four GTL', kind: 'renolt4', cls: 'road', maker: 'renolt',
  rimIn: 13,   // its real rim, inches (what tyres fit)
  cg: 0.55, rideH: 0.17, cyl: 4,
  aids: { abs: false, tcs: false },
  mass: 700, lf: 0.9272, lr: 1.5128, len: 3.663, wid: 1.485,
  trackWidth: 1.24,
  tyreWidth: 0.135, wheelR: tyreR(135, 80, 13),
  drive: 1, brakeBiasF: 0.65, caF: 52500,
  caR: 45500, mu: 0.95,
  curve: realCurve({ idle: 800, low: 0.65, nm: 68, nmFrom: 2500, nmTo: 3300,
    kw: 25, kwAt: 4000, redline: 4600 }),
  redline: 4600, upshiftRpm: 4400, downshiftRpm: 2200, idleRpm: 800,
  gears: [3.8, 2.06, 1.29, 0.85], finalDrive: 4.64,
  dragC: dragOf(0.47, 1.8),
  susF: 1.4, susZ: 0.38,
  paint: '#3d7ab8', trim: '#1c1d22', glass: '#2a2f38', rim: '#c9ccd4',
};
// Mercedes-Benz Citaro (O530, the 12 m solo; en.wikipedia.org/wiki/Mercedes-Benz_Citaro, buses
// publish no 0-100): the OM 906 hLA 6.4 L (6,374 cc) six-cylinder turbodiesel at the rear, 170 kW
// (the page's infobox entry), the four-speed Voith DIWA 854.5 automatic (driven here as a
// manual), RWD on twin rear wheels, 12,135 x 2,550 x 3,130 mm. EST (the page gave none; its
// 18,475-29,000 kg is the whole range's gross weight): a kerb weight of 11,300 kg, a wheelbase of
// 5.9 m with 38 / 62 front / rear (rear engine), the power's rpm (2,200), 900 Nm and the 2,600
// limit, the ratios (3.43 / 2.01 / 1.42 / 1.0) and the final drive (set for 100 km/h, the UK
// coach limit), 275/70 R22.5 tyres (the tracks 2.1 / 1.85, as the Envyro's), Cd 0.65 x 7.2 m^2,
// the CG (1.2 m), the springs; ABS and traction control.
const CITARRO: RosterRow = {
  id: 'mershady-citarro', name: 'Mershady Citarro', kind: 'citarro', cls: 'road', maker: 'mershady',
  rimIn: 22,   // its real rim, inches (what tyres fit)
  cg: 1.2, rideH: 0.25, cyl: 6,
  aids: { abs: true, tcs: true },
  mass: 11300, lf: 3.658, lr: 2.242, len: 12.135, wid: 2.55,
  trackWidth: 2.1, trackR: 1.85,
  tyreWidth: 0.275, wheelR: tyreR(275, 70, 22.5),
  drive: 0, brakeBiasF: 0.5, caF: 270000,
  caR: 430000, mu: 0.85,
  curve: realCurve({ idle: 650, low: 0.7, nm: 900, nmFrom: 1200, nmTo: 1700,
    kw: 170, kwAt: 2200, redline: 2600 }),
  redline: 2600, upshiftRpm: 2400, downshiftRpm: 1200, idleRpm: 650,
  gears: [3.43, 2.01, 1.42, 1], finalDrive: 4.69,
  dragC: dragOf(0.65, 7.2),
  susF: 1.2, susZ: 0.35,
  paint: '#e4e6e8', trim: '#2a5ea8', glass: '#2a2f38', rim: '#16181d',
};

/** Car batch 12's rows (newcars.ts NEW_CARS takes them). */
export const BATCH12_CARS: RosterRow[] = [
  XJR9, SAUBER_C9, R18, P908, SILVERARDO, BIGFUT, FENT942, MF8S, NOVA500, RENOLT4, CITARRO,
];

// a share of the traffic for each licensed car: the Fiester's 0.46 for its 1,270,805
const SHARE_PER_CAR = 0.46 / 1270805;

/** One batch-12 road car in the traffic: its id, UK licensed count, the generic car it is off. */
interface Batch12Car { carId: string; licensed: number; from: string }

// the licensed counts (GB, DVLA data via howrareismycar.co.uk, every model of the name): the
// Renault 4 303 (2025 Q4, the quarter of batch 13's counts). EST (owner 12-13: "estimate, medium
// to low"): the Fiat 500 F's 300 - the 500 D licenses 139 (2026 Q1), and the F (1965-72) was built
// in about 3.5 times the D's numbers, but few were right-hand drive; no page lists the F alone.
// The Nova 500 is rear-engined as the 126 (off the rear-drive hatch), the Four front-drive (off
// the front-drive hatch).
const TRAFFIC_CARS: Batch12Car[] = [
  { carId: 'fyat-500f', licensed: 300, from: 'hatch-rwd' },
  { carId: 'renolt-four', licensed: 303, from: 'hatch-fwd' },
];

/** Batch 12's traffic weights (ai/trafficCtx.ts VEH), each off its generic car's. */
export const BATCH12_TRAFFIC: { carId: string; weight: number; from: string }[] = TRAFFIC_CARS
  .map((car) => ({ carId: car.carId, weight: car.licensed * SHARE_PER_CAR, from: car.from }));

/**
 * The traffic weight batch 12 takes off a generic car.
 * @param genericId the generic car's roster id
 * @returns the weight
 */
export const batch12Share = (genericId: string): number => BATCH12_TRAFFIC
  .filter((car) => car.from === genericId).reduce((sum, car) => sum + car.weight, 0);
