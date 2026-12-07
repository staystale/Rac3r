// sst-lalively.ts - the ramps of L.A. Lively SST (game m), laid by tools/scratch/_sstjump.mjs, by
// its lip's distance along the lap: 680 on the south street after the north-west corner, 325 on
// the avenue past the bridge, 548 on the north lot's dirt straight. The series' ramps are 5.3 m
// long and 0.81 m high; this model needs a taller one for the same hang, so each is 6 m long and
// 1.4 m high, 8 m across (the road is 13 m: a truck can pass beside one). MEASURED (the stand-in
// truck effing-tt, held to a speed): 40-85 km/h, 0.5-0.8 s in the air, down 7-21 m past the lip,
// landing load 2.1-2.6, nothing within 25 m of where it lands.
import type { Bump } from '../../types.ts';

export const SST_LALIVELY_JUMPS: Bump[] = [
  { kind: 'ramp', x: 0, y: -64.72, rot: 1.571, len: 6, wid: 8, h: 1.4 },
  { kind: 'ramp', x: 53.17, y: 0, rot: 0, len: 6, wid: 8, h: 1.4 },
  { kind: 'ramp', x: 95.89, y: -106.56, rot: 2.913, len: 6, wid: 8, h: 1.4 },
];

// each ramp's lip, m along the lap (the board, the crowd and the checks read it)
export const SST_LALIVELY_LIPS = [680, 325, 548];
