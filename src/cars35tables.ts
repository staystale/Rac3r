// cars35tables.ts - ?cars26=1's ENTRIES in the per-car tables (newcars35.ts): the tyres as drawn,
// values, upgrade levels, engines, roll shapes, side air and turbo of the six cars.
// cars32tables.ts spreads these into its tables, which cars18tables.ts and the consumers take.
// With ?cars26 off every table is empty, so the other tables are exactly as before.
import { FIX } from './core/fixes.ts';

/** The rows by car id. */
const byId = <T>(rows: [string, T][]): Record<string, T> =>
  FIX.cars26 ? Object.fromEntries(rows) : {};

type Tyre = { wF: number; wR: number; dia: number; rim: number };
/** Tyres as drawn (carpaint.ts TYRE_LOOK): widths and the diameter, the rim, metres. */
export const CARS35_TYRES = byId<Tyre>([
  ['jagwar-etype', { wF: 0.185, wR: 0.185, dia: 0.677, rim: 0.381 }],
  ['jagwar-xtype', { wF: 0.225, wR: 0.225, dia: 0.634, rim: 0.432 }],
  ['lotuss-eliss', { wF: 0.175, wR: 0.225, dia: 0.634, rim: 0.432 }],
  ['lotuss-espree', { wF: 0.235, wR: 0.285, dia: 0.657, rim: 0.457 }],
  ['aston-db5', { wF: 0.185, wR: 0.185, dia: 0.677, rim: 0.381 }],
  ['aston-dbs', { wF: 0.255, wR: 0.295, dia: 0.685, rim: 0.508 }],
]);

/** Values (carvalues.ts CAR_VALUES), the game's prices: a typical UK used / classic price, [E]. */
export const CARS35_VALUES = byId<{ used: number; parts?: 'cheap' | 'dear' }>([
  ['jagwar-etype', { used: 110000, parts: 'dear' }],
  ['jagwar-xtype', { used: 2500 }],
  ['lotuss-eliss', { used: 22000, parts: 'dear' }],
  ['lotuss-espree', { used: 45000, parts: 'dear' }],
  ['aston-db5', { used: 650000, parts: 'dear' }],
  ['aston-dbs', { used: 72000, parts: 'dear' }],
]);

/** Upgrade levels [E, B, S, D, Q] (carlevels.ts STOCK_LEVELS): ENGINE by power to weight. */
export const CARS35_LEVELS = byId<number[]>([
  ['jagwar-etype', [5, 3, 3, 3, 7]],
  ['jagwar-xtype', [4, 3, 3, 4, 8]],
  ['lotuss-eliss', [7, 4, 5, 5, 8]],
  ['lotuss-espree', [7, 4, 5, 5, 7]],
  ['aston-db5', [5, 3, 3, 3, 7]],
  ['aston-dbs', [7, 4, 5, 5, 8]],
]);

type Engine = [number, 'na' | 'turbo' | 'diesel' | 'ev'];
/** Engines [litres, kind] (carlevels.ts ENGINE_SPECS; a supercharger counts as a turbo). */
export const CARS35_ENGINES = byId<Engine>([
  ['jagwar-etype', [4.2, 'na']],
  ['jagwar-xtype', [3.0, 'na']],
  ['lotuss-eliss', [1.8, 'na']],
  ['lotuss-espree', [3.5, 'turbo']],
  ['aston-db5', [4.0, 'na']],
  ['aston-dbs', [5.9, 'na']],
]);

/** Roll shapes (physics/rollshape.ts). */
export const CARS35_ROLL = byId<{ round: number; side: number }>([
  ['jagwar-etype', { round: 0.5, side: 0.45 }],
  ['jagwar-xtype', { round: 0.5, side: 0.55 }],
  ['lotuss-eliss', { round: 0.5, side: 0.4 }],
  ['lotuss-espree', { round: 0.5, side: 0.4 }],
  ['aston-db5', { round: 0.5, side: 0.5 }],
  ['aston-dbs', { round: 0.5, side: 0.5 }],
]);

/** Side air (physics/wake.ts SIDE_AIR). */
export const CARS35_WAKE = byId<number>([
  ['jagwar-etype', 0.5], ['jagwar-xtype', 0.6], ['lotuss-eliss', 0.45],
  ['lotuss-espree', 0.5], ['aston-db5', 0.55], ['aston-dbs', 0.6],
]);

/** Turbos (physics/turbo.ts TURBO): the Espree's twin turbos, EST as the 962's. */
export const CARS35_TURBO = byId<{ spoolS: number; naShare: number }>([
  ['lotuss-espree', { spoolS: 0.7, naShare: 0.45 }],
]);
