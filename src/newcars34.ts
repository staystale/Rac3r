// newcars34.ts - CAR BATCH 19 CHUNK 7's RALLY ROWS (docs/specs/batch19-plan.md 3.4, 3.5): eight
// race versions of the thin rally classes, each a race version of a road car (raceversions.ts key
// '<road id>:<series>'): four 2.0 L kit cars of rally / Kit car 2.0 L (the Ibiza and the Escort
// on new road twins, roadrows34.ts; the Clio Maxi and 106 Maxi on the roster's Clio I and 106)
// and four Group B cars of rally / Group B (the Delta S4, 205 T16, Metro 6R4 and BX 4TC on new
// road twins). One car, one id: the road row in the roster and this race row reached by levels
// (carlevels.ts rallyLevels, rallyBuildSpec) into the class. READ = a figure taken from a page
// opened for this chunk; RECALL = general knowledge; EST = an estimate, as each row says. The
// names are the register's (approved 12-22). Left out of the plan's chunk (no real car of that
// form found): the Seat Ibiza S1600 (SEAT never ran one: the Ibiza of the 2.0 Kit Car class is
// the 6K, a 2.0) and the Citroen ZX Kit Car (the ZX 16V ran Group A and the Raid cars only).
import type { RosterRow } from './cars.ts';
import { rallyRow, type RallyOwn } from './newcars31.ts';
import { roadOr } from './roadrows.ts';

// the six-speed sequential the 2.0 kit cars share (the Xsarah Kit Car's, the class's typical)
const KIT_SIX = [3.0, 2.2, 1.75, 1.45, 1.22, 1.05];
// the Group B five-speed dog box (the Manta 400's and RS200's class set, ~200 km/h)
const GROUP_B_FIVE = [2.9, 2.0, 1.55, 1.25, 1.0];

/** A Group B car's own figures: the rally chassis' with the drive's front share. */
interface GroupBOwn extends RallyOwn { front: number }

/**
 * One Group B row: the common rally chassis with the Group B cars' stiffer springs and its own
 * drive split (the front share of the torque; 0 rear-wheel drive) and brake bias.
 * @param own the car's own figures
 * @returns the row
 */
function groupBRow(own: GroupBOwn): RosterRow {
  return { ...rallyRow(own), drive: own.front, brakeBiasF: 0.62, caF: 110000, caR: 112000 };
}

// Seat Ibiza Kit Car (6K, 1996-98, READ: Motor1 and Diariomotor - the EA827 2.0 NA four, 250 CV
// (184 kW), 220 Nm, a six-speed sequential Hewland, 8,400 limit on the Evo 2, FWD; the road car is
// the Ibiza Cupra 2.0 16V: 3,853 x 1,640 mm, wheelbase 2,443). EST: no weight found - the 2.0 kit
// class's 960 kg floor; the power's 8,000 rpm, the torque's band (6,000-8,000), the width on its
// flares (1.74 m), the 1.50 track, 205/65 R15 gravel tyres, a final drive for ~205 km/h at the
// limiter, Cd 0.34 x 1.9 m^2, 62 / 38, the grip.
const IBIZA_KIT: RosterRow = rallyRow({
  maker: 'seat', id: 'seat-ibiza6k', name: 'Seat Ibeefa Kit Car', kind: 'ibiza6k', cyl: 4,
  mass: 960, wheelbase: 2.443, frontWeight: 0.62, len: 3.853, wid: 1.74, trackWidth: 1.5,
  tyre: [205, 65, 15], kw: 184, kwAt: 8000, nm: 225, nmFrom: 6000, nmTo: 8000, idle: 1300,
  redline: 8400, gears: KIT_SIX, finalDrive: 4.77, cd: 0.34, area: 1.9, mu: 1.43,
  paint: '#f0f0ea', trim: '#c8102e', rim: '#16181d',
});

// Renault Clio Williams Maxi (Clio I, 1994-, READ: the maker's heritage page - the 2.0 four, 250 hp
// (184 kW) in its first version, a dog-clutch box, ~200 km/h, 3.70 x 1.74 m, based on the Clio
// Williams; the road car is the roster's Cleo 1.2 RN, the Clio I: wheelbase 2,472). EST: no
// weight found - the kit class's 940 kg for a body this short; the power's 8,000 rpm and the 8,500
// limit, the torque (225 Nm at 6,500-8,000), the 1.50 track, 205/65 R15 gravel tyres, the class's
// six-speed and a final drive for ~205 km/h, Cd 0.35 x 1.8 m^2, 62 / 38, the grip.
const CLIO_MAXI: RosterRow = rallyRow({
  maker: 'renolt', id: 'renolt-cleo12', name: 'Renolt Cleo Maxi', kind: 'cleo12', cyl: 4,
  mass: 940, wheelbase: 2.472, frontWeight: 0.62, len: 3.709, wid: 1.74, trackWidth: 1.5,
  tyre: [205, 65, 15], kw: 184, kwAt: 8000, nm: 225, nmFrom: 6500, nmTo: 8000, idle: 1300,
  redline: 8500, gears: KIT_SIX, finalDrive: 4.83, cd: 0.35, area: 1.8, mu: 1.43,
  paint: '#f0f0ea', trim: '#1f4e8c', rim: '#16181d',
});

