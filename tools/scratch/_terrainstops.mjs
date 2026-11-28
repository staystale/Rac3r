// _terrainstops.mjs - MEASURE ONLY (the owner 11-23: "is the terrain part of the cause of the random
// stops?"). A field of AI cars races the way tools/scratch/_fieldcones.mjs runs them (clampWorld -
// the steep ground's face and landing too - the ground, the driver, the car, contacts, the wake).
// A SLOWDOWN is a car on the road losing SLOW_SHARE of its speed (from over 15 m/s) within 1.5 s
// with no car touching it, on a straight (no corner within 60 m either way). Each is put down to:
//   AI      the driver braked (> 0.15) or lifted (throttle < 0.3) over half the window - FOLLOW
//           (held to a car ahead), or PLAN (its own speed plan dropped)
//   AIR     on the wheels' loads: in the air (car.air) some of the window
//   KNOCK   a one-step speed loss over 1.5 m/s with no car touching (a wall, the steep face)
//   GROUND  none of these: throttle on, on the ground (a climb, a surface's drag)
// and the terrain where it began is read: the height, the grade along the car (%), the crest /
// dip (the height's second difference over +-6 m along the heading: < 0 a crest), the surface.
// Then the same terrain over all the driving, so a cause that lines up with the terrain shows as
// an excess over the share of the driving there.
// node tools/scratch/_terrainstops.mjs [level] [car] [ai] [seconds]   (seeded: RANDOM_SEED with
// node --import ./tools/scratch/_seedrandom.mjs)
import { makeCar, step, reset, PHYSICS_STEP_SECONDS } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import { carContacts } from '../../src/contact.ts';
import { wakeStep } from '../../src/physics/wake.ts';
import { hit, hitRoll, applyBurst, stepDamage, tooInjured, repair } from '../../src/damage.ts';
import { tripCheck, rolling, stepRoll } from '../../src/roll.ts';
import { stepTipping } from '../../src/physics/tip.ts';
import { applyGround } from '../../src/world/wear.ts';
import { clampWorld } from '../../src/world/crossings.ts';
import { heightAt } from '../../src/world/terrain.ts';
import { createAIDriver } from '../../src/ai/circuit.ts';
import { aiTraits } from '../../src/ai/traits.ts';

const [levelId = 'knobhill', carId = 'hatch-rwd', aiArg = '11', secondsArg = '300'] =
  process.argv.slice(2);
const DT = PHYSICS_STEP_SECONDS, COUNT = +aiArg + 1, RUN_S = +secondsArg;
const SLOW_SHARE = +(process.env.SLOW_SHARE || 0.3), WINDOW_S = 1.5;
const WINDOW = Math.round(WINDOW_S / DT);

L.setLevel(levelId);
L.clearWear();
const sub = L.LEVEL.subtrack, total = sub.totalDist, spawn = L.LEVEL.spawn;
const lateral = Math.max(1.6, Math.min(3.2, sub.width / 2 - 1.8));
const startDist = L.querySubtrack(sub, spawn.x, spawn.y).trackDist;
const field = [];
for (let slot = 0; slot < COUNT; slot++) {
  const car = makeCar(carId);
  car.spec = { ...car.spec, id: carId + '#' + (slot + 1) };
  const dist = ((startDist - slot * 7) % total + total) % total;
  const spot = L.onTrack(sub, dist, slot % 2 ? lateral : -lateral, {});
  reset(car, spot.x, spot.y, spot.rot);
  const driver = createAIDriver(L.LEVEL, aiTraits(2, slot, COUNT, 7));
  car.mods.power *= driver.traits.power ?? 1;
  field.push({ car, driver, stuckS: 0, hist: [], cool: 0 });
}
const cars = field.map((entry) => entry.car);
// a STRAIGHT (as tools/scratch/_fieldbrake.mjs): the road's radius over 150 m from 60 m behind to
// 60 m ahead - no corner to brake for
const pointAt = (dist) => sub.pts[Math.floor((((dist % total) + total) % total) / total
  * sub.pts.length)];
