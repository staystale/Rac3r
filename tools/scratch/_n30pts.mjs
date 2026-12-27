import { kidneyLoop, offsetAt } from '../../src/world/levels/venues/grassgeo.ts';
const loop = kidneyLoop({ halfLength: 116, halfWidth: 66, dent: 26, dentWidth: 1.2, skew: 0.1, tilt: 0.2 });
for (const [name, share, off] of [['start', 0.97, 0], ['bank', 0.25, 12], ['paddock', 0.6, 32], ['bend', 0.2, 0], ['dent', 0.5, 0]]) {
  const spot = offsetAt(loop, share, off);
  console.log(`${name}=${spot.at[0]},${spot.at[1]},${Math.round(spot.rot * 180 / Math.PI)}`);
}
