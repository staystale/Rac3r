// carlimitscheck.mjs - node test of story/carlimits.ts (?clearlimits): over every event and every
// car of its raw pool, at several upgrade levels: the allowed blocks agree with fitsEvent, the
// nearest build fits and is the nearest, "n MORE ALLOWED" is true level by level, swapFor gives the
// strongest car that fits, and with the switch off the offered car is what it was before the
// switch (the old file is read from git). node tools/carlimitscheck.mjs
import { spawnSync, execSync } from 'node:child_process';
import { writeFileSync, rmSync } from 'node:fs';

const BASE = '02d0309b1', OLD_FILE = 'src/story/_oldeventcar.ts';
const isOff = process.env.CLEARLIMITSOFF === '1';
Object.assign(process.env, { STORYEVENTS: '1', STORYMONEY: '1', STORYBANK: '1', STORYHUB: '1',
  STORY: '1', STORYCOSTS: '1', DAMAGELOOK: '1', EVENTLIMIT: '1', MOREEVENTS: '1',
  MORECIRCUITS: '1' });
if (!isOff) Object.assign(process.env, { CLEARCARDS: '1', CLEARLIMITS: '1' });
// OWNLIMITS=1: the same checks with every car's own limits (?ownlimits, and what it needs)
const isOwn = process.env.OWNLIMITS === '1' && !isOff;
if (isOwn) {
  for (const name of ['CAREERRAMP', 'FRONTRUNNERS', 'RIVALMIX2', 'FIELDBLEND', 'ALLBLEND',
    'STATLIMITS', 'ONECARD', 'OWNLIMITS', 'EARLYEVENTS', 'INCLASS']) process.env[name] = '1';
}
const { EVENTS, fitsBracket, fitsEvent, rawPoolOf, specOf } = await import('../src/story/events.ts');
const { stockLevels, LEVEL_MAX } = await import('../src/carlevels.ts');
const { roadIdOf } = await import('../src/raceversions.ts');
const { specAt } = await import('../src/seriesspec.ts');
const { ROSTER } = await import('../src/cars.ts');
const { limitsOf } = await import('../src/story/carlimits.ts');
const NEW = await import('../src/story/eventcar.ts');
const { FIX } = await import('../src/core/fixes.ts');

let failed = 0;
const check = (what, ok, detail = '') => {
  console.log((ok ? 'ok   ' : 'FAIL ') + what + (detail ? ' - ' + detail : ''));
  if (!ok) failed++;
};
let seed = 12345;
const random = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const events = EVENTS.filter((each) => !each.coming);
const carOf = (index, carId, levels, owed = 0) => ({ id: 'c' + index, carId,
  condition: 'good', levels, owed });
/** Random garages of 1-4 cars at stock or upgraded, for an event. */
function garageFor(event, index) {
  const pool = rawPoolOf(event).filter((id) => stockLevels(roadIdOf(id)) && ROSTER.some(
    (row) => row.id === id));
  const roster = ROSTER.filter((row) => stockLevels(row.id));
  const count = 1 + Math.floor(random() * 4), cars = [];
  for (let slot = 0; slot < count; slot++) {
    const source = random() < 0.7 && pool.length ? pool : roster.map((row) => row.id);
    const carId = source[Math.floor(random() * source.length)];
    const stock = stockLevels(roadIdOf(carId));
    cars.push(carOf(index * 10 + slot, carId, { ...stock,
      engine: Math.min(LEVEL_MAX, stock.engine + Math.floor(random() * 5)),
      body: Math.min(LEVEL_MAX, stock.body + Math.floor(random() * 4)) },
    random() < 0.2 ? 300 : 0));
  }
  return cars;
}
const power = (car) => specAt(car.carId, car.levels)?.kwPerTonne ?? 0;

