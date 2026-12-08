// _sstfeel.mjs - HOW A CAR FEELS, as numbers (scratch; node, the sim's own step): per car and ground
//  - peak steady lateral g at 60 km/h (steer swept, the tyregrip.mjs method: best steady g with body slip under BETA)
//  - the body slip (deg) at the steer that gives that peak, and at 1.3x the steer (how far past the limit it goes)
//  - YAW STABILITY: a step steer of 0.12 at 80 km/h, then the wheel held: the yaw rate's overshoot over its steady value,
//    the s to settle, and the body slip it ends at (a car that keeps rotating has no settle)
//  - THE SNAP: a lift-off (throttle 0) and brake in a held 0.25 steer at 80 km/h: how far the yaw rate rises (rad/s)
// node tools/scratch/_sstfeel.mjs [car,car,...] [ground,...]
import { makeCar, step, reset, PHYSICS_STEP_SECONDS as dt } from '../../src/vehicle.ts';
import { SURFACES } from '../../src/lab.ts';

const cars = (process.argv[2] || 'stadyum-sst1,stadyum-sst2,effing-tt,rally-4x4,nissun-patroll,defunder-110,hatch-rwd').split(',');
const grounds = (process.argv[3] || 'tarmac,dirt,gravel').split(',');
const BETA = 0.2;
const run = (id, S, v0, steer, secs, lift = false) => {
  const c = makeCar(id); reset(c, 0, 0, 0);
  const o = c.spec.tyreOpt || [65, 110]; c.tyreT = Array(4).fill((o[0] + o[1]) / 2); c.vx = v0; c.gear = 2;
  const rows = [];
  for (let k = 0; k < secs / dt; k++) {
    c.surface = S;
    const held = lift && k * dt > 3;
    step(c, { steer: typeof steer === 'function' ? steer(k * dt) : steer, throttle: held ? 0 : c.t.vLong < v0 ? 0.5 : 0, brake: 0, handbrake: 0 }, dt);
    rows.push({ t: k * dt, yaw: c.yawRate, beta: Math.atan2(c.t.vLat, Math.abs(c.t.vLong)), ay: Math.abs(c.t.vLong * c.yawRate) / 9.81 });
  }
  return rows;
};
for (const id of cars) {
  for (const g of grounds) {
    const S = SURFACES[g];
    let best = { g: 0, steer: 0, beta: 0 };
    for (let st = 0.02; st <= 0.6; st += 0.02) {
      const rows = run(id, S, 16.7, st, 8);
      if (rows.some((r) => Math.abs(r.beta) > BETA)) continue;
      const tail = rows.filter((r) => r.t > 5);
      const ay = tail.reduce((s, r) => s + r.ay, 0) / tail.length;
      if (ay > best.g) best = { g: ay, steer: st, beta: tail.reduce((s, r) => s + Math.abs(r.beta), 0) / tail.length };
    }
    const past = run(id, S, 16.7, best.steer * 1.3, 8).filter((r) => r.t > 5);
    const pastBeta = past.reduce((s, r) => s + Math.abs(r.beta), 0) / past.length;
    // yaw stability at 80 km/h
    const step1 = run(id, S, 22.2, (t) => (t < 2 ? 0 : 0.12), 9);
    const after = step1.filter((r) => r.t > 2);
    const steady = after.filter((r) => r.t > 7).reduce((s, r) => s + r.yaw, 0) / after.filter((r) => r.t > 7).length;
    const peak = Math.max(...after.map((r) => Math.abs(r.yaw)));
    const settleAt = after.find((r) => after.filter((q) => q.t >= r.t).every((q) => Math.abs(q.yaw - steady) < 0.1 * Math.abs(steady) + 0.01));
    const endBeta = after.filter((r) => r.t > 7).reduce((s, r) => s + Math.abs(r.beta), 0) / after.filter((r) => r.t > 7).length;
    // the snap
    const snap = run(id, S, 22.2, 0.25, 6, true);
    const yawBefore = snap.filter((r) => r.t > 2.5 && r.t < 3).reduce((s, r) => s + Math.abs(r.yaw), 0) / snap.filter((r) => r.t > 2.5 && r.t < 3).length;
    const yawAfter = Math.max(...snap.filter((r) => r.t > 3).map((r) => Math.abs(r.yaw)));
    console.log(`${id.padEnd(16)} ${g.padEnd(7)} peak ${best.g.toFixed(2)} g @steer ${best.steer.toFixed(2)} beta ${(best.beta * 57.3).toFixed(1)} deg | 1.3x steer beta ${(pastBeta * 57.3).toFixed(1)} deg | step: overshoot ${(peak / Math.abs(steady || 1)).toFixed(2)} settle ${settleAt ? (settleAt.t - 2).toFixed(1) : '>7'} s endbeta ${(endBeta * 57.3).toFixed(1)} deg | lift yaw ${yawBefore.toFixed(2)}->${yawAfter.toFixed(2)} rad/s`);
  }
}
