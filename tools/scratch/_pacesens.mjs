// _pacesens.mjs: 0-100 (best launch) with spec / turbo patched. node ... id 'specJSON' ['turboJSON']
import { makeCar, step, reset, PHYSICS_STEP_SECONDS as DT } from '../../src/vehicle.ts';
import { SURFACES } from '../../src/world/surfaces.ts';
import { TURBO } from '../../src/physics/turbo.ts';
const [id, specJson, turboJson] = process.argv.slice(2);
if (turboJson) TURBO[id] = JSON.parse(turboJson);
let best = 99;
for (const cap of [1, 0.9, 0.8, 0.7, 0.6]) {
  const car = makeCar(id); Object.assign(car.spec, JSON.parse(specJson || '{}'));
  reset(car, 0, 0, 0); car.tyreT = [85, 85, 85, 85];
  for (let t = 0; t < 30; t += DT) {
    car.surface = SURFACES.racetarmac;
    step(car, { steer: 0, throttle: car.t.vLong < 15 ? cap : 1, brake: 0, handbrake: 0 }, DT);
    if (car.t.vLong >= 27.78) { best = Math.min(best, t); break; }
  }
}
console.log(id, specJson, turboJson || '', '0-100', best.toFixed(2));
