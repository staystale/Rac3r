// statlimitscheck.mjs - ONE LIMIT A STAT FOR ALL (?statlimits): every stock car of a bracket fits
// its event; story/carlimits.ts agrees with fitsEvent over all four stats and finds the nearest
// build (against a brute force), quickly; the limits climb with the rep; off, there are two.
//   node tools/statlimitscheck.mjs
const isOff = process.env.STATLIMITSOFF === '1';
for (const name of ['storyevents', 'morecircuits', 'moreevents', 'earlyevents', 'clearcards',
  'eventlimit', 'clearlimits', 'careerramp', 'frontrunners', 'rivalmix2', 'fieldblend',
  'allblend', ...(isOff ? [] : ['statlimits'])]) process.env[name.toUpperCase()] = '1';
import { spawnSync } from 'node:child_process';
const { FIX } = await import('../src/core/fixes.ts');
const { EVENTS, LIMIT_STATS, fitsBracket, fitsEvent, limitOf, rawPoolOf } =
  await import('../src/story/events.ts');
const { limitsOf } = await import('../src/story/carlimits.ts');
const { LEVEL_MAX, stockLevels } = await import('../src/carlevels.ts');
const { roadIdOf } = await import('../src/raceversions.ts');
let failed = 0;
const check = (what, isOk, detail = '') => {
  console.log((isOk ? 'ok   ' : 'FAIL ') + what + (detail ? ' - ' + detail : ''));
  if (!isOk) failed++;
};
const events = EVENTS.filter((each) => !each.coming && limitOf(each));
if (isOff) {
  check('off: two stats have a limit', !FIX.statlimits && LIMIT_STATS.join() === 'engine,body'
    && events.every((each) => Object.keys(limitOf(each)).join() === 'engine,body'));
  process.exit(failed ? 1 : 0);
}
check('on: four stats have a limit', FIX.statlimits && events.length > 0
  && events.every((each) => LIMIT_STATS.length === 4 && LIMIT_STATS.every((stat) =>
    limitOf(each)[stat] >= 1 && limitOf(each)[stat] <= LEVEL_MAX)), events.length + ' events');
const shut = events.flatMap((event) => rawPoolOf(event).filter((entry) => {
  const stock = stockLevels(roadIdOf(entry));
  return stock && fitsBracket(event, roadIdOf(entry), stock)
    && !fitsEvent(event, roadIdOf(entry), stock);
}).map((entry) => event.id + ' ' + entry));
check('no stock car of a bracket is over its limit', !shut.length, shut.join(', '));
check('from rep 750 there is no limit below the top', events.filter((each) => each.rep >= 750)
  .every((each) => LIMIT_STATS.every((stat) => limitOf(each)[stat] === LEVEL_MAX)));

let seed = 4711, builds = 0, bad = 0, slowest = 0, spent = 0;
const random = (many) => (seed = (seed * 48271) % 2147483647) % many;
const note = (what) => { if (bad++ < 8) console.log('  BAD ' + what); };
const downTo = (top, least) => Array.from({ length: Math.max(0, top - least + 1) },
  (unused, at) => top - at);
for (const event of events) {
  const pool = rawPoolOf(event).map(roadIdOf).filter((id) => stockLevels(id));
  for (let nth = 0; nth < 3; nth++) {
    const carId = pool[random(pool.length)], stock = stockLevels(carId), levels = { ...stock };
    for (const stat of LIMIT_STATS) levels[stat] = Math.min(LEVEL_MAX, stock[stat] + random(6));
    const began = performance.now(), limits = limitsOf(event, carId, levels);
    const took = performance.now() - began, tag = event.id + ' ' + carId + ' '
      + Object.values(levels).join('/');
    builds++;
    spent += took;
    slowest = Math.max(slowest, took);
    let best = Infinity;
    for (const engine of downTo(levels.engine, stock.engine)) {
      for (const body of downTo(levels.body, stock.body)) {
        for (const suspension of downTo(levels.suspension, stock.suspension)) {
          for (const drivetrain of downTo(levels.drivetrain, stock.drivetrain)) {
            const off = levels.engine - engine + levels.body - body + levels.suspension
              - suspension + levels.drivetrain - drivetrain;
            if (off < best && fitsEvent(event, carId, { ...levels, engine, body, suspension,
              drivetrain })) best = off;
          }
        }
      }
    }
    if (!limits) {
      if (best < Infinity) note('no limits although a build fits ' + tag);
      continue;
    }
    const off = LIMIT_STATS.reduce((sum, stat) => sum + levels[stat] - limits.goal[stat], 0);
    if (off !== best) note('not the nearest build ' + tag + ': ' + off + ' off, ' + best + ' do');
    for (const stat of LIMIT_STATS) {
      if ((limits.take[stat] !== null) !== (levels[stat] > limits.goal[stat])) note('take ' + tag);
      for (let step = 1; step <= limits.more[stat]; step++) {
        if (!fitsEvent(event, carId, { ...levels, ...limits.goal, [stat]: levels[stat] + step })) {
          note('a level said to be allowed is not ' + tag + ' ' + stat);
        }
      }
    }
  }
}
check('the words agree with fitsEvent, the nearest build is the nearest', !bad, builds
  + ' builds, ' + (spent / builds).toFixed(1) + ' ms each, the slowest ' + slowest.toFixed(0));
const off = spawnSync(process.execPath, ['tools/statlimitscheck.mjs'], { encoding: 'utf8',
  env: { ...process.env, STATLIMITSOFF: '1', STATLIMITS: '' } });
process.stdout.write(off.stdout + off.stderr);
check('the switch-off run', off.status === 0);
console.log(failed ? failed + ' FAILED' : 'ALL OK');
process.exit(failed ? 1 : 0);
