// _opentrackpass.mjs - open track drivers catching and passing a slower player, node only: a lead
// held to SHARE of its own target speed, a chaser put back 50 m behind it each time it is 50 m
// past; counts touches, passes and how long the chaser waits behind.
//   node tools/scratch/_opentrackpass.mjs LEVEL CAR [SECONDS] [SHARE]
import { makeCar, step, reset, PHYSICS_STEP_SECONDS } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import { carContact } from '../../src/contact.ts';
import { aiTraits } from '../../src/ai/traits.ts';
import { tuneOf } from '../../src/ai/tune.ts';
import { createAIDriver } from '../../src/ai/circuit.ts';
const [level = 'thruston', carId = 'porch-911-992', seconds = '400', share = '0.8'] = process.argv.slice(2);
L.setLevel(level); L.clearWear();
const sub = L.LEVEL.subtrack, total = sub.totalDist, DT = PHYSICS_STEP_SECONDS;
const calm = { ...tuneOf(1), risk: 0.3, aggression: 0.1, defence: 0.1, mistakes: 0.4 };
const GAP = +(process.env.GAP ?? 0.5);
const out = { touches: 0, behind: 0, side: 0, passes: 0, waitS: 0, minGap: 99 };
for (const seed of [7, 13, 21]) {
  const cars = [0, 1].map((index) => {
    const car = makeCar(carId); car.spec = { ...car.spec, id: carId + '#' + (index + 1) };
    const at = L.onTrack(sub, 100 - index * 50, 0, {}); reset(car, at.x, at.y, at.rot);
    const traits = aiTraits(1, index, 2, seed, index ? calm : tuneOf(1));
    if (index && GAP) traits.followGap = GAP;
    return { car, drv: createAIDriver(L.LEVEL, traits) };
  });
  const [lead, chase] = cars;
  let last = -9;
  const near = (car) => { let best = 1e9, dist = 0; for (let along = 0; along < total; along += 4) {
    const point = L.onTrack(sub, along, 0, {}), gap = (point.x - car.x) ** 2 + (point.y - car.y) ** 2;
    if (gap < best) { best = gap; dist = along; } } return dist; };
  for (let tick = 0; tick * DT < +seconds; tick++) {
    const now = tick * DT;
    for (const [me, other] of [[lead, chase], [chase, lead]]) {
      L.barrierClamp(me.car); L.solidClamp(me.car); L.applyGround(me.car, DT);
      const want = me.drv.drive(me.car, DT, { cars: [other.car], lap: 1, laps: 99 });
      if (me === lead && Math.hypot(me.car.vx, me.car.vy) > +share * me.drv.state.vT) {
        want.throttle = 0; want.brake = Math.max(want.brake || 0, 0.15);
      }
      step(me.car, want, DT);
    }
    const dx = lead.car.x - chase.car.x, dy = lead.car.y - chase.car.y;
    if (Math.hypot(dx, dy) < 12 && carContact(lead.car, chase.car)) {
      if (now - last > 1) {
        const along = dx * Math.cos(lead.car.heading) + dy * Math.sin(lead.car.heading);
        out.touches++; if (along > 3) out.behind++; else out.side++;
        if (process.env.LOG) console.log(seed, now.toFixed(1), 'along', along.toFixed(1), 'across', (-dx * Math.sin(lead.car.heading) + dy * Math.cos(lead.car.heading)).toFixed(1), 'v', Math.hypot(lead.car.vx, lead.car.vy).toFixed(0), Math.hypot(chase.car.vx, chase.car.vy).toFixed(0), 'lead why', lead.drv.state.followWhy, 'dodge', lead.drv.state.dodge.toFixed(1), chase.drv.state.dodge.toFixed(1), 'at', near(lead.car), 'chase', chase.drv.state.followWhy);
      }
      last = now;
    }
    if (tick % 30 === 0) {
      let gap = near(chase.car) - near(lead.car); gap = ((gap + total * 1.5) % total) - total / 2;
      if (gap < 0 && gap > -25) out.waitS += 30 * DT;
      if (gap > 50 || gap < -250) {
        if (gap > 0) out.passes++;
        const back = L.onTrack(sub, (near(lead.car) - 50 + total) % total, 0, {});
        const pace = Math.hypot(lead.car.vx, lead.car.vy); reset(chase.car, back.x, back.y, back.rot);
        chase.car.vx = Math.cos(back.rot) * pace; chase.car.vy = Math.sin(back.rot) * pace;
        const traits = aiTraits(1, 1, 2, seed, calm); if (GAP) traits.followGap = GAP;
        chase.drv = createAIDriver(L.LEVEL, traits);
      }
    }
  }
}
console.log(level, carId, JSON.stringify(out));