// Peugeot 106 Maxi (106 S20 Maxi, 1994-98, READ: a period listing and the ewrc car page - Peugeot
// Sport's kit car of the 2.0 NA FWD F2 class, FIA form A5565; the road car is the roster's 106:
// 3,678 x 1,594 mm, wheelbase 2,385). EST: no power or weight sheet found - 190 kW (the 2.0 kit
// class's 172-209 kW) at 8,200, 215 Nm at 6,500-8,000, the 8,600 limit, 930 kg for a body this
// short, the width on its flares (1.72 m), the 1.48 track, 205/65 R15 gravel tyres, the class's
// six-speed and a final drive for ~205 km/h, Cd 0.34 x 1.75 m^2, 62 / 38, the grip.
const P106_MAXI: RosterRow = rallyRow({
  maker: 'pugoat', id: 'pugoat-106', name: 'Pugoat 106 Maxi', kind: 'pugoat106', cyl: 4,
  mass: 930, wheelbase: 2.385, frontWeight: 0.62, len: 3.678, wid: 1.72, trackWidth: 1.48,
  tyre: [205, 65, 15], kw: 190, kwAt: 8200, nm: 215, nmFrom: 6500, nmTo: 8000, idle: 1300,
  redline: 8600, gears: KIT_SIX, finalDrive: 4.88, cd: 0.34, area: 1.75, mu: 1.43,
  paint: '#f0f0ea', trim: '#e07b1a', rim: '#16181d',
});

// Ford Escort RS2000 Kit Car (Escort Mk6 body, 1994-97, READ: Classic Ford and Fast Car - the 2.0
// 16v Zetec four on a kit-car build, 230 bhp (172 kW) on the fully developed Evo II of 1997,
// FWD, the British champion of 1996; the road car is the RS2000 16V of 1991-96: 4,040 x 1,690
// mm, wheelbase 2,520). EST: no weight or torque found - 950 kg (the kit class's floor), the
// power's 7,800 rpm, 215 Nm at 6,000-7,500, the 8,200 limit, the width on its flares (1.74 m), the
// 1.50 track, 205/65 R15 gravel tyres, the class's six-speed and a final drive for ~205 km/h, Cd
// 0.36 x 1.9 m^2, 62 / 38, the grip.
const ESCORT_KIT: RosterRow = rallyRow({
  maker: 'fjord', id: 'escourt-rs2000z', name: 'Fjord Escourt Kit Car', kind: 'escortz', cyl: 4,
  mass: 950, wheelbase: 2.52, frontWeight: 0.62, len: 4.04, wid: 1.74, trackWidth: 1.5,
  tyre: [205, 65, 15], kw: 172, kwAt: 7800, nm: 215, nmFrom: 6000, nmTo: 7500, idle: 1300,
  redline: 8200, gears: KIT_SIX, finalDrive: 4.66, cd: 0.36, area: 1.9, mu: 1.43,
  paint: '#f0f0ea', trim: '#1d3f9a', rim: '#16181d',
});

// Lancia Delta S4 (1985-86, READ: Wikipedia - the 1,759 cc four with a supercharger and a turbo,
// 490 PS (360 kW) in the works car, 890-1,050 kg, 3,990 x 1,880 mm, wheelbase 2,440, a five-speed
// Hewland, mid-engined four-wheel drive; the road car is the Stradale). EST: the weight (940 kg,
// inside the quoted range), the power's 8,000 rpm and the 8,500 limit, the torque (500 Nm at
// 5,500-6,500), the 1.55 track, 205/65 R15 gravel tyres, the class's five ratios and a final drive
// for ~205 km/h, the 30 / 70 front / rear torque split, Cd 0.40 x 1.9 m^2, 43 / 57, the grip.
const DELTA_S4: RosterRow = groupBRow({
  maker: 'lunchia', id: 'delta-s4', name: 'Lunchia Delta S4', kind: 'deltas4', cyl: 4,
  mass: 940, wheelbase: 2.44, frontWeight: 0.43, len: 3.99, wid: 1.88, trackWidth: 1.55,
  tyre: [205, 65, 15], kw: 360, kwAt: 8000, nm: 500, nmFrom: 5500, nmTo: 6500, idle: 1300,
  redline: 8500, gears: GROUP_B_FIVE, finalDrive: 5.06, cd: 0.4, area: 1.9, mu: 1.4,
  paint: '#f0f0ea', trim: '#c8102e', rim: '#f0f0ea', front: 0.3,
});

