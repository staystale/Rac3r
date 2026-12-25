// cars18tables.ts - CAR BATCH 18's ENTRIES in the per-car tables (newcars26.ts, roadrows18.ts):
// the six new road twins of the WRC cars - race tyres as drawn, values, engine, roll shape, side
// air and turbo. The tables spread these in. EST marks nothing here: the figures are the rows'.

import { CARS32_TYRES, CARS32_VALUES, CARS32_ENGINES, CARS32_ROLL, CARS32_WAKE, CARS32_TURBO,
  CARS32_LEVELS } from './cars32tables.ts';

/** The rows by car id. */
const byId = <T>(rows: [string, T][]): Record<string, T> => Object.fromEntries(rows);

// the WRC cars' 205/65 R15 gravel set (carpaint.ts GRAVEL)
const GRAVEL = { wF: 0.205, wR: 0.205, dia: 0.648, rim: 0.381 };
// the GT3 cars' slicks (30/68-18 front, 31/71-18 rear)
const GT3 = { wF: 0.3, wR: 0.31, dia: 0.71, rim: 0.457 };
// the NGTC cars' 265/660 R18 slicks (carpaint.ts BTCC_SLICKS)
const BTCC = { wF: 0.265, wR: 0.265, dia: 0.66, rim: 0.457 };
// the RX Supercars' 235/40 R17 (carpaint.ts: the S1 RX's)
const RX_TYRE = { wF: 0.235, wR: 0.235, dia: 0.620, rim: 0.432 };

type Tyre = { wF: number; wR: number; dia: number; rim: number };
/** Tyres as drawn (carpaint.ts TYRE_LOOK): the WRC versions' gravel set. */
export const BATCH18_TYRES = byId<Tyre>([
  ...Object.entries(CARS32_TYRES),
  ['citrone-see4', GRAVEL], ['lanced-evo9', GRAVEL], ['flabia-vrs', GRAVEL],
  ['focust-rs', GRAVEL], ['yawris-gr', GRAVEL], ['hiyundai-i20c', GRAVEL],
  ['imprezah-gc8', GRAVEL], ['escourt-cossie', GRAVEL], ['pollo-gti6c', GRAVEL],
  // the BTCC versions' 265/660 R18 slicks, and the plain Corolla GR Sport's road tyres
  ['bmv-g20', BTCC], ['civvic-tourer', BTCC], ['levvorg-gt', BTCC], ['avensiss-t27', BTCC],
  ['emgee-six', BTCC], ['mershady-aye', BTCC],
  ['corolla-gr', { wF: 0.225, wR: 0.225, dia: 0.6372, rim: 0.457 }],
  // the GT3 versions' slicks (carpaint.ts GT3_SLICKS), and the plain twins' road tyres
  ['bentlee-contigt', GT3], ['freeari-488', GT3], ['honder-nsx', GT3], ['chevvy-z06', GT3],
  ['porch-911-992', { wF: 0.315, wR: 0.315, dia: 0.7003, rim: 0.533 }],
  ['bmv-m4-comp', { wF: 0.285, wR: 0.285, dia: 0.6554, rim: 0.508 }],
  // the RX Supercars' 235/40 R17 set (carpaint.ts: the S1 RX's)
  ['pugoat-208gti', RX_TYRE], ['focust-rs3', RX_TYRE], ['hiyundai-velostar', RX_TYRE],
  ['doge-dartt', RX_TYRE], ['subaroo-wrxsti', RX_TYRE], ['renolt-meggarnrs', RX_TYRE],
  ['ordi-aye1', RX_TYRE],
  // the club rally cars' 165/65 R14 and R13 gravel sets
  ['pugoat-107', { wF: 0.165, wR: 0.165, dia: 0.57, rim: 0.356 }],
  ['citrone-c1', { wF: 0.165, wR: 0.165, dia: 0.57, rim: 0.356 }],
  ['renolt-twingo1', { wF: 0.165, wR: 0.165, dia: 0.545, rim: 0.33 }],
  // the Rally4 / R3T cars' 195/65 R15 gravel set
  ['renolt-cleo5', { wF: 0.195, wR: 0.195, dia: 0.6345, rim: 0.381 }],
  ['coarsa-f', { wF: 0.195, wR: 0.195, dia: 0.6345, rim: 0.381 }],
  ['fyat-500abarth', { wF: 0.195, wR: 0.195, dia: 0.6345, rim: 0.381 }],
  ['renolt-cleo2', { wF: 0.195, wR: 0.195, dia: 0.6345, rim: 0.381 }],
  // the 2.0 kit cars' and Group B cars' 205/65 R15 gravel set (batch 19 chunk 7)
  ['seat-ibiza6k', GRAVEL], ['escourt-rs2000z', GRAVEL], ['delta-s4', GRAVEL],
  ['pugoat-205t16', GRAVEL], ['emgee-6r4', GRAVEL], ['citrone-bx4tc', GRAVEL],
]);

