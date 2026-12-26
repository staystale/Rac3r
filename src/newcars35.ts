// newcars35.ts - CARS PER MAKER, CHUNK 1 (?cars26=1; TODO "CARS PER MAKER", the owner's agreed
// list): six ROAD cars, so three makers go from one car to three - JAGWAR E-Typo and X-Typo,
// LOTUSS Eliss and Espree, ASTON MARTYR DB5 and DBS V12. Each is ONE generation and engine. The
// tables they need are cars35tables.ts, carbits35.ts and render/cars35profiles.ts; their bodies
// are render/newcarlooks35.ts. Marks: READ = a page was read for this chunk (Wikipedia, Parkers,
// cars-data, evo, Top Gear, Autocar and Motor tests as the page quotes them); RECALL = remembered;
// EST = a guess the comment says why. The names follow the register: Type = Typo (one parody for
// both Jagwars), Elise = Eliss, Esprit = Espree, the Aston Martyr model codes kept as the
// Vantage's name is.
import type { RosterRow } from './cars.ts';
import { roadRow } from './rxroadrows18.ts';

// the common figures of a car with no driver aids (before 1990)
const NO_AIDS = { abs: false, tcs: false };

// Jaguar E-Type Series 1 4.2 fixed head coupe (1964-68, the 4.2 XK six, four-speed manual, RWD):
// 198 kW (265 bhp) at 5,400 and 384 Nm (READ, Wikipedia), 1,315 kg, wheelbase 2,438, 4,453 x
// 1,657 mm, 185-15 radials, 0-60 mph 7.0 s (Motor 1964) and 241 km/h (150 mph) (READ). RECALL: the
// 1.27 track, the box (3.377 / 1.86 / 1.283 / 1.0) and the 3.07 axle. EST: the torque's 4,000 peak
// and band (2,500-4,500), the 5,800 limit, Cd 0.44 x 1.7 m^2, 52 / 48, the soft springs and the
// grip of 1960s radials; no ABS or traction control.
const ETYPE = {
  ...roadRow({
    id: 'jagwar-etype', name: 'Jagwar E-Typo', kind: 'etype', rimIn: 15, mass: 1315,
    maker: 'jagwar', cyl: 6, cg: 0.46, rideH: 0.12,
    front: 0.48, len: 4.453, wid: 1.657, wheelbase: 2.438, trackWidth: 1.27, drive: 0,
    tyre: [185, 80], kw: 198, kwAt: 5400, nm: 384, nmFrom: 2500, nmTo: 4500, redline: 5800,
    gears: [3.377, 1.86, 1.283, 1.0], finalDrive: 3.07, cd: 0.44, area: 1.7, mu: 0.95,
    paint: '#1d5a34',
  }),
  aids: NO_AIDS, brakeBiasF: 0.6, caF: 88000, caR: 76000,
};

// Jaguar X-Type 3.0 V6 SE (X400, 2001-09, the 3.0 Duratec V6, five-speed manual, four-wheel
// drive): 170 kW (231 PS) at 6,800 and 279 Nm at 3,000 (READ, Wikipedia), 1,570 kg (a 2001 AWD
// listing; 1,555-1,595 by source), wheelbase 2,710, 4,672 x 1,788 mm (READ), 225/45 R17 (the SE's
// rear size), 0-62 mph 7.0-7.5 s (7.5 taken) and 233 km/h (145 mph) (READ, a spec round-up).
// EST: the 1.52 track, the torque's band (3,000-4,500), the 7,000 limit, the box (3.55 / 2.0 /
// 1.36 / 1.0 / 0.77) and final drive (set for 233 km/h at the limiter), the 40 / 60 front / rear
// split of the Haldex-less AWD, Cd 0.31 x 2.1 m^2, 61 / 39.
const XTYPE = roadRow({
  id: 'jagwar-xtype', name: 'Jagwar X-Typo', kind: 'xtype', rimIn: 17, mass: 1570,
  maker: 'jagwar', cyl: 6,
  front: 0.39, len: 4.672, wid: 1.788, wheelbase: 2.71, trackWidth: 1.52, drive: 0.4,
  tyre: [225, 45], kw: 170, kwAt: 6800, nm: 279, nmFrom: 3000, nmTo: 4500, redline: 7000,
  gears: [3.55, 2.0, 1.36, 1.0, 0.77], finalDrive: 4.5, cd: 0.31, area: 2.1, mu: 1.1,
  paint: '#2f3a4a',
});

