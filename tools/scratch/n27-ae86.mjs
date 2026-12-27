// n27-ae86.mjs - the lesson 1 / 2 car by engine level (drift tyre): torque, 0-60, the slide test, the run to
// 40 mph. node tools/scratch/n27-ae86.mjs
import * as L from '../../src/lab.ts';
const { step, reset, PHYSICS_STEP_SECONDS: dt } = await import('../../src/vehicle.ts');
const { SURFACES } = await import('../../src/world/surfaces.ts');
const { puddleSurface } = await import('../../src/world/wet.ts');
const { gameCar } = await import('./advancedcond.mjs');
L.setLevel('testcentre');
const MPH = 0.44704, PUD = puddleSurface(SURFACES.tarmac), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const build = (engine) => ({ levels: { engine, body: 5, suspension: 6, drivetrain: 6, quality: 8 }, tyre: 'drift' });
function slide(b, stab) {
  const car = gameCar('truenoh-ae86', b.levels, b.tyre); reset(car, 0, 0, 0); car.surface = PUD; car.vx = 8; car.gear = 2; car.rpm = 4000;
  const lock = car.spec.steerMax || 0.56; let t = 0, peak = 0, caught = null, run = 0;
  for (; t < 6; t += dt) {
    const co = Math.cos(car.heading), si = Math.sin(car.heading), vLong = car.vx * co + car.vy * si, vLat = -car.vx * si + car.vy * co;
    const front = Math.atan2(vLat + car.yawRate * car.spec.lf, Math.max(1, vLong)), beta = Math.atan2(vLat, Math.max(1, vLong));
    const inp = t < 0.5 ? { steer: 0.35, throttle: 0.3 } : t < 1 ? { steer: 0.35, throttle: stab } : { steer: clamp((front + 0.1 * beta) / lock, -1, 1), throttle: 0.15 };
    step(car, { ...inp, brake: 0, handbrake: 0 }, dt);
    const slip = Math.abs(beta) * 57.3; peak = Math.max(peak, slip);
    if (peak > 15 && t > 1) { run = slip < 6 ? run + dt : 0; if (caught === null && run > 0.3) caught = t - 1; }
  }
  return `${stab}: ${peak.toFixed(0)} deg, caught ${caught === null ? 'never' : caught.toFixed(1) + ' s'}`;
}
for (const engine of [5, 8, 9, 10]) {
  const b = engine === 5 ? { levels: {}, tyre: 'drift' } : build(engine);
  const car = gameCar('truenoh-ae86', b.levels, b.tyre); reset(car, 0, 0, Math.PI / 2); car.surface = SURFACES.tarmac;
  let t = 0, y40 = null, s60 = null;
  while (t < 30 && !s60) { step(car, { steer: 0, throttle: 1, brake: 0, handbrake: 0 }, dt); t += dt; const v = Math.hypot(car.vx, car.vy);
    if (!y40 && v >= 39.5 * MPH) y40 = car.y; if (!s60 && v >= 60 * MPH) s60 = t; }
  console.log(`engine ${engine}: torque ${Math.round(Math.max(...car.spec.curve.map((r) => r[1])) * car.mods.power)} N.m, 0-60 ${s60.toFixed(1)} s, 39.5 mph after ${y40.toFixed(0)} m | slide on the puddle at 8 m/s, stab: ${[0.3, 0.4, 0.5, 0.6, 0.8, 1].map((s) => slide(b, s)).join(' | ')}`);
}
