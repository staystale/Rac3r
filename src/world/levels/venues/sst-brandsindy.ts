// sst-brandsindy.ts - the ramps of Brands Snatch Indy SST (game m), laid by
//  tools/scratch/_sstjump.mjs, each by its lip's distance along the lap: 226 on the Cooper
//  Straight's run after the first corners, 487 and 548 on the back straight. 6 m long, 1.4 m
//  high, 8 m across on the 13 m road. MEASURED (trophy truck, hatch-rwd and both SST trucks, held
//  to 60-140 km/h): 0.7-1.45 s in the air, down 13-54.5 m past the lip, landing load 2.3-2.6; the
//  landing is at least 14 m short of the next corner at 140 km/h and 25 m at 120, and the first
//  back-straight ramp lands (47.5 m at 140 km/h) short of the second's foot. Not built: the start
//  straight (the grid), and a ramp at lap 196 (the corner's exit: the landing sits in the next
//  corner's approach).
import type { Bump } from '../../types.ts';

export const SST_BRANDS_JUMPS: Bump[] = [
  { kind: 'ramp', x: 121.65, y: -82.89, rot: 2.04, len: 6, wid: 8, h: 1.4 },
  { kind: 'ramp', x: 43.27, y: -156.39, rot: -2.928, len: 6, wid: 8, h: 1.4 },
  { kind: 'ramp', x: -17.14, y: -162.93, rot: -3.137, len: 6, wid: 8, h: 1.4 },
];

// each ramp's lip, m along the lap
export const SST_BRANDS_LIPS: number[] = [226, 487, 548];
