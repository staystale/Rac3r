// newcars36.ts - CARS PER MAKER, BATCH 2: THE OWNER'S MUST-HAVE LIST (?cars27=1; docs/must-have-
// list.md, the top five cars): five ROAD cars, each ONE generation and engine - the Freeari F40,
// the Macaren F1, the Nissun Skylane GT-Arr R34, the Lamburghini Countash (LP5000 Quattrovalvole)
// and the Porch 911 Turbo (930, the 3.3). No race versions. The tables are cars36tables.ts,
// carbits36.ts and render/cars36profiles.ts; the bodies render/newcarlooks36.ts. Marks: READ = a
// page was read for this batch (Wikipedia); RECALL = remembered; EST = a guess the comment says
// why. The makers' names are the register's (Freeari, Macaren, Nissun, Lamburghini, Porch).
import type { RosterRow } from './cars.ts';
import { roadRow } from './rxroadrows18.ts';

// the cars with no driver aids (before 1990)
const NO_AIDS = { abs: false, tcs: false };

// Ferrari F40 (1987-92, the 2.9 twin-turbo V8 behind the seats, five-speed manual, RWD): 352 kW
// (478 PS) at 7,000 and 577 Nm at 4,000, 1,254 kg (Europe), wheelbase 2,450, 4,430 x 1,970 mm,
// Cd 0.34, 0-100 4.7 s (Sport Auto 1988), 321 km/h (Nardo and Sport Auto) (READ, Wikipedia).
// RECALL: the 245/40 ZR17 front and 335/35 ZR17 rear, the 1.60 / 1.61 track. EST: the torque's
// band (3,500-5,500), the 7,700 limit, the box (2.77 / 1.78 / 1.28 / 1.0 / 0.8) and the 3.55
// final drive for ~321 km/h, area 1.85 m^2, 42 / 58; no ABS, no traction control. The turbos'
// lag (physics/turbo.ts) is EST.
const F40 = {
  ...roadRow({
    id: 'freeari-f40', name: 'Freeari F40', kind: 'f40', rimIn: 17, mass: 1254,
    maker: 'freeari', cyl: 8, cg: 0.4, rideH: 0.09,
    front: 0.58, len: 4.43, wid: 1.97, wheelbase: 2.45, trackWidth: 1.6, drive: 0,
    tyre: [335, 35], kw: 352, kwAt: 7000, nm: 577, nmFrom: 3500, nmTo: 5500, redline: 7700,
    gears: [2.77, 1.78, 1.28, 1.0, 0.8], finalDrive: 3.55, cd: 0.34, area: 1.85, mu: 1.45,
    paint: '#c8102e',
  }),
  aids: NO_AIDS, brakeBiasF: 0.6, caF: 100000, caR: 86000, trackR: 1.61, susF: 2, susZ: 0.3,
};

// McLaren F1 (1992-98, the BMW S70/2 6.1 V12 behind the driver, six-speed manual, RWD, the driver
// central): 461 kW (627 PS) at 7,400 and 650 Nm at 5,600, 1,260 kg kerb, wheelbase 2,718, 4,287 x
// 1,820 mm, 235/45 ZR17 front and 315/45 ZR17 rear, Cd 0.32 (READ, Wikipedia); top speed 386 km/h
// (the XP5 prototype's 240.1 mph; the production limit 231 mph is RECALL). RECALL: the 1.56 /
// 1.47 track. EST: the 0-100 (3.2 s by memory; the page gives the LM's 0-60 3.9 s only), the
// torque's band (4,000-7,000), the 7,500 limit, the box (3.23 / 2.19 / 1.71 / 1.39 / 1.16 /
// 0.93) and the 2.92 final drive for ~375 km/h, area 1.8 m^2, 42 / 58; no ABS or traction
// control.
const MACAREN_F1 = {
  ...roadRow({
    id: 'macaren-f1', name: 'Macaren F1', kind: 'f1road', rimIn: 17, mass: 1260,
    maker: 'maclaren', cyl: 12, cg: 0.38, rideH: 0.09,
    front: 0.58, len: 4.287, wid: 1.82, wheelbase: 2.718, trackWidth: 1.56, drive: 0,
    tyre: [315, 45], kw: 461, kwAt: 7400, nm: 650, nmFrom: 4000, nmTo: 7000, redline: 7500,
    gears: [3.23, 2.19, 1.71, 1.39, 1.16, 0.93], finalDrive: 2.85, cd: 0.31, area: 1.8,
    mu: 1.55, paint: '#e8e8ee',
  }),
  aids: NO_AIDS, brakeBiasF: 0.58, caF: 100000, caR: 86000, trackR: 1.47, susF: 2.1,
  susZ: 0.3,
};

