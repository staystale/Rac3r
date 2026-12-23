// _gm4slide.mjs - a traffic car that loses grip IN VIEW: is it put back into its lane straight?
// A scripted player (PLAYER_KMH, default 60, placed each step) with the motorway's traffic; after a
// warm-up one car of your way 18-40 m ahead (real physics, near you) is kicked into a slide (its nose swung KICK rad, a
// yaw rate) and pulls away at about 100 km/h, out past the 45 m that keeps a car real physics:
// over the next 10 s its heading error to the road, the biggest one-step jump of its
// heading and its place, whether it is real physics or carried, and when it is back in its lane.
// KICK=0.9 node tools/scratch/_gm4slide.mjs
import { makeCar, PHYSICS_STEP_SECONDS as DT } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import * as H from '../../src/highway.ts';
import { createTraffic } from '../../src/traffic.ts';

H.addHighwayLevel();
const KICK = +(process.env.KICK || 0.9), YAW = +(process.env.YAW || 2.5);
let seed = 4242, bad = 0;
const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
const level = H.createHighway(4242, 'motorway');
level.id = 'tf-slide'; L.LEVELS.push(level); L.setLevel(level.id);
const geo = H.laneGeo(level._cfg), me = makeCar('saloon-rwd'), traffic = createTraffic({ rnd });
let playerS = H.roadFrame(level, level.spawn.x, level.spawn.y, null).s;
const speed = +(process.env.PLAYER_KMH || 60) / 3.6, place = () => {
  const pose = H.roadPose(level, playerS, geo.centres[0]);
  Object.assign(me, { x: pose.x, y: pose.y, heading: pose.h, vx: Math.cos(pose.h) * speed,
    vy: Math.sin(pose.h) * speed });
};
place(); H.stepHighway(level, me); traffic.reset(level, 0.7);
const view = (x, y, s) => s - playerS > -35 && s - playerS < 100;
const tick = () => { playerS += speed * DT; place(); H.stepHighway(level, me);
  traffic.step(DT, { player: me, others: [], visible: view }); };
for (let step = 0; step < 6 / DT; step++) tick();
const pick = () => traffic.list.find((each) => !each.parked && (each.dir ?? 1) > 0 && !each.police
  && !each.rig && each.s - playerS > 25 && each.s - playerS < 38 && each.phys);
let slot = pick();
for (let step = 0; !slot && step < 120 / DT; step++) { tick(); slot = pick(); }
if (!slot) { console.log('FAIL no car 18-40 m ahead'); process.exit(1); }
const road = (car) => H.roadPose(level, slot.s, slot.off).h;
const wrap = (angle) => Math.atan2(Math.sin(angle), Math.cos(angle));
slot.car.heading += KICK; slot.car.yawRate = YAW;
let last = { heading: slot.car.heading, x: slot.car.x, y: slot.car.y }, worstTurn = 0, worstJump = 0;
let lastPhys = slot.phys, flipAt = null, settledAt = null, seenWorst = 0;
for (let step = 0; step < 10 / DT; step++) {
  tick();
  const car = slot.car, time = step * DT;
  const turn = Math.abs(wrap(car.heading - last.heading)),
    jump = Math.hypot(car.x - last.x, car.y - last.y) - Math.hypot(car.vx, car.vy) * DT;
  const error = Math.abs(wrap(car.heading - road()));
  const inView = slot.s - playerS > -35 && slot.s - playerS < 100;
  if (Math.abs(jump) > 1 && process.env.JUMPS) console.log(`jump ${jump.toFixed(2)} m at ${time.toFixed(2)} s phys ${slot.phys} off ${slot.off.toFixed(1)} kOff ${slot.kOff} speed ${(Math.hypot(car.vx, car.vy)*3.6).toFixed(0)} wasPhys ${lastPhys}`);
  if (inView) { worstTurn = Math.max(worstTurn, turn); worstJump = Math.max(worstJump, Math.abs(jump)); }
  seenWorst = Math.max(seenWorst, error);
  if (lastPhys && !slot.phys && flipAt === null) {
    flipAt = time; console.log(`carried again at ${time.toFixed(2)} s: heading error ${(error * 57.3).toFixed(0)} deg, in view ${inView}, one-step heading change ${(turn * 57.3).toFixed(0)} deg`);
  }
  if (settledAt === null && time > 0.3 && error < 0.05 && Math.abs(car.yawRate) < 0.1) settledAt = time;
  lastPhys = slot.phys; last = { heading: car.heading, x: car.x, y: car.y };
  if (step % Math.round(1 / DT) === 0) console.log(`t ${time.toFixed(0)} s: heading error ${(error * 57.3).toFixed(0)} deg, yaw ${car.yawRate.toFixed(2)}, speed ${(Math.hypot(car.vx, car.vy) * 3.6).toFixed(0)} km/h, phys ${slot.phys}, ahead ${(slot.s - playerS).toFixed(0)} m, wreck ${slot.wreck}`);
}
console.log(`RESULT kick ${KICK} rad: in view the biggest one-step heading change ${(worstTurn * 57.3).toFixed(1)} deg, biggest one-step jump of place ${worstJump.toFixed(2)} m, worst heading error ${(seenWorst * 57.3).toFixed(0)} deg, carried again at ${flipAt === null ? 'never' : flipAt.toFixed(2) + ' s'}, settled at ${settledAt === null ? 'never' : settledAt.toFixed(2) + ' s'}`);
process.exit(0);
