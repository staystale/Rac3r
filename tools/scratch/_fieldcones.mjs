// fieldbench.mjs - MEASURE ONLY: what one physics step of a racing field costs, per stage, as the
// field grows. Node only (no browser, no drawing). A field of N AI cars plus one more AI-driven
// car in your place, from a standing grid, run the way game/ai.ts stepAICar and game/sim.ts
// stepTrafficContacts run them, each stage timed with performance.now():
//   barrier  world/crossings.ts clampWorld + damage.ts hit (the fences, barriers, solids)
//   ground   world/wear.ts applyGround (the surface under each car)
//   ai       the driver's decision (ai/circuit.ts drive, with the other cars and the race state)
//   vehicle  vehicle.ts step + roll.ts tripCheck + physics/tip.ts stepTipping + damage.ts
//            applyBurst / stepDamage (the car's own physics)
//   contacts contact.ts carContacts over the whole field + the hits it gives (every pair)
//   wake     physics/wake.ts wakeStep (the slipstream, the whole field)
//   cones    cones.ts step (the loose objects against the field)
// Not here (page only): the tyre marks' canvas, smoke, sound, drawing; the fuel, joker and pit
// logic (small per car). A car too hurt, rolled over and stopped, or stuck (under 1 m/s for 4 s)
// is put back on the nearest road and mended (as game/ai.ts aiReset; counted, not timed). Runs
// SETTLE s first (the grid's start and the JIT), then MEASURE s.
// Prints per stage: us a step (the whole field), us a car, and the field's total; then the
// per-car slope between the sizes and each stage's growth (linear = flat us a car; N^2 = rising).
// node tools/fieldbench.mjs [level] [car] [sizes] [measureS] [settleS]
//   default: moanaco track-rwd 1,5,10,19 30 10   (the sizes count the AI; one more car is yours)
// The phone: a 4x slower CPU (the stand-in tools/scratch/_aiprof.mjs uses) has 8.33 ms a step at
// 120 Hz for EVERYTHING (sim, drawing, the browser) - the printed "x4" column is that estimate.
import { makeCar, step, reset, PHYSICS_STEP_SECONDS } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import { carContacts } from '../../src/contact.ts';
import { wakeStep } from '../../src/physics/wake.ts';
import { hit, hitRoll, applyBurst, stepDamage, tooInjured, repair } from '../../src/damage.ts';
import { tripCheck, rolling, stepRoll } from '../../src/roll.ts';
import { stepTipping } from '../../src/physics/tip.ts';
import { applyGround } from '../../src/world/wear.ts';
import { clampWorld } from '../../src/world/crossings.ts';
import { createCones } from '../../src/cones.ts';
import { createAIDriver } from '../../src/ai/circuit.ts';
import { aiTraits } from '../../src/ai/traits.ts';

const [levelId = 'moanaco', carId = 'track-rwd', sizesArg = '1,5,10,19', measureArg = '30',
  settleArg = '10'] = process.argv.slice(2);
const SIZES = sizesArg.split(',').map(Number);
const MEASURE_S = Number(measureArg), SETTLE_S = Number(settleArg);
// the AI's difficulty and the seed of its personas (as tools/aifieldcheck.mjs)
const DIFFICULTY = 2, SEED = 7, LAPS = 5;
// s under 1 m/s before a car counts as stuck and is put back
const STUCK_S = 4;
const STAGES = ['barrier', 'ground', 'ai', 'vehicle', 'contacts', 'wake', 'cones'];

/**
 * The standing grid (game/grid.ts's layout: 7 m a slot back from the spawn, two columns).
 * @param count cars on the grid
 * @returns the field: car and driver
 */
