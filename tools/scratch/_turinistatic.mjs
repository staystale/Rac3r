// _turinistatic.mjs - the grade at which each surface's grip can no longer HOLD or PULL a car (the lab's real tyre
// model): a plane of grade g laid over Turini's straight 485-535 m (scratch only, LEVEL.climb swapped), car
// facing uphill. HOLD: full brake from rest 6 s, slides back less than 0.5 m. PULL: full throttle from rest, 20 m
// uphill within 12 s. Prints per car x surface the highest grade (step 2.5 %) that holds / pulls.
import * as K from './turini/climblib.mjs';
import { makeCar, step, reset } from '../../src/vehicle.ts';
import { applyTyre } from '../../src/cars.ts';
const L = K.L, DT = K.DT; K.loadTurini();
const sub = L.LEVEL.subtrack, spot = L.onTrack(sub, 490, 0, {}), cx = Math.cos(spot.rot), cy = Math.sin(spot.rot);
const gradeOf = (g) => { L.LEVEL.climb = (d, x, y) => g * ((x - spot.x) * cx + (y - spot.y) * cy); };
function trial(carId, tyre, surf, g, mode) {
  K.setWeather(surf); gradeOf(g);
  const car = makeCar(carId); if (tyre) applyTyre(car.spec, tyre);
  reset(car, spot.x, spot.y, spot.rot);
  const inp = mode === 'hold' ? { steer: 0, throttle: 0, brake: 1, handbrake: 0 } : { steer: 0, throttle: 1, brake: 0, handbrake: 0 };
  const settle = { steer: 0, throttle: 0, brake: 1, handbrake: 1 };
  car.x = spot.x; car.y = spot.y;
  for (let i = 0; i < 60; i++) { L.applyGround(car, DT); step(car, settle, DT); car.x = spot.x; car.y = spot.y; car.vx = car.vy = 0; }
  let t = 0, up = 0, minUp = 0;
  const horizon = mode === 'hold' ? 6 : 12;
  while (t < horizon) {
    L.applyGround(car, DT); step(car, inp, DT); t += DT;
    up = (car.x - spot.x) * cx + (car.y - spot.y) * cy; minUp = Math.min(minUp, up);
    if (mode === 'pull' && up >= 20) return { ok: true, t };
    if (mode === 'hold' && up < -0.5) return { ok: false, t };
  }
  return { ok: mode === 'hold', t };
}
const cars = (process.env.CARS || 'wrz-awd,delta-integrale,rally-4x4,escourt-rs2000,kit-2l').split(',');
const surfs = ['dry', 'snow', 'packed', 'ice'], out = [];
for (const carId of cars) for (const tyre of (carId === 'wrz-awd' ? [null, 'studded'] : [null])) for (const surf of surfs) {
  const row = { car: carId, tyre: tyre || 'stock', surf };
  for (const mode of ['hold', 'pull']) {
    let lastOk = -1, fails = 0;
    for (let g = 0; g <= 1.2001; g += 0.025) { const r = trial(carId, tyre, surf, g, mode); if (r.ok) { lastOk = g; fails = 0; } else if (++fails >= 2) break; }
    row[mode] = lastOk < 0 ? 'none' : +(lastOk * 100).toFixed(1);
  }
  const c = makeCar(carId); K.setWeather(surf); const s0 = L.groundAt(spot.x, spot.y).surface;
  row.mu = +(c.spec.mu * s0.mu).toFixed(2); row.surfMu = s0.id + ' ' + s0.mu; console.log(JSON.stringify(row)); out.push(row);
}
import { writeFileSync } from 'node:fs'; writeFileSync('tools/scratch/turini/static.json', JSON.stringify(out, null, 1));