function radiusAt(dist) {
  const [first, middle, last] = [pointAt(dist - 6), pointAt(dist), pointAt(dist + 6)];
  const ax = middle.x - first.x, ay = middle.y - first.y, bx = last.x - middle.x,
    by = last.y - middle.y, cross = Math.abs(ax * by - ay * bx);
  return cross < 1e-6 ? Infinity
    : Math.hypot(ax, ay) * Math.hypot(bx, by) * Math.hypot(last.x - first.x, last.y - first.y)
      / (2 * cross);
}
const straight = new Map();
function onStraight(dist) {
  const key = Math.round(dist / 5);
  if (!straight.has(key)) {
    let isStraight = true;
    for (let off = -60; off <= 60 && isStraight; off += 10) isStraight = radiusAt(dist + off) > 150;
    straight.set(key, isStraight);
  }
  return straight.get(key);
}

/** The terrain under a car: height, grade along it (%), crest / dip (m over +-6 m), surface. */
function terrainOf(car) {
  const ch = Math.cos(car.heading), sh = Math.sin(car.heading);
  const here = heightAt(car.x, car.y), ahead = heightAt(car.x + ch * 6, car.y + sh * 6),
    behind = heightAt(car.x - ch * 6, car.y - sh * 6);
  return { height: here, grade: (ahead - behind) / 12 * 100, bend: ahead + behind - 2 * here,
    surface: car.surface ? car.surface.id || car.surface.name || String(car.surface.mu) : '?' };
}
const gradeBin = (grade) => (Math.abs(grade) < 2 ? 'flat' : grade > 0 ? 'up' : 'down')
  + (Math.abs(grade) >= 6 ? '6+' : '');
const bendBin = (bend) => (bend < -0.15 ? 'crest' : bend > 0.15 ? 'dip' : 'even');
// car-seconds of driving (on the road, over 15 m/s) by terrain bin, and the slowdowns by cause
const driving = {}, events = [];
const tally = (map, key, add) => { map[key] = (map[key] || 0) + add; };

