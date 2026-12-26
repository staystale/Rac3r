// dw-ladder.mjs (worker DW, ?tyrerange): THE LADDER - price vs time. The lone game AI (ai/circuit.ts,
// difficulty 4, as _cb_gap.mjs) laps a track on each tyre, planning its speed for the grip the
// tyre has on that ground (spec.planGrip = the tyre's grip there, as game/grid.ts fitRaceTyre does
// for a race tyre). A circuit gives the mean of its flying laps 2..LAPS and the wear per lap; a
// stage (a point-to-point run) its one run and the wear of it.
//   TYRERANGE=1 node tools/scratch/dw-ladder.mjs <level> <car> <tyre,tyre,...|all> [laps] [group]
//   env SEEDS=1,2,3 runs each tyre once per seed (default 12345); WET=1 soaks the ground and rains (worker EA)
//   env TWEAK=tyre:surf=x,surf=x;tyre2:... sets tyre grips before the runs (worker EA, to size a retune)
//   group: the grip table's ground (tarmac | gravel | snow), default tarmac. JSON lines out.
import { makeCar, step, reset, PHYSICS_STEP_SECONDS as DT } from '../../src/vehicle.ts';
import { TYRES, applyTyre, tyreFits, ROSTER, SURF_GROUP } from '../../src/cars.ts';
import * as L from '../../src/lab.ts';
import { addStageLevels } from '../../src/stagegen.ts';
import { createAIDriver } from '../../src/ai/circuit.ts';
import { aiTraits } from '../../src/ai/traits.ts';
import { racingLine } from '../../src/ai/line.ts';
import { setWetness, setRain } from '../../src/world/weather.ts';

addStageLevels();
// the AI's mistakes and punctures draw Math.random: one seeded stream per run, so a tyre's number
// does not move with the order it is run in
let seed = 1;
const reseed = (value) => { seed = value >>> 0; };
Math.random = () => {
  seed = (seed + 0x6d2b79f5) >>> 0;
  let mix = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  mix = (mix + Math.imul(mix ^ (mix >>> 7), 61 | mix)) ^ mix;
  return ((mix ^ (mix >>> 14)) >>> 0) / 4294967296;
};
const [level, carId, tyreArg, lapsArg = '3', group = 'tarmac'] = process.argv.slice(2);
const LAPS = Number(lapsArg), DIFF = Number(process.env.DIFF || 4);
const WET = Number(process.env.WET || 0);
// LIMIT=150 stops a run at 150 s and reports the metres made good (ground nothing finishes)
const LIMIT_S = Number(process.env.LIMIT || 900);
const SEEDS = (process.env.SEEDS || '12345').split(',').map(Number);
for (const tweak of (process.env.TWEAK || '').split(';').filter(Boolean)) {
  const [tweakId, sets] = tweak.split(':');
  const tweakTyre = TYRES.find((entry) => entry.id === tweakId);
  for (const set of sets.split(',')) { const [surf, val] = set.split('='); tweakTyre.grip[surf] = Number(val); }
  // the physics reads the per-surface table cars.ts builds at load: rebuild it
  for (const [sid, group] of Object.entries(SURF_GROUP)) tweakTyre.bySurf[sid] = tweakTyre.grip[group];
}
const row = ROSTER.find((entry) => entry.id === carId);
const list = tyreArg === 'all' ? TYRES.filter((tyre) => tyreFits(tyre, row)).map((tyre) => tyre.id)
  : tyreArg.split(',');

/** One tyre's run: the lap time and the wear per lap. */
function run(tyreId, seedNow) {
  reseed(seedNow);
  L.setLevel(level);
  if (WET > 0) { setWetness(WET); setRain(WET); }
  L.clearWear();
  const track = L.LEVEL.subtrack, line = racingLine(L.LEVEL), car = makeCar(carId);
  const start = line.pts[0];
  // the speed plan is cached per car model (ai/line.ts profileOf); a tyre changes the plan's grip
  line.prof = {};
  for (const branch of Object.values(L.LEVEL._branches || {})) branch.prof = {};
  applyTyre(car.spec, tyreId);
  const tyre = TYRES.find((entry) => entry.id === tyreId);
  // (on a wet road the AI plans for the grip the tyre gives there: dry figure toward the wet one)
  const planned = WET > 0 && group === 'tarmac' ? tyre.grip.tarmac + (tyre.grip.wet - tyre.grip.tarmac) * WET
    : tyre.grip[group];
  if (car.spec.tyre) car.spec.planGrip = planned;
  reset(car, start.x, start.y, start.h);
  const driver = createAIDriver(L.LEVEL, aiTraits(DIFF, 0, 1, 3));
  let time = 0, progress = 0, last = null, laps = 0, offSeconds = 0;
  const marks = [];
  while (time < LIMIT_S && laps < LAPS) {
    L.barrierClamp(car); L.solidClamp(car); L.applyGround(car, DT);
    step(car, driver.drive(car, DT, { cars: [], lap: 2, laps: 9 }), DT);
    time += DT;
    const hit = L.querySubtrack(track, car.x, car.y);
    if (last !== null && Number.isFinite(hit.dist)) {
      let delta = hit.trackDist - last;
      if (delta < -track.totalDist / 2) delta += track.totalDist;
      progress += delta;
    }
    if (Number.isFinite(hit.dist)) last = hit.trackDist;
    if (laps >= 1 && hit.dist > track.width / 2) offSeconds += DT;
    const now = Math.floor(progress / track.totalDist);
    if (now > laps) { laps = now; marks.push(time); }
  }
  const wear = car.tyreWear || [0, 0, 0, 0];
  const done = marks.length;
  const lap = done >= LAPS && LAPS > 1 ? (marks[LAPS - 1] - marks[0]) / (LAPS - 1) : marks[0];
  return { seed: seedNow, wet: WET, level, car: carId, tyre: tyreId, price: tyre.price, wearK: tyre.wearK ?? 1,
    lap: lap === undefined ? null : +lap.toFixed(2), off: +offSeconds.toFixed(1),
    wearMax: +(Math.max(...wear) / Math.max(1, done)).toFixed(4),
    wearMean: +(wear.reduce((sum, one) => sum + one, 0) / 4 / Math.max(1, done)).toFixed(4),
    laps: done, metres: Math.round(progress) };
}
for (const tyreId of list) for (const one of SEEDS) console.log(JSON.stringify(run(tyreId, one)));
