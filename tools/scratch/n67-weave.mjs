// n67-weave.mjs - LESSON 1, THE WEAVE: how far after the cluster the AE86 (lent build, the puddle) can be back on the
// middle at 35 to 39 mph, steering a person's way (a pure pursuit on a smooth out-and-back line), with and without a dab of
// brake: the worst miss of that line, and the speed left. Sets where the two side groups and the gap go.
//   ADVLICENCE=1 ADVLESSONS2=1 node tools/scratch/n67-weave.mjs
import * as L from '../../src/lab.ts';
const { step, reset, PHYSICS_STEP_SECONDS: dt } = await import('../../src/vehicle.ts');
const { SURFACES } = await import('../../src/world/surfaces.ts');
const { puddleSurface } = await import('../../src/world/wet.ts');
const { gameCar } = await import('./advancedcond.mjs');
const { LENT_BUILD } = await import('../../src/missions/advancedata.ts');
const MPH = 0.44704, LINE_Y = 58, PUD = puddleSurface(SURFACES.tarmac), CLUSTER_Y = 88;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const wrapPi = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const build = LENT_BUILD.adv1;
function run(mphAtLine, outM, backAt, dab, lookM) {
  const car = gameCar('truenoh-ae86', build.levels, build.tyre); reset(car, -100, 15, Math.PI / 2); car.surface = SURFACES.tarmac;
  while (car.y + car.spec.lf < LINE_Y) {
    const v = Math.hypot(car.vx, car.vy) / MPH;
    step(car, { steer: 0, throttle: mphAtLine && v > mphAtLine ? 0.25 : 1, brake: 0, handbrake: 0 }, dt);
  }
  car.surface = PUD;
  const t0 = 0; let t = 0, worst = 0, maxSide = 0, atEnd = null;
  const target = (y) => (y < CLUSTER_Y ? outM * Math.min(1, Math.max(0, (y - LINE_Y) / (CLUSTER_Y - LINE_Y))) : outM * Math.max(0, 1 - (y - CLUSTER_Y) / (backAt - CLUSTER_Y)));
  while (t < 8 && car.y < 125) {
    const wantX = -100 + target(car.y + lookM), want = Math.atan2(lookM, wantX - car.x);
    step(car, { steer: clamp(wrapPi(want - car.heading) * 2.5, -1, 1), throttle: 0, brake: dab && t < 0.4 ? 0.35 : 0, handbrake: 0 }, dt); t += dt;
    if (car.y > LINE_Y + 2) worst = Math.max(worst, Math.abs((car.x + 100) - target(car.y)));
    maxSide = Math.max(maxSide, Math.abs(car.x + 100));
    if (atEnd === null && car.y >= 118) atEnd = [Math.hypot(car.vx, car.vy) / MPH, car.x + 100];
  }
  return { worst: +worst.toFixed(2), maxSide: +maxSide.toFixed(1), mphAtY118: atEnd ? +atEnd[0].toFixed(0) : '-', xAt118: atEnd ? +atEnd[1].toFixed(2) : '-' };
}
const rows = [];
for (const mph of [35, 39]) for (const outM of [2.5, 3]) for (const backAt of [106, 110, 114, 118]) for (const dab of [false, true]) {
  rows.push({ mph, outM, cluster88_backAt: backAt, dab, ...run(mph, outM, backAt, dab, 8) });
}
console.table(rows);
