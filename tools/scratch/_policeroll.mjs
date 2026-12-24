// _policeroll.mjs - ONE STAR, ONE ROLL: a star held for 10 s (an escape's length), how often a police
// car is sent from behind, by scenery (the road's theme), against the scenery's share. N=300
import { makeCar, PHYSICS_STEP_SECONDS as DT } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import * as H from '../../src/highway.ts';
import { createTraffic } from '../../src/traffic.ts';
import { createHeat } from '../../src/ai/policeHeat.ts';
H.addHighwayLevel();
const COUNT = +(process.env.N || 300);
let roll = 99; const rnd = () => ((roll = (Math.imul(roll, 1664525) + 1013904223) >>> 0) / 4294967296);
for (const theme of ['countryside', 'canyon', 'city']) {
  const lv = H.createHighway(4242, 'motorway'); lv.id = 'pr-' + theme; L.LEVELS.push(lv); L.setLevel(lv.id);
  lv._cfg = { ...lv._cfg, theme };
  const me = makeCar('saloon-rwd'); let road = H.roadFrame(lv, lv.spawn.x, lv.spawn.y, null).s + 300;
  let sent = 0;
  for (let run = 0; run < COUNT; run++) {
    const tr = createTraffic({ rnd });
    const pose = H.roadPose(lv, road, H.laneGeo(lv._cfg).centres[0]);
    Object.assign(me, { x: pose.x, y: pose.y, heading: pose.h, vx: Math.cos(pose.h) * 25, vy: Math.sin(pose.h) * 25 });
    H.stepHighway(lv, me); tr.reset(lv, 0.5);
    for (const slot of tr.list) slot.police = null;
    const orders = tr.police(), heat = createHeat(); heat.stars = 1; orders.heats.set(me, heat);
    orders.stars = orders.owed = 1; orders.nextPlaceS = Infinity;
    for (let time = 0; time < 10; time += DT) {
      orders.suspects.length = 0; orders.suspects.push({ car: me, s: road, stars: 1, isYou: true });
      tr.step(DT, { player: me, others: [] });
      if (orders.sent) break;
    }
    sent += orders.sent > 0;
  }
  console.log(`${theme}: a car sent for ${(sent / COUNT * 100).toFixed(0)} % of stars`);
}
