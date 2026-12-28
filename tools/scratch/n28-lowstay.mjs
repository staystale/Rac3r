// n28-lowstay.mjs - ?lowstay OFF AGAINST ON IN RACES: the AI field on the real page (fake clock,
// nothing drawn, the owner's link's switches), the player's car driven by the game's AI too; how
// often each car lifted, rolled over and was hit, how far the field got, and a hash of every car's
// path (a tall field must be the same off and on).
//   node tools/scratch/n28-lowstay.mjs [RACES] [SEEDS=3] ; env CONC (3), MAX_MIN (20), FROM (the first seed, 1)
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { openPage, sha, SETTLE_MS } from '../lib/determinism.mjs';
import { LINK_NAMES } from './n28-link.mjs';

const RACES = {
  tarmac: { level: 'brands-snatch-indy', car: 'wrz-awd', secs: 200, opts: { ai: 9, aiCars: 'class', diff: 3, laps: 4 } },
  hatches: { level: 'thruston', car: 'focust-rs', secs: 220, opts: { ai: 9, aiCars: 'class', diff: 3, laps: 3 } },
  gravel: { level: 'birdsmess', car: 'wrz-awd', secs: 200, opts: { ai: 5, aiCars: 'class', diff: 3, laps: 4, rx: true } },
  hill: { level: 'gurston-frown', car: 'wrz-awd', secs: 120, opts: { ai: 5, aiCars: 'class', diff: 3, laps: 1 } },
  tall: { level: 'brands-snatch-indy', car: 'transfit-van', secs: 150, opts: { ai: 7, aiCars: 'same', diff: 3, laps: 3 } },
};
const [names = Object.keys(RACES).join(','), seeds = '3'] = process.argv.slice(2);
const jobs = [], rows = [], errors = [], T0 = Date.now();
const FROM = +(process.env.FROM || 1);
for (let seed = FROM; seed < FROM + +seeds; seed++) for (const name of names.split(',')) for (const on of [false, true]) jobs.push({ name, seed, on });
const server = await startServer(), browser = await launchBrowser({ args: ['--mute-audio'] });
async function race({ name, seed, on }) {
  const one = RACES[name], page = await openPage(browser, server.url, one.level, errors, '&skip=world,ground,car' + [...LINK_NAMES, ...(on ? ['lowstay'] : [])].map((each) => '&' + each + '=1').join(''), 1);
  try {
    await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
    await page.evaluate((value) => window.__rt.seed(value), seed * 11);
    await page.evaluate(([level, car, opts]) => window.__game.launch(level, car, { ...opts, aiUp: { steps: 3, ahead: 0, inClass: false }, levels: { engine: 8, body: 6, suspension: 8, drivetrain: 7, quality: 8 } }), [one.level, one.car, one.opts]);
    await page.waitForTimeout(SETTLE_MS);
    const out = await page.evaluate(async ([secs, laps]) => {
      const game = window.__game, { createAIDriver } = await import('/src/ai/circuit.ts'), { aiTraits } = await import('/src/ai/traits.ts');
      const driver = createAIDriver(game.level, aiTraits(3, 0, 6, 99));
      game.input.update = (dt) => ({ steer: 0, throttle: 0, brake: 0, handbrake: 0, ...driver.drive(game.car, Math.max(dt, 1 / 120), { cars: game.ai.map((each) => each.car), hold: !game.start.green, lap: 1, laps }), reverse: 0, shiftUp: false, shiftDown: false });
      const cars = [game.car, ...game.ai.map((each) => each.car)], seen = cars.map(() => ({ lifts: 0, rolls: 0, was: 'none' })), path = [];
      for (let frame = 0; frame < secs * 60; frame++) {
        window.__rt.step(1);
        cars.forEach((car, at) => {
          const phase = car.roll?.phase ?? 'none', mark = seen[at];
          if (phase === 'tipping' && mark.was !== 'tipping') mark.lifts++;
          if (phase === 'rolling' && mark.was !== 'rolling' && mark.was !== 'side' && mark.was !== 'roof') mark.rolls++;
          mark.was = phase;
        });
        if (frame % 30 === 0) path.push(cars.map((car) => [car.x, car.y, car.heading].map((v) => v.toFixed(4)).join(' ')).join(';'));
      }
      const sum = (list) => list.reduce((all, each) => all + each, 0), total = game.level.subtrack?.totalDist || 1;
      return { ids: [...new Set(cars.map((car) => car.spec.id.split('#')[0]))], n: game.ai.length, aiLifts: sum(seen.slice(1).map((one) => one.lifts)), aiRolls: sum(seen.slice(1).map((one) => one.rolls)), myLifts: seen[0].lifts, myRolls: seen[0].rolls, aiHits: sum(cars.slice(1).map((car) => car.dmgHits || 0)), aiLaps: +(sum(game.ai.map((each) => each.car._prog || 0)) / total / game.ai.length).toFixed(2), path: path.join('|') };
    }, [one.secs, one.opts.laps]);
    out.hash = sha(out.path).slice(0, 10);
    delete out.path;
    return out;
  } finally { await page.context().close(); }
}
let next = 0;
await Promise.all(Array.from({ length: +(process.env.CONC || 3) }, async () => {
  while (next < jobs.length && Date.now() - T0 < +(process.env.MAX_MIN || 20) * 60000) {
    const job = jobs[next++];
    try { const row = { ...job, ...await race(job) }; rows.push(row); console.log('RACE', job.name, 'seed', job.seed, job.on ? 'ON ' : 'OFF', JSON.stringify(row)); }
    catch (err) { console.log('FAILED RUN', job.name, job.seed, job.on, String(err).slice(0, 300)); }
  }
}));
for (const name of names.split(',')) for (const on of [false, true]) {
  const mine = rows.filter((row) => row.name === name && row.on === on), sum = (key) => mine.reduce((all, row) => all + row[key], 0);
  console.log('SUM', name, on ? 'ON ' : 'OFF', 'races', mine.length, 'cars', sum('n'), '| AI lifts', sum('aiLifts'), 'rolls', sum('aiRolls'), 'hits', sum('aiHits'), 'mean laps', (sum('aiLaps') / mine.length).toFixed(2), '| player lifts', sum('myLifts'), 'rolls', sum('myRolls'), '| hashes', mine.sort((a, b) => a.seed - b.seed).map((row) => row.hash).join(' '));
}
console.log('page errors', errors.length, errors.slice(0, 3).join(' | '), 'in', Math.round((Date.now() - T0) / 1000), 's');
await browser.close(); server.stop(); process.exit(0);
