// _enginedeath-crash.mjs - DELIBERATE HARD CRASHES for ?enginedeath's step 1 (measure only): a car
// coasting head-on into a wall at 60 / 100 / 150 km/h, and a T-bone (a car of the same model at
// that speed into the side of a parked one, at the middle and at the parked car's engine end).
// Headless, the game's own physics order (as tools/crashbench.mjs). Per car: the engine's corner
// pair (front, or rear for a mid / rear engine) and the four corners' mean at the end, and whether
// each rule would have fired: (a) the pair's harder corner at 0.98 or more, (b) the mean over 0.8.
// node tools/scratch/_enginedeath-crash.mjs [seed=7]
import { makeCar, reset, step, PHYSICS_STEP_SECONDS } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import { carContacts } from '../../src/contact.ts';
import { hit, hitRoll, applyBurst, stepDamage } from '../../src/damage.ts';
import { rolling, tripCheck, stepRoll } from '../../src/roll.ts';
import { clampWorld } from '../../src/world/crossings.ts';
import { bitsOf } from '../../src/carbits.ts';
import { createCones } from '../../src/cones.ts';

const DT = PHYSICS_STEP_SECONDS;
let seed = +(process.argv[2] || 7);
Math.random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
const level = L.LEVELS.find((entry) => entry.id === 'crash-bench');
level.barriers = [{ kind: 'wall', pts: [[-55, 0], [55, 0]] }];
level.cones = [];
const CARS = ['hatch-rwd', 'saloon-rwd', 'muscle-rwd', 'track-rwd', 'lambo-awd', 'porch-gt3r'];
const SPEEDS_KMH = [60, 100, 150];
const idle = { steer: 0, throttle: 0, brake: 0, handbrake: 0 };
const parked = { steer: 0, throttle: 0, brake: 0, handbrake: 1 };

/** The engine's corner pair of a car: front 0, 1 or rear 2, 3. */
const pairOf = (id) => (bitsOf(id).engine === 'front' ? [0, 1] : [2, 3]);

/** Runs a scene: the cars with their inputs, 4 s of physics. */
function run(cars, inputs) {
  L.setLevel('crash-bench');
  const cones = createCones();
  for (let tick = 0; tick < 4 / DT; tick++) {
    const start = cars.map((car) => [car.vx, car.vy]);
    cars.forEach((car, i) => {
      clampWorld(car, DT);
      hit(car, start[i][0], start[i][1]);
      L.applyGround(car, DT);
      if (rolling(car)) stepRoll(car, DT, (kind, side, weight) => hitRoll(car, kind, side, weight));
      else { step(car, inputs[i], DT); tripCheck(car, DT); }
      applyBurst(car);
      stepDamage(car, DT);
    });
    const vel = cars.map((car) => [car.vx, car.vy]);
    carContacts(cars);
    cones.step(cars, DT);
    cars.forEach((car, i) => hit(car, vel[i][0], vel[i][1]));
  }
}

/** One car's verdict line fields. */
function verdict(car) {
  const dmg = car.dmg || [0, 0, 0, 0], [first, second] = pairOf(car.spec.id);
  const pairMax = Math.max(dmg[first], dmg[second]), mean = dmg.reduce((a, b) => a + b, 0) / 4;
  return { pairMax: +pairMax.toFixed(2), mean: +mean.toFixed(2),
    a: pairMax >= 0.98, b: mean > 0.8, put: mean > 0.6 || Math.max(...dmg) >= 0.98,
    dead: car.engDead ? car.engDeathRule : '-', dmg: dmg.map((value) => +value.toFixed(2)).join('/') };
}

const rows = [];
for (const id of CARS) {
  for (const kmh of SPEEDS_KMH) {
    const metres = kmh / 3.6;
    const car = makeCar(id);
    L.setLevel('crash-bench');
    reset(car, 0, -25, Math.PI / 2);
    car.vy = metres;
    run([car], [idle]);
    rows.push({ id, engine: bitsOf(id).engine, kind: 'wall', kmh, who: 'car', ...verdict(car) });
    for (const aim of ['middle', 'engine-end']) {
      const target = makeCar(id), striker = makeCar(id);
      L.setLevel('crash-bench');
      // the target lies across the way (facing +x), its side to the striker; the engine end of a
      // front-engined car is its +x end
      const offset = aim === 'middle' ? 0 : (bitsOf(id).engine === 'front' ? 1 : -1) * target.spec.len / 3;
      reset(target, 0, -20, 0);
      reset(striker, offset, -35, Math.PI / 2);
      striker.vy = metres;
      run([striker, target], [idle, parked]);
      rows.push({ id, engine: bitsOf(id).engine, kind: 'tbone-' + aim, kmh, who: 'struck',
        ...verdict(target) });
      rows.push({ id, engine: bitsOf(id).engine, kind: 'tbone-' + aim, kmh, who: 'striker',
        ...verdict(striker) });
    }
  }
}
for (const row of rows) {
  console.log(`${row.id.padEnd(12)} ${row.engine.padEnd(5)} ${row.kind.padEnd(17)} ${String(row.kmh).padStart(3)} `
    + `${row.who.padEnd(7)} dmg ${row.dmg.padEnd(19)} pair ${row.pairMax.toFixed(2)} mean ${row.mean.toFixed(2)}`
    + `  a:${row.a ? 'FIRES' : '-'} b:${row.b ? 'FIRES' : '-'} putback:${row.put ? "yes" : "-"} dead:${row.dead}`);
}
