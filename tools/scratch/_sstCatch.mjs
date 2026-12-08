// _sstCatch.mjs - CAN A POWER SLIDE BE CAUGHT: a full-throttle held steer (0.15) in 1st/2nd from 40 km/h until the body slip is 25 deg, then a
// driver counter-steers (steer = K x the body slip toward the way the car travels) and eases to HALF throttle; reports the s until the slip is
// under 8 deg (and the peak it reached), per ground.   node tools/scratch/_sstCatch.mjs car [K]
import { makeCar, step, reset, PHYSICS_STEP_SECONDS as dt } from '../../src/vehicle.ts';
import { SURFACES } from '../../src/lab.ts';
const id = process.argv[2] || 'stadyum-sst1', K = Number(process.argv[3] || 1.6);
for (const g of ['tarmac', 'dirt', 'gravel']) {
  const c = makeCar(id); reset(c, 0, 0, 0);
  const o = c.spec.tyreOpt || [65, 110]; c.tyreT = Array(4).fill((o[0] + o[1]) / 2); c.vx = 11; c.gear = 2;
  let caughtAt = null, started = null, peak = 0, t = 0, gone = false;
  while (t < 9) {
    c.surface = SURFACES[g];
    const beta = Math.atan2(c.t.vLat, Math.abs(c.t.vLong));
    if (started === null && Math.abs(beta) > 25 / 57.3) started = t;
    const catching = started !== null;
    const steer = catching ? Math.max(-0.45, Math.min(0.45, K * beta)) : 0.15;
    const thr = catching ? Number(process.env.CATCH_THR ?? 0.5) : t < 1 ? (c.t.vLong < 11 ? 0.5 : 0) : 1;
    step(c, { steer, throttle: thr, brake: 0, handbrake: 0 }, dt);
    if (catching) { peak = Math.max(peak, Math.abs(beta)); if (caughtAt === null && Math.abs(beta) < 8 / 57.3 && t - started > 0.3) caughtAt = t - started; if (Math.abs(beta) > 100 / 57.3) gone = true; }
    t += dt;
  }
  console.log(id.padEnd(15), g.padEnd(7), started === null ? 'never reached 25 deg' : `slide at ${started.toFixed(1)} s; caught in ${caughtAt === null ? 'NOT in 9 s' : caughtAt.toFixed(1) + ' s'}; peak ${(peak * 57.3).toFixed(0)} deg${gone ? ' (spun)' : ''}`);
}
