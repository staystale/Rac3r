// world/levels/zandvoort-venue.ts - ZANDVROOM, a NEW venue (world/venue.ts; the world championship
// circuits): Circuit Zandvoort (Zandvoort, the Netherlands), the current Grand Prix layout
// (4.259 km, clockwise, 14 corners, in the dunes by the North Sea), from OpenStreetMap
// (venues/zandvoort.ts) at 1/2 of real length with the 14 m road: the start straight and the pits,
// Tarzanbocht (the hairpin at its end), Gerlachbocht, the banked Hugenholtzbocht, the Hunserug,
// Rob Slotemakerbocht, Scheivlak, Mastersbocht, the back straight, Hans Ernst, Kumhobocht and the
// banked Arie Luyendykbocht onto the straight. Checked against Wikipedia (4.259 km; the OSM loop
// reads 4258 m). OSM maps every piece with its corner name, the pit lane (Pitstraat), the main
// grandstand and pit building, the paddock, the gravel beds (natural=shingle), the dune sand and
// the circuit's fences and walls; the short links of the old chicane bypasses and every other
// road are left out. EU-DEM heights (25 m) fitted as 8 hills (the dunes lift the lap 5 m, rms 0.5
// real m on the lap); the two banked corners (18 degrees, 14 m road) are the venue camber
// (world/terrain.ts camberTable). North up.
import { ZANDVOORT_VENUE } from "./venues/zandvoort.ts";
import { venueLap, venueLevel } from "../venue.ts";
import type { VenueSpec } from "../venue.ts";
import type { Camber, Level } from "../types.ts";

// the venue's name (a parody of Zandvoort: zand, sand, + vroom), in one place
export const ZANDVROOM = 'Zandvroom';

// THE BANKING (real: about 18 degrees in the two banked corners, Hugenholtzbocht - a left - and
// Arie Luyendykbocht - a right), always toward the inside of the bend (side: the way it turns), in
// RAMP_STEP_M steps over the ramps (world/terrain.ts camberTable smooths only over +-6 points; a
// 7 m outer edge rising over 30 m is a launch at speed). Game lap metres from tools/scratch/
// gk-pieces.mjs: Hugenholtzbocht 572-639, Arie Luyendykbocht 1997 to the line (2130).
const RAMP_STEP_M = 10;
type Section = NonNullable<Camber['sections']>[number];
const bank = (from: number, until: number, deg: number, side: 1 | -1): Section[] =>
  [{ from, to: until, deg, side }];
const ramp = (from: number, until: number, fromDeg: number, toDeg: number,
  side: 1 | -1): Section[] => {
  const steps = Math.round((until - from) / RAMP_STEP_M);
  return Array.from({ length: steps }, (_unused, step) => {
    const frac = (step + 0.5) / steps, ease = frac * frac * (3 - 2 * frac);
    return { from: from + step * RAMP_STEP_M, to: from + (step + 1) * RAMP_STEP_M,
      deg: fromDeg + (toDeg - fromDeg) * ease, side };
  });
};
// (the other corners and the straights keep the venues' default camber: 3 degrees, a 2 % crown)
const BANKING: Camber = { maxDeg: 3, refR: 70, crown: 0.02, edge: 12, sections: [
  ...ramp(520, 570, 0, 18, -1), ...bank(570, 640, 18, -1), ...ramp(640, 690, 18, 0, -1),
  ...ramp(1950, 2000, 0, 18, 1), ...bank(2000, 2080, 18, 1), ...ramp(2080, 2130, 18, 0, 1),
] };

export const ZANDVOORT_SPEC: VenueSpec = {
  id: 'zandvoort',
  data: ZANDVOORT_VENUE,
  share: 0.5,
  // m: the real road (about 14 m)
  realRoadM: 14,
  calibrate: { layout: 'gp', realLapM: 4259 },
  // the start line on the start straight opposite the main grandstand, the grid behind it
  start: [2, -30],
  startOnLine: true,
  pitLane: 'Pit Lane',
  // the pit lane's exit cuts inside Tarzanbocht (the road's measure folds there)
  pitCuts: true,
  minR: 10,
  // real m (scaled with the map): EU-DEM 25 m fitted as 8 hills (rms 0.5 m on the lap)
  hills: [
    { kind: 'hump', x: 150, y: -330, r: 1500, h: 3 },
    { kind: 'hump', x: 800, y: 70, r: 250, h: 2.5 },
    { kind: 'dip', x: 350, y: 270, r: 400, d: 2.2 },
    { kind: 'hump', x: -150, y: 420, r: 250, h: 2.2 },
    { kind: 'hump', x: 150, y: -330, r: 100, h: 2.2 },
    { kind: 'dip', x: 50, y: 220, r: 150, d: 2 },
    { kind: 'hump', x: 250, y: 120, r: 150, h: 1.7 },
    { kind: 'hump', x: 800, y: 270, r: 150, h: 2.6 },
  ],
  banks: [],
  camber: { gp: BANKING },
  boards: [
    { at: [196, -250], label: 'PIRRELLY' },
    { at: [60, 40], label: 'FIRESTONED' },
    { at: [760, 40], label: 'GOOD YEAH' },
    { at: [-70, 420], label: 'DUNFLOP' },
    { at: [2, -30], label: 'ZANDVROOM' },
  ],
  // the dune sand the map carries north of the circuit (tools/scratch/gk-sand.mjs: each mapped
  // natural=sand within 260 m of the lap, as its turned rectangle; real m)
  pads: [
    { at: [157, -463], w: 109, h: 29, rot: 2.72, surface: 'sand' },
    { at: [85, -535], w: 49, h: 22, rot: 0.08, surface: 'sand' },
    { at: [139, -557], w: 79, h: 48, rot: 3.03, surface: 'sand' },
    { at: [-1, -498], w: 66, h: 120, rot: -0.96, surface: 'sand' },
    { at: [72, -411], w: 64, h: 68, rot: 2.28, surface: 'sand' },
  ],
  // the circuit opened in 1948
  seed: 1948,
  followRails: true,
  mixFences: true,
  trees: 1200,
};

// the one layout - built on first use (world/load.ts buildLevel)
export const ZANDVOORT_LEVELS: Level[] = [
  { id: 'zandvoort', name: ZANDVROOM, venue: ZANDVROOM,
    _lap: () => venueLap(ZANDVOORT_SPEC, 'gp'),
    _build: () => venueLevel(ZANDVOORT_SPEC, 'gp', 'zandvoort', ZANDVROOM) } as Level,
];
