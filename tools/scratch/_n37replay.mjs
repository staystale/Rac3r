// _n37replay.mjs - IS THE COMPARISON FAIR? The owner's recorded inputs (steer, throttle, brake,
// handbrake) replayed open loop through our sim in the same car (build, levels, tyre with wear and
// heat, weather, aids) from the lap's first sample: if our car is his car, the replayed car stays
// near his recorded path and arrives when he did. Compared at every sample: the distance between
// the two cars, speed difference, and the lap's time at the finish against his.
//   node _n37replay.mjs <folder of the owner's lap json> [filter] [maxLaps]
import fs from 'node:fs';
import { makeCar, step, reset, PHYSICS_STEP_SECONDS } from '../../src/vehicle.ts';
import { applyTyre } from '../../src/cars.ts';
import { levelMods, levelsOf } from '../../src/carlevels.ts';
import { levelSpecOf } from '../../src/levelspec.ts';
import { WEATHER, setRain, setWetness, KINDS } from '../../src/world/weather.ts';
import { L } from './_n37lib.mjs';

const [dir, filter = '', maxArg = '40'] = process.argv.slice(2);
const WET = { dry: 0, hot: 0, superhot: 0, drizzle: 0.45, rain: 0.8, heavy: 1, snow: 0.3 };
const files = fs.readdirSync(dir).filter((name) => name.endsWith('.json') && name.includes(filter)).sort()
  .slice(0, +maxArg);
console.log('lap file'.padEnd(52) + ' his time | path error m: at 5 s, 10 s, 20 s, end (mean/max) | speed error km/h mean | replay passes the finish at | wheels');
for (const file of files) {
  const lap = JSON.parse(fs.readFileSync(`${dir}/${file}`, 'utf8')), tape = lap.samples;
  L.setLevel(lap.level); L.clearWear();
  WEATHER.kind = lap.weather.kind; WEATHER.tempC = lap.weather.airC; WEATHER.trackC = lap.weather.trackC;
  setRain(KINDS[lap.weather.kind] ? KINDS[lap.weather.kind].rain : 0); setWetness(WET[lap.weather.kind] ?? 0);
  const car = makeCar(lap.car), version = lap.build || lap.car, levels = levelsOf(lap.car, lap.levels);
  applyTyre(car.spec, lap.tyre.id);
  Object.assign(car.mods, levelMods(version, levels));
  Object.assign(car.spec, levelSpecOf(version, levels));
  car.levels = levels; car.build = lap.build;
  car.tyreWear = [...lap.tyre.wear]; car.tyreWearStart = [...lap.tyre.wear]; car.tyreWearOwned = true;
  car.absOn = !!lap.aids.abs; car.tcsOn = !!lap.aids.tcs; car.autoBox = !!lap.aids.auto;
  reset(car, tape.x[0], tape.y[0], tape.heading[0]);
  car.vx = tape.vx[0]; car.vy = tape.vy[0]; car.yawRate = tape.yaw[0]; car.gear = tape.gear[0];
  car.tyreT = [...lap.tyre.tempC];
  const errs = [], speedErr = [];
  const n = tape.t.length;
  for (let i = 0; i < n - 1; i++) {
    const input = { steer: tape.steer[i], throttle: tape.throttle[i], brake: tape.brake[i],
      handbrake: !!tape.handbrake[i], shiftUp: false, shiftDown: false };
    for (let k = 0; k < 2; k++) {
      L.applyGround(car, PHYSICS_STEP_SECONDS);
      step(car, input, PHYSICS_STEP_SECONDS);
    }
    const e = Math.hypot(car.x - tape.x[i + 1], car.y - tape.y[i + 1]);
    errs.push(e);
    speedErr.push((Math.hypot(car.vx, car.vy) - Math.hypot(tape.vx[i + 1], tape.vy[i + 1])) * 3.6);
  }
  const at = (second) => errs[Math.min(errs.length - 1, Math.round(second * tape.hz))];
  const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;
  // where along the lap is the replayed car when his lap ends: its distance behind or ahead of his finish
  const last = n - 1, gap = Math.hypot(car.x - tape.x[last], car.y - tape.y[last]);
  const along = Math.hypot(tape.vx[last], tape.vy[last]);
  console.log(file.slice(0, 51).padEnd(52), String(lap.time).padStart(7), '|',
    [5, 10, 20].map((s) => at(s).toFixed(1)).join(', '), `, ${gap.toFixed(1)} (${mean(errs).toFixed(1)}/${Math.max(...errs).toFixed(1)})`,
    '|', mean(speedErr.map(Math.abs)).toFixed(1), '| his finish speed', (along * 3.6).toFixed(0), 'km/h, replay', (Math.hypot(car.vx, car.vy) * 3.6).toFixed(0), '| gap/his speed = ' + (gap / Math.max(1, along)).toFixed(2) + ' s');
}