function buildField(count) {
  L.setLevel(levelId);
  L.clearWear();
  const sub = L.LEVEL.subtrack, spawn = L.LEVEL.spawn;
  const lateral = Math.max(1.6, Math.min(3.2, sub.width / 2 - 1.8));
  const startDist = L.querySubtrack(sub, spawn.x, spawn.y).trackDist;
  const field = [];
  for (let slot = 0; slot < count; slot++) {
    const car = makeCar(carId);
    car.spec = { ...car.spec, id: carId + '#' + (slot + 1) };
    const dist = ((startDist - slot * 7) % sub.totalDist + sub.totalDist) % sub.totalDist;
    const spot = L.onTrack(sub, dist, slot % 2 ? lateral : -lateral, {});
    reset(car, spot.x, spot.y, spot.rot);
    const driver = createAIDriver(L.LEVEL, aiTraits(DIFFICULTY, slot, count, SEED));
    car.mods.power *= driver.traits.power ?? 1;
    field.push({ car, driver, stuckS: 0 });
  }
  return field;
}

/**
 * Puts a wrecked, rolled-and-stopped or stuck car back on the nearest road, mended.
 * @param entry the car and its driver
 * @returns it was put back
 */
function putBackIfDone(entry) {
  const car = entry.car, speed = Math.hypot(car.vx, car.vy);
  entry.stuckS = speed < 1 ? entry.stuckS + PHYSICS_STEP_SECONDS : 0;
  const rolledStill = car.roll && car.roll.phase !== 'rolling' && car.roll.still > 1.5;
  if (!tooInjured(car) && !rolledStill && entry.stuckS < STUCK_S) return false;
  const spot = L.findNearestSubtrackPoint(L.LEVEL.subtrack, car.x, car.y);
  reset(car, spot.x, spot.y, spot.heading);
  repair(car);
  entry.driver.relocate();
  entry.stuckS = 0;
  return true;
}

/**
 * Runs one field: settles, then times every stage over the measured steps.
 * @param aiCount the AI cars (one more car is yours)
 * @returns us a step per stage, the steps measured, and the car count
 */
function benchField(aiCount) {
  const field = buildField(aiCount + 1), cars = field.map((entry) => entry.car);
  const cones = createCones();
  const spent = Object.fromEntries(STAGES.map((stage) => [stage, 0]));
  const settleSteps = Math.round(SETTLE_S / PHYSICS_STEP_SECONDS);
  const totalSteps = settleSteps + Math.round(MEASURE_S / PHYSICS_STEP_SECONDS);
  const total = L.LEVEL.subtrack.totalDist;
  // the field still racing (a check the cars drive): their mean speed over the measured steps
  let speedSum = 0, resets = 0;
  for (let stepNo = 0; stepNo < totalSteps; stepNo++) {
    const timing = stepNo >= settleSteps;
    for (const entry of field) {
      const car = entry.car;
      let mark = performance.now();
      const startVx = car.vx, startVy = car.vy;
      clampWorld(car, PHYSICS_STEP_SECONDS);
      hit(car, startVx, startVy);
      let now = performance.now();
      if (timing) spent.barrier += now - mark;
      mark = now;
      applyGround(car, PHYSICS_STEP_SECONDS);
      now = performance.now();
      if (timing) spent.ground += now - mark;
      mark = now;
      const lap = car._prog === undefined ? 1 : Math.max(1, Math.floor(car._prog / total) + 1);
      const want = entry.driver.drive(car, PHYSICS_STEP_SECONDS, () => ({ obstacles: [],
        cars: cars.filter((other) => other !== car), lap, laps: LAPS }));
      now = performance.now();
      if (timing) spent.ai += now - mark;
      mark = now;
      if (rolling(car)) {
        stepRoll(car, PHYSICS_STEP_SECONDS,
          (kind, side, weight) => hitRoll(car, kind, side, weight));
      } else {
        step(car, want, PHYSICS_STEP_SECONDS);
        tripCheck(car, PHYSICS_STEP_SECONDS);
        stepTipping(car, PHYSICS_STEP_SECONDS);
        applyBurst(car);
      }
      stepDamage(car, PHYSICS_STEP_SECONDS);
      now = performance.now();
      if (timing) spent.vehicle += now - mark;
      if (timing) speedSum += Math.hypot(car.vx, car.vy);
      if (putBackIfDone(entry)) resets++;
    }
    let mark = performance.now();
    const startVel = cars.map((car) => [car.vx, car.vy]);
    carContacts(cars);
    cars.forEach((car, i) => hit(car, startVel[i][0], startVel[i][1]));
    let now = performance.now();
    if (timing) spent.contacts += now - mark;
    mark = now;
    for (const car of cars) car.dragMul = car.wakeDown = 1;
    wakeStep(cars);
    now = performance.now();
    if (timing) spent.wake += now - mark;
    mark = now;
    cones.step(cars, PHYSICS_STEP_SECONDS);
    now = performance.now();
    if (timing) spent.cones += now - mark;
    if (timing) (globalThis.__coneSteps ||= []).push(now - mark);
  }
  const measured = totalSteps - settleSteps;
  { const steps = globalThis.__coneSteps || []; const sorted = [...steps].sort((a, b) => a - b);
    let hash = 0; const mix = (value) => { hash = (Math.imul(hash ^ Math.round(value * 1e6), 16777619)) >>> 0; };
    for (const obj of cones.list) { mix(obj.x); mix(obj.y); mix(obj.vx); mix(obj.vy); }
    for (const car of cars) { mix(car.x); mix(car.y); mix(car.heading); }
    console.log('cones step us: p50', (sorted[Math.floor(sorted.length * 0.5)] * 1000).toFixed(0), 'p99', (sorted[Math.floor(sorted.length * 0.99)] * 1000).toFixed(0), 'p999', (sorted[Math.floor(sorted.length * 0.999)] * 1000).toFixed(0), 'worst', (sorted.at(-1) * 1000).toFixed(0), 'steps over 1 ms', steps.filter((ms) => ms > 1).length, '| state hash', hash.toString(16), 'objects', cones.list.length);
    globalThis.__coneSteps = []; }
  const usPerStep = Object.fromEntries(STAGES.map((stage) =>
    [stage, spent[stage] * 1000 / measured]));
  const meanKph = speedSum / measured / cars.length * 3.6;
  return { usPerStep, measured, carCount: cars.length, meanKph, resets };
}