if (isOff) {
  // the switch off: the car offered and the suitable cars are what they were
  writeFileSync(OLD_FILE, execSync('git show ' + BASE + ':src/story/eventcar.ts', { encoding:
    'utf8' }));
  const OLD = await import('../' + OLD_FILE);
  rmSync(OLD_FILE);
  let same = 0, differ = 0;
  events.forEach((event, index) => {
    for (let round = 0; round < 6; round++) {
      const cars = garageFor(event, index * 6 + round);
      const car = cars[0];
      const now = [NEW.swapFor(event, car, cars)?.id, NEW.suitableCars(event, cars).map((e) => e.id)
        .join()].join('|');
      const was = [OLD.swapFor(event, car, cars)?.id, OLD.suitableCars(event, cars).map((e) => e.id)
        .join()].join('|');
      if (now === was) same++; else differ++;
    }
  });
  check('switch off (clearlimits=' + FIX.clearlimits + '): swapFor and suitableCars as before',
    !FIX.clearlimits && differ === 0, same + ' same, ' + differ + ' differ');
  process.exit(failed ? 1 : 0);
}

check('switch on', FIX.clearlimits === true && FIX.ownlimits === isOwn);
// 1. the limits of every event x car pair at several builds
const BUILDS = [[0, 0], [1, 0], [0, 1], [2, 2], [4, 0], [0, 4], [5, 5], [9, 9]];
let pairs = 0, cases = 0, nulls = 0, over = 0, gaps = 0, bad = 0, nearest = 0, moreSaid = 0;
const note = (what) => { if (bad++ < 12) console.log('  BAD ' + what); };
for (const event of events) {
  for (const carId of rawPoolOf(event)) {
    const stock = stockLevels(roadIdOf(carId));
    if (!stock) continue;
    pairs++;
    BUILDS.forEach(([plusEngine, plusBody], build) => {
      const levels = { ...stock, engine: Math.min(LEVEL_MAX, stock.engine + plusEngine),
        body: Math.min(LEVEL_MAX, stock.body + plusBody) };
      const limits = limitsOf(event, carId, levels);
      cases++;
      const tag = event.id + '/' + carId + '/' + levels.engine + ',' + levels.body;
      if (!limits) {
        nulls++;
        // none: the event has no level rule, or no build from stock up fits
        if (specOf(event) && event.bands.length && fitsEvent(event, carId, stock)) {
          note('null although the stock car fits ' + tag);
        }
        return;
      }
      const { goal, allowed, more, take } = limits;
      if (!fitsEvent(event, carId, { ...levels, ...goal })) note('goal does not fit ' + tag);
      if (goal.engine > levels.engine || goal.body > levels.body || goal.engine < Math.min(
        stock.engine, levels.engine) || goal.body < Math.min(stock.body, levels.body)) {
        note('goal outside stock..levels ' + tag);
      }
      // nearest: a brute force of every build below, on a share of the cases (it is slow)
      if (build % 3 === 0) {
        nearest++;
        const off = levels.engine - goal.engine + levels.body - goal.body;
        for (let engine = Math.min(stock.engine, levels.engine); engine <= levels.engine; engine++) {
          for (let body = Math.min(stock.body, levels.body); body <= levels.body; body++) {
            const cost = levels.engine - engine + levels.body - body;
            const isBetter = cost < off || (cost === off && engine > goal.engine);
            if (isBetter && fitsEvent(event, carId, { ...levels, engine, body })) {
              note('a nearer build fits ' + tag + ' at ' + engine + ',' + body);
            }
          }
        }
      }
      for (const stat of ['engine', 'body']) {
        const other = stat === 'engine' ? 'body' : 'engine';
        let blockedBefore = false;
        for (let level = 1; level <= LEVEL_MAX; level++) {
          const truth = level <= stock[stat]
            || fitsEvent(event, carId, { ...levels, [stat]: level, [other]: goal[other] });
          if (allowed[stat][level - 1] !== truth) note('allowed differs ' + tag + ' ' + stat + level);
          if (!truth) blockedBefore = true;
          else if (blockedBefore) gaps++;
        }
        // MORE ALLOWED: true level by level, and the next level (if any) is blocked
        if ((take[stat] !== null) !== (levels[stat] > goal[stat])) note('take wrong ' + tag);
        if (take[stat] !== null) {
          over++;
          if (more[stat] !== 0 || take[stat] !== goal[stat]) note('over but more/take ' + tag);
          continue;
        }
        for (let step = 1; step <= more[stat]; step++) {
          if (!fitsEvent(event, carId, { ...levels, [stat]: levels[stat] + step,
            [other]: goal[other] })) note('promised level is blocked ' + tag + ' ' + stat + step);
        }
        const next = levels[stat] + more[stat] + 1;
        if (next <= LEVEL_MAX && fitsEvent(event, carId, { ...levels, [stat]: next,
          [other]: goal[other] })) note('run stops early ' + tag + ' ' + stat);
        if (more[stat] > 0) moreSaid++;
      }
    });
  }
}
check('limits agree with fitsEvent (' + pairs + ' pairs, ' + cases + ' builds)', bad === 0,
  nulls + ' with no limits, ' + over + ' stats over, ' + gaps + ' levels allowed again after a '
  + 'blocked one, ' + nearest + ' nearest-build brute forces, ' + moreSaid + ' "more" counts');

