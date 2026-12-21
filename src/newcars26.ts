// newcars26.ts - CAR BATCH 18's WRC ROWS (docs/specs/batch18-plan.md 11.2): the twelve cars of the
// WRC class (rally / WRC, above Rally2 and Group A), each a race version of a road car
// (raceversions.ts key '<road id>:wrc'): six of roster road cars (the Impreza, the Fiester, the
// Xsarah, the DeeEss3, the Pollo R and the Countryman: their roster rows are their road cars) and
// six whose road twin is added here (roadrows18.ts: the Focus RS, the See4, the i20 Coupay, the GR
// Yawris, the Lanced Evo IX and the Flabia vRS). One car, one id: the road row in the roster and
// this race row reached by levels (carlevels.ts rallyLevels, rallyBuildSpec) into the class. The
// figures are RECALL (no page was opened except where a row says so) and every number marked EST
// is a guess; the 2.0 turbos on their 34 mm restrictor made ~235 kW (the C4's 315 bhp), the 1.6s
// of 2011-16 ~220 kW, the 2017 cars ~280 kW; a minimum of 1,230 / 1,200 / 1,190 kg, four-wheel
// drive, a six-speed sequential. EST for all: the 7,000 limit, the torque bands, the six ratios
// and the 4.32 final drive (for ~200 km/h on the gravel set), 205/65 R15 gravel tyres, Cd 0.42 x
// 2.0 m^2, the drive 0.45 (the Flabia's), 56 / 44, the CG, the turbo's spool, the grip and the
// springs (the i20 N Rally2's); no aids. The names are the register's.
import type { RosterRow } from './cars.ts';
import { dragOf, realCurve, tyreR } from './realcars.ts';
import { roadOr } from './roadrows.ts';

// the WRC cars' common figures (the Rally2 i20 N's chassis: newcars19.ts)
const WRC_COMMON = {
  cls: 'rally', rimIn: 15, cg: 0.5, rideH: 0.17, cyl: 4, aids: { abs: false, tcs: false },
  tyreWidth: 0.205, wheelR: tyreR(205, 65, 15),
  drive: 0.45, brakeBiasF: 0.62, caF: 112000, caR: 114000, mu: 1.45,
  redline: 7000, upshiftRpm: 6700, downshiftRpm: 4200, idleRpm: 1500,
  gears: [2.55, 1.95, 1.6, 1.35, 1.15, 0.98], finalDrive: 4.32,
  dragC: dragOf(0.42, 2), susF: 1.15, susZ: 0.44, glass: '#2a2f38',
};

/**
 * One WRC race row on the common chassis.
 * @param own the car's own figures (id, name, kind, mass, size, power, livery)
 * @returns the row
 */
function wrcRow(own: {
  id: string; name: string; kind: string; mass: number; wheelbase: number; len: number;
  wid: number; trackWidth: number; kw: number; kwAt: number; nm: number; nmFrom: number;
  nmTo: number; paint: string; trim: string; cyl?: number;
}): RosterRow {
  const { wheelbase, kw, kwAt, nm, nmFrom, nmTo, ...rest } = own;
  return {
    ...WRC_COMMON, ...rest, lf: +(wheelbase * 0.44).toFixed(4), lr: +(wheelbase * 0.56).toFixed(4),
    curve: realCurve({ idle: 1500, low: 0.55, nm, nmFrom, nmTo, kw, kwAt, redline: 7000 }),
    rim: '#f0f0ea',
  };
}

// Impreza WRC, 2005-06 (S11 / S12): the 2.0 EJ20 flat-four turbo on its 34 mm restrictor, 235 kW
// at 6000 (RECALL), torque 404 Nm at 3500-5000 (EST: the plateau the power allows); 1230 kg,
// 4.415 x 1.77 m, wheelbase 2.525, track 1.55 (EST).
const WRZ_AWD_WRC: RosterRow = wrcRow({
  id: 'wrz-awd', name: 'Subaroo Impreza WRC', kind: 'wrz',
  mass: 1230, wheelbase: 2.525, len: 4.415, wid: 1.77, trackWidth: 1.55,
  kw: 235, kwAt: 6000, nm: 404, nmFrom: 3500, nmTo: 5000,
  paint: '#1d3f9a', trim: '#f2c200',
});

// Focust RS WRC, 2008-10 (on the Mk2): the 2.0 Duratec turbo four on its 34 mm restrictor, 235 kW
// at 6000 (RECALL), torque 404 Nm at 3500-5000 (EST: the plateau the power allows); 1230 kg, 4.36
// x 1.8 m, wheelbase 2.64, track 1.54 (EST).
const FOCUST_RS_WRC: RosterRow = wrcRow({
  id: 'focust-rs', name: 'Fjord Focust RS WRC', kind: 'focusrs',
  mass: 1230, wheelbase: 2.64, len: 4.36, wid: 1.8, trackWidth: 1.54,
  kw: 235, kwAt: 6000, nm: 404, nmFrom: 3500, nmTo: 5000,
  paint: '#1f4e8c', trim: '#f0f0ea',
});

