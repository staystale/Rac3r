// cars36tables.ts - ?cars27=1's ENTRIES in the per-car tables (newcars36.ts): the tyres as drawn,
// values, upgrade levels, engines, roll shapes, side air and turbo of the five cars.
// cars32tables.ts
// spreads these in beside cars35tables.ts's. With ?cars27 off every table is empty.
import { FIX } from './core/fixes.ts';

/** The rows by car id. */
const byId = <T>(rows: [string, T][]): Record<string, T> =>
  FIX.cars27 ? Object.fromEntries(rows) : {};

type Tyre = { wF: number; wR: number; dia: number; rim: number };
/** Tyres as drawn (carpaint.ts TYRE_LOOK): widths and the diameter, the rim, metres. */
export const CARS36_TYRES = byId<Tyre>([
  ['freeari-f40', { wF: 0.245, wR: 0.335, dia: 0.666, rim: 0.432 }],
  ['macaren-f1', { wF: 0.235, wR: 0.315, dia: 0.715, rim: 0.432 }],
  ['nissun-gtarr34', { wF: 0.235, wR: 0.235, dia: 0.634, rim: 0.432 }],
  ['lamburghini-countash', { wF: 0.225, wR: 0.345, dia: 0.623, rim: 0.381 }],
  ['porch-930', { wF: 0.205, wR: 0.225, dia: 0.631, rim: 0.406 }],
]);

/** Values (carvalues.ts CAR_VALUES): a typical used / collector price, £ [E]. */
export const CARS36_VALUES = byId<{ used: number; parts?: 'cheap' | 'dear' }>([
  ['freeari-f40', { used: 1800000, parts: 'dear' }],
  ['macaren-f1', { used: 15000000, parts: 'dear' }],
  ['nissun-gtarr34', { used: 110000, parts: 'dear' }],
  ['lamburghini-countash', { used: 450000, parts: 'dear' }],
  ['porch-930', { used: 130000, parts: 'dear' }],
]);

/** Upgrade levels [E, B, S, D, Q] (carlevels.ts STOCK_LEVELS): ENGINE by power to weight. */
export const CARS36_LEVELS = byId<number[]>([
  ['freeari-f40', [8, 5, 6, 6, 7]],
  ['macaren-f1', [9, 5, 6, 6, 8]],
  ['nissun-gtarr34', [6, 3, 4, 4, 8]],
  ['lamburghini-countash', [7, 4, 5, 5, 7]],
  ['porch-930', [6, 3, 4, 4, 7]],
]);

type Engine = [number, 'na' | 'turbo' | 'diesel' | 'ev'];
/** Engines [litres, kind] (carlevels.ts ENGINE_SPECS). */
export const CARS36_ENGINES = byId<Engine>([
  ['freeari-f40', [2.9, 'turbo']],
  ['macaren-f1', [6.1, 'na']],
  ['nissun-gtarr34', [2.6, 'turbo']],
  ['lamburghini-countash', [5.2, 'na']],
  ['porch-930', [3.3, 'turbo']],
]);

/** Roll shapes (physics/rollshape.ts). */
export const CARS36_ROLL = byId<{ round: number; side: number }>([
  ['freeari-f40', { round: 0.5, side: 0.35 }],
  ['macaren-f1', { round: 0.5, side: 0.35 }],
  ['nissun-gtarr34', { round: 0.5, side: 0.55 }],
  ['lamburghini-countash', { round: 0.5, side: 0.3 }],
  ['porch-930', { round: 0.5, side: 0.45 }],
]);

/** Side air (physics/wake.ts SIDE_AIR). */
export const CARS36_WAKE = byId<number>([
  ['freeari-f40', 0.45], ['macaren-f1', 0.45], ['nissun-gtarr34', 0.6],
  ['lamburghini-countash', 0.45], ['porch-930', 0.5],
]);

/** Turbos (physics/turbo.ts TURBO): EST, the 930's the laggiest, the F40's two small ones. */
export const CARS36_TURBO = byId<{ spoolS: number; naShare: number }>([
  ['freeari-f40', { spoolS: 1.4, naShare: 0.25 }],
  ['nissun-gtarr34', { spoolS: 0.6, naShare: 0.5 }],
  ['porch-930', { spoolS: 0.8, naShare: 0.4 }],
]);