// 2. swapFor: the strongest car that fits and owes nothing
let swaps = 0, wrong = 0, sorted = 0;
events.forEach((event, index) => {
  for (let round = 0; round < 12; round++) {
    const cars = garageFor(event, index * 12 + round), car = cars[0];
    const pick = NEW.swapFor(event, car, cars);
    const fitting = cars.filter((each) => (!event.bands.length || fitsEvent(event, each.carId,
      each.levels)) && !(each.owed > 0));
    const own = (!event.bands.length || fitsEvent(event, car.carId, car.levels)) && !(car.owed > 0);
    if (own) { if (pick) wrong++; continue; }
    swaps++;
    const best = Math.max(0, ...fitting.map(power));
    if (!fitting.length ? !!pick : !pick || !fitting.includes(pick) || power(pick) < best) wrong++;
    const list = NEW.suitableCars(event, cars).map(power);
    if (list.every((value, at) => !at || list[at - 1] >= value)) sorted++;
  }
});
check('swapFor gives the strongest car that fits and owes nothing (' + swaps + ' garages)',
  wrong === 0, wrong + ' wrong, suitableCars sorted ' + sorted + ' of ' + swaps);

// 2b. ?ownlimits: a folk race's two limits come through limitsOf (the other two stay with the class)
if (isOwn) {
  const { carLimitOf } = await import('../src/story/events.ts');
  let folkOk = 0, folkWrong = 0;
  for (const event of events.filter((each) => each.roadCars && each.rivals)) {
    for (const id of new Set(rawPoolOf(event).map(roadIdOf))) {
      const stock = stockLevels(id), top = carLimitOf(event, id);
      if (!stock || top.suspension >= LEVEL_MAX) continue;
      // (a road car is raced upgraded: the nearest build that fits, then one level over)
      let fit = null;
      for (let engine = stock.engine; engine <= LEVEL_MAX && !fit; engine++) {
        for (let body = stock.body; body <= LEVEL_MAX && !fit; body++) {
          const levels = { ...stock, engine, body };
          if (fitsEvent(event, id, levels)) fit = levels;
        }
      }
      if (!fit) continue;
      const at = limitsOf(event, id, { ...fit, suspension: top.suspension + 1 });
      if (limitsOf(event, id, fit) && at && at.take.suspension === top.suspension) folkOk++;
      else folkWrong++;
    }
  }
  check('folk races: limitsOf says what to take SUSPENSION down to', folkOk > 0 && !folkWrong,
    folkOk + ' ok, ' + folkWrong + ' wrong');
}

// 3. the switch off, in a second process
const off = spawnSync(process.execPath, ['tools/carlimitscheck.mjs'], { encoding: 'utf8',
  env: { ...process.env, CLEARLIMITSOFF: '1', CLEARLIMITS: '', CLEARCARDS: '' } });
process.stdout.write(off.stdout + off.stderr);
check('the switch-off run', off.status === 0);
if (!isOwn) {
  const own = spawnSync(process.execPath, ['tools/carlimitscheck.mjs'], { encoding: 'utf8',
    env: { ...process.env, OWNLIMITS: '1' } });
  process.stdout.write(own.stdout + own.stderr);
  check('the own-limits run', own.status === 0);
}
console.log(failed ? failed + ' FAILED' : 'all ok');
process.exit(failed ? 1 : 0);
