// newcars31.ts - CAR BATCH 19 CHUNK 5's RALLY ROWS (docs/specs/batch19-plan.md 3.1, 3.2): seven
// race versions of the thin local-rally classes, each a race version of a road car
// (raceversions.ts key '<road id>:rally'): four 1.0 / 1.2 L club rally cars of rally / Rally up to
// 1.2 L (the Aygoh on its roster road car; the 107, C1 and Twingo I on new road twins, pairs:
// roadrows31.ts) and three R2 cars of rally / Rally4 / R2 (second versions on the Flabia, See2 and
// Swiff). One car, one id: the road row in the roster and this race row reached by levels
// (carlevels.ts rallyLevels, rallyBuildSpec) into the class. READ = a figure taken from a page
// opened for this chunk; RECALL = general knowledge; EST = an estimate, as each row says. The
// names are the register's (approved 12-22). Left out of the plan's chunk (no real car of that
// form found, or over the band): the AX GT, the Panda 4x4 Sisley, the 106 Rallye.
import type { RosterRow } from './cars.ts';
import type { MakerId } from './makers.ts';
import { dragOf, realCurve, tyreR } from './realcars.ts';
import { roadOr } from './roadrows.ts';

/** What differs from car to car; the rest (no aids, brakes, springs, glass) is common. */
export interface RallyOwn {
  maker: MakerId; id: string; name: string; kind: string; cyl: number; mass: number;
  wheelbase: number; frontWeight: number; len: number; wid: number; trackWidth: number;
  tyre: [number, number, number]; kw: number; kwAt: number; nm: number; nmFrom: number;
  nmTo: number; idle: number; redline: number; gears: number[]; finalDrive: number;
  cd: number; area: number; mu: number; paint: string; trim: string; rim: string;
}

/**
 * One rally race row on the common front-wheel-drive rally chassis (the Adam R2's springs and
 * brakes, scaled by the car's own grip).
 * @param own the car's own figures
 * @returns the row
 */
export function rallyRow(own: RallyOwn): RosterRow {
  const [width, aspect, rimIn] = own.tyre;
  return {
    id: own.id, name: own.name, kind: own.kind, cls: 'rally', maker: own.maker, rimIn,
    cg: 0.5, rideH: 0.17, cyl: own.cyl, aids: { abs: false, tcs: false },
    mass: own.mass, lf: +(own.wheelbase * (1 - own.frontWeight)).toFixed(4),
    lr: +(own.wheelbase * own.frontWeight).toFixed(4), len: own.len, wid: own.wid,
    trackWidth: own.trackWidth, tyreWidth: width / 1000, wheelR: tyreR(width, aspect, rimIn),
    drive: 1.0, brakeBiasF: 0.65, caF: own.mass * 92, caR: own.mass * 86, mu: own.mu,
    curve: realCurve({ idle: own.idle, low: 0.5, nm: own.nm, nmFrom: own.nmFrom, nmTo: own.nmTo,
      kw: own.kw, kwAt: own.kwAt, redline: own.redline }),
    redline: own.redline, upshiftRpm: own.redline - 300,
    downshiftRpm: Math.round(own.redline * 0.55 / 100) * 100, idleRpm: own.idle,
    gears: own.gears, finalDrive: own.finalDrive, dragC: dragOf(own.cd, own.area),
    susF: 1.15, susZ: 0.44, glass: '#2a2f38', paint: own.paint, trim: own.trim, rim: own.rim,
  };
}

// the road gearbox the three 1.0 cars share (the Aygo's: the 1KR-FE's five-speed, RECALL)
const ROAD_FIVE = [3.545, 1.913, 1.31, 0.973, 0.804];
// the R2 cars' five-speed sequential (the Adam R2's ratios, EST)
const SEQUENTIAL_FIVE = [3.0, 2.15, 1.65, 1.33, 1.1];

// Toyota Aygo club rally car (J1000 / Junior 1.0 class, READ: a forum thread of a tarmac-series
// Aygo and a race-car listing of the 1.0 car at 68 PS; no R1 homologation found, the plan's "R1"
// is the name): the 1KR-FE 998 cc three across the nose, standard bottom end, free exhaust and
// ECU. EST: the 62 kW (the road car's 50 kW tuned; no power sheet found) at 6,800, 98 Nm at
// 4,800-5,500, the 7,400 limit, 790 kg stripped (the road car's 840), the width 1.615 m, the 1.40
// track, 165/65 R14 gravel tyres, the road gearbox and a 5.3 final drive for ~175 km/h, Cd 0.37 x
// 1.9 m^2, 62 / 38, the grip.
const AYGOH_R1: RosterRow = rallyRow({
  maker: 'toyoter', id: 'toyoter-aygoh', name: 'Toyoter Aygoh R1', kind: 'aygoh', cyl: 3,
  mass: 790, wheelbase: 2.34, frontWeight: 0.62, len: 3.405, wid: 1.615, trackWidth: 1.4,
  tyre: [165, 65, 14], kw: 62, kwAt: 6800, nm: 98, nmFrom: 4800, nmTo: 5500, idle: 1000,
  redline: 7400, gears: ROAD_FIVE, finalDrive: 5.3, cd: 0.37, area: 1.9, mu: 1.3,
  paint: '#f0f0ea', trim: '#c8102e', rim: '#16181d',
});

