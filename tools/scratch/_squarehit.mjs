// _squarehit.mjs - A LOOSE OBJECT HIT DEAD AHEAD, then off the car's corner, facing eight ways: the
// turn it gives the car is the same whichever way it faces, and none when dead ahead.
import { twoBodyHit } from '../../src/cones/coneLong.ts';
let bad = 0;
for (const [name, side] of [['dead ahead', 0], ['off the +y corner', 0.7]]) for (const kg of [250, 1200]) {
  const yaws = [0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
    const heading = deg * Math.PI / 180, cosH = Math.cos(heading), sinH = Math.sin(heading);
    const car = { x: 0, y: 0, heading, vx: 15 * cosH, vy: 15 * sinH, yawRate: 0, spec: { mass: 1200, len: 4 } };
    const local = [2.5, side], obj = { x: local[0] * cosH - local[1] * sinH, y: local[0] * sinH + local[1] * cosH, vx: 0, vy: 0, spin: 0, mass: kg };
    twoBodyHit(obj, car, { wnx: cosH, wny: sinH, nearX: 2, nearY: side, pvx: car.vx, pvy: car.vy }, 0.2, 0);
    return +car.yawRate.toFixed(3);
  });
  const isSame = Math.max(...yaws) - Math.min(...yaws) < 1e-6, ok = isSame && (side !== 0 || Math.abs(yaws[0]) < 1e-6);
  if (!ok) bad++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}, ${kg} kg: turn rad/s by facing ${yaws.join(' ')}`);
}
console.log(bad ? 'FAILED' : 'ALL OK'); process.exitCode = bad ? 1 : 0;
