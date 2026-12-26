// n28-ardsperf.mjs - THE ARDS LENT CARS, STOCK AGAINST AS LENT, on dry tarmac with the game's own
// physics: 0-100 km/h, top speed, 100-0 braking, steady cornering, and holding a slide (a simple
// hand: from 60 km/h with the car set 20 degrees sideways, throttle and opposite lock to keep it
// there; seconds held between 8 and 50 degrees, best of the hands tried, 10 s at most).
//   node tools/scratch/n28-ardsperf.mjs
import { LINK_NAMES } from './n28-link.mjs';
for (const name of LINK_NAMES) process.env[name.toUpperCase()] = '1';
const { makeCar, tyreGrip, step, reset, PHYSICS_STEP_SECONDS: DT } = await import('../../src/vehicle.ts');
const { SURFACES } = await import('../../src/lab.ts');
const { lendTyre } = await import('../../src/missions/lenttyre.ts');
const { ROSTER, TYRES, tyreFits } = await import('../../src/cars.ts');
const { STAT_NAMES, levelMods, stockLevels } = await import('../../src/carlevels.ts');
const { levelSpecOf } = await import('../../src/levelspec.ts');
const { ARDS_LEGS } = await import('../../src/missions/ardsdata.ts');
const make = (id, levels, tyre) => {
  const car = makeCar(id);
  car.spec = { ...car.spec };
  lendTyre(car.spec, tyre);
  Object.assign(car.mods, levelMods(id, levels));
  Object.assign(car.spec, levelSpecOf(id, levels));
  reset(car, 0, 0, 0);
  const window = car.spec.tyreOpt || [65, 110];
  car.tyreT = Array(4).fill((window[0] + window[1]) / 2);
  car.surface = SURFACES.tarmac;
  return car;
};
const go = (car, input) => { car.surface = SURFACES.tarmac; step(car, { steer: 0, throttle: 0, brake: 0, handbrake: 0, ...input }, DT); };
const slipOf = (car) => Math.atan2(car.t.vLat, Math.abs(car.t.vLong)) * 180 / Math.PI;
function straight(fresh) {
  const car = fresh();
  let t100 = null, top = 0;
  for (let t = 0; t < 90; t += DT) { go(car, { throttle: 1 }); const v = Math.hypot(car.vx, car.vy) * 3.6; if (!t100 && v >= 100) t100 = t; top = Math.max(top, v); }
  const stop = fresh();
  stop.vx = 100 / 3.6; stop.gear = 3;
  let t = 0;
  while (stop.vx > 0.5 && t < 15) { go(stop, { brake: 1 }); t += DT; }
  return { t100, top, brake: stop.x };
}
function corner(fresh, v0) {
  let best = 0;
  for (let steer = 0.02; steer <= 0.6; steer += 0.02) {
    const car = fresh(); car.vx = v0; car.gear = v0 > 20 ? 3 : 2;
    let sum = 0, n = 0, bad = false;
    for (let k = 0; k * DT < 5; k++) { go(car, { steer, throttle: car.t.vLong < v0 ? 0.5 : 0 }); if (Math.abs(slipOf(car)) > 11.5) bad = true; if (k * DT > 3) { sum += Math.abs(car.t.vLong * car.yawRate); n++; } }
    if (!bad) best = Math.max(best, sum / n / 9.81);
  }
  return best;
}
function slide(fresh) {
  let best = 0, kmh = 0;
  for (const kp of [0.03, 0.05]) for (const kd of [0.2, 0.5]) for (const gas of [0.6, 0.8, 1]) for (const want of [20, 30]) {
    const car = fresh(), a = want * Math.PI / 180, v = 60 / 3.6;
    // (turning to positive heading, the nose inside the way it travels)
    car.vx = v * Math.cos(a); car.vy = -v * Math.sin(a); car.gear = 2; car.yawRate = 0.7;
    let held = 0;
    for (; held < 10; held += DT) {
      const slip = -slipOf(car), kph = Math.hypot(car.vx, car.vy) * 3.6;
      if (held > 0.5 && (slip < 8 || slip > 50 || kph < 25)) break;
      const err = slip - want;
      go(car, { steer: Math.max(-1, Math.min(1, -err * kp - (car.yawRate - 0.7) * kd)), throttle: err > 10 ? gas * 0.6 : gas });
    }
    if (held > best) { best = held; kmh = Math.hypot(car.vx, car.vy) * 3.6; }
  }
  return { best, kmh };
}
for (const leg of ARDS_LEGS) {
  const row = ROSTER.find((each) => each.id === leg.car);
  if (!tyreFits(TYRES.find((tyre) => tyre.id === leg.tyre), row)) console.log('lent only, not sold for it:', leg.car, leg.tyre);
  const first = ['tarmac-rally', 'road-sport', ''][ARDS_LEGS.indexOf(leg)];
  for (const [name, levels, tyre] of [['stock', stockLevels(leg.car), ''], ['first plan', leg.levels, first], ['lent', leg.levels, leg.tyre]]) {
    const fresh = () => make(leg.car, levels, tyre), s = straight(fresh), d = slide(fresh);
    console.log(`PERF ${leg.car} ${name} ${STAT_NAMES.map((stat) => levels[stat]).join('/')} ${tyre || 'factory'}: 0-100 ${s.t100?.toFixed(1)} s, top ${s.top.toFixed(0)} km/h, 100-0 ${s.brake.toFixed(0)} m, corner ${corner(fresh, 16.7).toFixed(2)} g at 60, ${corner(fresh, 30).toFixed(2)} g at 108, ${name === 'stock' ? '' : `tyres at 50 C ${tyreGrip(50, fresh().spec).toFixed(3)}, 75 C ${tyreGrip(75, fresh().spec).toFixed(3)} of their best, `}slide held ${d.best.toFixed(1)} s (at ${d.kmh.toFixed(0)} km/h)`);
  }
}
// (the first plan's tyres, on the same levels: its laps)
const { spawnSync } = await import('node:child_process');
const clean = { ...process.env, TYRES: 'tarmac-rally,road-sport,' };
for (const name of LINK_NAMES) delete clean[name.toUpperCase()];
console.log('FIRST PLAN TYRES\n' + spawnSync(process.execPath, ['tools/ardstargets.mjs'], { encoding: 'utf8', env: clean }).stdout);
