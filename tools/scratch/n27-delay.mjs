// n27-delay.mjs - CAN THE DRIFT LESSON BE PASSED BY A DRIVER WITH A PERSON'S 0.2 S DELAY? The slide
// controller worked out every physics step but its answer reaching the car 0.2 s late, round the ring
// on the game's physics with the reader as it stands (chain 3 s, orbit 300 deg), the least slide speed
// at 30, 35 and 40 km/h, and four cars of the kind the lesson lends. Prints how near a miss is: the
// best chain held. node tools/scratch/n27-delay.mjs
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
function run(carId, driver, mps) {
  NUM.L3_MPS = mps;
  const car = gameCar(carId); fitDriftBuild(car, carId);
  reset(car, R.x + R.R, R.y, Math.PI / 2); car.surface = SURFACES.tarmac;
  const state = newLessonTwo('adv3'), memo = {}; let t = 0;
  while (t < 100 && !state.done && !state.fail) {
    const inp = driver(car, t, memo, state);
    step(car, { steer: clamp(inp.steer ?? 0, -1, 1), throttle: inp.throttle ?? 0, brake: inp.brake ?? 0, handbrake: inp.handbrake ?? 0 }, dt);
    t += dt;
    stepLessonTwo(state, { dt, x: car.x, y: car.y, heading: car.heading, vx: car.vx, vy: car.vy, yawRate: car.yawRate,
      throttle: inp.throttle ?? 0, brake: inp.brake ?? 0, handbrake: 0, carLenM: car.spec.len, lightsOn: true, isDark: false, knocked: [] });
  }
  return `${state.done ? 'TICK' : state.fail ? 'NO TICK ' + state.fail.key : 'NOT ENDED'} best chain ${(state.mem.best ?? 0).toFixed(1)} s, orbit ${Math.round((state.mem.orbit ?? 0) * 57.3)} deg`;
}
for (const carId of ['drift-s13', 'sylvya-s15', 'sylvya-s14', 'toyoter-gt86']) {
  for (const kmh of [30, 35, 40]) {
    for (const [v, aim] of [[12, 0.45], [13, 0.45], [11, 0.3]]) {
      const delay = drivers.delayedOf(drivers.ringDriver(v, aim), 0.2);
      console.log(`${carId} least slide speed ${kmh} km/h, V ${v} aim ${aim}, delay 0.2 s: ${run(carId, delay, kmh / 3.6)}`);
    }
  }
}