/**
 * The road twins' values (carvalues.ts CAR_VALUES and ROAD_VALUES: a road version's market and
 * upgrade price is its road car's; EST, docs/specs/car-values.md).
 */
export const BATCH18_VALUES = byId<{ used: number; parts?: 'cheap' | 'dear' }>([
  ...Object.entries(CARS32_VALUES),
  ['citrone-see4', { used: 2500 }],
  ['lanced-evo9', { used: 30000, parts: 'dear' }],
  ['flabia-vrs', { used: 1800, parts: 'cheap' }],
  ['focust-rs', { used: 17000 }],
  ['yawris-gr', { used: 30000, parts: 'dear' }],
  ['hiyundai-i20c', { used: 5500 }],
  ['imprezah-gc8', { used: 14000, parts: 'dear' }],
  ['escourt-cossie', { used: 60000, parts: 'dear' }],
  ['pollo-gti6c', { used: 8500 }],
  ['bmv-g20', { used: 22000 }],
  ['civvic-tourer', { used: 8000 }],
  ['levvorg-gt', { used: 14000 }],
  ['avensiss-t27', { used: 4500 }],
  ['emgee-six', { used: 3000, parts: 'cheap' }],
  ['mershady-aye', { used: 13000 }],
  ['corolla-gr', { used: 24000 }],
  ['bentlee-contigt', { used: 95000, parts: 'dear' }],
  ['freeari-488', { used: 170000, parts: 'dear' }],
  ['honder-nsx', { used: 90000, parts: 'dear' }],
  ['chevvy-z06', { used: 120000, parts: 'dear' }],
  ['porch-911-992', { used: 180000, parts: 'dear' }],
  ['bmv-m4-comp', { used: 55000 }],
  ['pugoat-208gti', { used: 5500 }],
  ['focust-rs3', { used: 28000 }],
  ['hiyundai-velostar', { used: 6500 }],
  ['doge-dartt', { used: 6000 }],
  ['subaroo-wrxsti', { used: 22000, parts: 'dear' }],
  ['renolt-meggarnrs', { used: 21000 }],
  ['ordi-aye1', { used: 5000 }],
  ['pugoat-107', { used: 2500, parts: 'cheap' }],
  ['citrone-c1', { used: 2500, parts: 'cheap' }],
  ['renolt-twingo1', { used: 1200, parts: 'cheap' }],
  ['renolt-cleo5', { used: 12000 }],
  ['coarsa-f', { used: 11500 }],
  ['fyat-500abarth', { used: 6500 }],
  ['renolt-cleo2', { used: 1500, parts: 'cheap' }],
  ['seat-ibiza6k', { used: 3500 }],
  ['escourt-rs2000z', { used: 6000 }],
  ['delta-s4', { used: 450000, parts: 'dear' }],
  ['pugoat-205t16', { used: 350000, parts: 'dear' }],
  ['emgee-6r4', { used: 130000, parts: 'dear' }],
  ['citrone-bx4tc', { used: 150000, parts: 'dear' }],
]);

type Engine = [number, 'na' | 'turbo' | 'diesel' | 'ev'];
/** Engines [litres, kind] (carlevels.ts ENGINE_SPECS; a supercharger counts as a turbo). */
export const BATCH18_ENGINES = byId<Engine>([
  ...Object.entries(CARS32_ENGINES),
  ['citrone-see4', [2.0, 'na']],
  ['lanced-evo9', [2.0, 'turbo']],
  ['flabia-vrs', [1.9, 'diesel']],
  ['focust-rs', [2.5, 'turbo']],
  ['yawris-gr', [1.6, 'turbo']],
  ['hiyundai-i20c', [1.0, 'turbo']],
  ['imprezah-gc8', [2.0, 'turbo']],
  ['escourt-cossie', [2.0, 'turbo']],
  ['pollo-gti6c', [1.8, 'turbo']],
  ['bmv-g20', [2.0, 'turbo']],
  ['civvic-tourer', [1.8, 'na']],
  ['levvorg-gt', [1.6, 'turbo']],
  ['avensiss-t27', [2.0, 'na']],
  ['emgee-six', [1.8, 'turbo']],
  ['mershady-aye', [2.0, 'turbo']],
  ['corolla-gr', [2.0, 'na']],
  ['bentlee-contigt', [4.0, 'turbo']],
  ['freeari-488', [3.9, 'turbo']],
  ['honder-nsx', [3.5, 'turbo']],
  ['chevvy-z06', [5.5, 'na']],
  ['porch-911-992', [4.0, 'na']],
  ['bmv-m4-comp', [3.0, 'turbo']],
  ['pugoat-208gti', [1.6, 'turbo']],
  ['focust-rs3', [2.3, 'turbo']],
  ['hiyundai-velostar', [1.6, 'turbo']],
  ['doge-dartt', [2.4, 'na']],
  ['subaroo-wrxsti', [2.5, 'turbo']],
  ['renolt-meggarnrs', [1.8, 'turbo']],
  ['ordi-aye1', [1.4, 'turbo']],
  ['pugoat-107', [1.0, 'na']],
  ['citrone-c1', [1.0, 'na']],
  ['renolt-twingo1', [1.15, 'na']],
  ['renolt-cleo5', [1.33, 'turbo']],
  ['coarsa-f', [1.2, 'turbo']],
  ['fyat-500abarth', [1.4, 'turbo']],
  ['renolt-cleo2', [1.6, 'na']],
  ['seat-ibiza6k', [2.0, 'na']], ['escourt-rs2000z', [2.0, 'na']],
  ['delta-s4', [1.76, 'turbo']], ['pugoat-205t16', [1.78, 'turbo']],
  ['emgee-6r4', [3.0, 'na']], ['citrone-bx4tc', [2.14, 'turbo']],
]);

