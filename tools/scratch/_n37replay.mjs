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
import { createAIDriver } from '../../src/ai/circuit.ts';
import { aiTraits } from '../../src/ai/traits.ts';
import { climbDials } from '../../src/story/careerramp.ts';
import { prepLevel } from './_n37lib.mjs';
import { querySubtrack } from '../../src/world/tyrewall.ts';

/** SELF=1: the control. Our own AI drives a lap in the same car; its inputs are written as the tape
 * packs them (cm, 1e-4 rad, steer in 1/127) and replayed open loop: the error growth of the method
 * where the car IS the same. */
function selfTape(lap, car0) {
  const lv = prepLevel(lap.level), st = lv.st;
  const car = car0(), p = L.onTrack(st, st.totalDist - 30, 0, {});
  reset(car, p.x, p.y, p.rot);
  car.tyreT = [...lap.tyre.tempC];
  const traits = aiTraits(2, 0, 6, 1, climbDials(2, 1.85)), drv = createAIDriver(L.LEVEL, traits);
  const tape = { hz: 60, t: [], x: [], y: [], heading: [], vx: [], vy: [], yaw: [], steer: [], throttle: [], brake: [], handbrake: [], gear: [] };
  let t = 0, prev = null, laps = 0, step_no = 0, rec = false;
  while (t < 300 && laps < 2) {
    L.applyGround(car, PHYSICS_STEP_SECONDS);
    const input = drv.drive(car, PHYSICS_STEP_SECONDS);
    step(car, input, PHYSICS_STEP_SECONDS);
    t += PHYSICS_STEP_SECONDS; step_no++;
    const q = querySubtrack(st, car.x, car.y);
    if (prev !== null && isFinite(q.dist) && prev > st.totalDist - 60 && q.trackDist < 60) { laps++; if (laps === 1) rec = true; }
    if (isFinite(q.dist)) prev = q.trackDist;
    if (rec && laps < 2 && step_no % 2 === 0) {
      tape.t.push(tape.t.length / 60);
      tape.x.push(Math.round(car.x * 100) / 100); tape.y.push(Math.round(car.y * 100) / 100);
      tape.heading.push(Math.round(car.heading * 1e4) / 1e4);
      tape.vx.push(Math.round(car.vx * 100) / 100); tape.vy.push(Math.round(car.vy * 100) / 100);
      tape.yaw.push(Math.round(car.yawRate * 1e3) / 1e3);
      tape.steer.push(Math.round(input.steer * 127) / 127); tape.throttle.push(Math.round(input.throttle * 255) / 255);
      tape.brake.push(Math.round(input.brake * 255) / 255); tape.handbrake.push(input.handbrake ? 1 : 0); tape.gear.push(car.gear);
    }
  }
  return tape;
}
console.log('lap file'.padEnd(52) + ' his time | path error m: at 5 s, 10 s, 20 s, end (mean/max) | speed error km/h mean | replay passes the finish at | wheels');
for (const file of files) {
  const lap = JSON.parse(fs.readFileSync(`${dir}/${file}`, 'utf8'));
  L.setLevel(lap.level); L.clearWear();
  WEATHER.kind = lap.weather.kind; WEATHER.tempC = lap.weather.airC; WEATHER.trackC = lap.weather.trackC;
  setRain(KINDS[lap.weather.kind] ? KINDS[lap.weather.kind].rain : 0); setWetness(WET[lap.weather.kind] ?? 0);
  const build = () => {
    const one = makeCar(lap.car), version = lap.build || lap.car, levels = levelsOf(lap.car, lap.levels);
    applyTyre(one.spec, lap.tyre.id);
    Object.assign(one.mods, levelMods(version, levels));
    Object.assign(one.spec, levelSpecOf(version, levels));
    one.levels = levels; one.build = lap.build;
    one.tyreWear = [...lap.tyre.wear]; one.tyreWearStart = [...lap.tyre.wear]; one.tyreWearOwned = true;
    one.absOn = !!lap.aids.abs; one.tcsOn = !!lap.aids.tcs; one.autoBox = !!lap.aids.auto;
    return one;
  };
  const tape = process.env.SELF ? selfTape(lap, build) : lap.samples;
  const car = build();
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
