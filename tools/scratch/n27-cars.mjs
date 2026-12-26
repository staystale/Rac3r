// n27-cars.mjs - THE LESSONS' LENT CARS, STOCK AGAINST UPGRADED (levels and tyre as data in advancedata.ts):
// power, 0-60 mph, the run to the line and the stop (adv1), the longest slide held round the ring by the
// delayed controller (adv3, 5 runs). node tools/scratch/n27-cars.mjs
import * as L from '../../src/lab.ts';
const { step, reset, PHYSICS_STEP_SECONDS: dt } = await import('../../src/vehicle.ts');
const { SURFACES } = await import('../../src/world/surfaces.ts');
const { puddleSurface } = await import('../../src/world/wet.ts');
const { newLessonTwo, stepLessonTwo } = await import('../../src/missions/lessons2.ts');
const { NUM } = await import('../../src/missions/advanced.ts');
const { LENT_BUILD, ADV_MISSIONS } = await import('../../src/missions/advancedata.ts');
const lay = await import('../../src/missions/lessonlay.ts');
const { fitDriftBuild } = await import('../../src/game/driftdeal.ts');
const { gameCar } = await import('./advancedcond.mjs');
const drivers = await import('./n27drivers.mjs');
L.setLevel('testcentre');
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), MPH = 0.44704, PUD = puddleSurface(SURFACES.tarmac);
const make = (id, build, drift) => { const car = gameCar(id, build?.levels, build?.tyre); if (drift) fitDriftBuild(car, id); return car; };
function accel(id, build) {
  const car = make(id, build); reset(car, 0, 0, Math.PI / 2); car.surface = SURFACES.tarmac;
  const got = {}; let t = 0;
  while (t < 30 && !got.s60) { step(car, { steer: 0, throttle: 1, brake: 0, handbrake: 0 }, dt); t += dt; const v = Math.hypot(car.vx, car.vy);
    if (!got.s40 && v >= 40 * MPH) got.s40 = car.y; if (!got.s60 && v >= 60 * MPH) got.s60 = t; }
  return got;
}
function lineAndStop(id, build) {
  const car = make(id, build); reset(car, 0, 4, Math.PI / 2); car.surface = SURFACES.tarmac;
  let lineMph = 0, y0 = 0;
  for (let t = 0; t < 20; t += dt) {
    if (car.y < 58) car.surface = SURFACES.tarmac; else if (!y0) { y0 = car.y; lineMph = Math.hypot(car.vx, car.vy) / MPH; break; }
    step(car, { steer: 0, throttle: 1, brake: 0, handbrake: 0 }, dt);
  }
  car.surface = PUD;
  let t = 0;
  while (t < 20 && Math.hypot(car.vx, car.vy) > 0.3) { step(car, { steer: 0, throttle: 0, brake: 0.75, handbrake: 0 }, dt); t += dt; }
  return { lineMph, stopM: car.y - y0 };
}
function chains(id, build) {
  const out = [];
  const R = lay.RING_LAY;
  for (const [v, aim] of [[12, 0.45], [13, 0.45], [12.5, 0.6], [11, 0.3], [14, 0.45]]) {
    const car = make(id, build, true); reset(car, R.x + R.R, R.y, Math.PI / 2); car.surface = SURFACES.tarmac;
    const state = newLessonTwo('adv3'), driver = drivers.delayedOf(drivers.ringDriver(v, aim), 0.2), memo = {}; let t = 0;
    while (t < 60 && !state.done && !state.fail) {
      const inp = driver(car, t, memo, state);
      step(car, { steer: clamp(inp.steer ?? 0, -1, 1), throttle: inp.throttle ?? 0, brake: inp.brake ?? 0, handbrake: inp.handbrake ?? 0 }, dt); t += dt;
      stepLessonTwo(state, { dt, x: car.x, y: car.y, heading: car.heading, vx: car.vx, vy: car.vy, yawRate: car.yawRate, throttle: inp.throttle ?? 0,
        brake: inp.brake ?? 0, handbrake: 0, carLenM: car.spec.len, lightsOn: true, isDark: false, knocked: [] });
    }
    out.push((state.done ? 'TICK ' : state.fail ? state.fail.key + ' ' : 'open ') + (state.mem.best ?? 0).toFixed(1));
  }
  return out;
}
for (const [lesson, build] of Object.entries(LENT_BUILD)) {
  if (lesson === 'adv2') continue;
  const car = ADV_MISSIONS.find((one) => one.id === lesson).car;
  for (const [label, b] of [['stock', null], ['upgraded', build]]) {
    const tcar = make(car, b);
    const a = accel(car, b), r = lineAndStop(car, b);
    const drift = car === 'drift-s13' ? ' | adv3 held (5 runs, best chain s): ' + chains(car, b).join(', ') : '';
    console.log(`${lesson} ${car} ${label}: power ${Math.round(tcar.spec.power ?? 0)} W? mass ${Math.round(tcar.spec.mass ?? 0)} kg | 40 mph after ${a.s40?.toFixed(0)} m, 0-60 mph ${a.s60?.toFixed(1)} s | ` +
      `adv1 line ${r.lineMph.toFixed(0)} mph, stop from there on the puddle ${r.stopM.toFixed(0)} m${drift}`);
  }
}