/** Roll shapes (physics/rollshape.ts). */
export const BATCH18_ROLL = byId<{ round: number; side: number }>([
  ...Object.entries(CARS32_ROLL),
  ['citrone-see4', { round: 0.55, side: 0.6 }],
  ['lanced-evo9', { round: 0.45, side: 0.6 }],
  ['flabia-vrs', { round: 0.55, side: 0.6 }],
  ['focust-rs', { round: 0.5, side: 0.6 }],
  ['yawris-gr', { round: 0.55, side: 0.6 }],
  ['hiyundai-i20c', { round: 0.55, side: 0.6 }],
  ['imprezah-gc8', { round: 0.45, side: 0.6 }],
  ['escourt-cossie', { round: 0.5, side: 0.6 }],
  ['pollo-gti6c', { round: 0.55, side: 0.6 }],
  ['bmv-g20', { round: 0.4, side: 0.65 }],
  ['civvic-tourer', { round: 0.4, side: 0.7 }],
  ['levvorg-gt', { round: 0.4, side: 0.7 }],
  ['avensiss-t27', { round: 0.4, side: 0.65 }],
  ['emgee-six', { round: 0.5, side: 0.6 }],
  ['mershady-aye', { round: 0.55, side: 0.6 }],
  ['corolla-gr', { round: 0.5, side: 0.6 }],
  ['bentlee-contigt', { round: 0.3, side: 0.8 }],
  ['freeari-488', { round: 0.5, side: 0.5 }],
  ['honder-nsx', { round: 0.5, side: 0.5 }],
  ['chevvy-z06', { round: 0.5, side: 0.5 }],
  ['porch-911-992', { round: 0.5, side: 0.5 }],
  ['bmv-m4-comp', { round: 0.45, side: 0.6 }],
  ['pugoat-208gti', { round: 0.5, side: 0.45 }],
  ['focust-rs3', { round: 0.45, side: 0.45 }],
  ['hiyundai-velostar', { round: 0.5, side: 0.45 }],
  ['doge-dartt', { round: 0.45, side: 0.45 }],
  ['subaroo-wrxsti', { round: 0.45, side: 0.45 }],
  ['renolt-meggarnrs', { round: 0.5, side: 0.45 }],
  ['ordi-aye1', { round: 0.5, side: 0.45 }],
  ['pugoat-107', { round: 0.5, side: 0.5 }],
  ['citrone-c1', { round: 0.5, side: 0.5 }],
  ['renolt-twingo1', { round: 0.5, side: 0.5 }],
  ['renolt-cleo5', { round: 0.5, side: 0.45 }],
  ['coarsa-f', { round: 0.5, side: 0.45 }],
  ['fyat-500abarth', { round: 0.5, side: 0.5 }],
  ['renolt-cleo2', { round: 0.5, side: 0.5 }],
  ['seat-ibiza6k', { round: 0.5, side: 0.5 }], ['escourt-rs2000z', { round: 0.55, side: 0.5 }],
  ['delta-s4', { round: 0.55, side: 0.45 }], ['pugoat-205t16', { round: 0.55, side: 0.45 }],
  ['emgee-6r4', { round: 0.5, side: 0.45 }], ['citrone-bx4tc', { round: 0.5, side: 0.55 }],
]);

