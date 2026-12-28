// n28-limits.mjs - WHAT HOLDS A FRONT RUNNER BACK (node, solo laps, nothing in the way): every model
// that can lead an event at each figure (kW per tonne), and one change at a time - power, grip,
// gearing, tyre, driver - on the cars that lead it. One driver for all: the event's front runner.
//   node tools/scratch/n28-limits.mjs EVENT REP FIGURE[,FIGURE]   (a process a venue)
import { spawn } from 'node:child_process';
import { LINK_NAMES } from './n28-link.mjs';
const [eventId, repText, figureText] = process.argv.slice(2);
for (const name of [...LINK_NAMES, 'fieldblend']) process.env[name.toUpperCase()] = '1';
const { EVENTS, poolOf, specOf, fitsEvent } = await import('../../src/story/events.ts');
const event = EVENTS.find((each) => each.id === eventId), rep = +repText, venues = [...new Set(event.venues)];
if (process.env.VENUE === undefined) {
  await Promise.all(venues.map((venue) => new Promise((done) => {
    const child = spawn(process.execPath, process.argv.slice(1), { env: { ...process.env, VENUE: venue }, stdio: ['ignore', 'pipe', 'inherit'] });
    let text = '';
    child.stdout.on('data', (data) => { text += data; });
    child.on('exit', (code) => { console.log(text + (code ? 'FAILED ' + venue + ' ' + code : '')); done(); });
  })));
  process.exit(0);
}
let state = 1;
Math.random = () => { state = (state * 16807) % 2147483647; return state / 2147483647; };
const { makeCar, step, reset, PHYSICS_STEP_SECONDS: DT } = await import('../../src/vehicle.ts');
const L = await import('../../src/lab.ts');
const { lapReadOf } = await import('../lib/lapread.mjs');
const { createAIDriver } = await import('../../src/ai/circuit.ts');
const { aiTraits } = await import('../../src/ai/traits.ts');
const { tuneOf } = await import('../../src/ai/tune.ts');
const { rampTune } = await import('../../src/story/careerramp.ts');
const { frontClimbAt, frontOf } = await import('../../src/story/frontrunners.ts');
const { heatOf } = await import('../../src/story/rivalmix2.ts');
const { dealSeedOf } = await import('../../src/story/eventrun.ts');
const { strongestBuild } = await import('../../src/story/legalbuild.ts');
const { stockLevels, levelMods, faultMods } = await import('../../src/carlevels.ts');
const { steerLockOf } = await import('../../src/levelspec.ts');
const { roadIdOf } = await import('../../src/raceversions.ts');
const { applyTyre } = await import('../../src/cars.ts');
const { conditionTyreFitter } = await import('../../src/ai/tyrechoice.ts');
const { specAt } = await import('../../src/seriesspec.ts');
const venue = process.env.VENUE, LAPS = 3, SEED = dealSeedOf(event.id, 1, 0);
L.setLevel(venue); L.clearWear();
const sub = L.LEVEL.subtrack, total = sub.totalDist, start = L.LEVEL.spawn, fit = conditionTyreFitter();
const slot = frontOf(event, 1, undefined, rep).slots[0], kinds = [];
kinds[slot] = { ceiling: frontClimbAt(rep), ...heatOf(event, rep) };
const FRONT = aiTraits(2, slot, event.rivals, SEED, { ...rampTune(2, rep, SEED, 0, true), kinds });
const STRONG = aiTraits(4, 0, 1, 4, tuneOf(4));

