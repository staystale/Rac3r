// cy-hb.mjs - what the handbrake + lock + throttle do to the drift car at speed (flat lab tarmac)
process.env.DRIFT = '1';
const { makeCar, step, reset, PHYSICS_STEP_SECONDS: dt } = await import('../../src/vehicle.ts');
const L = await import('../../src/lab.ts');
L.setLevel(process.env.LEVEL || 'ebisoo'); L.clearWear();
const [v0, hb, thr, st, tOn] = [Number(process.env.V ?? 20), Number(process.env.HB ?? 1), Number(process.env.THR ?? 1), Number(process.env.ST ?? 0.5), Number(process.env.TON ?? 0.6)];
const car = makeCar(process.env.CAR || 'drift-s13');
const sp = L.LEVEL.spawn; reset(car, sp.x, sp.y, sp.heading); car.vx = v0 * Math.cos(sp.heading); car.vy = v0 * Math.sin(sp.heading);
for (let i = 0; i < 360; i++) {
  const ft = Number(process.env.FT ?? 0), t = i * dt, on = t >= ft && t < tOn + ft;
  L.applyGround(car, dt);
  step(car, { steer: t < ft ? -Number(process.env.FS ?? 0.6) : on ? st : Number(process.env.ST2 ?? 0), throttle: on ? thr : (Number(process.env.THR2 ?? 0.5)), brake: 0, handbrake: on ? hb : 0 }, dt);
  if (i % 12 === 0) { const co = Math.cos(car.heading), si = Math.sin(car.heading); const beta = Math.atan2(-car.vx * si + car.vy * co, Math.max(1, car.vx * co + car.vy * si)); console.log(t.toFixed(2), 'v', Math.hypot(car.vx, car.vy).toFixed(1), 'beta', (beta * 57.3).toFixed(0), 'yaw', car.yawRate.toFixed(2), 'hdg', (car.heading * 57.3).toFixed(0)); }
}
