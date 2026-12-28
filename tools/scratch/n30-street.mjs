// n30-street.mjs - A STORY STREET RACE, HEADLESS, today's field against ?allblend's graded one: the
// game's own page stepped on the fake clock (as _gstreetsim.mjs), the launch as menu/storystreet.ts
// startRace makes it, the highway autopilot in the player's car. A row a race: place, how it ended,
// the rivals' spread along the road at the flag and the biggest hole between two of them, in seconds.
//   node tools/scratch/n30-street.mjs CAR@E/B/S/D/Q REP RACES [SETS=today,graded] [RIVALS=8] [KM=4]
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { openPage, SETTLE_MS } from '../lib/determinism.mjs';
import { LINK_NAMES } from './n28-link.mjs';
const [car, rep, races, sets = 'today,graded', rivals = '8', km = '4'] = process.argv.slice(2);
const [id, given] = car.split('@'), [engine, body, suspension, drivetrain, quality] = given.split('/').map(Number);
const names = [...LINK_NAMES, 'inclass', 'earlyevents', 'mixrounds', 'fieldblend', 'allblend', 'clearcards', 'clearlimits', 'statlimits'].map((name) => '&' + name + '=1').join('');
const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] }), errors = [], CAP = 420, T0 = Date.now(), MAX_S = +(process.env.MAX_S || 600);
const rows = [], jobs = [];
for (let nth = +(process.env.FROM || 0); nth < +races; nth++) for (const set of sets.split(',')) jobs.push({ nth, set });
async function one({ nth, set }) {
  const page = await openPage(browser, server.url, 'highway', errors, names + (set === 'climb' ? '&streetclimb=1' : '') + '&skip=world,ground,car&autopilot=1');
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
  await page.evaluate((seed) => window.__rt.seed(seed), 1000 + nth * 77);
  const field = await page.evaluate(async (arg) => {
    const { rampTune } = await import('/src/story/careerramp.ts'), { blendStreet, streetPoints } = await import('/src/story/fieldblend.ts'), { classMates, racingClassOf } = await import('/src/carclass.ts');
    const { bandKeyOf } = await import('/src/story/eventladder.ts'), { startSlotByRep, rivalLine } = await import('/src/story/gridplace.ts');
        const { tuneAtClimb } = await import('/src/story/careerramp.ts'), { streetRangeAt } = await import('/src/story/streetclimb.ts'), { fieldStepAt } = await import('/src/story/fieldblend.ts');
    const key = 1000 + arg.nth * 7, diff = 2, tune = arg.set === 'climb' ? tuneAtClimb(diff, streetRangeAt(arg.rep, fieldStepAt(arg.rep)).centre, key) : rampTune(diff, arg.rep, key), raced = racingClassOf(arg.id, arg.levels), mates = classMates(arg.id, arg.levels);
    const graded = arg.set === 'today' ? null : blendStreet({ key, rivals: arg.rivals, rampRep: arg.rep, tune }, diff, mates, bandKeyOf(raced));
    // (SETS line: the rivals lined up slowest first, as menu/storystreet.ts asks)
    const points = streetPoints?.({ key, rivals: arg.rivals, rampRep: arg.rep });
    // (strict: a strict ladder, each up to one place off, to compare with)
    const strict = async () => { const { seededRandom } = await import('/src/story/storyday.ts'), random = seededRandom(key + 7919), out = []; points.map((point, i) => i).sort((one, two) => points[one] - points[two]).map((rival, place) => ({ rival, at: place + random() * 2 - 1 })).sort((one, two) => one.at - two.at).forEach(({ rival }, place) => { out[rival] = place; }); return out; };
    const aiLine = arg.set === 'line' ? rivalLine(points, key) : arg.set === 'strict' ? await strict() : undefined;
    window.__game.launch('highway', arg.id, { aiLine, ai: arg.rivals, diff, aiCars: 'class', aiTune: graded?.tune ?? tune, ...(graded ? { aiFront: graded.front, aiPool: graded.front.pool } : {}), road: 'motorway', scenery: 'countryside', traffic: 0.4, litter: 0.2, finish: 'km' + arg.km,
      levels: arg.levels, dealSeed: key, gridSlot: startSlotByRep('street', arg.rep, arg.rivals, key) });
    return { band: bandKeyOf(raced), points: streetPoints?.({ key, rivals: arg.rivals, rampRep: arg.rep }) };
  }, { id, levels: { engine, body, suspension, drivetrain, quality }, rep: +rep, rivals: +rivals, km: +km, nth, set });
  await page.waitForTimeout(SETTLE_MS);
  await page.evaluate(() => window.__game.setAutopilot(true));
  let last = null, why = 'timeout', start = null, touched = 0;
  for (let seconds = 0; seconds < CAP; seconds += 2) {
    last = await page.evaluate(() => {
      let touches = 0, close = new Set();
      for (let i = 0; i < 20; i++) {
        window.__rt.step(6);
        const me = window.__game.car, now = new Set();
        window.__game.ai.forEach((each, k) => { const c = each.car; if (me && c && Math.hypot(c.x - me.x, c.y - me.y) < 2.3 && Math.hypot(c.vx - me.vx, c.vy - me.vy) > 3) { now.add(k); if (!close.has(k)) touches++; } });
        close = now;
      }
      const game = window.__game, flow = game.flow;
      const cars = game.ai.map((each) => ({ id: String(each.car.spec.id).split('#')[0] + ' x' + (each.car.mods.power ?? 1).toFixed(2), s: each.car._hwf ? each.car._hwf.s : null, v: Math.hypot(each.car.vx, each.car.vy) }));
      return { touches, state: flow.state, why: flow.endWhy || null, t: flow.t, place: flow.myPlace ?? (flow.order ? flow.order() : null), dist: game.hwDist, cars, home: (flow.results || []).map((each) => each.done).filter((each) => each != null) };
    });
    if (seconds === 20) start = await page.evaluate(async () => { const { hurtOf } = await import('/src/story/repairbill.ts'), game = window.__game; const sum = (car) => Object.values(hurtOf(car)).flat().reduce((all, each) => all + (+each || 0), 0); return { hurtCars: [game.car, ...game.ai.map((each) => each.car)].filter((car) => sum(car) > 0.001).length, slow: game.ai.filter((each) => Math.hypot(each.car.vx, each.car.vy) < 8).length, order: game.ai.map((each, i) => [i, each.car._slot, Math.round(each.car._hwf?.s ?? 0)]) }; });
    touched += last.touches;
    if (last.state === 'done') { why = last.why; break; }
  }
  const along = last.cars.map((each) => each.s).filter((each) => each !== null).sort((one1, two) => two - one1), hole = Math.max(0, ...along.slice(1).map((each, i) => along[i] - each)), mean = last.dist / Math.max(1, last.t);
  await page.context().close();
  const row = { ends: last.cars.map((each) => each.s && Math.round(each.s)), start, set, nth, touches: touched, place: last.place, why, t: +last.t.toFixed(1), spreadS: +((along[0] - along.at(-1)) / mean).toFixed(1), holeS: +(hole / mean).toFixed(1), still: last.cars.filter((each) => each.v < 1).length, home: last.home.length, field, cars: last.cars.map((each) => each.id).join(', ') };
  rows.push(row); console.log('ROW ' + JSON.stringify(row));
}
let next = 0;
await Promise.all(Array.from({ length: 3 }, async () => { while (next < jobs.length && (Date.now() - T0) / 1000 < MAX_S) { const job = jobs[next++]; try { await one(job); } catch (err) { console.log('FAIL', JSON.stringify(job), String(err).slice(0, 200)); } } }));
for (const set of sets.split(',')) { const mine = rows.filter((row) => row.set === set), mean = (key) => (mine.reduce((sum, row) => sum + row[key], 0) / mine.length).toFixed(1); if (mine.length) console.log('SET', set, 'races', mine.length, 'places', mine.map((row) => row.place).join(' '), 'time', mean('t'), 'spread s', mean('spreadS'), 'hole s', mean('holeS'), 'still', mean('still'), 'touches', mean('touches')); }
console.log('page errors:', [...new Set(errors)].slice(0, 3).join(' | ') || 'none');
await browser.close(); server.stop?.(); process.exit(0);
