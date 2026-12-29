// n46-solo.mjs - ONE SAME DRIVER ALONE in the best, middle and worst car (by stock figure) of some
// events, at the event's venue: as sold, at today's limits (the class's best stock car's level +
// the rep's levels, all four stats) and at the car's own limits (?ownlimits). One ROW line a run.
//   OWNLIMITS=1 node tools/scratch/n46-solo.mjs EVENT,EVENT      env: CONC (4), MAX_S
import { spawn } from 'node:child_process';
import { LINK_NAMES } from './n28-link.mjs';
for (const name of [...LINK_NAMES, 'earlyevents', 'mixrounds', 'fieldblend', 'allblend', 'inclass', 'clearcards', 'clearlimits', 'statlimits', 'onecard', 'ownlimits']) process.env[name.toUpperCase()] = '1';
const { EVENTS, poolOf, carLimitOf, limitOf } = await import('../../src/story/events.ts');
const { groundOf, paceFigure, partsWorth } = await import('../../src/story/carpace.ts');
const { roadIdOf } = await import('../../src/raceversions.ts');
const { stockLevels, levelMods, faultMods } = await import('../../src/carlevels.ts');
const { specAt: specAtFor } = await import('../../src/seriesspec.ts');
const STATS = ['engine', 'body', 'suspension', 'drivetrain'];
const jobs = [];
for (const id of process.argv[2].split(',')) {
  const event = EVENTS.find((each) => each.id === id), ground = groundOf(event);
  const figureOf = (car, levels) => paceFigure(car, specAtFor(car, levels)?.kwPerTonne ?? NaN, ground) * partsWorth(car, levels, ground);
  const cars = [...new Set(poolOf(event).map(roadIdOf))].filter((car) => stockLevels(car) && carLimitOf(event, car))
    .sort((one, two) => figureOf(two, stockLevels(two)) - figureOf(one, stockLevels(one)));
  // (PICKS=carId,middle: only those cars, 'middle' being the pool's middle car as sold)
  const picks = process.env.PICKS ? process.env.PICKS.split(',').map((one) => (one === 'middle'
    ? ['middle', cars[cars.length >> 1]] : ['picked', one]))
    : [['best', cars[0]], ['middle', cars[cars.length >> 1]], ['worst', cars.at(-1)]];
  const upTo = (car, limit) => Object.fromEntries(Object.entries(stockLevels(car)).map(([stat, level]) => [stat, STATS.includes(stat) ? Math.max(level, limit[stat]) : level]));
  for (const [place, car] of picks) {
    const builds = { stock: stockLevels(car), today: upTo(car, limitOf(event)), own: upTo(car, carLimitOf(event, car)) };
    for (const [build, levels] of Object.entries(builds)) jobs.push({ event: id, track: event.venues[0], id: car, place, build, levels, figure: figureOf(car, levels) });
  }
}
const CONC = +(process.env.CONC || 4), T0 = Date.now(), MAX_S = +(process.env.MAX_S || 100000);
if (process.env.CHILD === undefined) {
  let next = 0, done = 0;
  await Promise.all(Array.from({ length: CONC }, () => new Promise((over) => {
    const child = spawn(process.execPath, process.argv.slice(1), { env: { ...process.env, CHILD: '1' }, stdio: ['pipe', 'pipe', 'inherit'] });
    let kept = '';
    child.stdout.on('data', (data) => {
      kept += data;
      const lines = kept.split('\n'); kept = lines.pop();
      for (const line of lines) {
        if (line.startsWith('ROW ')) { console.log(line); done++; }
        if (line === 'READY') { if (next < jobs.length && (Date.now() - T0) / 1000 < MAX_S) child.stdin.write(next++ + '\n'); else child.stdin.end(); }
      }
    });
    child.on('exit', over);
  })));
  console.log('RUNS', done, 'of', jobs.length, 'in', Math.round((Date.now() - T0) / 1000), 's');
  process.exit(0);
}
const { makeCar, step, reset, PHYSICS_STEP_SECONDS: DT } = await import('../../src/vehicle.ts');
const L = await import('../../src/lab.ts');
const { addStageLevels } = await import('../../src/stagegen.ts');
addStageLevels();
const { createAIDriver } = await import('../../src/ai/circuit.ts');
const { aiTraits } = await import('../../src/ai/traits.ts');
const { climbDials } = await import('../../src/story/careerramp.ts');
const { steerLockOf } = await import('../../src/levelspec.ts');
const { specAt } = await import('../../src/seriesspec.ts');
const { applyTyre, fittedTyre, ROSTER } = await import('../../src/cars.ts');
const { conditionTyreFitter } = await import('../../src/ai/tyrechoice.ts');
const DIFF = Number(process.env.DIFF ?? 2), SEED = 4;
/** The best lap of three (a stage: its one run), s; null when it never got round. */
function drive({ event, track, id, place, build, levels, figure }) {
  let state = 1;
  Math.random = () => { state = (state * 16807) % 2147483647; return state / 2147483647; };
  if (L.LEVEL?.id !== track) L.setLevel(track);
  L.clearWear();
  const sub = L.LEVEL.subtrack, total = sub.totalDist, spawnAt = L.LEVEL.spawn, stage = L.LEVEL.stage?.finish, goal = stage ?? total * 3;
  const stock = stockLevels(id);
  const car = makeCar(id);
  car.spec = { ...car.spec, id: id + '#1' };
  Object.assign(car.mods, levelMods(id, levels), faultMods({ ...levels, quality: 10 })); Object.assign(car.spec, steerLockOf(id, levels));
  // (a driver plans for the grip its SUSPENSION gives, as game/aiupgrades.ts sets it for a rival)
  if (levels.suspension > stock.suspension) car.spec.planGrip = car.mods.gripLat;
  applyTyre(car.spec, fittedTyre(ROSTER.find((each) => each.id === id)).id);
  const traits = aiTraits(DIFF, 0, 1, SEED, { ...climbDials(DIFF, 1), spread: 0, mistakes: 0 });
  conditionTyreFitter()(car.spec, car.mods, traits.skill, SEED);
  reset(car, spawnAt.x, spawnAt.y, spawnAt.heading);
  const drv = createAIDriver(L.LEVEL, traits), laps = [];
  let time = 0, prog = null, last = 0, from = 0, off = 0;
  while (time < 400 && prog !== goal) {
    L.barrierClamp(car); L.solidClamp(car); L.applyGround(car, DT);
    step(car, drv.drive(car, DT, { cars: [], lap: 1, laps: 3 }), DT); time += DT;
    const at = L.querySubtrack(sub, car.x, car.y);
    if (!isFinite(at.dist)) continue;
    if (at.dist > sub.width / 2) off += DT;
    if (prog === null) prog = at.trackDist > total / 2 ? at.trackDist - total : at.trackDist;
    else {
      let gone = at.trackDist - last;
      if (gone > total / 2) gone -= total; if (gone < -total / 2) gone += total;
      const before = Math.floor(prog / total);
      prog += gone;
      if (!stage && prog > 0 && Math.floor(prog / total) > before) { if (before >= 0) laps.push(time - from); from = time; }
    }
    last = at.trackDist;
    if (prog >= goal) break;
  }
  const best = stage ? (prog >= goal ? time : null) : laps.length > 1 ? Math.min(...laps.slice(1)) : null;
  return { event, track, id, place, build, levels: STATS.map((stat) => levels[stat]).join('/'), figure: +figure.toFixed(3), lap: best && +best.toFixed(2), off: +off.toFixed(1) };
}
let queue = '';
console.log('READY');
for await (const data of process.stdin) {
  queue += data;
  const lines = queue.split('\n'); queue = lines.pop();
  for (const line of lines) {
    try { console.log('ROW ' + JSON.stringify(drive(jobs[+line]))); } catch (err) { console.error('FAIL', JSON.stringify(jobs[+line]), String(err.stack).slice(0, 300)); }
    console.log('READY');
  }
}
process.exit(0);
