// _n37ai.mjs - OUR AI, alone, in the owner's car (build, levels, tyre with its wear and heat,
// weather, aids), on his track, at each rank's dials: flying laps and their profiles.
//   node _n37ai.mjs <folder of the owner's lap json, or _n37owner.mjs's json> <out json>
//     [filter substring] [laps 3]
// Ranks: where each begins on the climb (story/ranks.ts RIVAL_RANKS) at the owner's difficulty
// (2, REALISH): the dials are climbDials(2, along). Aiming the same driver for every rank
// (the dealt field varies a driver's dials by persona; here one driver per rank, i = 0).
import fs from 'node:fs';
import { makeCar, step, reset, PHYSICS_STEP_SECONDS } from '../../src/vehicle.ts';
import { createAIDriver } from '../../src/ai/circuit.ts';
import { aiTraits } from '../../src/ai/traits.ts';
import { climbDials } from '../../src/story/careerramp.ts';
import { RIVAL_RANKS } from '../../src/story/ranks.ts';
import { applyTyre } from '../../src/cars.ts';
import { levelMods, levelsOf } from '../../src/carlevels.ts';
import { levelSpecOf } from '../../src/levelspec.ts';
import { WEATHER, setRain, setWetness, KINDS } from '../../src/world/weather.ts';
import { L, prepLevel, profileOf, STEP_M } from './_n37lib.mjs';
import { querySubtrack } from '../../src/world/tyrewall.ts';

if (process.env.CPGAIN) globalThis.__CP_GAIN = +process.env.CPGAIN;
if (process.env.CPOVER) globalThis.__CP_OVER = +process.env.CPOVER;
const [ownerFile, out, filterArg = '-', lapsArg = '3'] = process.argv.slice(2);
const filter = filterArg === '-' ? '' : filterArg;
const FLYING = +lapsArg, DIFF = 2, SEEDS = +(process.env.SEEDS || 1);
const WET = { dry: 0, hot: 0, superhot: 0, drizzle: 0.45, rain: 0.8, heavy: 1, snow: 0.3 };
// (the owner's lap files folder, or _n37owner.mjs's json)
const owner = fs.statSync(ownerFile).isDirectory()
  ? fs.readdirSync(ownerFile).filter((name) => name.endsWith('.json')).map((name) =>
    JSON.parse(fs.readFileSync(`${ownerFile}/${name}`, 'utf8')))
  : JSON.parse(fs.readFileSync(ownerFile, 'utf8'));

/** One context per level, car, build, levels, tyre, weather: the owner's quickest lap sets the wear. */
const contexts = new Map();
for (const row of owner) {
  const key = [row.level, row.car, row.build, JSON.stringify(row.levels), row.tyre.id, row.weather.kind,
    row.aids.abs, row.aids.tcs].join('|');
  if (filter && !key.includes(filter)) continue;
  const have = contexts.get(key);
  if (!have || row.time < have.time) contexts.set(key, row);
}

/**
 * The owner's car as a lap starts.
 * @param {object} row an owner lap's facts
 * @returns {object} the car
 */
function carOf(row) {
  const car = makeCar(row.car), version = row.build || row.car;
  applyTyre(car.spec, row.tyre.id);
  const levels = levelsOf(row.car, row.levels);
  Object.assign(car.mods, levelMods(version, levels));
  Object.assign(car.spec, levelSpecOf(version, levels));
  car.levels = levels; car.build = row.build;
  car.tyreWear = [...row.tyre.wear]; car.tyreWearStart = [...row.tyre.wear]; car.tyreWearOwned = true;
  car.absOn = !!row.aids.abs; car.tcsOn = !!row.aids.tcs;
  return car;
}

/** The weather of the owner's lap. */
function setWeather(row) {
  WEATHER.kind = row.weather.kind; WEATHER.tempC = row.weather.airC; WEATHER.trackC = row.weather.trackC;
  setRain(KINDS[row.weather.kind] ? KINDS[row.weather.kind].rain : 0);
  setWetness(WET[row.weather.kind] ?? 0);
}

/**
 * Drives laps alone: from just before the line, standing; returns the flying laps' samples.
 * @param {object} row the context
 * @param {object} lv the level
 * @param {number} along the climb (0..2)
 * @returns {{times: number[], laps: object[], dnf: boolean}} the flying laps
 */
