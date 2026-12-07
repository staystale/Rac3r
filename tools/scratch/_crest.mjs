// crestcheck.mjs — how LIGHT does each car go over a crest on an autodrive lap? Reports, per window of track distance, the speed
// there, the lowest load factor (1 = normal, 0 = wheels off the ground) and seconds airborne. Built 2026-10-04 for Castle Kum's
// Avon Rise (user: "felt — light over the top", not flying). node tools/crestcheck.mjs [level] [d0-d1,...]
import { makeCar, step, reset, PHYSICS_STEP_SECONDS } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import { createAutoDriver } from '../../src/ai/autodrive.ts';
import { CAR_IDS } from '../../src/cars.ts';
process.env.OUNINPOHJA = '1'; const lv = 'ouninpohja';
const wins = (process.argv[2] || '800-890,2160-2250,3630-3720,4720-4810').split(',').map((w) => w.split('-').map(Number));
const FLAT = process.argv.includes('--flat');   // FLAT OUT from 120 m before each window (a keen player arrives faster than the careful driver)
L.setLevel(lv);
const st = L.LEVEL.subtrack;
for (const id of (process.env.CARS || 'rally-4x4').split(',')) {
  const car = makeCar(id); reset(car, L.LEVEL.spawn.x, L.LEVEL.spawn.y, L.LEVEL.spawn.heading);
  const drv = createAutoDriver(st), res = wins.map(() => ({ v: 0, minLoad: 9, air: 0 }));
  let t = 0;
  while (drv.state.travelled < st.totalDist && t < 300) {
    const d = L.querySubtrack(st, car.x, car.y).trackDist;
    const inp = drv.drive(car); if (FLAT && wins.some(([a, b]) => d >= a - 20 && d <= b)) { inp.throttle = 1; inp.brake = 0; }
    L.applyGround(car, PHYSICS_STEP_SECONDS); step(car, inp, PHYSICS_STEP_SECONDS); t += PHYSICS_STEP_SECONDS;
    wins.forEach(([a, b], k) => { if (d >= a && d <= b) { const r = res[k]; r.v = Math.max(r.v, Math.hypot(car.vx, car.vy) * 3.6); r.minLoad = Math.min(r.minLoad, car.loadK); if (car.air > 0) r.air += PHYSICS_STEP_SECONDS; } });
  }
  console.log(id.padEnd(11), res.map((r, k) => `${wins[k].join('-')} m: ${r.v.toFixed(0)} km/h, lowest load ${r.minLoad.toFixed(2)}, air ${r.air.toFixed(2)} s`).join(' | '));
}
