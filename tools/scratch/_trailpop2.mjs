// _trailpop2.mjs - the SUSPECTS of the trail pop, each measured in the real game (fake time):
//  (a) RESET / RESTART: do the live puffs survive, does the car's emit debt reset?
//  (b) SURFACE CHANGE: the wheel's spray stops (gravel -> none): do the old puffs vanish at once?
//  (c) A HITCH: one frame with a long wallDt (the loop clamps it at 0.1 s): how many puffs age out?
// CHECK_PORT=8092 node tools/scratch/_trailpop2.mjs   (SIZE=844x390, LEVEL=knobhill, AI=3)
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { installDeterminism, SETTLE_MS, launchLevel, installDriver } from '../lib/determinism.mjs';

const env = process.env;
const [W, H] = (env.SIZE || '844x390').split('x').map(Number);
const LEVEL = env.LEVEL || 'knobhill', AI = +(env.AI ?? 3);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1,
  isMobile: true, hasTouch: true });
const page = await ctx.newPage();
page.on('pageerror', (err) => console.log('PAGE ERROR', String(err)));
await page.addInitScript(installDeterminism);
await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&level=${LEVEL}&faults=1&nodrips=1`);
await page.waitForFunction('window.__game && window.__rt', null, { polling: 50, timeout: 30000 });
await page.waitForTimeout(SETTLE_MS);
await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
await page.evaluate(launchLevel, [LEVEL, { ai: AI, weather: { mode: 'dry', season: 0 } }]);
await page.waitForTimeout(SETTLE_MS);
await page.evaluate(installDriver);
const out = await page.evaluate(async () => {
  const g = window.__game, step = (n) => window.__rt.step(n);
  const surfaces = (await import('/src/world/surfaces.ts')).SURFACES;
  const weather = (await import('/src/world/weather.ts')).WEATHER;
  const pools = new Set(), push0 = Array.prototype.push;
  Array.prototype.push = function (...items) {
    const first = items[0];
    if (first && typeof first === 'object' && 'r0' in first && 'grow' in first && 'age' in first)
      pools.add(this);
    return push0.apply(this, items);
  };
  const live = () => [...pools].flat();
  let inDraw = false, forced = 'gravel';
  const frame0 = g.renderer.frame;
  g.renderer.frame = function (...args) { inDraw = true; try { return frame0.apply(this, args); }
    finally { inDraw = false; } };
  const wheels0 = g.marks.wheelsOf;
  g.marks.wheelsOf = function (car) {
    const wheels = wheels0.apply(this, arguments);
    if (!inDraw || car !== g.car) return wheels;
    for (const wheel of wheels) { wheel.spray = forced === 'none' ? null : surfaces[forced].spray;
      wheel.heat = 175; wheel.slip = 14; }
    Object.assign(car.t, { slidingF: true, slidingR: true, spinR: true, slipSpeedF: 14,
      slipSpeedR: 14 });
    return wheels;
  };
  const cold = () => { weather.tempC = -3; weather.trackC = -3; };
  const res = {};
  cold(); step(60 * 12);
  // vanish test: puffs that were there before, gone after n frames, with age < life
  const watch = (frames, label) => {
    const before = new Set(live());
    const ages = new Map(live().map((puff) => [puff, [puff.age, puff.life]]));
    cold(); step(frames);
    let gone = 0, goneEarly = 0;
    const now = new Set(live());
    for (const puff of before) if (!now.has(puff)) { gone++;
      if (puff.age < puff.life - 1e-6) goneEarly++; }
    res[label] = { before: before.size, after: now.size, gone, goneEarly,
      youPuffs: [...before].filter((puff) => !puff.ai).length };
    void ages;
  };
  watch(2, 'baseline_2frames');
  // (a) RESET, RESTART
  const carBefore = g.car;
  const debts = () => ({ ex: g.car._exDebt, es: g.car._esDebt, st: g.car._stDebt });
  res.debtsBeforeReset = debts();
  const idsBefore = new Set(live());
  g.reset(); step(1);
  res.afterReset = { sameCar: g.car === carBefore, debts: debts(), puffsKept: live().filter(
    (puff) => idsBefore.has(puff)).length, puffsBefore: idsBefore.size, puffsNow: live().length };
  cold(); step(60 * 6);
  const idsB2 = new Set(live());
  g.restart(); step(1);
  res.afterRestart = { sameCar: g.car === carBefore, debts: debts(), puffsKept: live().filter(
    (puff) => idsB2.has(puff)).length, puffsBefore: idsB2.size, puffsNow: live().length };
  // (b) surface change: gravel -> none
  cold(); step(60 * 6);
  watch(1, 'surf_before');
  forced = 'none';
  watch(1, 'surf_change_1frame');
  watch(30, 'surf_after_0.5s');
  forced = 'gravel';
  // (c) a hitch: one long frame (the loop clamps wallDt at 0.1): ages of the puffs
  cold(); step(60 * 4);
  const some = live().filter((puff) => puff.life - puff.age > 0.05);
  const keep = some.slice(0, 400), ageBefore = keep.map((puff) => puff.age);
  g.renderer.frame(g, 0.1, 0);
  let dead = 0;
  for (let i = 0; i < keep.length; i++) if (!live().includes(keep[i])) dead++;
  res.hitch_0_1s = { watched: keep.length, vanished: dead,
    ageStepMean: +(keep.filter((puff, i) => live().includes(puff)).reduce(
      (sum, puff) => sum + puff.age, 0) / Math.max(1, keep.length) -
      ageBefore.reduce((sum, age) => sum + age, 0) / keep.length).toFixed(3) };
  return res;
});
console.log(JSON.stringify({ cfg: { W, H, LEVEL, AI }, ...out }, null, 1));
await ctx.close(); await browser.close(); server.stop();