/** A solo run: the best lap and what the car was doing, as shares of the time. */
function run(id, levels, change = {}) {
  state = 77; L.clearWear();
  const car = makeCar(id);
  car.spec = { ...car.spec, id: id + '#2' };
  Object.assign(car.mods, levelMods(id, levels), faultMods(levels)); Object.assign(car.spec, steerLockOf(id, levels));
  // (its tyre as the front runner's driver picks it, the same for every build of the car)
  fit(car.spec, car.mods, FRONT.skill, SEED + slot);
  if (change.tyre) applyTyre(car.spec, change.tyre);
  const traits = change.strong ? STRONG : FRONT;
  car.mods.power *= (traits.power ?? 1) * (change.power ?? 1);
  car.mods.finalDrive *= change.gearing ?? 1;
  if (change.grip) { car.mods.gripLat *= change.grip; car.mods.gripLong *= change.grip; car.spec.planGrip = (car.spec.planGrip || 1) * change.grip; }
  const at = L.onTrack(sub, ((L.querySubtrack(sub, start.x, start.y).trackDist) % total + total) % total, 0, {});
  if (L.querySubtrack(sub, start.x, start.y).dist > sub.width / 2) reset(car, start.x, start.y, start.heading); else reset(car, at.x, at.y, at.rot);
  const drv = createAIDriver(L.LEVEL, traits), laps = [], sum = { full: 0, spin: 0, brake: 0, corner: 0, steps: 0 };
  let last = null, gone = 0, from = 0, top = 0;
  for (let now = 0; now < 420 && laps.length < LAPS; now += DT) {
    if (L.LEVEL.crossings?.length === undefined || !L.LEVEL.crossings.length) { L.barrierClamp(car); L.solidClamp(car); }
    L.applyGround(car, DT);
    const input = drv.drive(car, DT, { cars: [], lap: laps.length + 1, laps: LAPS + 1 });
    step(car, input, DT);
    const read = lapReadOf(L.LEVEL, sub, car);
    if (!read || !isFinite(read.trackDist)) continue;
    if (last === null) gone = read.trackDist > total / 2 ? read.trackDist - total : read.trackDist;
    else {
      let by = read.trackDist - last;
      if (by > total / 2) by -= total;
      if (by < -total / 2) by += total;
      const before = Math.floor(gone / total);
      gone += by;
      if (Math.floor(gone / total) > before && gone > 0) { if (before >= 0) laps.push(now - from); from = now; }
    }
    last = read.trackDist;
    sum.steps++; top = Math.max(top, Math.hypot(car.vx, car.vy));
    if (input.throttle > 0.95) { sum.full++; if (car.t.spinF || car.t.spinR) sum.spin++; }
    if (input.brake > 0.05) sum.brake++;
    if (Math.max(car.t.satF, car.t.satR) > 0.9) sum.corner++;
  }
  const share = (value) => Math.round(value / sum.steps * 100);
  return { lap: laps.length ? Math.min(...laps) : NaN, laps: laps.length, top: Math.round(top * 3.6), full: share(sum.full), spin: share(sum.spin), brake: share(sum.brake), limit: share(sum.corner), tyre: car.spec.tyre?.id ?? 'stock' };
}
const rule = specOf(event), builds = new Map();
for (const entry of poolOf(event)) for (const figure of figureText.split(',').map(Number)) {
  const id = roadIdOf(entry), stock = stockLevels(id);
  const best = stock && strongestBuild(id, stock, { bands: event.bands, engine: rule.engine.top, body: rule.body.top, most: figure });
  if (!best || best.kwPerTonne < 60) continue;
  const key = [id, best.levels.engine, best.levels.body].join('/');
  builds.set(key, { id, levels: best.levels, kw: best.kwPerTonne, figures: [...(builds.get(key)?.figures ?? []), figure] });
}
for (const { id, levels, kw, figures } of builds.values()) {
  const out = run(id, levels);
  console.log('BUILD', venue, id, levels.engine + '/' + levels.body, kw.toFixed(0) + ' kW/t', 'for ' + figures.join('+'), 'lap', out.lap.toFixed(2), JSON.stringify(out));
}
// one change at a time, on his car and the cars that lead at the figures
const CARS = [['coarsa-c', { engine: 4, body: 4, suspension: 4, drivetrain: 5, quality: 5 }]];
for (const id of ['pugoat-107', 'coarsa-f', 'pugoat-106']) for (const { id: own, levels, kw } of builds.values()) if (own === id && kw > 78) CARS.push([id, levels]);
const CHANGES = { base: {}, 'power +10%': { power: 1.1 }, 'power +30%': { power: 1.3 }, 'grip +10%': { grip: 1.1 }, 'gearing 10% shorter': { gearing: 1.1 }, 'gearing 10% taller': { gearing: 0.9 }, 'strong driver': { strong: true },
  'tyre all-season': { tyre: 'all-season' }, 'tyre tarmac-rally': { tyre: 'tarmac-rally' }, 'tyre wl-thrifty': { tyre: 'wl-thrifty' }, 'tyre radial-ta': { tyre: 'radial-ta' }, 'tyre pre-spun': { tyre: 'pre-spun' } };
for (const [id, levels] of CARS) {
  let base = NaN;
  for (const [words, change] of Object.entries(CHANGES)) {
    const out = run(id, levels, change);
    if (words === 'base') base = out.lap;
    console.log('CHANGE', venue, id, levels.engine + '/' + levels.body, specAt(id, levels).kwPerTonne.toFixed(0) + ' kW/t', 'may enter ' + fitsEvent(event, id, levels), '|', words, '|', out.lap.toFixed(2), ((out.lap / base - 1) * 100).toFixed(1) + ' %', JSON.stringify(out));
  }
}