// Fiester RS WRC, 2011-16: the 1.6 EcoBoost turbo four on its 33 mm restrictor, 220 kW at 6000
// (RECALL), torque 378 Nm at 3500-5000 (EST: the plateau the power allows); 1200 kg, 3.95 x 1.82
// m, wheelbase 2.49, track 1.6 (EST).
const FIESTER_MK7_WRC: RosterRow = wrcRow({
  id: 'fiester-mk7:wrc', name: 'Fjord Fiester RS WRC', kind: 'fiester7',
  mass: 1200, wheelbase: 2.49, len: 3.95, wid: 1.82, trackWidth: 1.6,
  kw: 220, kwAt: 6000, nm: 378, nmFrom: 3500, nmTo: 5000,
  paint: '#1f4e8c', trim: '#c8102e',
});

// Xsarah WRC, 2001-06: the 2.0 turbo four on its 34 mm restrictor, 223 kW at 6000 (RECALL),
// torque 383 Nm at 3500-5000 (EST: the plateau the power allows); 1230 kg, 4.167 x 1.77 m,
// wheelbase 2.55, track 1.5 (EST).
const CITRONE_XSARAH_WRC: RosterRow = wrcRow({
  id: 'citrone-xsarah:wrc', name: 'Citrone Xsarah WRC', kind: 'xsarah',
  mass: 1230, wheelbase: 2.55, len: 4.167, wid: 1.77, trackWidth: 1.5,
  kw: 223, kwAt: 6000, nm: 383, nmFrom: 3500, nmTo: 5000,
  paint: '#f0f0ea', trim: '#c8102e',
});

// See4 WRC, 2007-10: the 2.0 turbo four on its 34 mm restrictor
// (en.wikipedia.org/wiki/Citro%C3%ABn_C4_WRC: 315 bhp, 1,230 kg minimum), 235 kW at 6000
// (RECALL), torque 404 Nm at 3500-5000 (EST: the plateau the power allows); 1230 kg, 4.274 x 1.8
// m, wheelbase 2.608, track 1.56 (EST).
const CITRONE_SEE4_WRC: RosterRow = wrcRow({
  id: 'citrone-see4', name: 'Citrone See4 WRC', kind: 'see4',
  mass: 1230, wheelbase: 2.608, len: 4.274, wid: 1.8, trackWidth: 1.56,
  kw: 235, kwAt: 6000, nm: 404, nmFrom: 3500, nmTo: 5000,
  paint: '#f0f0ea', trim: '#c8102e',
});

// DeeEss3 WRC, 2011-16: the 1.6 turbo four on its 33 mm restrictor, 220 kW at 6000 (RECALL),
// torque 378 Nm at 3500-5000 (EST: the plateau the power allows); 1200 kg, 3.948 x 1.82 m,
// wheelbase 2.46, track 1.6 (EST).
const CITRONE_DS3RX_WRC: RosterRow = wrcRow({
  id: 'citrone-ds3rx:wrc', name: 'Citrone DeeEss3 WRC', kind: 'ds3rx',
  mass: 1200, wheelbase: 2.46, len: 3.948, wid: 1.82, trackWidth: 1.6,
  kw: 220, kwAt: 6000, nm: 378, nmFrom: 3500, nmTo: 5000,
  paint: '#f0f0ea', trim: '#c8102e',
});

// Pollo R WRC, 2013-16 (Polo 6R): the 1.6 turbo four on its 33 mm restrictor, 221 kW at 6000
// (RECALL), torque 380 Nm at 3500-5000 (EST: the plateau the power allows); 1200 kg, 3.97 x 1.82
// m, wheelbase 2.47, track 1.6 (EST).
const POLLO_6R_WRC: RosterRow = wrcRow({
  id: 'pollo-6r:wrc', name: 'Folksvagon Pollo R WRC', kind: 'pollo',
  mass: 1200, wheelbase: 2.47, len: 3.97, wid: 1.82, trackWidth: 1.6,
  kw: 221, kwAt: 6000, nm: 380, nmFrom: 3500, nmTo: 5000,
  paint: '#f0f0ea', trim: '#16181d',
});

// i20 Coupay WRC, 2017-19: the 1.6 turbo four on its 36 mm restrictor (the 2017 rules), 280 kW at
// 6000 (RECALL), torque 481 Nm at 3500-5000 (EST: the plateau the power allows); 1190 kg, 4.115 x
// 1.875 m, wheelbase 2.57, track 1.64 (EST).
const HIYUNDAI_I20C_WRC: RosterRow = wrcRow({
  id: 'hiyundai-i20c', name: 'Hiyundai i20 Coupay WRC', kind: 'i20c',
  mass: 1190, wheelbase: 2.57, len: 4.115, wid: 1.875, trackWidth: 1.64,
  kw: 280, kwAt: 6000, nm: 481, nmFrom: 3500, nmTo: 5000,
  paint: '#2b6cb8', trim: '#f0f0ea',
});