// Lotus Elise S2 111R (2004-, the Toyota 2ZZ-GE 1.8 four, six-speed manual, RWD, mid-engined): 141
// kW (192 PS) (READ, Wikipedia), 181 Nm at 6,800 (READ, two spec pages), 860 kg (READ, a launch
// spec sheet), wheelbase 2,300, 3,785 x 1,719 mm (READ), 175/55 R16 front and 225/45 R17 rear
// (READ, cars-data), 0-60 mph 4.9 s (READ). RECALL: the 1.45 track, ~244 km/h, the 7,800 peak.
// EST: the 4,500-7,000 torque band, the 8,500 limit, the box (3.58 / 2.19 / 1.52 / 1.19 / 0.97 /
// 0.78) and the final drive for ~244 km/h, Cd 0.40 x 1.55 m^2, 38 / 62; no ABS (the 111R had
// none), no traction control.
const ELISS = {
  ...roadRow({
    id: 'lotuss-eliss', name: 'Lotuss Eliss 111R', kind: 'eliss', rimIn: 17, mass: 860,
    maker: 'lotuss', cg: 0.4, rideH: 0.1,
    front: 0.62, len: 3.785, wid: 1.719, wheelbase: 2.3, trackWidth: 1.45, drive: 0,
    tyre: [225, 45], kw: 141, kwAt: 7800, nm: 181, nmFrom: 4500, nmTo: 7000, redline: 8500,
    gears: [3.58, 2.19, 1.52, 1.19, 0.97, 0.78], finalDrive: 4.9, cd: 0.4, area: 1.55,
    mu: 1.25, paint: '#d8b81e',
  }),
  aids: NO_AIDS, brakeBiasF: 0.58, caF: 66000, caR: 54000, trackR: 1.46, susF: 2, susZ: 0.3,
};

// Lotus Esprit V8 (1996-2004, the 3.5 twin-turbo V8 behind the seats, five-speed manual, RWD):
// 257 kW (350 hp) at 6,500 and 400 Nm (295 lb-ft) at 4,250 (READ, Parkers and a spec page),
// 1,300-1,338 kg (READ, Wikipedia: 1,330 taken), wheelbase 2,438, 4,415 x 1,882 mm (READ), 235/40
// R17 front (READ), 0-60 mph 4.1 s (Wikipedia) to 4.5 s (Parkers: 4.5 taken), 280 km/h (READ).
// EST: the 285/35 R18 rear, the 1.52 track, the torque's band (3,500-5,500), the 7,000 limit, the
// box (2.92 / 1.94 / 1.39 / 1.03 / 0.78) and the 3.9 final drive for ~280 km/h, Cd 0.32 x 1.7
// m^2, 42 / 58, ABS. The turbos' spool is in physics/turbo.ts.
const ESPREE = {
  ...roadRow({
    id: 'lotuss-espree', name: 'Lotuss Espree V8', kind: 'espree', rimIn: 18, mass: 1330,
    maker: 'lotuss', cyl: 8, cg: 0.42, rideH: 0.1,
    front: 0.58, len: 4.415, wid: 1.882, wheelbase: 2.438, trackWidth: 1.52, drive: 0,
    tyre: [285, 35], kw: 257, kwAt: 6500, nm: 400, nmFrom: 3500, nmTo: 5500, redline: 7000,
    gears: [2.92, 1.94, 1.39, 1.03, 0.78], finalDrive: 3.9, cd: 0.32, area: 1.7, mu: 1.3,
    paint: '#c8102e',
  }),
  aids: { abs: true, tcs: false }, brakeBiasF: 0.6, caF: 106000, caR: 90000,
  susF: 1.9, susZ: 0.32,
};

