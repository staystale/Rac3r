// ej-enginecrash.mjs - every car, a wall crash nose first and tail first at 60/100/150 km/h: does
// the engine die (physics/enginedeath.ts), by which rule. node tools/scratch/ej-enginecrash.mjs [ids,...]
import { makeCar, reset, step, PHYSICS_STEP_SECONDS } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import { hit, hitRoll, applyBurst, stepDamage } from '../../src/damage.ts';
import { rolling, tripCheck, stepRoll } from '../../src/roll.ts';
import { clampWorld } from '../../src/world/crossings.ts';
import { bitsOf } from '../../src/carbits.ts';
import { CAR_CLASSES, carClassOf } from '../../src/carclass.ts';
const DT = PHYSICS_STEP_SECONDS;
let seed = 7;
Math.random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
const level = L.LEVELS.find((entry) => entry.id === 'crash-bench');
level.barriers = [{ kind: 'wall', pts: [[-55, 0], [55, 0]] }];
level.cones = [];
const idle = { steer: 0, throttle: 0, brake: 0, handbrake: 0 };
const ids = process.argv[2] ? process.argv[2].split(',') : [...new Set(CAR_CLASSES.flatMap((c) => c.cars))];
const out = [];
for (const id of ids) {
  let car0; try { car0 = makeCar(id); } catch { continue; }
  const row = { id, type: carClassOf(id)?.type, eng: bitsOf(id).engine };
  for (const dir of ['nose', 'tail']) for (const kmh of [60, 100, 150]) {
    seed = 7;
    const car = makeCar(id);
    L.setLevel('crash-bench');
    reset(car, 0, -25, dir === 'nose' ? Math.PI / 2 : -Math.PI / 2);
    car.vy = kmh / 3.6; if (dir === 'tail') car.vy = kmh / 3.6;
    for (let t = 0; t < 4 / DT; t++) {
      const v0 = [car.vx, car.vy];
      clampWorld(car, DT); hit(car, v0[0], v0[1]); L.applyGround(car, DT);
      if (rolling(car)) stepRoll(car, DT, (k, s, w) => hitRoll(car, k, s, w));
      else { step(car, idle, DT); tripCheck(car, DT); }
      applyBurst(car); stepDamage(car, DT);
      hit(car, v0[0], v0[1]);
    }
    row[dir + kmh] = (car.engDead ? 'DEAD' + car.engDeathRule : '-') + ':' + (car.dmg || []).map((d) => d.toFixed(1)).join('/') + (car.wheelOff ? ':w' + car.wheelOff.filter(Boolean).length : '') + ':rad' + (car.engLeak || 0).toFixed(3) + ':oil' + (car.oilLeak || 0).toFixed(3);
  }
  out.push(row);
  console.log(JSON.stringify(row));
}
process.exit(0);
