// _enginedeath-measure.mjs - HOW OFTEN WOULD ?enginedeath's two rules fire? Measures only, changes
// nothing. A real AI race in the browser (fake time, every car's damage read every frame): per car,
// each time a rule's number is crossed (edge, re-armed 0.1 under) the car, its engine place and the
// size of the frame's jump are logged. Rules: (a) the engine's corner pair crushed - the harder
// corner (a-max) or both corners (a-both) at 0.98, in one frame's hit (a-one: that frame's jump
// of the pair's harder corner is 0.5 or more) - and (b) all four corners' mean over 0.8; the AI's
// own put-back threshold (mean over 0.6) is logged beside them for scale.
// [CHECK_PORT=8192] SEC=240 AI=7 node tools/scratch/_enginedeath-measure.mjs level[:rx] seed [extra]
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { installDeterminism, SETTLE_MS, launchLevel, installDriver } from '../lib/determinism.mjs';

const env = process.env;
const [levelArg, seedArg = '1', extra = ''] = process.argv.slice(2);
const [LEVEL, rxFlag] = levelArg.split(':');
const SEED = +seedArg, SECS = +(env.SEC || 180), AI = +(env.AI || 7);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1,
  isMobile: true, hasTouch: true });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (err) => errors.push(String(err)));
await page.addInitScript(installDeterminism);
await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&level=${LEVEL}`
  + `&skip=world,ground,car${extra}`);
await page.waitForFunction('window.__game && window.__rt', null, { polling: 50, timeout: 30000 });
await page.waitForTimeout(SETTLE_MS);
await page.evaluate((seed) => { window.__rt.seed(seed); dispatchEvent(new KeyboardEvent('keydown',
  { key: 'x' })); window.__rt.step(10); }, SEED);
await page.evaluate(launchLevel, [LEVEL, { ai: AI, rx: rxFlag === 'rx',
  weather: { mode: 'dry', season: 2 } }]);
await page.waitForTimeout(SETTLE_MS);
await page.evaluate(installDriver);
await page.evaluate(async () => {
  const bits = await import('/src/carbits.ts'), g = window.__game;
  const state = new Map(), events = [];
  const RULES = [
    ['a-max', (d, ends) => Math.max(d[ends[0]], d[ends[1]]), 0.98],
    ['a-both', (d, ends) => Math.min(d[ends[0]], d[ends[1]]), 0.98],
    ['a-max.9', (d, ends) => Math.max(d[ends[0]], d[ends[1]]), 0.9],
    ['b-mean.8', (d) => (d[0] + d[1] + d[2] + d[3]) / 4, 0.8],
    ['b-mean.7', (d) => (d[0] + d[1] + d[2] + d[3]) / 4, 0.7],
    ['put-back-mean.6', (d) => (d[0] + d[1] + d[2] + d[3]) / 4, 0.6],
  ];
  window.__watch = () => {
    window.__rt.step(1);
    window.__frames = (window.__frames || 0) + 1;
    const cars = [g.car, ...g.ai.map((rival) => rival.car)];
    cars.forEach((car, who) => {
      if (!car.dmg) return;
      const id = car.spec.id, place = bits.bitsOf(id).engine;
      const ends = place === 'front' ? [0, 1] : [2, 3];
      const mine = state.get(car) || { prev: [0, 0, 0, 0], armed: {}, peak: {} };
      state.set(car, mine);
      for (const [name, fn, at] of RULES) {
        const now = fn(car.dmg, ends), before = fn(mine.prev, ends);
        mine.peak[name] = Math.max(mine.peak[name] || 0, now);
        if (now < at - 0.1) mine.armed[name] = false;
        if (now >= at && !mine.armed[name]) {
          mine.armed[name] = true;
          const jump = Math.max(car.dmg[ends[0]] - mine.prev[ends[0]],
            car.dmg[ends[1]] - mine.prev[ends[1]]);
          events.push({ rule: name, who, id, place, t: +(window.__frames / 60).toFixed(1),
            jump: +jump.toFixed(2),
            before: +before.toFixed(2), hits: car.dmgHits, oneHit: jump >= 0.5 });
        }
      }
      mine.prev = car.dmg.slice();
    });
  };
  window.__events = events;
  window.__state = state;
});
for (let sec = 0; sec < SECS; sec++) {
  await page.evaluate(() => { for (let k = 0; k < 60; k++) window.__watch(); });

}
const out = await page.evaluate(() => {
  const g = window.__game;
  const cars = [g.car, ...g.ai.map((rival) => rival.car)];
  return { events: window.__events, cars: cars.length, done: g.lap.lap, t: window.__frames / 60,
    hits: cars.map((car) => car.dmgHits || 0), resets: cars.map((car) => car._dmgResets || 0),
    peaks: cars.map((car) => window.__state.get(car)?.peak) };
});
const rules = ['a-max', 'a-both', 'a-max.9', 'b-mean.8', 'b-mean.7', 'put-back-mean.6'];
const count = (rule) => out.events.filter((ev) => ev.rule === rule).length;
console.log(JSON.stringify({ level: levelArg, seed: SEED, cars: out.cars, secs: +out.t.toFixed(0),
  lapsDone: out.done, hits: out.hits.reduce((a, b) => a + b, 0), putBacks: out.resets.reduce((a, b) => a + b, 0),
  counts: Object.fromEntries(rules.map((rule) => [rule, count(rule)])),
  oneHit: out.events.filter((ev) => ev.oneHit && ev.rule === 'a-max').length,
  errors: errors.length, events: out.events }));
await ctx.close(); await browser.close(); server.stop();