// Peugeot 107 club rally car (the English Junior / Irish J1000 1.0 class, READ: a 2010 107 rally
// car that won the English Junior Rally Championship in 2023 and a J1000 car, both on sale; the
// 107 is the Aygo's twin built by the same plant): the 1KR-FE 998 cc three, tuned as the Aygo's.
// EST: the 62 kW at 6,800, 98 Nm at 4,800-5,500, the 7,400 limit, 790 kg stripped, 3.43 x 1.63 m,
// wheelbase 2.34, the 1.41 track, 165/65 R14 gravel tyres, a 5.3 final drive, Cd 0.37 x 1.9 m^2,
// 62 / 38, the grip.
const PUGOAT107_R1: RosterRow = rallyRow({
  maker: 'pugoat', id: 'pugoat-107', name: 'Pugoat 107 R1', kind: 'pugoat107', cyl: 3,
  mass: 790, wheelbase: 2.34, frontWeight: 0.62, len: 3.43, wid: 1.63, trackWidth: 1.41,
  tyre: [165, 65, 14], kw: 62, kwAt: 6800, nm: 98, nmFrom: 4800, nmTo: 5500, idle: 1000,
  redline: 7400, gears: ROAD_FIVE, finalDrive: 5.3, cd: 0.37, area: 1.9, mu: 1.3,
  paint: '#f0f0ea', trim: '#2b6cb8', rim: '#16181d',
});

// Citroen C1 club rally car (the Irish J1000 1.0 class, READ: a C1 J1000 car on sale; the C1 is
// the 107's twin): the 1KR-FE 998 cc three, tuned as the Aygo's. EST: the 62 kW at 6,800, 98 Nm
// at 4,800-5,500, the 7,400 limit, 790 kg stripped (the road car's 830, READ), 3.435 x 1.615 m,
// wheelbase 2.34, the 1.41 track, 165/65 R14 gravel tyres, a 5.3 final drive, Cd 0.37 x 1.9 m^2,
// 62 / 38, the grip.
const CITRONE_C1_R1: RosterRow = rallyRow({
  maker: 'citrone', id: 'citrone-c1', name: 'Citrone See1 R1', kind: 'c1', cyl: 3,
  mass: 790, wheelbase: 2.34, frontWeight: 0.62, len: 3.435, wid: 1.615, trackWidth: 1.41,
  tyre: [165, 65, 14], kw: 62, kwAt: 6800, nm: 98, nmFrom: 4800, nmTo: 5500, idle: 1000,
  redline: 7400, gears: ROAD_FIVE, finalDrive: 5.3, cd: 0.37, area: 1.9, mu: 1.3,
  paint: '#f0f0ea', trim: '#f2a000', rim: '#16181d',
});

// Renault Twingo I club rally car (the Twin'Cup one-make for first-generation Twingos, READ: the
// series runs in France since 2011; no technical sheet found): the D7F 1,149 cc four across the
// nose (the road car's 58 PS, READ), prepared for the cup. EST: the 58 kW at 6,200 (the cup
// car's prepared power; the road car's 43 kW), 98 Nm at 4,000-5,000, the 7,000 limit, 780 kg
// stripped (the road car's 855, READ), 3.43 x 1.63 m, wheelbase 2.345, the 1.41 track, 165/65 R13
// gravel tyres, a close five-speed (RECALL, the Twingo's: 3.73 / 2.05 / 1.32 / 0.97 / 0.76 -
// shorter first two here) and a 5.2 final drive for ~165 km/h, Cd 0.35 x 1.9 m^2, 62 / 38.
const TWINGO1_R1: RosterRow = rallyRow({
  maker: 'renolt', id: 'renolt-twingo1', name: 'Renolt Twingo 1.2 R1', kind: 'twingo1', cyl: 4,
  mass: 780, wheelbase: 2.345, frontWeight: 0.62, len: 3.43, wid: 1.63, trackWidth: 1.41,
  tyre: [165, 65, 13], kw: 58, kwAt: 6200, nm: 98, nmFrom: 4000, nmTo: 5000, idle: 1000,
  redline: 7000, gears: [3.9, 2.15, 1.4, 1.02, 0.8], finalDrive: 5.2, cd: 0.35, area: 1.9,
  mu: 1.3, paint: '#f2c81e', trim: '#16181d', rim: '#16181d',
});

