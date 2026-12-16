// cars17tables.ts - CAR BATCH 17's ENTRIES in the per-car tables (newcars24.ts, newcars25.ts):
// the paint, tyres as drawn, real size, value, upgrade levels, engine, roll shape, side air,
// turbo, side profile and crest lines. The tables spread these in. EST marks nothing here: the
// figures are the rows' (newcars24.ts, newcars25.ts).

/** The rows by car id. */
const byId = <T>(rows: [string, T][]): Record<string, T> => Object.fromEntries(rows);

const GRAVEL = { wF: 0.205, wR: 0.205, dia: 0.6475, rim: 0.381 };

/** Third colours (carpaint.ts PAINT_STOCK). */
export const BATCH17_PAINT = byId<{ third: string }>([
  ['renolt-twingo', { third: '#16181d' }],
  ['porch-962c', { third: '#c8102e' }],
  ['madza-787b', { third: '#2f8f3a' }],
  ['ordi-r10', { third: '#b0201a' }],
  ['toyoter-tundratt', { third: '#e8501a' }],
  ['torro-locko', { third: '#f08a1c' }],
  ['jondear-8r410', { third: '#16181d' }],
  ['folks-idr', { third: '#e8c42a' }],
  ['honder-s800', { third: '#c8102e' }],
]);

type Tyre = { wF: number; wR: number; dia: number; rim: number };
/** Tyres as drawn (carpaint.ts TYRE_LOOK): the race builds' gravel set, the others' own. */
export const BATCH17_TYRES = byId<Tyre>([
  ['renolt-twingo', GRAVEL],
  ['fiester-mk7', GRAVEL],
  ['porch-962c', { wF: 0.29, wR: 0.355, dia: 0.71, rim: 0.457 }],
  ['madza-787b', { wF: 0.29, wR: 0.355, dia: 0.71, rim: 0.457 }],
  ['ordi-r10', { wF: 0.3, wR: 0.31, dia: 0.71, rim: 0.457 }],
  ['toyoter-tundratt', { wF: 0.34, wR: 0.34, dia: 1, rim: 0.432 }],
  ['torro-locko', { wF: 1.09, wR: 1.09, dia: 1.676, rim: 0.635 }],
  ['jondear-8r410', { wF: 0.71, wR: 0.71, dia: 1.9592, rim: 0.965 }],
  ['folks-idr', { wF: 0.3, wR: 0.3, dia: 0.66, rim: 0.457 }],
  ['honder-s800', { wF: 0.145, wR: 0.145, dia: 0.5622, rim: 0.33 }],
]);

type Size = { len: number; wid: number; lf: number; lr: number; trackWidth: number };
/** Real sizes (carreal.ts REAL_SIZE), the rows' own. */
export const BATCH17_SIZES = byId<Size>([
  ['renolt-twingo', { len: 3.606, wid: 1.72, lf: 0.8995, lr: 1.4675,
    trackWidth: 1.47 }],
  ['porch-962c', { len: 4.8, wid: 2, lf: 1.6066, lr: 1.1634, trackWidth: 1.6 }],
  ['madza-787b', { len: 4.78, wid: 2, lf: 1.5428, lr: 1.1172, trackWidth: 1.6 }],
  ['ordi-r10', { len: 4.65, wid: 2, lf: 1.6225, lr: 1.3275, trackWidth: 1.65 }],
  ['toyoter-tundratt', { len: 5.5, wid: 2.3, lf: 1.55, lr: 1.55,
    trackWidth: 2 }],
  ['torro-locko', { len: 5.2, wid: 3.5, lf: 1.65, lr: 1.65, trackWidth: 2.4 }],
  ['jondear-8r410', { len: 5.6, wid: 2.55, lf: 1.76, lr: 1.44,
    trackWidth: 1.95 }],
  ['folks-idr', { len: 4.4, wid: 2, lf: 1.43, lr: 1.32, trackWidth: 1.65 }],
  ['honder-s800', { len: 3.335, wid: 1.4, lf: 0.94, lr: 1.06, trackWidth: 1.16 }],
]);

