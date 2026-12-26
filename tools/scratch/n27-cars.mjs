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
// how easily the car breaks loose and is caught on the pan (adv1): at 8 m/s on the puddle, a turn in
// (0.35 lock for 0.5 s) with a throttle stab of the given size for 0.5 s, then the catch (the front
// wheels pointed where the car goes, a little throttle): the peak slide angle, the seconds from the
// stab to being back under 6 deg, and the metres the car travels meanwhile
function slideTest(id, build, stab) {
  const car = make(id, build); reset(car, 0, 0, 0); car.surface = PUD;
  car.vx = 8; car.vy = 0; car.gear = 2; car.rpm = 4000;
  const lock = car.spec.steerMax || 0.56;
  let t = 0, peak = 0, caughtAt = null, run = 0;
  for (; t < 6; t += dt) {
    const co = Math.cos(car.heading), si = Math.sin(car.heading), vLong = car.vx * co + car.vy * si, vLat = -car.vx * si + car.vy * co;
    const front = Math.atan2(vLat + car.yawRate * car.spec.lf, Math.max(1, vLong)), beta = Math.atan2(vLat, Math.max(1, vLong));
    const inp = t < 0.5 ? { steer: 0.35, throttle: 0.3 } : t < 1 ? { steer: 0.35, throttle: stab }
      : { steer: clamp((front + 0.1 * beta) / lock, -1, 1), throttle: 0.15 };
    step(car, { steer: inp.steer, throttle: inp.throttle, brake: 0, handbrake: 0 }, dt);
    const slip = Math.abs(beta) * 57.3; peak = Math.max(peak, slip);
    if (peak > 15 && t > 1) { run = slip < 6 ? run + dt : 0; if (caughtAt === null && run > 0.3) caughtAt = t - 1; }
  }
  return `stab ${stab}: peak slide ${peak.toFixed(0)} deg, caught in ${caughtAt === null ? 'never' : caughtAt.toFixed(1) + ' s'}, travels ${Math.hypot(car.x, car.y).toFixed(0)} m`;
}
for (const [label, b] of [['stock', null], ['upgraded, its own tyre', { levels: LENT_BUILD.adv1.levels }], ['upgraded, drift tyre', LENT_BUILD.adv1]]) {
  console.log('adv1 slide test, AE86 ' + label + ' (tyre worn: ' + (make('truenoh-ae86', b).spec.tyre?.id ?? 'its own') + '): ' + [0.4, 0.6, 0.8, 1].map((stab) => slideTest('truenoh-ae86', b, stab)).join(' | '));
}
for (const [lesson, build] of Object.entries(LENT_BUILD)) {
  if (lesson === 'adv2') continue;
  const car = ADV_MISSIONS.find((one) => one.id === lesson).car;
  for (const [label, b] of [['stock', null], ['upgraded', build]]) {
    const tcar = make(car, b);
    const a = accel(car, b), r = lineAndStop(car, b);
    const drift = car === 'drift-s13' ? ' | adv3 held (5 runs, best chain s): ' + chains(car, b).join(', ') : '';
    console.log(`${lesson} ${car} ${label}: peak torque ${Math.round(Math.max(...tcar.spec.curve.map((row) => row[1])) * (tcar.mods.power ?? 1))} N.m, grip x${(tcar.mods.gripLat ?? 1).toFixed(2)}, lock ${(tcar.spec.steerMax ?? 0).toFixed(2)} rad, mass ${Math.round(tcar.spec.mass ?? 0)} kg | 40 mph after ${a.s40?.toFixed(0)} m, 0-60 mph ${a.s60?.toFixed(1)} s | ` +
      `adv1 line ${r.lineMph.toFixed(0)} mph, stop from there on the puddle ${r.stopM.toFixed(0)} m${drift}`);
  }
}