// Skoda Fabia R2 (Group R2 / Rally4, READ: the 1.6 16v NA, 132 kW (177 hp) and 194 Nm, a
// carscoops report; the R2B minimum weight 1,030 kg, the Group R page): the road car is the
// roster's Flabia (3.997 x 1.732 m, wheelbase 2.47). EST: the power's 7,500 rpm and the 8,500
// limit, the torque's band (5,800-6,500), the width on its flares (1.75 m), the 1.50 track,
// 195/65 R15 gravel tyres, the Adam R2's sequential and a 4.9 final drive for ~185 km/h, Cd 0.36
// x 2.0 m^2, 62 / 38, the grip.
const FABIA_R2: RosterRow = rallyRow({
  maker: 'skode', id: 'flabia-r5:rally', name: 'Skode Flabia R2', kind: 'flabia', cyl: 4,
  mass: 1030, wheelbase: 2.47, frontWeight: 0.62, len: 3.997, wid: 1.75, trackWidth: 1.5,
  tyre: [195, 65, 15], kw: 132, kwAt: 7500, nm: 194, nmFrom: 5800, nmTo: 6500, idle: 1200,
  redline: 8500, gears: SEQUENTIAL_FIVE, finalDrive: 4.9, cd: 0.36, area: 2.0, mu: 1.4,
  paint: '#f0f0ea', trim: '#1f6a3a', rim: '#16181d',
});

// Citroen C2 R2 Max (2006-, READ: Citroen Racing's sheet - the TU5JP4S 1,598 cc four, 190 bhp
// (142 kW) at 7,750, 175 Nm at 5,500; evo: the 1,030 kg weight limit): the road car is the
// roster's See2 VTS (3.666 x 1.659 m, wheelbase 2.315). EST: the 8,500 limit, the torque's band
// (5,200-6,000), the width on its flares (1.72 m), the 1.46 track, 195/65 R15 gravel tyres, the
// Adam R2's sequential and a 5.0 final drive for ~185 km/h, Cd 0.36 x 1.95 m^2, 62 / 38, the
// grip.
const C2_R2: RosterRow = rallyRow({
  maker: 'citrone', id: 'citrone-c2s16:rally', name: 'Citrone See2 R2 Max', kind: 'c2s16',
  cyl: 4, mass: 1030, wheelbase: 2.315, frontWeight: 0.62, len: 3.666, wid: 1.72,
  trackWidth: 1.46, tyre: [195, 65, 15], kw: 142, kwAt: 7750, nm: 175, nmFrom: 5200,
  nmTo: 6000, idle: 1200, redline: 8500, gears: SEQUENTIAL_FIVE, finalDrive: 5.0, cd: 0.36,
  area: 1.95, mu: 1.4, paint: '#f0f0ea', trim: '#c8102e', rim: '#16181d',
});

// Suzuki Swift R2 (Group R2B, 1.6 NA, 1,030 kg minimum - READ: the Group R page lists the Swift
// among the R2 cars; no power sheet found, so the power is EST): the road car is the roster's
// Swiff Sport (3.765 x 1.69 m, wheelbase 2.38). EST: the 125 kW at 7,500, 180 Nm at
// 5,800-6,600, the 8,400 limit, the width on its flares (1.75 m), the 1.50 track, 195/65 R15 gravel
// tyres, the Adam R2's sequential and a 4.9 final drive for ~185 km/h, Cd 0.37 x 1.9 m^2,
// 62 / 38, the grip.
const SWIFT_R2: RosterRow = rallyRow({
  maker: 'suzooki', id: 'swiff-s1600:rally', name: 'Suzooki Swiff R2', kind: 'swiff', cyl: 4,
  mass: 1030, wheelbase: 2.38, frontWeight: 0.62, len: 3.765, wid: 1.75, trackWidth: 1.5,
  tyre: [195, 65, 15], kw: 125, kwAt: 7500, nm: 180, nmFrom: 5800, nmTo: 6600, idle: 1200,
  redline: 8400, gears: SEQUENTIAL_FIVE, finalDrive: 4.9, cd: 0.37, area: 1.9, mu: 1.4,
  paint: '#2b6cb8', trim: '#f0f0ea', rim: '#f0f0ea',
});

/** Batch 19 chunk 5's rally rows, all of them (carlevels.ts rallyRowOf reads a version's). */
export const BATCH19_RALLY: RosterRow[] = [AYGOH_R1, PUGOAT107_R1, CITRONE_C1_R1, TWINGO1_R1,
  FABIA_R2, C2_R2, SWIFT_R2];

/** The three new road twins in the roster: each its road version (roadrows31.ts). */
export const BATCH19_RALLY_PAIR_CARS: RosterRow[] = [PUGOAT107_R1, CITRONE_C1_R1, TWINGO1_R1]
  .map(roadOr);