// GR Yawris Rally1, 2022-: the 1.6 three-cylinder turbo on its 36 mm restrictor; the hybrid boost
// (about 100 kW for short bursts) is not modelled: an average share of it is in the figure, 300
// kW at 6000 (RECALL), torque 516 Nm at 3500-5000 (EST: the plateau the power allows); 1260 kg,
// 4.065 x 1.875 m, wheelbase 2.56, track 1.64 (EST).
const YAWRIS_GR_WRC: RosterRow = wrcRow({
  id: 'yawris-gr', name: 'Toyoter GR Yawris Rally1', kind: 'gryaris',
  mass: 1260, wheelbase: 2.56, len: 4.065, wid: 1.875, trackWidth: 1.64,
  kw: 300, kwAt: 6000, nm: 516, nmFrom: 3500, nmTo: 5000,
  paint: '#c8102e', trim: '#f0f0ea', cyl: 3,
});

// Lanced WRC, 2005 (Lancer WRC05): the 2.0 4G63 turbo four on its 34 mm restrictor, 235 kW at
// 6000 (RECALL), torque 404 Nm at 3500-5000 (EST: the plateau the power allows); 1230 kg, 4.49 x
// 1.77 m, wheelbase 2.625, track 1.55 (EST).
const LANCED_EVO9_WRC: RosterRow = wrcRow({
  id: 'lanced-evo9', name: 'Mitsubushy Lanced WRC', kind: 'evo9',
  mass: 1230, wheelbase: 2.625, len: 4.49, wid: 1.77, trackWidth: 1.55,
  kw: 235, kwAt: 6000, nm: 404, nmFrom: 3500, nmTo: 5000,
  paint: '#c8102e', trim: '#f0f0ea',
});

// Flabia WRC, 2003-05 (Fabia I): the 2.0 turbo four on its 34 mm restrictor, 223 kW at 6000
// (RECALL), torque 383 Nm at 3500-5000 (EST: the plateau the power allows); 1230 kg, 3.99 x 1.77
// m, wheelbase 2.46, track 1.5 (EST).
const FLABIA_VRS_WRC: RosterRow = wrcRow({
  id: 'flabia-vrs', name: 'Skode Flabia WRC', kind: 'flabia1',
  mass: 1230, wheelbase: 2.46, len: 3.99, wid: 1.77, trackWidth: 1.5,
  kw: 223, kwAt: 6000, nm: 383, nmFrom: 3500, nmTo: 5000,
  paint: '#4a8a2a', trim: '#f0f0ea',
});

// Countryman WRC, 2011-12 (en.wikipedia.org/wiki/Mini_John_Cooper_Works_WRC): the 1.6 turbo four
// on its 33 mm restrictor, 220 kW at 6000 (RECALL), torque 378 Nm at 3500-5000 (EST: the plateau
// the power allows); 1200 kg, 4.11 x 1.82 m, wheelbase 2.6, track 1.6 (EST).
const MINNIE_COUNTRYMAN_WRC: RosterRow = wrcRow({
  id: 'minnie-countryman', name: 'Minnie Countryman WRC', kind: 'countryman',
  mass: 1200, wheelbase: 2.6, len: 4.11, wid: 1.82, trackWidth: 1.6,
  kw: 220, kwAt: 6000, nm: 378, nmFrom: 3500, nmTo: 5000,
  paint: '#f0f0ea', trim: '#c8102e',
});

/** Batch 18's WRC rows, all of them (carlevels.ts rallyRowOf reads a race version's). */
export const BATCH18_RALLY: RosterRow[] = [
  WRZ_AWD_WRC,
  FOCUST_RS_WRC,
  FIESTER_MK7_WRC,
  CITRONE_XSARAH_WRC,
  CITRONE_SEE4_WRC,
  CITRONE_DS3RX_WRC,
  POLLO_6R_WRC,
  HIYUNDAI_I20C_WRC,
  YAWRIS_GR_WRC,
  LANCED_EVO9_WRC,
  FLABIA_VRS_WRC,
  MINNIE_COUNTRYMAN_WRC,
];

/** The six new road twins in the roster: each its road version (roadrows18.ts). */
export const BATCH18_PAIR_CARS: RosterRow[] = [FOCUST_RS_WRC, CITRONE_SEE4_WRC,
  HIYUNDAI_I20C_WRC, YAWRIS_GR_WRC, LANCED_EVO9_WRC, FLABIA_VRS_WRC].map(roadOr);
