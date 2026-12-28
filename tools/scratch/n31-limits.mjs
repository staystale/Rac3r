// n31-limits.mjs - THE FOUR LIMITS OF EVERY EVENT (?statlimits) by the rep it opens at, against its
// class's best stock car, with the limits of before (?statlimits off, a second process); its rivals
// as dealt: over a limit, above stock and by how many levels, their slowest and front figures as
// shares of the way from stock to the limit. SAVE=file: which of that save's cars fit before and
// now (the code is read, never printed).
//   node tools/scratch/n31-limits.mjs
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { LINK_NAMES } from './n28-link.mjs';
const isOld = !!process.env.OLD;
for (const name of [...LINK_NAMES, 'inclass', 'earlyevents', 'mixrounds', 'fieldblend', 'allblend', 'clearcards', 'clearlimits', ...(isOld ? [] : ['statlimits'])]) process.env[name.toUpperCase()] = '1';
const { FIX } = await import('../../src/core/fixes.ts');
const { EVENTS, poolOf, rawPoolOf, limitOf, fitsEvent, fitsBracket } = await import('../../src/story/events.ts');
const { stockLevels } = await import('../../src/carlevels.ts');
const { roadIdOf } = await import('../../src/raceversions.ts');
const STATS = ['engine', 'body', 'suspension', 'drivetrain'], SHORT = ['E', 'B', 'S', 'D'];
const events = EVENTS.filter((event) => !event.coming && event.rivals).sort((one, two) => one.rep - two.rep);
let cars = [];
if (process.env.SAVE) {
  const { decodeSave } = await import('../../src/story/savecode.ts');
  const found = decodeSave(readFileSync(process.env.SAVE, 'utf8').trim());
  if (found.save) { cars = found.save.owned; console.log('SAVE rep', found.save.rep, 'cars', cars.map((car) => car.carId + ' ' + [...STATS, 'quality'].map((stat) => car.levels[stat]).join('/')).join(', ')); } else console.log('SAVE not read:', found.why);
}
const fits = Object.fromEntries(events.map((event) => [event.id, cars.map((car) => (fitsEvent(event, car.carId, car.levels) ? 1 : fitsBracket(event, car.carId, car.levels) ? 0 : -1))]));
if (isOld) { console.log('OLD ' + JSON.stringify({ fits, limits: Object.fromEntries(events.map((event) => [event.id, limitOf(event)])) })); process.exit(0); }
if (!FIX.statlimits) { console.log('statlimits is off'); process.exit(1); }
const child = spawnSync(process.execPath, ['tools/scratch/n31-limits.mjs'], { encoding: 'utf8', env: { ...process.env, OLD: '1', STATLIMITS: '' } });
const old = JSON.parse(child.stdout.split('\n').find((line) => line.startsWith('OLD ')).slice(4));
const { frontOf } = await import('../../src/story/frontrunners.ts');
const { frontLevelsFor, carsByDriver, carRangeOf } = await import('../../src/game/aiupgrades.ts');
const { uniqueModels } = await import('../../src/game/gridlook.ts');
const { dealSeedOf } = await import('../../src/story/eventrun.ts');
const { withGradedCars, blendOfField } = await import('../../src/story/fieldblend.ts');
const { canBeRival } = await import('../../src/carclass.ts');
const { lcg } = await import('../../src/core/random.ts');
const { racingClassOf } = await import('../../src/carclass.ts');
const { bandKeyOf } = await import('../../src/story/eventladder.ts');
const mean = (list) => list.reduce((sum, each) => sum + each, 0) / (list.length || 1), middle = (list) => list.slice().sort((one, two) => one - two)[list.length >> 1];
function deal(pool, many, seed) { const rnd = lcg(seed >>> 0), out = []; while (out.length < many) { const deck = pool.slice(); for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; } out.push(...deck); } return out.slice(0, many); }
const byRep = {}, wild = [];
let overAll = 0, all = 0;
for (const event of events) {
  const limit = limitOf(event), before = old.limits[event.id], stocks = rawPoolOf(event).map((entry) => stockLevels(roadIdOf(entry))).filter(Boolean);
  const best = STATS.map((stat) => Math.max(...stocks.map((each) => each[stat])));
  const raised = [], steps = [], aims = [], fields = [];
  let over = 0, outOfClass = 0, build = '', took = 0;
  for (let nth = 0; nth < 4; nth++) {
    const seed = dealSeedOf(event.id, 1 + nth, nth % event.venues.length);
    let front = frontOf(event, 1 + nth, undefined, event.rep);
    const began = performance.now();
    front = withGradedCars(event, front, blendOfField(event, event.rep, seed, front.slots), event.rep);
    const whole = front.pool ?? poolOf(event), pool = whole.filter(canBeRival).length ? whole.filter(canBeRival) : whole, quick = front.quick.filter(canBeRival), dealt = deal(pool, event.rivals, seed);
    front.slots.forEach((slot, order) => { if (quick.length && slot < event.rivals) dealt[slot] = quick[front.pick[order] % quick.length]; });
    const ids = carsByDriver(uniqueModels(dealt, pool, front.slots), front);
    if (!nth && front.aims && limit) { const tops = whole.map((entry) => carRangeOf(front, entry)).filter(Boolean), low = middle(tops.map((each) => each[0])), top = middle(tops.map((each) => each[1])); build = 'stock middle ' + low.toFixed(0) + ', limit x' + (top / low).toFixed(2) + ', front x' + (Math.max(...front.aims) / low).toFixed(2) + ', last x' + (Math.min(...front.aims) / low).toFixed(2); }
    ids.forEach((entry, i) => frontLevelsFor(front, roadIdOf(entry), seed, i));
    if (!nth) took = performance.now() - began;
    ids.forEach((entry, i) => {
      const id = roadIdOf(entry), stock = stockLevels(id), levels = frontLevelsFor(front, id, seed, i) ?? stock;
      if (!stock) return;
      all++;
      const ups = STATS.map((stat) => levels[stat] - stock[stat]);
      raised.push(ups.some((up) => up > 0) ? 1 : 0); steps.push(ups); fields.push(front.slots.includes(i) ? 'F' : '');
      if (limit && STATS.some((stat) => levels[stat] > limit[stat])) over++;
      const own = racingClassOf(id, levels);
      if (event.bands.length && !event.roadCars && !(own && event.bands.includes(bandKeyOf(own)))) outOfClass++;
    });
  }
  overAll += over;
  if (limit) (byRep[event.rep] ||= []).push({ raised, steps, room: STATS.map((stat, at) => limit[stat] - middle(stocks.map((each) => each[stat]))) });
  console.log(['EVENT ' + String(event.rep).padStart(4), event.kind, event.id, 'best stock ' + best.join('/'), limit ? 'LIMIT ' + STATS.map((stat, at) => SHORT[at] + limit[stat]).join(' ') : 'no level limit', before ? 'before E' + before.engine + ' B' + before.body : '-', event.boost ? 'UPGRADED +' + event.boost : '', 'over ' + over + ' out of class ' + outOfClass, 'upgraded ' + (mean(raised) * 100).toFixed(0) + '% by ' + STATS.map((stat, at) => mean(steps.map((each) => each[at])).toFixed(1)).join('/'), build, 'dealt in ' + took.toFixed(0) + ' ms'].join(' | '));
}
for (const [rep, rows] of Object.entries(byRep).sort(([one], [two]) => one - two)) {
  const steps = rows.flatMap((row) => row.steps), totals = steps.map((each) => each.reduce((sum, one) => sum + one, 0)), room = mean(rows.map((row) => row.room.reduce((sum, one) => sum + one, 0)));
  console.log('REP', rep, '| events', rows.length, '| at stock', (100 - mean(rows.flatMap((row) => row.raised)) * 100).toFixed(0) + '% | levels over stock E/B/S/D', [0, 1, 2, 3].map((at) => mean(steps.map((each) => each[at])).toFixed(1)).join('/'), '| over half way to the limit', (mean(totals.map((each) => (each > room / 2 ? 1 : 0))) * 100).toFixed(0) + '%');
}
console.log('OVER A LIMIT', overAll, 'of', all);
cars.forEach((car, at) => {
  const list = events.filter((event) => fits[event.id][at] !== old.fits[event.id][at]).map((event) => { const limit = limitOf(event); return (fits[event.id][at] === 1 ? '+ ' : '- ') + event.id + ' (' + event.rep + ') ' + STATS.filter((stat) => limit && car.levels[stat] > limit[stat]).map((stat) => stat + ' ' + car.levels[stat] + ' max ' + limit[stat]).join(', '); });
  const still = events.filter((event) => fits[event.id][at] === 0 && old.fits[event.id][at] === 0).map((event) => { const limit = limitOf(event); return event.id + ' ' + STATS.filter((stat) => limit && car.levels[stat] > limit[stat]).map((stat) => stat + ' ' + car.levels[stat] + ' max ' + limit[stat]).join(', '); });
  console.log('CAR', car.carId, STATS.map((stat) => car.levels[stat]).join('/'), '| fits now', events.filter((event) => fits[event.id][at] === 1).length, 'before', events.filter((event) => old.fits[event.id][at] === 1).length, '|', list.join('; ') || 'no change', still.length ? '| over before and now: ' + still.join('; ') : '');
});
