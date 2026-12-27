// _laneup.mjs - LESSON 2, THE RUN UP: the speed the lent AE86 has at the pull, by throttle.
//   run with the link's switches as env, in capitals
import '../../src/lab.ts';
const { step, reset, PHYSICS_STEP_SECONDS } = await import('../../src/vehicle.ts');
const { SURFACES } = await import('../../src/world/surfaces.ts');
const { gameCar } = await import('./advancedcond.mjs');
const { LENT_BUILD } = await import('../../src/missions/advancedata.ts');
const { LANE_LAY } = await import('../../src/missions/lessonlay2.ts');
for (const runM of [16, LANE_LAY.pullY - LANE_LAY.startY]) for (const throttle of [0.5, 0.75, 1]) {
  const car = gameCar('truenoh-ae86', LENT_BUILD.adv2.levels, LENT_BUILD.adv2.tyre);
  reset(car, 0, 0, Math.PI / 2);
  car.surface = SURFACES.tarmac;
  let secs = 0;
  while (car.y < runM && secs < 20) {
    step(car, { steer: 0, throttle, brake: 0, handbrake: 0 }, PHYSICS_STEP_SECONDS);
    secs += PHYSICS_STEP_SECONDS;
  }
  console.log(`run ${runM} m, throttle ${throttle}: ${(Math.hypot(car.vx, car.vy) * 2.237).toFixed(0)}`
    + ` mph after ${secs.toFixed(1)} s`);
}
