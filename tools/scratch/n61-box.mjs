// n61-box.mjs - LESSON 2: how much room the AE86's handbrake turn takes against the box (lessonlay BOX_LAY):
// the car's path from the pull to the nose facing out, left and right, at the pull speeds a person has.
//   ADVLICENCE=1 ADVLESSONS2=1 node tools/scratch/n61-box.mjs
import * as L from '../../src/lab.ts';
const { step, reset, PHYSICS_STEP_SECONDS: dt } = await import('../../src/vehicle.ts');
const { SURFACES } = await import('../../src/world/surfaces.ts');
const { gameCar } = await import('./advancedcond.mjs');
const { LENT_BUILD } = await import('../../src/missions/advancedata.ts');
const lay = await import('../../src/missions/lessonlay.ts');
const B = lay.BOX_LAY, MPH = 0.44704;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
// the turn: speed v at the pull (heading east), steer to a side with the handbrake 0.5 s, lock held 1.2 s,
// then let go, gas, and steer the other way to catch it; record the path until the nose points west
for (const v of [8, 10, 11.2, 12.5]) for (const side of [-1, 1]) {
  const build = LENT_BUILD.adv2, car = gameCar('truenoh-ae86', build.levels, build.tyre);
  reset(car, 0, 0, 0); car.surface = SURFACES.tarmac; car.vx = v; car.vy = 0; car.gear = 3; car.rpm = 4500;
  let t = 0, minX = 0, maxX = 0, minY = 0, maxY = 0, turned = null;
  while (t < 5) {
    const hb = t < 0.5 ? 1 : 0, steer = t < 1.4 ? side : clamp(-Math.atan2(car.vy, Math.abs(car.vx) + 0.5) * 2, -1, 1);
    step(car, { steer, throttle: t > 0.2 ? 1 : 0, brake: 0, handbrake: hb }, dt); t += dt;
    minX = Math.min(minX, car.x); maxX = Math.max(maxX, car.x); minY = Math.min(minY, car.y); maxY = Math.max(maxY, car.y);
    const facingWest = Math.cos(car.heading) < -0.7;
    if (!turned && facingWest) turned = { t, x: car.x, y: car.y };
    if (turned && t > turned.t + 0.8) break;
  }
  console.log(`v ${v} m/s (${(v / MPH).toFixed(0)} mph) ${side < 0 ? 'left' : 'right'}: nose west at ${turned ? turned.t.toFixed(1) + ' s, ' + turned.x.toFixed(0) + ' m on, ' + turned.y.toFixed(0) + ' m to the side' : 'not round'}; whole path x ${minX.toFixed(0)}..${maxX.toFixed(0)} y ${minY.toFixed(0)}..${maxY.toFixed(0)}`);
}
console.log('BOX_LAY', JSON.stringify(B), 'gate', 2 * B.gateHalfM, 'm wide; box', B.backX - B.gateX, 'm deep,', 2 * B.halfM, 'm wide');
