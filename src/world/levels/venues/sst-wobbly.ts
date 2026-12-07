// sst-wobbly.ts - the ramps of Wobbly Stadium SST (game m), laid by tools/scratch/_sstjump.mjs,
//  each by its lip's distance along the lap: 392 on the inner lane's gravel straight, 676 on the
//  east side's straight. A stadium's straights are short, so two ramps (6 m long, 1.2 m high, 8 m
//  across on the 13 m lanes). MEASURED (trophy truck and hatch-rwd, held to a speed): 30-75 km/h,
//  0.3-0.9 s in the air, down 4-19.5 m past the lip, landing load 2.0-2.6, a corner at least 25 m
//  past the landing. Tried and not built: the west side (its straight is 25 m, the landing at 75
//  km/h reaches the corner) and the start straight (the grid stands on it).
import type { Bump } from '../../types.ts';

export const SST_WOBBLY_JUMPS: Bump[] = [
  { kind: 'ramp', x: 6.58, y: -34.63, rot: -3.134, len: 6, wid: 8, h: 1.2 },
  { kind: 'ramp', x: 76.49, y: -0.2, rot: -1.682, len: 6, wid: 8, h: 1.2 },
];

// each ramp's lip, m along the lap
export const SST_WOBBLY_LIPS: number[] = [392, 676];