const fixed = (value, places = 1) => value.toFixed(places).padStart(7);
const rows = [];
console.log(`fieldbench: ${levelId}, every car ${carId}, ${SETTLE_S} s settle + ${MEASURE_S} s`
  + ' measured, us (microseconds) per physics step; 120 steps a second');
console.log('cars  ' + STAGES.map((stage) => stage.padStart(9)).join('')
  + '    total  us/car  ms/step x4 (phone est.)');
for (const aiCount of SIZES) {
  const result = benchField(aiCount);
  const totalUs = STAGES.reduce((sum, stage) => sum + result.usPerStep[stage], 0);
  rows.push({ ...result, totalUs });
  console.log(String(result.carCount).padStart(4) + '  '
    + STAGES.map((stage) => fixed(result.usPerStep[stage]).padStart(9)).join('')
    + fixed(totalUs, 0).padStart(9) + fixed(totalUs / result.carCount).padStart(8)
    + fixed(totalUs * 4 / 1000, 2).padStart(9)
    + `   (mean ${result.meanKph.toFixed(0)} km/h, ${result.resets} put back)`);
}
console.log('\nus a car, per stage (flat = linear in the field; rising = the field squared):');
for (const row of rows) {
  console.log(String(row.carCount).padStart(4) + '  ' + STAGES.map((stage) =>
    fixed(row.usPerStep[stage] / row.carCount, 2).padStart(9)).join(''));
}
if (rows.length > 1) {
  const first = rows[0], last = rows[rows.length - 1];
  const slope = (last.totalUs - first.totalUs) / (last.carCount - first.carCount);
  console.log(`\nslope: ${slope.toFixed(1)} us a step per added car (${first.carCount} -> `
    + `${last.carCount} cars); at 120 Hz that is ${(slope * 120 / 1000).toFixed(2)} ms of CPU a`
    + ' second per car on this machine');
}
