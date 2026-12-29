// warmermeasure.mjs - MEASURE ONLY (?tyrewarmer, step 1): what a tyre warmer's three heats are
// worth. Part A: each tyre kind's grip factor (vehicle.ts tyreGrip, the factor on its mu) at 0, 30,
// 60 and 90 C, one row per working window. Part B: for one tyre kind of each window on a dry
// tarmac circuit, the scripted driver (ai/autodrive.ts) on its first lap and on, seconds from the
// green until the four tyres' LEAST grip factor reaches 0.97 (WARM) and 0.99 (BEST), for a start
// at each warmer heat and with none (the air's temperature), on a cold, mild and hot day.
// node tools/warmermeasure.mjs [level] [car] [capSeconds]   (default thruston hatch-rwd 240)
import { makeCar, step, reset, tyreGrip, PHYSICS_STEP_SECONDS } from '../src/vehicle.ts';
import * as L from '../src/lab.ts';
import { TYRES } from '../src/cars.ts';
import { WEATHER } from '../src/world/weather.ts';
import { createAutoDriver } from '../src/ai/autodrive.ts';

const [levelId = 'thruston', carId = 'hatch-rwd', capArg = '240'] = process.argv.slice(2);
const CAP_S = Number(capArg), HEATS = [30, 60, 90], TEMPS = [0, 30, 60, 90];
const DAYS = [['cold 5', 5], ['mild 18', 18], ['hot 30', 30]];

/** Groups the tyre kinds by their working window and cold grip. */
function windows() {
  const rows = new Map();
  for (const tyre of TYRES) {
    const key = JSON.stringify([tyre.opt || [65, 110], tyre.peak || 90, tyre.cold ?? 0.86]);
    if (!rows.has(key)) rows.set(key, { key, ids: [] });
    rows.get(key).ids.push(tyre.id);
  }
  return [...rows.values()];
}

/**
 * Fits a tyre kind's heat window to a car spec as applyTyre does, whether or not the tyre fits the
 * car (the heating and grip curve is what is measured, not the fit).
 * @param spec the car spec, changed
 * @param tyreId the tyre kind
 * @returns the spec
 */
function fitWindow(spec, tyreId) {
  const tyre = TYRES.find((each) => each.id === tyreId);
  spec.tyre = tyreId === 'pre-spun' ? null : tyre;
  spec.tyreOpt = tyre.opt || spec.tyreOpt;
  spec.tyrePeak = tyre.peak || spec.tyrePeak;
  spec.tyreColdGrip = tyre.cold || spec.tyreColdGrip;
  return spec;
}
const specOf = (tyreId) => fitWindow(makeCar(carId).spec, tyreId);

console.log('A. GRIP FACTOR by tyre temperature (tyreGrip; the air is 18 C so 0 C counts as cold)');
console.log('window [warm, tooHot] peak cold | 0 C | 30 C | 60 C | 90 C | tyre kinds');
for (const row of windows()) {
  const spec = specOf(row.ids[0]);
  const grips = TEMPS.map((temp) => tyreGrip(temp, spec).toFixed(3));
  console.log(`${spec.tyreOpt || [65, 110]} p${spec.tyrePeak || 90} c${spec.tyreColdGrip ?? 0.86} | `
    + `${grips.join(' | ')} | ${row.ids.length}: ${row.ids.slice(0, 4).join(',')}`);
}

L.setLevel(levelId);
const subtrack = L.LEVEL.subtrack;
if (!subtrack) throw new Error(levelId + ' has no circuit');

/**
 * Seconds from the green to each grip threshold, for one start.
 * @param tyreId the tyre kind
 * @param startC the tyres' start temperature, C (null: the day's own)
 * @param dayC the day's air and track temperature, C
 * @returns [seconds to 0.97, seconds to 0.99] (cap: never reached)
 */
function warmUp(tyreId, startC, dayC) {
  WEATHER.tempC = dayC;
  WEATHER.trackC = dayC;
  const car = makeCar(carId);
  fitWindow(car.spec, tyreId);
  reset(car, L.LEVEL.spawn.x, L.LEVEL.spawn.y, L.LEVEL.spawn.heading);
  if (startC !== null) car.tyreT = [startC, startC, startC, startC];
  const driver = createAutoDriver(subtrack);
  const seen = [CAP_S, CAP_S];
  for (let time = 0; time < CAP_S; time += PHYSICS_STEP_SECONDS) {
    L.applyGround(car, PHYSICS_STEP_SECONDS);
    step(car, driver.drive(car), PHYSICS_STEP_SECONDS);
    const least = Math.min(...car.tyreT.map((temp) => tyreGrip(temp, car.spec)));
    if (least >= 0.97 && seen[0] === CAP_S) seen[0] = time;
    if (least >= 0.99) {
      seen[1] = time;
      break;
    }
  }
  return seen;
}

