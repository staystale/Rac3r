// _cb_grip.mjs (scratch, worker CB): a car's steady lateral g (warm tyres, tarmac) at 60 and 150 km/h,
// and the carstats-style figures the AI plans by (gripG at 60 km/h, brake100), for a car builder.
import { step, reset, PHYSICS_STEP_SECONDS as DT } from '../../src/vehicle.ts';
import { SURFACES } from '../../src/lab.ts';

/** best steady lateral g at a speed, steer swept */
function latG(mk, v, gear) {
  let g = 0;
  for (let st = 0.02; st <= 0.5; st += 0.02) {
    const c = mk(); reset(c, 0, 0, 0); c.tyreT = [85, 85, 85, 85]; c.vx = v; c.gear = gear;
    let ay = 0, n = 0, bad = false;
    for (let k = 0; k < 480; k++) {
      c.surface = SURFACES.tarmac;
      step(c, { steer: st, throttle: c.t.vLong < v ? 0.5 : 0, brake: 0, handbrake: 0 }, DT);
      if (Math.abs(Math.atan2(c.t.vLat, Math.abs(c.t.vLong))) > 0.2) bad = true;
      if (k > 300) { ay += Math.abs(c.t.vLong * c.yawRate); n++; }
    }
    if (!bad) g = Math.max(g, ay / n / 9.81);
  }
  return g;
}
/** 100-0 in metres (ABS cars at a full pedal) */
function brake100(mk) {
  const stopAt = (pedal) => { const car = mk(); reset(car, 0, 0, 0); car.tyreT = [85, 85, 85, 85]; car.vx = 27.78; car.gear = 3; let d = 0;
    for (let k = 0; k < 1200 && (car.t.vLong > 0.3 || k < 10); k++) { car.surface = SURFACES.tarmac; step(car, { steer: 0, throttle: 0, brake: pedal, handbrake: 0 }, DT); d += Math.max(0, car.t.vLong) * DT; } return d; };
  let d = stopAt(1);
  const s = mk().spec;
  if (!(s.aids && s.aids.abs)) for (let p = 0.3; p < 1; p += 0.02) d = Math.min(d, stopAt(p));
  return d;
}
export function measureCarGrip(mk, both = false) {
  const g60 = +latG(mk, 16.7, 2).toFixed(2);
  if (both) return { g60, g150: +latG(mk, 41.7, 4).toFixed(2) };
  return { gripG: g60, brake100: +brake100(mk).toFixed(1), zeroTo100: 6, topKph: 200 };
}