// Aston Martin DB5 (1963-65, the 4.0 DOHC six, five-speed ZF manual, RWD): 210 kW (282 bhp) at
// 5,500 and 390 Nm at 3,850 (READ, Wikipedia), 1,502 kg, wheelbase 2,489, 4,570 x 1,680 mm,
// 0-60 mph 8.0 s and 233 km/h (145 mph) (READ). EST: the 1.37 track, 6.70-15 tyres (taken as
// 185/80 R15), the torque's band (3,000-4,500), the 5,800 limit, the box (2.93 / 1.84 / 1.3 / 1.0
// / 0.83) and the 3.77 axle, Cd 0.40 x 1.8 m^2, 52 / 48, the soft springs; no aids.
const DB5 = {
  ...roadRow({
    id: 'aston-db5', name: 'Aston Martyr DB5', kind: 'db5', rimIn: 15, mass: 1502,
    maker: 'astonmartyr', cyl: 6, cg: 0.47, rideH: 0.13,
    front: 0.48, len: 4.57, wid: 1.68, wheelbase: 2.489, trackWidth: 1.37, drive: 0,
    tyre: [185, 80], kw: 210, kwAt: 5500, nm: 390, nmFrom: 3000, nmTo: 4500, redline: 5800,
    gears: [2.93, 1.84, 1.3, 1.0, 0.83], finalDrive: 3.77, cd: 0.4, area: 1.8, mu: 0.95,
    paint: '#8c8f96',
  }),
  aids: NO_AIDS, brakeBiasF: 0.6, caF: 98000, caR: 86000,
};

// Aston Martin DBS (2007-12, the 5.9 V12 along the nose, six-speed manual, RWD): 380 kW (517 PS)
// at 6,500 and 570 Nm at 5,750, 1,695 kg (coupe), wheelbase 2,741, 4,722 mm, 0-100 km/h 4.3 s,
// 307 km/h (191 mph), 20-inch P Zero tyres (READ, Wikipedia). EST: the 1.905 m width (the page's
// 2,060 mm has the mirrors), 255/35 R20 front and 295/30 R20 rear sizes, the 1.62 track, the
// torque's band (4,500-6,000), the 6,800 limit, the box (3.46 / 2.19 / 1.62 / 1.28 / 1.0 / 0.79)
// and the 3.55 final drive, Cd 0.34 x 2.0 m^2, 49 / 51, ABS and stability control.
const DBS = {
  ...roadRow({
    id: 'aston-dbs', name: 'Aston Martyr DBS V12', kind: 'dbs', rimIn: 20, mass: 1695,
    maker: 'astonmartyr', cyl: 12, cg: 0.45, rideH: 0.11,
    front: 0.49, len: 4.722, wid: 1.905, wheelbase: 2.741, trackWidth: 1.62, drive: 0,
    tyre: [295, 30], kw: 380, kwAt: 6500, nm: 570, nmFrom: 4500, nmTo: 6000, redline: 6800,
    gears: [3.46, 2.19, 1.62, 1.28, 1.0, 0.79], finalDrive: 3.55, cd: 0.34, area: 2.0,
    mu: 1.45, paint: '#16181d',
  }),
  brakeBiasF: 0.6, caF: 130000, caR: 108000, susF: 1.9, susZ: 0.32,
};

/** The six cars of ?cars26=1 (newcars.ts NEW_CARS takes them when the switch is on). */
export const CARS26_CARS: RosterRow[] = [ETYPE, XTYPE, ELISS, ESPREE, DB5, DBS];

/** The ids of the six, in the order of the list. */
export const CARS26_IDS: string[] = CARS26_CARS.map((row) => row.id);