// Peugeot 205 Turbo 16 (E2, 1985-86, READ: the series' own page and Wikipedia - the 1.8 L (1,775 cc)
// turbo four behind the seats, 450+ bhp (335 kW) in the works car, a five-speed, four-wheel drive;
// the road car: 147 kW, 255 Nm, 3,820 x 1,700 mm, wheelbase 2,540). EST: the weight (960 kg), the
// power's 7,000 rpm and the 8,000 limit, the torque (480 Nm at 5,000-6,000), the width on its
// flares (1.78 m), the 1.45 track, 205/65 R15 gravel tyres, the class's five ratios and a final
// drive for ~205 km/h, the 33 / 67 split, Cd 0.40 x 1.8 m^2, 43 / 57, the grip.
const P205_T16: RosterRow = groupBRow({
  maker: 'pugoat', id: 'pugoat-205t16', name: 'Pugoat 205 T16', kind: 't16', cyl: 4,
  mass: 960, wheelbase: 2.54, frontWeight: 0.43, len: 3.82, wid: 1.78, trackWidth: 1.45,
  tyre: [205, 65, 15], kw: 335, kwAt: 7000, nm: 480, nmFrom: 5000, nmTo: 6000, idle: 1300,
  redline: 8000, gears: GROUP_B_FIVE, finalDrive: 4.77, cd: 0.4, area: 1.8, mu: 1.4,
  paint: '#f0f0ea', trim: '#1f4e8c', rim: '#f0f0ea', front: 0.33,
});

// MG Metro 6R4 (1985-86, READ: Wikipedia - the 2,991 cc DOHC V6, no turbo, over 410 bhp (306 kW) in
// international trim, a five-speed, mid-engined four-wheel drive, 3,657 x 1,836 mm, wheelbase
// 2,391, 1,040 kg kerb on the Clubman road car). EST: the weight (1,000 kg in rally trim), the
// power's 7,000 rpm and the 7,800 limit, the torque (420 Nm at 5,500-7,000), the 1.50 track,
// 205/65 R15 gravel tyres, the class's five ratios and a final drive for ~205 km/h, the 35 / 65
// split, Cd 0.40 x 1.9 m^2, 42 / 58, the grip.
const METRO_6R4: RosterRow = groupBRow({
  maker: 'emgee', id: 'emgee-6r4', name: 'Em-Gee Metrow 6R4', kind: 'm6r4', cyl: 6,
  mass: 1000, wheelbase: 2.391, frontWeight: 0.42, len: 3.657, wid: 1.836, trackWidth: 1.5,
  tyre: [205, 65, 15], kw: 306, kwAt: 7000, nm: 420, nmFrom: 5500, nmTo: 7000, idle: 1300,
  redline: 7800, gears: GROUP_B_FIVE, finalDrive: 4.65, cd: 0.4, area: 1.9, mu: 1.4,
  paint: '#f0f0ea', trim: '#16181d', rim: '#f0f0ea', front: 0.35,
});

// Citroen BX 4TC (1985-86, READ: Goodwood and Wikipedia - the 2,142 cc turbo four (an 8-valve
// block turned round, ahead of the front axle), 380 PS (280 kW), a five-speed, four-wheel drive
// with no centre differential, ~190 kg over the Group B minimum; the road car: 147 kW, 294 Nm,
// 1,280 kg). EST: the weight (1,240 kg: the minimum for its capacity and the 190 kg), the power's
// 6,000 rpm and the 7,000 limit, the torque (500 Nm at 4,000-5,500), the 4.23 x 1.76 m body on its
// wheelbase 2,655, the 1.45 track, 205/65 R15 gravel tyres, the class's five ratios and a final
// drive for ~190 km/h, the 50 / 50 split, Cd 0.38 x 2.0 m^2, 57 / 43 (nose heavy), the grip.
const BX_4TC: RosterRow = groupBRow({
  maker: 'citrone', id: 'citrone-bx4tc', name: 'Citrone Bee-Ex 4TC', kind: 'bx4tc', cyl: 4,
  mass: 1240, wheelbase: 2.655, frontWeight: 0.57, len: 4.23, wid: 1.76, trackWidth: 1.45,
  tyre: [205, 65, 15], kw: 280, kwAt: 6000, nm: 500, nmFrom: 4000, nmTo: 5500, idle: 1300,
  redline: 7000, gears: GROUP_B_FIVE, finalDrive: 4.5, cd: 0.38, area: 2.0, mu: 1.4,
  paint: '#f0f0ea', trim: '#c8102e', rim: '#f0f0ea', front: 0.5,
});

/** Batch 19 chunk 7's race rows, all of them (carlevels.ts rallyRowOf reads a version's). */
export const BATCH19C_RALLY: RosterRow[] = [IBIZA_KIT, CLIO_MAXI, P106_MAXI, ESCORT_KIT,
  DELTA_S4, P205_T16, METRO_6R4, BX_4TC];

/** The six new road twins in the roster: each its road version (roadrows34.ts). */
export const BATCH19C_RALLY_PAIR_CARS: RosterRow[] = [IBIZA_KIT, ESCORT_KIT, DELTA_S4, P205_T16,
  METRO_6R4, BX_4TC].map(roadOr);
