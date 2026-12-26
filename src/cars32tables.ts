// cars32tables.ts - CAR BATCH 19's ENTRIES in the per-car tables (newcars32.ts, roadrows32.ts): the
// pure hill climb prototypes' tyres as drawn, the new cars' values, upgrade levels, engines, roll
// shapes, side air and turbos. cars18tables.ts spreads these into its tables, which the
// consumers already take. The road twins' tyres are the road rows' (roadrows32.ts).

import { CARS35_TYRES, CARS35_VALUES, CARS35_LEVELS, CARS35_ENGINES, CARS35_ROLL, CARS35_WAKE,
  CARS35_TURBO } from './cars35tables.ts';
import { CARS36_TYRES, CARS36_VALUES, CARS36_LEVELS, CARS36_ENGINES, CARS36_ROLL, CARS36_WAKE,
  CARS36_TURBO } from './cars36tables.ts';

/** The rows by car id. */
const byId = <T>(rows: [string, T][]): Record<string, T> => Object.fromEntries(rows);

type Tyre = { wF: number; wR: number; dia: number; rim: number };
// the hill climb prototypes' 30/66-18 slicks (as the I.D. Arr's)
const SLICK_30 = { wF: 0.3, wR: 0.3, dia: 0.66, rim: 0.457 };

/** Tyres as drawn (carpaint.ts TYRE_LOOK): the pure cars'. */
export const CARS32_TYRES = byId<Tyre>([['normal-m20', SLICK_30], ['ohsella-pa30', SLICK_30],
  ...Object.entries(CARS35_TYRES),
  ...Object.entries(CARS36_TYRES)]);

/** Values (carvalues.ts CAR_VALUES), the game's prices. */
export const CARS32_VALUES = byId<{ used: number; parts?: 'cheap' | 'dear' }>([
  ['toyoter-gt86', { used: 13000 }],
  ['sylvya-s14', { used: 18000, parts: 'dear' }],
  ['madza-rx8', { used: 5000, parts: 'dear' }],
  ['mustung-s550', { used: 26000 }],
  ['suzooki-escoodo', { used: 4500, parts: 'cheap' }],
  ['normal-m20', { used: 180000, parts: 'dear' }],
  ['ohsella-pa30', { used: 260000, parts: 'dear' }],
  ...Object.entries(CARS35_VALUES),
  ...Object.entries(CARS36_VALUES),
]);

/** Upgrade levels [E, B, S, D, Q] (carlevels.ts STOCK_LEVELS): the pure cars'. */
export const CARS32_LEVELS = byId<number[]>([
  ['normal-m20', [8, 9, 9, 8, 8]],
  ['ohsella-pa30', [8, 9, 9, 8, 8]],
  ...Object.entries(CARS35_LEVELS),
  ...Object.entries(CARS36_LEVELS),
]);

type Engine = [number, 'na' | 'turbo' | 'diesel' | 'ev'];
/** Engines [litres, kind] (carlevels.ts ENGINE_SPECS). */
export const CARS32_ENGINES = byId<Engine>([
  ['toyoter-gt86', [2.0, 'na']],
  ['sylvya-s14', [2.0, 'turbo']],
  ['madza-rx8', [1.3, 'na']],
  ['mustung-s550', [5.0, 'na']],
  ['suzooki-escoodo', [2.0, 'na']],
  ['normal-m20', [2.0, 'turbo']],
  ['ohsella-pa30', [3.0, 'na']],
  ...Object.entries(CARS35_ENGINES),
  ...Object.entries(CARS36_ENGINES),
]);

/** Roll shapes (physics/rollshape.ts). */
export const CARS32_ROLL = byId<{ round: number; side: number }>([
  ['toyoter-gt86', { round: 0.5, side: 0.5 }],
  ['sylvya-s14', { round: 0.5, side: 0.5 }],
  ['madza-rx8', { round: 0.5, side: 0.55 }],
  ['mustung-s550', { round: 0.45, side: 0.6 }],
  ['suzooki-escoodo', { round: 0.4, side: 0.85 }],
  ['normal-m20', { round: 0.5, side: 0.15 }],
  ['ohsella-pa30', { round: 0.5, side: 0.15 }],
  ...Object.entries(CARS35_ROLL),
  ...Object.entries(CARS36_ROLL),
]);

/** Side air (physics/wake.ts SIDE_AIR). */
export const CARS32_WAKE = byId<number>([
  ['toyoter-gt86', 0.55], ['sylvya-s14', 0.55], ['madza-rx8', 0.55], ['mustung-s550', 0.65],
  ['suzooki-escoodo', 0.7], ['normal-m20', 0.4], ['ohsella-pa30', 0.4],
  ...Object.entries(CARS35_WAKE),
  ...Object.entries(CARS36_WAKE),
]);

/** Turbos (physics/turbo.ts TURBO): the S14's as the S15's, the Normal's a race four's. */
export const CARS32_TURBO = byId<{ spoolS: number; naShare: number }>([
  ['sylvya-s14', { spoolS: 0.6, naShare: 0.5 }],
  ['normal-m20', { spoolS: 0.5, naShare: 0.5 }],
  ...Object.entries(CARS35_TURBO),
  ...Object.entries(CARS36_TURBO),
]);
