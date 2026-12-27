// n67-runup.mjs - LESSON 2: the speed a first-timer has at the gate and at the pull from a standing start in the lane,
// at full throttle, 0.7 and 0.5 (ordinary): m from the start to 20 mph.
import * as L from '../../src/lab.ts';
const { step, reset, PHYSICS_STEP_SECONDS: dt } = await import('../../src/vehicle.ts');
const { SURFACES } = await import('../../src/world/surfaces.ts');
const { gameCar } = await import('./advancedcond.mjs');
const { LENT_BUILD } = await import('../../src/missions/advancedata.ts');
const Z = (await import('../../src/missions/lessonlay2.ts')).LANE_LAY;
for (const throttle of [1, 0.7, 0.5]) {
  const b = LENT_BUILD.adv2, car = gameCar('truenoh-ae86', b.levels, b.tyre); reset(car, Z.x, Z.startY, Math.PI / 2); car.surface = SURFACES.tarmac;
  const at = {}; let t = 0, to20 = null;
  while (t < 8) { step(car, { steer: 0, throttle, brake: 0, handbrake: 0 }, dt); t += dt;
    const v = Math.hypot(car.vx, car.vy) / 0.44704, d = car.y - Z.startY;
    if (to20 === null && v >= 20) to20 = d;
    for (const m of [8, 14, 20]) if (at[m] === undefined && d >= m) at[m] = v; }
  console.log('throttle', throttle, 'mph at 8 m (the gate):', at[8]?.toFixed(0), 'at 14 m (the pull):', at[14]?.toFixed(0), 'at 20 m:', at[20]?.toFixed(0), '| 20 mph after', to20?.toFixed(0), 'm');
}