// Nissan Skyline GT-R (R34, BNR34, 1999-2002, the 2.6 RB26DETT twin-turbo six, six-speed Getrag
// manual, ATTESA four-wheel drive with a rear bias): 206 kW (280 PS) published, tests suggest
// about 244 kW; 1,560 kg, wheelbase 2,665, 4,600 x 1,785 mm; 0-100 4.4 s (Wheels) (READ,
// Wikipedia). The 244 kW is taken (the published 206 kW cannot make 4.4 s). RECALL: 392 Nm at
// 4,400 published, 235/45 R17, the 1.48 track, the box (3.83 / 2.36 / 1.69 / 1.31 / 1.0 / 0.79)
// and the 3.54 axle. EST: the torque taken as 440 Nm with the power, the 8,000 limit, the 25 /
// 75 front / rear split, Cd 0.34 x 2.0 m^2, 55 / 45; ABS, no traction control.
const R34 = {
  ...roadRow({
    id: 'nissun-gtarr34', name: 'Nissun Skylane GT-Arr R34', kind: 'gtr34', rimIn: 17,
    mass: 1560, maker: 'nissun', cyl: 6,
    front: 0.45, len: 4.6, wid: 1.785, wheelbase: 2.665, trackWidth: 1.48, drive: 0.25,
    tyre: [235, 45], kw: 244, kwAt: 6800, nm: 440, nmFrom: 3500, nmTo: 5500, redline: 8000,
    gears: [3.83, 2.36, 1.69, 1.31, 1.0, 0.79], finalDrive: 3.75, cd: 0.34, area: 2.0, mu: 1.25,
    paint: '#1f4fb0',
  }),
  aids: { abs: true, tcs: false }, brakeBiasF: 0.62, caF: 110000, caR: 100000,
};

// Lamborghini Countach LP5000 Quattrovalvole (1985-88, the 5.2 four-valve V12 behind the driver,
// five-speed manual, RWD): 335 kW (455 PS) at 7,000 and 500 Nm at 5,200, 1,488 kg, wheelbase
// 2,450, 4,140 x 2,000 mm (the page's general Countach figures), 0-100 4.8 s, 298 km/h (READ,
// Wikipedia). RECALL: 345/35 VR15 rear, the 1.54 / 1.60 track. EST: the torque's band
// (4,000-6,000), the 7,500 limit, the box (2.64 / 1.76 / 1.3 / 1.0 / 0.85) and the 3.25 final
// drive for ~298 km/h, Cd 0.42 x 1.85 m^2, 42 / 58; no aids.
const COUNTASH = {
  ...roadRow({
    id: 'lamburghini-countash', name: 'Lamburghini Countash', kind: 'countash', rimIn: 15,
    mass: 1488, maker: 'lamburghini', cyl: 12, cg: 0.4, rideH: 0.1,
    front: 0.58, len: 4.14, wid: 2.0, wheelbase: 2.45, trackWidth: 1.54, drive: 0,
    tyre: [345, 35], kw: 335, kwAt: 7000, nm: 500, nmFrom: 4000, nmTo: 6000, redline: 7500,
    gears: [2.64, 1.76, 1.3, 1.0, 0.85], finalDrive: 3.25, cd: 0.42, area: 1.85, mu: 1.12,
    paint: '#f2c200',
  }),
  aids: NO_AIDS, brakeBiasF: 0.6, caF: 105000, caR: 90000, trackR: 1.6, susF: 1.9, susZ: 0.32,
};

// Porsche 911 Turbo (930, 1978-89, the 3.3 air-cooled turbo flat-six behind the rear axle, four-
// speed manual, RWD): 221 kW (300 PS) at 5,500 and 412 Nm at 4,000, 1,300 kg (the 930 line's
// 1,210-1,379 kg range), wheelbase 2,272, 4,291 x 1,775 mm, 0-100 5.4 s and 261 km/h (Auto Motor
// und Sport, the 1978 car) (READ, Wikipedia). RECALL: 225/50 R16 rear, the 1.43 / 1.49 track.
// EST: the torque's band (3,000-5,000), the 6,500 limit, the four ratios (3.18 / 1.83 / 1.26 /
// 0.93) with the final drive set for ~261 km/h, Cd 0.40 x 1.8 m^2, 39 / 61 (rear engine, the
// rear axle stiffer as the 992's); no aids. The turbo's lag (physics/turbo.ts) is EST.
const P930 = {
  ...roadRow({
    id: 'porch-930', name: 'Porch 911 Turbo (930)', kind: 'p930', rimIn: 16, mass: 1300,
    maker: 'porch', cyl: 6, cg: 0.46, rideH: 0.12,
    front: 0.61, len: 4.291, wid: 1.775, wheelbase: 2.272, trackWidth: 1.43, drive: 0,
    tyre: [225, 50], kw: 221, kwAt: 5500, nm: 412, nmFrom: 3000, nmTo: 5000, redline: 6500,
    gears: [3.18, 1.83, 1.26, 0.93], finalDrive: 2.75, cd: 0.4, area: 1.8, mu: 1.1,
    paint: '#f0f0ea',
  }),
  aids: NO_AIDS, brakeBiasF: 0.56, caF: 82000, caR: 118000, trackR: 1.49, susF: 1.6, susZ: 0.3,
};

/** The five cars of ?cars27=1 (newcars.ts NEW_CARS takes them when the switch is on). */
export const CARS27_CARS: RosterRow[] = [F40, MACAREN_F1, R34, COUNTASH, P930];

/** The ids of the five, in the order of the list. */
export const CARS27_IDS: string[] = CARS27_CARS.map((row) => row.id);
