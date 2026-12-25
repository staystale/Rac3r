// cars32tables.ts - CAR BATCH 19's ENTRIES in the per-car tables (newcars32.ts, roadrows32.ts): the
// pure hill climb prototypes' tyres as drawn, the new cars' values, upgrade levels, engines, roll
// shapes, side air and turbos. cars18tables.ts spreads these into its tables, which the
// consumers already take. The road twins' tyres are the road rows' (roadrows32.ts).

/** The rows by car id. */
const byId = <T>(rows: [string, T][]): Record<string, T> => Object.fromEntries(rows);

/** Values (carvalues.ts CAR_VALUES), the game's prices. */
export const CARS32_VALUES = byId<{ used: number; parts?: 'cheap' | 'dear' }>([
  ['toyoter-gt86', { used: 13000 }],
  ['sylvya-s14', { used: 18000, parts: 'dear' }],
  ['madza-rx8', { used: 5000, parts: 'dear' }],
  ['mustung-s550', { used: 26000 }],
]);

type Engine = [number, 'na' | 'turbo' | 'diesel' | 'ev'];
/** Engines [litres, kind] (carlevels.ts ENGINE_SPECS). */
export const CARS32_ENGINES = byId<Engine>([
  ['toyoter-gt86', [2.0, 'na']],
  ['sylvya-s14', [2.0, 'turbo']],
  ['madza-rx8', [1.3, 'na']],
  ['mustung-s550', [5.0, 'na']],
]);

/** Roll shapes (physics/rollshape.ts). */
export const CARS32_ROLL = byId<{ round: number; side: number }>([
  ['toyoter-gt86', { round: 0.5, side: 0.5 }],
  ['sylvya-s14', { round: 0.5, side: 0.5 }],
  ['madza-rx8', { round: 0.5, side: 0.55 }],
  ['mustung-s550', { round: 0.45, side: 0.6 }],
]);

/** Side air (physics/wake.ts SIDE_AIR). */
export const CARS32_WAKE = byId<number>([
  ['toyoter-gt86', 0.55], ['sylvya-s14', 0.55], ['madza-rx8', 0.55], ['mustung-s550', 0.65],
]);

/** Turbos (physics/turbo.ts TURBO): the S14's as the S15's, the Norma's a race four's. */
export const CARS32_TURBO = byId<{ spoolS: number; naShare: number }>([
  ['sylvya-s14', { spoolS: 0.6, naShare: 0.5 }],
]);