function drive(row, lv, along, seedIndex = 0) {
  L.setLevel(row.level); L.clearWear(); setWeather(row);
  const car = carOf(row), st = lv.st;
  const p = L.onTrack(st, st.totalDist - 30, 0, {});
  reset(car, p.x, p.y, p.rot);
  car.tyreT = [...row.tyre.tempC];
  const tune = climbDials(DIFF, along);
  const traits = aiTraits(DIFF, seedIndex, 6, seedIndex ? seedIndex * 7919 + 1 : 1, tune);
  car.mods.power *= traits.power ?? 1;
  const drv = createAIDriver(L.LEVEL, traits);
  const laps = [], times = [];
  let cur = null, tLap = 0, t = 0, prev = null, count = 0, stepNo = 0;
  while (t < 600 && laps.length < FLYING) {
    L.applyGround(car, PHYSICS_STEP_SECONDS);
    const input = drv.drive(car, PHYSICS_STEP_SECONDS);
    step(car, input, PHYSICS_STEP_SECONDS);
    t += PHYSICS_STEP_SECONDS; stepNo++;
    const q = querySubtrack(st, car.x, car.y);
    if (prev !== null && isFinite(q.dist) && prev > st.totalDist - 60 && q.trackDist < 60) {
      count++;
      if (count >= 2 && cur) { times.push(t - tLap); laps.push(cur); }
      cur = count >= 1 ? { t: [], x: [], y: [], heading: [], vx: [], vy: [], steer: [], throttle: [],
        brake: [], handbrake: [] } : null;
      tLap = t;
    }
    if (isFinite(q.dist)) prev = q.trackDist;
    if (cur && stepNo % 2 === 0) {
      cur.t.push(t - tLap); cur.x.push(car.x); cur.y.push(car.y); cur.heading.push(car.heading);
      cur.vx.push(car.vx); cur.vy.push(car.vy); cur.steer.push(input.steer); cur.throttle.push(input.throttle);
      cur.brake.push(input.brake); cur.handbrake.push(input.handbrake ? 1 : 0);
    }
  }
  return { times, laps, dnf: laps.length < FLYING, car };
}

const round = (list, places = 2) => Array.from(list, (one) => (typeof one === 'number'
  ? +one.toFixed(places) : one));
const results = [];
for (const [key, row] of contexts) {
  const lv = prepLevel(row.level);
  const entry = { key, level: row.level, car: row.car, build: row.build, tyre: row.tyre.id,
    weather: row.weather.kind, owner: row.time, ranks: [] };
  for (const { rank, from } of RIVAL_RANKS) {
    const began = performance.now();
    // (SEEDS=3: three drivers of the rank, a persona and a seed each; the profile kept is seed 0's)
    const seeds = [];
    for (let one = 1; one < SEEDS; one++) seeds.push(drive(row, lv, from, one).times.map((t) => +t.toFixed(3)));
    const run = drive(row, lv, from);
    // the lap nearest the median is the profile kept
    const order = run.times.map((time, index) => [time, index]).sort((one, two) => one[0] - two[0]);
    const mid = order.length ? order[order.length >> 1][1] : -1;
    let prof = null;
    if (mid >= 0) prof = profileOf(lv, run.laps[mid], run.car.spec);
    entry.ranks.push({ rank, from, times: run.times.map((one) => +one.toFixed(3)), dnf: run.dnf, seeds,
      prof: prof ? { n: prof.n, t: round(prof.t, 3), v: round(prof.v, 2), lat: round(prof.lat, 2),
        steer: round(prof.steer, 3), thr: round(prof.thr, 2), brk: round(prof.brk, 2),
        slip: round(prof.slip, 3), edge: round(prof.edge, 2), surf: prof.surf,
        ax: round(prof.ax, 2), ay: round(prof.ay, 2) } : null });
    console.log(key.slice(0, 60).padEnd(62), rank.padEnd(9), run.times.map((one) => one.toFixed(2)).join(' '),
      run.dnf ? 'DNF' : '', 'owner best', row.time, ((performance.now() - began) / 1000).toFixed(1) + 's');
  }
  results.push(entry);
  fs.writeFileSync(out, JSON.stringify(results));
}
console.log('wrote', out, results.length, 'contexts');
