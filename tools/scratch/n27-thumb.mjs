// n27-thumb.mjs - IS THE DRIFT LESSON HOLDABLE BY A PERSON-LIKE INPUT? The slide controller's
// answer is read 8 to 10 times a second and held (steer and throttle in quarter steps), round the
// wider ring on the game's car physics, the reader run with the slide's least speed at 40 and at
// 30 km/h: the held seconds (the best chain) and how it ended. node tools/scratch/n27-thumb.mjs
import * as L from '../../src/lab.ts';
const { step, reset, PHYSICS_STEP_SECONDS: dt } = await import('../../src/vehicle.ts');
const { SURFACES } = await import('../../src/world/surfaces.ts');
const { newLessonTwo, stepLessonTwo } = await import('../../src/missions/lessons2.ts');
const { NUM } = await import('../../src/missions/advanced.ts');
const lay = await import('../../src/missions/lessonlay.ts');
const { fitDriftBuild } = await import('../../src/game/driftdeal.ts');
const { gameCar } = await import('./advancedcond.mjs');
const drivers = await import('./n27drivers.mjs');
L.setLevel('testcentre');
const R = lay.RING_LAY, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
function run(driver, mps) {
  NUM.L3_MPS = mps;
  const car = gameCar('drift-s13'); fitDriftBuild(car, 'drift-s13');
  reset(car, R.x + R.R, R.y, Math.PI / 2); car.surface = SURFACES.tarmac;
  const state = newLessonTwo('adv3'), memo = {}; let t = 0;
  while (t < 100 && !state.done && !state.fail) {
    const inp = driver(car, t, memo, state);
    step(car, { steer: clamp(inp.steer ?? 0, -1, 1), throttle: inp.throttle ?? 0, brake: inp.brake ?? 0, handbrake: inp.handbrake ?? 0 }, dt);
    t += dt;
    stepLessonTwo(state, { dt, x: car.x, y: car.y, heading: car.heading, vx: car.vx, vy: car.vy, yawRate: car.yawRate,
      throttle: inp.throttle ?? 0, brake: inp.brake ?? 0, handbrake: 0, carLenM: car.spec.len, lightsOn: true, isDark: false,
      knocked: [] });
  }
  return `${state.done ? 'TICK' : state.fail ? 'NO TICK ' + state.fail.key : 'NOT ENDED'} best chain ${(state.mem.best ?? 0).toFixed(1)} s, orbit ${Math.round((state.mem.orbit ?? 0) * 57.3)} deg`;
}
for (const hz of [0, 10, 9, 8]) for (const [v, aim] of [[12, 0.45], [13, 0.45], [12.5, 0.6]]) {
  for (const kmh of [40, 30]) {
    const base = drivers.ringDriver(v, aim);
    console.log(`${hz ? 'thumb ' + hz + ' Hz' : 'robot (every step)'} V ${v} aim ${aim}, least slide speed ${kmh} km/h: ${run(hz ? drivers.thumbOf(base, hz) : base, kmh / 3.6)}`);
  }
}
