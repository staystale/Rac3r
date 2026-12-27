// n61-dodge.mjs - LESSON 1 (?lessonpath): the lateral room the AE86 (engine 10, drift tyre, the lent build)
// needs to go round a cone cluster after the white line, on the real surfaces: dry tarmac to the line,
// the puddle after. Speed at the line flat out from the start; the sideways distance reached by the
// cluster's distance, with and without brake, steering at once or after a pause.
//   ADVLICENCE=1 ADVLESSONS2=1 node tools/scratch/n61-dodge.mjs
import * as L from '../../src/lab.ts';
const { step, reset, PHYSICS_STEP_SECONDS: dt } = await import('../../src/vehicle.ts');
const { SURFACES } = await import('../../src/world/surfaces.ts');
const { puddleSurface } = await import('../../src/world/wet.ts');
const { gameCar } = await import('./advancedcond.mjs');
const { LENT_BUILD } = await import('../../src/missions/advancedata.ts');
const MPH = 0.44704, LINE_Y = 58, START_Y = 15, PUD = puddleSurface(SURFACES.tarmac);
const build = LENT_BUILD.adv1;
/** The car at the line (front axle over it) at about this speed (mph; 0 = flat out). */
function atLine(mph) {
  const car = gameCar('truenoh-ae86', build.levels, build.tyre); reset(car, -100, START_Y, Math.PI / 2);
  car.surface = SURFACES.tarmac;
  let guard = 0;
  while (guard++ < 40 / dt) {
    const v = Math.hypot(car.vx, car.vy) / MPH, frontY = car.y + car.spec.lf;
    if (frontY >= LINE_Y) break;
    step(car, { steer: 0, throttle: mph && v > mph ? 0.25 : 1, brake: 0, handbrake: 0 }, dt);
  }
  car.surface = PUD;
  return car;
}
const rows = [];
for (const mph of [35, 37, 0]) {
  for (const [brake, pause] of [[0, 0], [0, 0.4], [0.2, 0], [0.35, 0], [0.5, 0], [0.2, 0.4]]) {
    for (const steer of [0.5]) {
      const car = atLine(mph), v0 = Math.hypot(car.vx, car.vy) / MPH, y0 = car.y;
      let t = 0, maxLat = 0, latAtCluster = null, lat30 = null, lat36 = null, vAt24 = 0;
      while (t < 8 && car.y - y0 < 40) {
        const swerving = t >= pause && t < pause + 0.9, back = t >= pause + 0.9 && t < pause + 1.5;
        const input = { steer: swerving ? steer : back ? -steer * 0.8 : 0, throttle: 0, brake, handbrake: 0 };
        step(car, input, dt); t += dt;
        maxLat = Math.max(maxLat, Math.abs(car.x + 100));
        if (latAtCluster === null && car.y - y0 >= 24) { latAtCluster = Math.abs(car.x + 100); vAt24 = Math.hypot(car.vx, car.vy) / MPH; }
        if (lat30 === null && car.y - y0 >= 30) lat30 = Math.abs(car.x + 100);
        if (lat36 === null && car.y - y0 >= 36) lat36 = Math.abs(car.x + 100);
      }
      rows.push({ mph: mph || 'flat', v0: +v0.toFixed(1), brake, pause, steer, latAt24m: latAtCluster === null ? 'stopped' : +latAtCluster.toFixed(2), vAt24: +vAt24.toFixed(0), latAt30m: lat30 === null ? '-' : +lat30.toFixed(2), latAt36m: lat36 === null ? '-' : +lat36.toFixed(2), maxLat: +maxLat.toFixed(2) });
    }
  }
}
console.table(rows);
