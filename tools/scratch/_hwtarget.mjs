// _hwtarget.mjs - how long the AI bot takes to drive a solo highway run: from the green to the
// finish line, through traffic, as the game's flow times it (ai/hwFlow.ts atFinish).
// One run:   node tools/scratch/_hwtarget.mjs run <km> <traffic> <road> <style> <seed> <diff>
// The matrix: node tools/scratch/_hwtarget.mjs matrix roads|rest
import { execFileSync } from 'node:child_process';
import { makeCar, step, reset, PHYSICS_STEP_SECONDS } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import * as H from '../../src/highway.ts';
import { createTraffic } from '../../src/traffic.ts';
import { carContacts, carContact } from '../../src/contact.ts';
import { hit } from '../../src/damage.ts';
import { aiTraits } from '../../src/ai/traits.ts';
import { createAIDriver } from '../../src/ai/circuit.ts';
import { trafficStyleOf } from '../../src/ai/trafficStyle.ts';
import { createHwFlow, hwFrames, hwGrid, HW_GREEN } from '../../src/highwayrace.ts';

const ROLL_MPS = 16;
const [mode, ...args] = process.argv.slice(2);

/** Drives one run; prints one RESULT line. */
function driveOne(km, density, road, styleNames, seed, diff) {
  H.addHighwayLevel();
  let state = 777 + seed;
  const random = () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296);
  const level = H.createHighway(seed, road);
  level.id = 'hr';
  L.LEVELS.push(level);
  L.setLevel(level.id);
  const car = makeCar('saloon-rwd');
  car.num = 1;
  car.absOn = car.tcsOn = true;
  const grid = hwGrid(level, 0);
  reset(car, grid.x, grid.y, grid.h);
  const driver = createAIDriver(level, aiTraits(diff, 0, 1, 99));
  H.stepHighway(level, car);
  const traffic = createTraffic({ rnd: random });
  traffic.reset(level, density, trafficStyleOf(styleNames));
  const flow = createHwFlow({ lv: level, cars: [{ car, player: true }],
    visible: () => true, finish: { m: km * 1000 } });
  let time = 0, wrecked = false;
  const limit = km * 1000 / 15 + 60;
  while (time < limit && flow.state !== 'done') {
    hwFrames(level, [car, ...traffic.cars]);
    const green = time >= HW_GREEN;
    let wheel = driver.drive(car, PHYSICS_STEP_SECONDS, { cars: traffic.ourSide, hold: !green });
    if (!green) {
      const speed = Math.hypot(car.vx, car.vy);
      wheel = { ...wheel, throttle: speed > ROLL_MPS ? 0 : Math.min(wheel.throttle, 0.55),
        brake: Math.max(wheel.brake, speed > ROLL_MPS + 2 ? 0.25 : 0) };
    }
    const vx = car.vx, vy = car.vy;
    L.barrierClamp(car);
    L.solidClamp(car);
    hit(car, vx, vy);
    L.applyGround(car, PHYSICS_STEP_SECONDS);
    step(car, wheel, PHYSICS_STEP_SECONDS);
    H.stepHighway(level, car);
    traffic.step(PHYSICS_STEP_SECONDS, { player: car, others: [],
      visible: () => true });
    const all = [car, ...traffic.cars], before = all.map((each) => [each.vx, each.vy]);
    for (let other = 1; other < all.length; other++) carContact(car, all[other]);
    all.forEach((each, index) => hit(each, before[index][0], before[index][1]));
    if (green) flow.step(PHYSICS_STEP_SECONDS);
    time += PHYSICS_STEP_SECONDS;
  }
  const row = flow.results?.find((each) => each.player);
  const seconds = row?.done ?? null;
  wrecked = !seconds;
  console.log('RESULT ' + JSON.stringify({ km, density, road, styleNames, seed, diff,
    seconds: seconds && +seconds.toFixed(1),
    kmh: seconds && +(km * 3600 / seconds).toFixed(1), wrecked }));
}

if (mode === 'run') {
  driveOne(+args[0], +args[1], args[2], args[3] === '-' ? '' : args[3], +args[4], +args[5]);
  process.exit(0);
}

// the matrix: each run in its own process
const self = new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const runs = [];
const isRoads = args[0] === 'roads';
for (const road of isRoads ? ['motorway', 'interstate', 'dual', 'walled', 'twisty'] : []) {
  for (const density of [0.3, 0.7, 1.1, 1.5]) runs.push([5, density, road, '-', 4242, 2]);
}
for (const km of isRoads ? [] :  [1, 2, 10, 20]) runs.push([km, 0.7, 'motorway', '-', 4242, 2]);
for (const style of isRoads ? [] : ['Dslow', 'Dfast', 'Dsudden', 'Mrig', 'Mvan+Ddrift']) {
  runs.push([5, 0.9, 'motorway', style, 4242, 2]);
}
for (const diff of isRoads ? [] : [0, 4]) runs.push([5, 0.7, 'motorway', '-', 4242, diff]);
for (const seed of isRoads ? [] : [1, 2]) runs.push([5, 0.7, 'motorway', '-', seed, 2]);
for (const spec of runs) {
  try {
    const out = execFileSync(process.execPath, [self, 'run',
      ...spec.map(String)], { encoding: 'utf8', timeout: 240000 });
    console.log(out.split('\n').filter((line) => line.startsWith('RESULT')).join('\n'));
  } catch (error) {
    console.log('RUN FAILED ' + spec.join(' ') + ' ' + String(error).slice(0, 120));
  }
}
process.exit(0);
