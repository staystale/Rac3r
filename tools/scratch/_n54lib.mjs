// _n54lib.mjs - the owner's car on a track and one AI driver alone, shared by the n54 tools. Measure only.
for (const [key, value] of Object.entries(process.env)) if (key.startsWith('DBG_')) globalThis['__' + key.slice(4)] = +value;
import fs from 'node:fs';
import { makeCar, step, reset, PHYSICS_STEP_SECONDS } from '../../src/vehicle.ts';
import { createAIDriver } from '../../src/ai/circuit.ts';
import { aiTraits } from '../../src/ai/traits.ts';
import { climbDials } from '../../src/story/careerramp.ts';
import { RIVAL_RANKS } from '../../src/story/ranks.ts';
import { applyTyre } from '../../src/cars.ts';
import { levelMods, levelsOf } from '../../src/carlevels.ts';
import { levelSpecOf } from '../../src/levelspec.ts';
import { WEATHER, setRain, setWetness } from '../../src/world/weather.ts';
import { L, prepLevel } from './_n37lib.mjs';
import { querySubtrack } from '../../src/world/tyrewall.ts';
export { L, prepLevel, RIVAL_RANKS };
const OWNER = 'C:/Users/Admin/Desktop/G/_ailaps1229b/owner.json';
/** The owner's lap rows. */
export const ownerRows = () => Object.values(JSON.parse(fs.readFileSync(OWNER, 'utf8')));
/** The car, dry, of an owner row, as a lap starts. */
export function carOfRow(row) {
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
/**
 * One AI driver alone for flying laps; calls onStep(car, drv, input, trackDist) every step.
 * @returns {{times:number[]}} the flying lap times
 */
export function driveLaps(row, levelId, from, laps, onStep, seedIndex = 0) {
  const lv = prepLevel(levelId), st = lv.st;
  L.setLevel(levelId); L.clearWear();
  WEATHER.kind = row.weather.kind; WEATHER.tempC = row.weather.airC; WEATHER.trackC = row.weather.trackC;
  setRain(0); setWetness(0);
  const car = carOfRow(row);
  const p = L.onTrack(st, st.totalDist - 30, 0, {});
  reset(car, p.x, p.y, p.rot);
  car.tyreT = [...row.tyre.tempC];
  const traits = aiTraits(2, seedIndex, 6, seedIndex ? seedIndex * 7919 + 1 : 1, climbDials(2, from));
  car.mods.power *= traits.power ?? 1;
  const drv = createAIDriver(L.LEVEL, traits);
  const times = [];
  let t = 0, prev = null, count = 0, tLap = 0, flying = false;
  while (t < 400 && times.length < laps) {
    L.applyGround(car, PHYSICS_STEP_SECONDS);
    const input = drv.drive(car, PHYSICS_STEP_SECONDS);
    step(car, input, PHYSICS_STEP_SECONDS);
    t += PHYSICS_STEP_SECONDS;
    const q = querySubtrack(st, car.x, car.y);
    if (prev !== null && isFinite(q.dist) && prev > st.totalDist - 60 && q.trackDist < 60) {
      count++;
      if (count >= 2) times.push(t - tLap);
      tLap = t; flying = count >= 1;
    }
    if (isFinite(q.dist)) prev = q.trackDist;
    if (flying && onStep) onStep(car, drv, input, q, times.length);
  }
  return { times, drv, traits };
}
