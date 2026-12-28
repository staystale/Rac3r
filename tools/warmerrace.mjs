// warmerrace.mjs - MEASURE ONLY (?tyrewarmer): a standing-start field on a dry tarmac circuit with
// every car's tyres started at one heat (WARM = none: the day's own, as today) on a day of DAY
// degrees: the scripted player car (ai/autodrive.ts) and the AI rivals (ai/circuit.ts), full
// contact. Per car: the seconds from the green to the FIRST CORNER's exit and the seconds of LAP 1
// (the first line crossing after the start), the field's contact events and the worst a tyre had
// cooled on the grid. The first corner is the first stretch of road tighter than a radius of 120 m,
// to where it opens past 200 m (read from the track's headings).
// node tools/warmerrace.mjs [level] [car] [diff] [rivals] [seed]
//   env WARM=60 (C, or none), DAY=5 (air and track C), GRIDS=3 (s the field waits before the green)
import { makeCar, step, reset, PHYSICS_STEP_SECONDS } from '../src/vehicle.ts';
import * as L from '../src/lab.ts';
import { WEATHER } from '../src/world/weather.ts';
import { carContact } from '../src/contact.ts';
import { createAIDriver } from '../src/ai/circuit.ts';
import { aiTraits } from '../src/ai/traits.ts';
import { createAutoDriver } from '../src/ai/autodrive.ts';
import { lapReadOf } from './lib/lapread.mjs';

const [levelId = 'thruston', carId = 'hatch-rwd', diffArg = '2', countArg = '7', seedArg = '7'] =
  process.argv.slice(2);
const WARM = process.env.WARM && process.env.WARM !== 'none' ? Number(process.env.WARM) : null;
const DAY = Number(process.env.DAY ?? 18), GRID_S = Number(process.env.GRIDS ?? 4);
const COUNT = Number(countArg), SEED = Number(seedArg), STEP = PHYSICS_STEP_SECONDS;
WEATHER.tempC = DAY;
WEATHER.trackC = DAY;
L.setLevel(levelId);
L.clearWear();
const sub = L.LEVEL.subtrack, total = sub.totalDist;

/**
 * The distance along the lap where the first corner ends.
 * @returns metres from the line
 */
function firstCornerExit() {
  const turn = (dist) => {
    let delta = L.onTrack(sub, dist + 5, 0, {}).rot - L.onTrack(sub, dist - 5, 0, {}).rot;
    delta = Math.atan2(Math.sin(delta), Math.cos(delta));
    return Math.abs(delta) / 10;
  };
  let inside = false;
  for (let dist = 10; dist < total; dist += 5) {
    if (!inside && turn(dist) > 1 / 120) inside = true;
    else if (inside && turn(dist) < 1 / 200) return dist;
  }
  return total / 4;
}
const EXIT_M = firstCornerExit();

const field = [];
const youAt = Math.floor(COUNT / 2);
const start = L.querySubtrack(sub, L.LEVEL.spawn.x, L.LEVEL.spawn.y).trackDist;
for (let i = 0; i <= COUNT; i++) {
  const car = makeCar(carId);
  car.spec = { ...car.spec, id: carId + '#' + (i + 1) };
  const side = (i % 2 ? 1 : -1) * Math.max(1.6, Math.min(3.2, sub.width / 2 - 1.8));
  const place = L.onTrack(sub, ((start - i * 7) % total + total) % total, side, {});
  reset(car, place.x, place.y, place.rot);
  if (WARM !== null) car.tyreT = [WARM, WARM, WARM, WARM];
  const isYou = i === youAt;
  const driver = isYou ? createAutoDriver(sub)
    : createAIDriver(L.LEVEL, aiTraits(Number(diffArg), i, COUNT + 1, SEED));
  if (!isYou) car.mods.power *= driver.traits.power ?? 1;
  field.push({ car, driver, isYou, prog: null, lastQ: null, corner: null, lap1: null,
    coldest: Infinity });
}

let time = 0, touches = 0, wasTouch = new Set();
while (time < GRID_S + 140 && field.some((entry) => entry.lap1 === null)) {
  const green = time >= GRID_S;
  const others = field.map((entry) => entry.car);
  for (const entry of field) {
    const { car } = entry;
    L.barrierClamp(car);
    L.solidClamp(car);
    L.applyGround(car, STEP);
    const held = { steer: 0, throttle: 0, brake: 1, handbrake: false };
    const input = !green ? held : entry.isYou ? entry.driver.drive(car)
      : entry.driver.drive(car, STEP, { cars: others.filter((other) => other !== car), lap: 1,
        laps: 3 });
    step(car, input, STEP);
    entry.coldest = Math.min(entry.coldest, ...car.tyreT);
    const read = lapReadOf(L.LEVEL, sub, car);
    if (read && Number.isFinite(read.trackDist) && Number.isFinite(read.dist)) {
      if (entry.prog === null) entry.prog = read.trackDist > total / 2 ? read.trackDist - total
        : read.trackDist;
      else {
        let delta = read.trackDist - entry.lastQ;
        if (delta > total / 2) delta -= total;
        if (delta < -total / 2) delta += total;
        entry.prog += delta;
      }
      entry.lastQ = read.trackDist;
      if (green && entry.corner === null && entry.prog >= EXIT_M) entry.corner = time - GRID_S;
      if (green && entry.lap1 === null && entry.prog >= total) entry.lap1 = time - GRID_S;
    }
  }
  const now = new Set();
  for (let a = 0; a < field.length; a++) for (let b = a + 1; b < field.length; b++) {
    const first = field[a].car, second = field[b].car;
    if (Math.hypot(first.x - second.x, first.y - second.y) > 7 || !carContact(first, second))
      continue;
    const key = a + ':' + b;
    if (!wasTouch.has(key)) touches++;
    now.add(key);
  }
  wasTouch = now;
  time += STEP;
}
const mean = (list) => list.length ? list.reduce((sum, each) => sum + each, 0) / list.length : NaN;
const rivals = field.filter((entry) => !entry.isYou), you = field[youAt];
const fmt = (value) => (value === null || Number.isNaN(value) ? 'n/a' : value.toFixed(2));
console.log(`${levelId} ${carId} day ${DAY} C warm ${WARM ?? 'none'} grid ${GRID_S} s | first corner `
  + `at ${EXIT_M} m | YOU corner ${fmt(you.corner)} lap1 ${fmt(you.lap1)} | RIVALS corner `
  + `${fmt(mean(rivals.map((each) => each.corner).filter((each) => each !== null)))} lap1 `
  + `${fmt(mean(rivals.map((each) => each.lap1).filter((each) => each !== null)))} | contact events `
  + `${touches} | coldest tyre on the grid ${fmt(Math.min(...field.map((each) => each.coldest)))}`);
