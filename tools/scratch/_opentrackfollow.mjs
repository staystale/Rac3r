// _opentrackfollow.mjs - a chaser AI behind a lead held to 80 % of its own target speed, node only:
// the gap between them over time, and why the chaser is held. FOLLOW=0.5 gives the chaser an open
// track headway (s).   node tools/scratch/_opentrackfollow.mjs [level] [car] [FOLLOW]
import { makeCar, step, reset, PHYSICS_STEP_SECONDS } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import { aiTraits } from '../../src/ai/traits.ts';
import { createAIDriver } from '../../src/ai/circuit.ts';
const [lv = 'thruston', carId = 'porch-911-992'] = process.argv.slice(2);
const follow = +(process.env.FOLLOW || 0);
L.setLevel(lv); L.clearWear();
const sub = L.LEVEL.subtrack, total = sub.totalDist;
function make(index, back) {
  const car = makeCar(carId); car.spec = { ...car.spec, id: carId + '#' + (index + 1) };
  const p = L.onTrack(sub, 100 - back, 0, {}); reset(car, p.x, p.y, p.rot);
  const traits = aiTraits(1, index, 2, 7); if (index === 1 && follow) traits.followGap = follow;
  return { car, drv: createAIDriver(L.LEVEL, traits) };
}
const lead = make(0, 0), chase = make(1, 40);
let t = 0, touches = 0, was = false, minGap = 1e9;
while (t < 150) {
  for (const [me, other, isLead] of [[lead, chase, true], [chase, lead, false]]) {
    L.barrierClamp(me.car); L.solidClamp(me.car); L.applyGround(me.car, PHYSICS_STEP_SECONDS);
    const want = me.drv.drive(me.car, PHYSICS_STEP_SECONDS, { cars: [other.car], lap: 1, laps: 99 });
    if (isLead && Math.hypot(me.car.vx, me.car.vy) > 0.8 * me.drv.state.vT) { want.throttle = 0; want.brake = Math.max(want.brake || 0, 0.15); }
    step(me.car, want, PHYSICS_STEP_SECONDS);
  }
  t += PHYSICS_STEP_SECONDS;
  const dx = lead.car.x - chase.car.x, dy = lead.car.y - chase.car.y, gap = Math.hypot(dx, dy);
  if (t > 15) minGap = Math.min(minGap, gap);
  if (Math.abs(t % (process.env.EVERY ? +process.env.EVERY : 10)) < PHYSICS_STEP_SECONDS && t > (+process.env.FROM || 0) && t < (+process.env.TO || 1e9)) console.log(t.toFixed(0), 'gap', gap.toFixed(1), 'lead v', Math.hypot(lead.car.vx, lead.car.vy).toFixed(1), 'chase v', Math.hypot(chase.car.vx, chase.car.vy).toFixed(1), 'follow', chase.drv.state.follow, chase.drv.state.followWhy);
}
console.log('min centre gap after 15 s', minGap.toFixed(1), 'FOLLOW', follow);