/** Side air (physics/wake.ts SIDE_AIR). */
export const BATCH18_WAKE = byId<number>([
  ...Object.entries(CARS32_WAKE),
  ['citrone-see4', 0.6], ['lanced-evo9', 0.65], ['flabia-vrs', 0.6],
  ['focust-rs', 0.6], ['yawris-gr', 0.6], ['hiyundai-i20c', 0.6],
  ['imprezah-gc8', 0.65], ['escourt-cossie', 0.6], ['pollo-gti6c', 0.55],
  ['bentlee-contigt', 0.75], ['freeari-488', 0.5], ['honder-nsx', 0.5], ['chevvy-z06', 0.5],
  ['porch-911-992', 0.5], ['bmv-m4-comp', 0.65],
  ['bmv-g20', 0.7], ['civvic-tourer', 0.7], ['levvorg-gt', 0.7], ['avensiss-t27', 0.7],
  ['emgee-six', 0.6], ['mershady-aye', 0.55], ['corolla-gr', 0.6],
  // the RX cars' side air (the S1 RX's 0.65)
  ['pugoat-208gti', 0.65], ['focust-rs3', 0.65], ['hiyundai-velostar', 0.65],
  ['doge-dartt', 0.65], ['subaroo-wrxsti', 0.65], ['renolt-meggarnrs', 0.65],
  ['ordi-aye1', 0.65],
  ['pugoat-107', 0.4], ['citrone-c1', 0.4], ['renolt-twingo1', 0.4],
  ['renolt-cleo5', 0.55], ['coarsa-f', 0.55], ['fyat-500abarth', 0.4],
  ['renolt-cleo2', 0.45],
  ['seat-ibiza6k', 0.45], ['escourt-rs2000z', 0.5], ['delta-s4', 0.45],
  ['pugoat-205t16', 0.4], ['emgee-6r4', 0.4], ['citrone-bx4tc', 0.5],
]);

// the rally pairs' turbo with anti-lag (the i20 N Rally2's, physics/turbo.ts), the Fabia's diesel
// as the older diesels'
const RALLY_TURBO = { spoolS: 0.4, naShare: 0.55, antiLag: true };

// the RX Supercars' turbo (physics/turbo.ts: the S1 RX's)
const RX_TURBO = { spoolS: 0.3, naShare: 0.5, antiLag: true };

// a modern road petrol turbo (physics/turbo.ts PETROL_SMALL)
const PETROL_TURBO = { spoolS: 0.35, naShare: 0.6 };

/** Turbos (physics/turbo.ts TURBO). */
export const BATCH18_TURBO = byId<{ spoolS: number; naShare: number; antiLag?: boolean }>([
  ...Object.entries(CARS32_TURBO),
  ['lanced-evo9', RALLY_TURBO], ['focust-rs', RALLY_TURBO], ['yawris-gr', RALLY_TURBO],
  ['hiyundai-i20c', RALLY_TURBO], ['flabia-vrs', { spoolS: 0.8, naShare: 0.45 }],
  ['imprezah-gc8', { spoolS: 0.7, naShare: 0.55, antiLag: true }],
  ['escourt-cossie', { spoolS: 0.8, naShare: 0.5, antiLag: true }],
  ['pollo-gti6c', RALLY_TURBO],
  ['bmv-g20', PETROL_TURBO], ['levvorg-gt', PETROL_TURBO], ['emgee-six', PETROL_TURBO],
  ['mershady-aye', PETROL_TURBO],
  ['bentlee-contigt', PETROL_TURBO], ['freeari-488', PETROL_TURBO], ['honder-nsx', PETROL_TURBO],
  ['bmv-m4-comp', PETROL_TURBO],
  // the RX cars' restricted 2.0 turbos on anti-lag, as the other RX cars' (physics/turbo.ts)
  ['pugoat-208gti', RX_TURBO], ['focust-rs3', RX_TURBO], ['hiyundai-velostar', RX_TURBO],
  ['subaroo-wrxsti', RX_TURBO], ['renolt-meggarnrs', RX_TURBO], ['ordi-aye1', RX_TURBO],
  // the Rally4 / R3T cars' road twins: modern small petrol turbos
  ['renolt-cleo5', PETROL_TURBO], ['coarsa-f', PETROL_TURBO], ['fyat-500abarth', PETROL_TURBO],
  // the Group B turbos on anti-lag (EST, as the other Group B cars'): the S4's supercharger
  // fills the low revs, the T16's and the 4TC's single turbos are laggier
  ['delta-s4', { spoolS: 0.6, naShare: 0.55, antiLag: true }],
  ['pugoat-205t16', { spoolS: 0.9, naShare: 0.4, antiLag: true }],
  ['citrone-bx4tc', { spoolS: 1.0, naShare: 0.45, antiLag: true }],
]);

/** Upgrade levels [E, B, S, D, Q] (carlevels.ts STOCK_LEVELS): the plain Corolla GR Sport's. */
export const BATCH18_LEVELS = byId<number[]>([
  ...Object.entries(CARS32_LEVELS),
  ['corolla-gr', [4, 3, 4, 4, 8]],
  ['porch-911-992', [7, 4, 5, 5, 8]],
  ['bmv-m4-comp', [7, 3, 4, 4, 8]],
]);
