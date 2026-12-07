// sst-nitrous.ts - the ramps of Nitrous Nook SST (game m), laid by tools/scratch/_sstjump.mjs,
//  each by its lip's distance along the lap: 262 on the east lot's dirt straight, 690 and 745 on
//  the long dirt straight up the east side, 945 on the tarmac diagonal before the crossover
//  under-pass (the venue's own gap jump on the north straight is kept: it is part of the lap). 6
//  m long, 8 m across on a 13 m road, 1.4 m high (1.1 on the tarmac). MEASURED (trophy truck and
//  hatch-rwd, held to a speed): 40-100 km/h, 0.4-1.1 s in the air, down 6.5-32 m past the lip,
//  landing load 2.1-2.6, nothing within 17 m of where the hatchback lands at 100 km/h (the
//  south-east diagonal's portal), 25 m at the speeds it can reach there.
import type { Bump } from '../../types.ts';

export const SST_NITROUS_JUMPS: Bump[] = [
  { kind: 'ramp', x: 140, y: -12.94, rot: 1.571, len: 6, wid: 8, h: 1.4 },
  { kind: 'ramp', x: 165, y: -65.58, rot: 1.571, len: 6, wid: 8, h: 1.4 },
  { kind: 'ramp', x: 165, y: -10.58, rot: 1.571, len: 6, wid: 8, h: 1.4 },
  { kind: 'ramp', x: 47.31, y: 47.31, rot: -2.356, len: 6, wid: 8, h: 1.1 },
];

// each ramp's lip, m along the lap
export const SST_NITROUS_LIPS: number[] = [262, 690, 745, 945];