console.log(`\nB. SECONDS FROM THE GREEN to the least tyre at grip 0.97 / 0.99 (cap ${CAP_S}), ${levelId},`
  + ` ${carId}, scripted lap driver; start: none (the air's) | 30 | 60 | 90`);
for (const row of windows()) {
  const tyreId = row.ids[0], spec = specOf(tyreId);
  for (const [dayName, dayC] of DAYS) {
    const cells = [null, ...HEATS].map((heat) => warmUp(tyreId, heat, dayC)
      .map((seconds) => (seconds >= CAP_S ? 'never' : seconds.toFixed(0))).join('/'));
    console.log(`${tyreId.padEnd(12)} ${String(spec.tyreOpt || [65, 110]).padEnd(7)} p${spec.tyrePeak || 90} `
      + `${dayName.padEnd(8)} | ${cells.join(' | ')}`);
  }
}

// C. A STANDING CAR: the tyres' heat after the wait on the grid (a race's lights take about 4 s;
// a rally stage's later starters wait 30 s a place; a hill climb waits for the car before)
console.log('\nC. A STANDING CAR (brake held): the hottest tyre after 4 s / 30 s / 60 s / 120 s');
for (const [dayName, dayC] of DAYS) {
  for (const heat of HEATS) {
    WEATHER.tempC = dayC;
    WEATHER.trackC = dayC;
    const car = makeCar(carId);
    reset(car, L.LEVEL.spawn.x, L.LEVEL.spawn.y, L.LEVEL.spawn.heading);
    car.tyreT = [heat, heat, heat, heat];
    const marks = [4, 30, 60, 120], seen = [];
    for (let time = 0; time < 120; time += PHYSICS_STEP_SECONDS) {
      L.applyGround(car, PHYSICS_STEP_SECONDS);
      step(car, { steer: 0, throttle: 0, brake: 1, handbrake: false }, PHYSICS_STEP_SECONDS);
      if (time + PHYSICS_STEP_SECONDS >= marks[seen.length]) seen.push(car.tyreT[0].toFixed(1));
      if (seen.length === marks.length) break;
    }
    console.log(`${dayName.padEnd(8)} start ${heat} C | ${seen.join(' / ')} C`);
  }
}

// D. WHAT EACH HEAT GIVES at the green and after 30 s of racing: the least of the four tyres' grip
// factor, for a road, a wet, a semi-slick, a track slick and a race-medium tyre. The car waits
// GRID_S seconds on the grid (brake held), then the scripted lap driver races.
const GRID_S = 4, RACE_S = 30;
console.log(`\nD. LEAST TYRE GRIP FACTOR at the green (${GRID_S} s on the grid) / after ${RACE_S} s of`
  + ' racing, per start heat');
for (const tyreId of ['pre-spun', 'kum-wet', 'semi-slick', 'gt3-slick', 'p-medium']) {
  for (const [dayName, dayC] of DAYS) {
    const cells = HEATS.map((heat) => {
      WEATHER.tempC = dayC;
      WEATHER.trackC = dayC;
      const car = makeCar(carId);
      fitWindow(car.spec, tyreId);
      reset(car, L.LEVEL.spawn.x, L.LEVEL.spawn.y, L.LEVEL.spawn.heading);
      car.tyreT = [heat, heat, heat, heat];
      const driver = createAutoDriver(subtrack);
      const least = () => Math.min(...car.tyreT.map((temp) => tyreGrip(temp, car.spec)));
      let atGreen = 0;
      for (let time = 0; time < GRID_S + RACE_S; time += PHYSICS_STEP_SECONDS) {
        L.applyGround(car, PHYSICS_STEP_SECONDS);
        const held = time < GRID_S;
        step(car, held ? { steer: 0, throttle: 0, brake: 1, handbrake: false }
          : driver.drive(car), PHYSICS_STEP_SECONDS);
        if (held) atGreen = least();
      }
      return `${atGreen.toFixed(3)} / ${least().toFixed(3)}`;
    });
    console.log(`${tyreId.padEnd(11)} ${dayName.padEnd(8)} | COOL ${cells[0]} | WARM ${cells[1]} | HOT ${cells[2]}`);
  }
}
