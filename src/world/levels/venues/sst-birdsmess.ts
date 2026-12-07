// sst-birdsmess.ts - the ramps of The Bird's Mess SST (game m), laid by tools/scratch/_sstjump.mjs,
// each by its lip's distance along the lap: 262 on the west side after the north-west hairpin, 372
// on the south side's sweeper, 526 on the gravel straight on the east. The Nest has almost no
// straights (the longest, 20 m, is a corner's exit), so these stand in sweepers and exits and
// are low (1.2 m; 0.8 m on the gravel) and the speeds are low: 35-65 km/h, 0.34-0.82 s in the air,
// down 5-16 m past the lip, landing load 2.0-2.6, at least 25 m of road before the next corner at
// the speeds a truck carries there. Not built: the bridge deck (dist 400-460) and the under-pass
// (820-880), the start straight (the grid), and a ramp at lap 474 (the landing reaches the
// hairpin).
import type { Bump } from '../../types.ts';

export const SST_BIRDSMESS_JUMPS: Bump[] = [
  { kind: 'ramp', x: -101.97, y: -16.36, rot: 1.855, len: 6, wid: 8, h: 1.2 },
  { kind: 'ramp', x: -53.01, y: 61.99, rot: -0.027, len: 6, wid: 8, h: 1.2 },
  { kind: 'ramp', x: 75.07, y: 0.33, rot: -1.557, len: 6, wid: 8, h: 0.8 },
];

// each ramp's lip, m along the lap
export const SST_BIRDSMESS_LIPS: number[] = [262, 372, 526];
