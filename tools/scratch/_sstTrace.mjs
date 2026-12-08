// _sstTrace.mjs - one throttle-steer slide over time: node tools/scratch/_sstTrace.mjs car ground [steer] [throttle] [gear]
import { makeCar, step, reset, PHYSICS_STEP_SECONDS as dt } from '../../src/vehicle.ts';
import { SURFACES } from '../../src/lab.ts';
const [id = 'stadyum-sst1', g = 'dirt', steer = '0.15', thr = '1', gear = '2'] = process.argv.slice(2);
const c = makeCar(id); reset(c, 0, 0, 0);
const o = c.spec.tyreOpt || [65, 110]; c.tyreT = Array(4).fill((o[0] + o[1]) / 2); c.vx = 11; c.gear = Number(gear);
const out = [];
for (let k = 0; k < 7 / dt; k++) {
  c.surface = SURFACES[g];
  const t = k * dt;
  step(c, { steer: Number(steer), throttle: t < 1 ? (c.t.vLong < 11 ? 0.5 : 0) : Number(thr), brake: 0, handbrake: 0 }, dt);
  if (k % 30 === 0) out.push(`${t.toFixed(1)}s v${Math.hypot(c.vx, c.vy).toFixed(0)} beta${(Math.atan2(c.t.vLat, Math.abs(c.t.vLong)) * 57.3).toFixed(0)} yaw${c.yawRate.toFixed(2)} g${c.gear}`);
}
console.log(id, g, out.join(' | '));