/** Values (carvalues.ts CAR_VALUES; a race build's: its race car's). */
export const BATCH17_VALUES = byId<{ used: number; parts?: 'cheap' | 'dear' }>([
  ['renolt-twingo', { used: 55000 }],
  ['porch-962c', { used: 1500000 }],
  ['madza-787b', { used: 1200000 }],
  ['ordi-r10', { used: 1300000 }],
  ['toyoter-tundratt', { used: 450000 }],
  ['torro-locko', { used: 450000 }],
  ['jondear-8r410', { used: 300000, parts: 'dear' }],
  ['folks-idr', { used: 1800000 }],
  ['honder-s800', { used: 25000, parts: 'dear' }],
]);

/** Upgrade levels [E, B, S, D, Q] (carlevels.ts STOCK_LEVELS; a race build's: its race levels). */
export const BATCH17_LEVELS = byId<number[]>([
  ['renolt-twingo', [6, 6, 7, 6, 8]],
  ['fiester-mk7', [6, 6, 7, 6, 8]],
  ['folks-passatt20', [4, 5, 4, 4, 8]],
  ['porch-962c', [9, 9, 9, 9, 8]],
  ['madza-787b', [9, 9, 9, 9, 8]],
  ['ordi-r10', [9, 9, 9, 9, 8]],
  ['toyoter-tundratt', [8, 8, 9, 8, 8]],
  ['torro-locko', [7, 6, 8, 7, 8]],
  ['jondear-8r410', [3, 3, 3, 3, 8]],
  ['folks-idr', [9, 9, 9, 9, 8]],
  ['honder-s800', [3, 3, 3, 3, 7]],
]);

type Engine = [number, 'na' | 'turbo' | 'diesel' | 'ev'];
/** Engines [litres, kind] (carlevels.ts ENGINE_SPECS; a supercharger counts as a turbo). */
export const BATCH17_ENGINES = byId<Engine>([
  ['renolt-twingo', [1.6, 'na']],
  ['porch-962c', [3.0, 'turbo']],
  ['madza-787b', [2.6, 'na']],
  ['ordi-r10', [5.5, 'diesel']],
  ['toyoter-tundratt', [6.5, 'na']],
  ['torro-locko', [9.5, 'turbo']],
  ['jondear-8r410', [9.0, 'diesel']],
  ['folks-idr', [0, 'ev']],
  ['honder-s800', [0.79, 'na']],
]);

/** Roll shapes (physics/rollshape.ts). */
export const BATCH17_ROLL = byId<{ round: number; side: number }>([
  ['renolt-twingo', { round: 0.55, side: 0.6 }],
  ['porch-962c', { round: 0.5, side: 0.15 }],
  ['madza-787b', { round: 0.5, side: 0.15 }],
  ['ordi-r10', { round: 0.5, side: 0.15 }],
  ['folks-idr', { round: 0.5, side: 0.15 }],
  ['toyoter-tundratt', { round: 0.25, side: 0.5 }],
  ['torro-locko', { round: 0.3, side: 0.6 }],
  ['jondear-8r410', { round: 0.1, side: 0.95 }],
  ['honder-s800', { round: 0.6, side: 0.6 }],
]);

/** Side air (physics/wake.ts SIDE_AIR). */
export const BATCH17_WAKE = byId<number>([
  ['renolt-twingo', 0.6],
  ['porch-962c', 0.4], ['madza-787b', 0.4],
  ['ordi-r10', 0.4], ['folks-idr', 0.4],
  ['toyoter-tundratt', 0.85], ['torro-locko', 1],
  ['jondear-8r410', 0.3], ['honder-s800', 0.4],
]);

/** Turbos (physics/turbo.ts TURBO; the supercharged truck and the Fiester's none). */
export const BATCH17_TURBO = byId<{ spoolS: number; naShare: number }>([
  ['porch-962c', { spoolS: 0.8, naShare: 0.45 }],
  ['ordi-r10', { spoolS: 0.5, naShare: 0.45 }],
  ['jondear-8r410', { spoolS: 1.0, naShare: 0.5 }],
]);