let touching = new Set();
for (let stepNo = 0, t = 0; t < RUN_S; stepNo++, t += DT) {
  for (const entry of field) {
    const car = entry.car, startVx = car.vx, startVy = car.vy;
    clampWorld(car, DT);
    hit(car, startVx, startVy);
    applyGround(car, DT);
    const want = entry.driver.drive(car, DT, () => ({ obstacles: [],
      cars: cars.filter((other) => other !== car), lap: 1, laps: 99 }));
    if (rolling(car)) stepRoll(car, DT, (kind, side, weight) => hitRoll(car, kind, side, weight));
    else {
      step(car, want, DT);
      tripCheck(car, DT);
      stepTipping(car, DT);
      applyBurst(car);
    }
    stepDamage(car, DT);
    entry.want = want;
  }
  const startVel = cars.map((car) => [car.vx, car.vy]);
  carContacts(cars);
  const nowTouch = new Set();
  cars.forEach((car, i) => {
    if (Math.hypot(car.vx - startVel[i][0], car.vy - startVel[i][1]) > 0.05) nowTouch.add(i);
    hit(car, startVel[i][0], startVel[i][1]);
  });
  touching = nowTouch;
  for (const car of cars) car.dragMul = car.wakeDown = 1;
  wakeStep(cars);
  field.forEach((entry, i) => {
    const car = entry.car, speed = Math.hypot(car.vx, car.vy), want = entry.want || {};
    const near = L.querySubtrack(sub, car.x, car.y), onRoad = near.dist <= sub.width / 2;
    const state = entry.driver.state;
    const sample = { speed, vT: state.vT, brake: want.brake || 0, throttle: want.throttle ?? 1,
      follow: !!state.follow, air: (car.air || 0) > 0, touch: touching.has(i), onRoad,
      dist: near.trackDist, terrain: null,
      pos: { x: car.x, y: car.y, heading: car.heading, surface: car.surface } };
    const hist = entry.hist;
    const prev = hist[hist.length - 1];
    sample.knock = !!prev && prev.speed - speed > 1.5 && !sample.touch;
    if (stepNo % 12 === 0) sample.terrain = terrainOf(car);
    hist.push(sample);
    if (hist.length > WINDOW + 1) hist.shift();
    if (t > 15 && onRoad && speed > 15 && sample.terrain && onStraight(near.trackDist)) {
      tally(driving, gradeBin(sample.terrain.grade), 0.1);
      tally(driving, bendBin(sample.terrain.bend), 0.1);
    }
    // a slowdown: the window's first sample fast, on the road, not planned; this one SLOW_SHARE down
    entry.cool -= DT;
    const first = hist[0];
    if (t > 15 && entry.cool <= 0 && hist.length > WINDOW && first.speed > 15 && first.onRoad
      && onStraight(first.dist) && speed < first.speed * (1 - SLOW_SHARE)
      && !hist.some((past) => past.touch)) {
      const share = (test) => hist.filter(test).length / hist.length;
      const aiShare = share((past) => past.brake > 0.15 || past.throttle < 0.3);
      const cause = aiShare > 0.5 ? (share((past) => past.follow) > 0.3 ? 'AI-FOLLOW' : 'AI-PLAN')
        : hist.some((past) => past.air) ? 'AIR' : hist.some((past) => past.knock) ? 'KNOCK'
          : 'GROUND';
      events.push({ car: i + 1, t: +t.toFixed(1), dist: Math.round(first.dist), cause,
        from: +first.speed.toFixed(1), to: +speed.toFixed(1), vT: +Math.min(99, first.vT).toFixed(1),
        brakeShare: +aiShare.toFixed(2), onRoadNow: onRoad,
        terrain: terrainOf(hist[Math.floor(hist.length / 2)].pos) });
      entry.cool = 3;
    }
    // stuck / wrecked: put back (as the bench)
    entry.stuckS = speed < 1 ? entry.stuckS + DT : 0;
    const rolledStill = car.roll && car.roll.phase !== 'rolling' && car.roll.still > 1.5;
    if (tooInjured(car) || rolledStill || entry.stuckS > 4) {
      const spot = L.findNearestSubtrackPoint(sub, car.x, car.y);
      reset(car, spot.x, spot.y, spot.heading);
      repair(car);
      entry.driver.relocate();
      entry.stuckS = 0;
      entry.hist.length = 0;
    }
  });
}
const byCause = {};
for (const event of events) tally(byCause, event.cause, 1);
const drivenS = Object.values(driving).reduce((sum, value) => sum + value, 0) / 2;
console.log(`${levelId} ${carId} x${COUNT} ${RUN_S} s: ${events.length} slowdowns (${SLOW_SHARE * 100} % `
  + `in ${WINDOW_S} s, unplanned, no contact) over ${drivenS.toFixed(0)} car-s driven fast:`,
  JSON.stringify(byCause));
const share = (key) => ((driving[key] || 0) / drivenS * 100).toFixed(0) + '%';
console.log('  DRIVING by terrain:', ['flat', 'up', 'up6+', 'down', 'down6+', 'crest', 'dip', 'even']
  .map((key) => key + ' ' + share(key)).join(', '));
for (const cause of Object.keys(byCause)) {
  const list = events.filter((event) => event.cause === cause), bins = {};
  for (const event of list) {
    tally(bins, gradeBin(event.terrain.grade), 1);
    tally(bins, bendBin(event.terrain.bend), 1);
    tally(bins, 'surface:' + event.terrain.surface, 1);
  }
  console.log(`  ${cause} ${list.length}: by terrain`, JSON.stringify(bins));
}
for (const event of events) console.log('  EVENT', JSON.stringify({ ...event,
  terrain: { h: +event.terrain.height.toFixed(1), grade: +event.terrain.grade.toFixed(1),
    bend: +event.terrain.bend.toFixed(2), surface: event.terrain.surface } }));
