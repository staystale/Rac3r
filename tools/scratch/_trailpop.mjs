// _trailpop.mjs - TRAILS POP / RESET diagnosis (owner 12-02; TODO.md NEXT 4). The REAL game in the
// browser, fake time, the biggest AI field (MAX_AI 20), COLD air, leaks + damage (?faults=1), tyre
// smoke forced (render side only), a surface's spray forced on every wheel. Counts per KIND (rgb) and
// per OWNER (you / AI): thrown, live, each pool's peak, and puffs let go BEFORE their life ran out
// (the splice hook: makeRoom, dropOldest) split by on screen / off screen.
// CHECK_PORT=8092 node tools/scratch/_trailpop.mjs   env:
//   SIZE=844x390|390x844|1280x720 (default 844x390)   AI=20   SECS=60   LEVEL=knobhill
//   SURF=gravel|sand|dirt|mixed|real|none   (the spray forced on every wheel; real: the ground's own)
//   COLD=1 (air -3 C) | 0 (18 C)   NODRIPS=1   SMOKE=all|you|0 (tyre smoke forced on all cars / yours)   ENG=1 (leaks, hot engines)
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { installDeterminism, SETTLE_MS, launchLevel, installDriver } from '../lib/determinism.mjs';

const env = process.env;
const [W, H] = (env.SIZE || '844x390').split('x').map(Number);
const AI = +(env.AI ?? 20), SECS = +(env.SECS ?? 60), LEVEL = env.LEVEL || 'knobhill';
const SURF = env.SURF || 'gravel', COLD = (env.COLD ?? '1') === '1', SMOKE = env.SMOKE ?? 'all';
const ENG = (env.ENG ?? '1') === '1', NODRIPS = (env.NODRIPS ?? '1') === '1';
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const pc = W >= 1000;
const ctx = await browser.newContext({ viewport: { width: W, height: H },
  deviceScaleFactor: +(env.DPR || 1), isMobile: !pc, hasTouch: !pc });
const page = await ctx.newPage();
page.on('pageerror', (err) => console.log('PAGE ERROR', String(err)));
await page.addInitScript(installDeterminism);
await page.goto(`${server.url}/?${pc ? 'pc=1' : 'touch=1'}&guide=0&menu=0&rules=0&loadscreen=0&level=${LEVEL}`
  + `${ENG ? '&faults=1' : ''}${NODRIPS ? '&nodrips=1' : ''}${env.EXTRA || ''}`);
await page.waitForFunction('window.__game && window.__rt', null, { polling: 50, timeout: 30000 });
await page.waitForTimeout(SETTLE_MS);
await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
await page.evaluate(launchLevel, [LEVEL, { ai: AI, weather: { mode: 'dry', season: COLD ? 0 : 2 } }]);
await page.waitForTimeout(SETTLE_MS);
await page.evaluate(installDriver);

await page.evaluate(async ([surf, cold, smoke, eng]) => {
  const g = window.__game;
  const surfaces = (await import('/src/world/surfaces.ts')).SURFACES;
  const weather = (await import('/src/world/weather.ts')).WEATHER;
  const NAMES = { '236,238,242': 'exhaust', '246,248,252': 'steam', '30,30,36': 'engsmoke',
    '24,24,30': 'popsmoke', '255,179,71': 'popflash', '255,241,194': 'popcore',
    '225,225,230': 'tyresmoke' };
  for (const [name, spec] of Object.entries(surfaces)) if (spec.spray && !NAMES[spec.spray.rgb])
    NAMES[spec.spray.rgb] = 'dust:' + name;
  const near = {}, nearLeft = {}, pools = new Map(), thrown = {}, early = {}, peak = {}, live = {}, detail = [];
  const stat = { fill: 0, samples: 0, peakAll: 0, drop25: [] };
  const push0 = Array.prototype.push, splice0 = Array.prototype.splice;
  const cars = () => [g.car, ...g.ai.map((rival) => rival.car)];
  const ownerAt = (puff) => {
    if (puff.ai) return 'ai';
    let best = 1e9, who = 'none';
    cars().forEach((car, i) => { const d = Math.hypot(car.x - puff.x, car.y - puff.y);
      if (d < best) { best = d; who = !i ? 'you' : (Math.abs(car.x - g.car.x) > 90 || Math.abs(car.y - g.car.y) > 90) ? 'aifar' : 'ai'; } });
    return best < 4 ? who : 'none';
  };
  const bounds = () => g.renderer.viewBounds;
  const onScreen = (puff) => { const b = bounds(), e = puff.r0 + puff.grow;
    return puff.x > b[0] - e && puff.x < b[2] + e && puff.y > b[1] - e && puff.y < b[3] + e; };
  const kindOf = (puff) => NAMES[puff.rgb] || ('?' + puff.rgb);
  const poolId = (arr) => { if (!pools.has(arr)) pools.set(arr, pools.size); return pools.get(arr); };
  const bump = (obj, ...keys) => { let o = obj; for (const k of keys.slice(0, -1)) o = o[k] ??= {};
    o[keys.at(-1)] = (o[keys.at(-1)] || 0) + 1; };
  Array.prototype.push = function (...items) {
    const first = items[0];
    if (first && typeof first === 'object' && 'r0' in first && 'grow' in first && 'age' in first) {
      if (this.length >= 1599) stat.roomCalls = (stat.roomCalls || 0) + 1;   // = makeRoom calls
      const id = poolId(this); first._o = ownerAt(first); first._pool = id;
      bump(thrown, kindOf(first), first._o);
    }
    return push0.apply(this, items);
  };
  Array.prototype.splice = function (...args) {
    const out = splice0.apply(this, args);
    const p = out[0];
    if (p && typeof p === 'object' && 'r0' in p && 'grow' in p && p.age < p.life - 1e-6 && pools.has(this)) {
      const where = onScreen(p) ? 'on' : 'off';
      bump(early, kindOf(p), p._o || '?', where);
      if (where === 'off') { const b = bounds(); const gap = Math.max(0, b[0] - p.x, p.x - b[2], b[1] - p.y, p.y - b[3]);
        const band = gap < 5 ? 'lt5m' : gap < 15 ? 'lt15m' : gap < 40 ? 'lt40m' : 'far'; bump(near, kindOf(p), band); nearLeft[band] = (nearLeft[band] || 0) + (p.life - p.age); }
      if (where === 'on') (stat.onFade ??= []).push(+(p.age / p.life).toFixed(3));   // share faded
      if (where === 'on' && detail.length < 12) detail.push({ k: kindOf(p), o: p._o, age: +p.age.toFixed(2),
        life: +p.life.toFixed(2), len: this.length, pool: poolId(this) });
    }
    return out;
  };
  // (the draw's own flag: the forced smoke / spray touch the render calls only)
  let inDraw = false;
  const frame0 = g.renderer.frame;
  g.renderer.frame = function (...args) { inDraw = true; try { return frame0.apply(this, args); }
    finally { inDraw = false; } };
  const marks = g.marks, wheels0 = marks.wheelsOf;
  let forced = surf, mixI = 0;
  const mix = ['gravel', 'sand', 'dirt'];
  window.__forceSurf = (name) => { forced = name; };
  marks.wheelsOf = function (car) {
    const wheels = wheels0.apply(this, arguments);
    if (!inDraw) return wheels;
    const isAi = car !== g.car;
    let name = forced;
    if (name === 'mixed') name = mix[(g.ai.findIndex((r) => r.car === car) + 1) % 3];
    for (const wheel of wheels) {
      if (name !== 'real' && name !== 'none' && surfaces[name]) wheel.spray = surfaces[name].spray;
      if (name === 'none') wheel.spray = null;
      if (smoke === 'all' || (smoke === 'you' && !isAi)) { wheel.heat = 175; wheel.slip = 14; }
    }
    if (smoke === 'all' || (smoke === 'you' && !isAi)) { Object.assign(car.t, { slidingF: true, slidingR: true, spinR: true, slipSpeedF: 14,
      slipSpeedR: 14 }); car.tyreT = [175, 175, 175, 175]; }
    return wheels;
  };
  window.__top = () => {
    for (const car of cars()) {
      if (cold) { weather.tempC = -3; weather.trackC = -3; }
      if (!eng) continue;
      car.engLeak = 1 / 60; car.oilLeak = 1 / 60;
      car.engWater = Math.max(car.engWater || 0, 0.9); car.engOil = Math.max(car.engOil || 0, 0.9);
      car.engT = Math.max(car.engT || 0, 125);   // over the smoke line (112 C + 18)
    }
  };
  let prev = 0;
  window.__sample = () => {
    let total = 0;
    for (const [pool, id] of pools) { total += pool.length; peak[id] = Math.max(peak[id] || 0, pool.length); }
    stat.peakAll = Math.max(stat.peakAll, total); stat.fill += total; stat.samples++;
    if (stat.samples % 20 === 0) (stat.line ??= []).push([stat.samples / 2, ...[...pools.keys()].map((p) => p.length)]);
    if (prev - total > 25) stat.drop25.push([stat.samples, prev, total]);
    prev = total;
  };
  window.__live = () => { const out = {};
    for (const [pool] of pools) for (const p of pool) bump(out, kindOf(p), p._o || '?'); return out; };
  window.__tp = { near, nearLeft, thrown, early, peak, stat, detail, pools };
}, [SURF, COLD, SMOKE, ENG]);

const t0 = Date.now();
let aiNow = 0;
for (let sec = 0; sec < SECS; sec++) {
  await page.evaluate(() => { window.__top(); window.__rt.step(30); window.__sample();
    window.__top(); window.__rt.step(30); window.__sample(); });
  if (sec === 5) aiNow = await page.evaluate(() => window.__game.ai.length);
}
const out = await page.evaluate(() => {
  const { thrown, early, peak, stat, detail, near, nearLeft } = window.__tp;
  const g = window.__game, b = g.renderer.viewBounds;
  return { near, nearLeft, thrown, early, peak, onFade: (() => { const a = (stat.onFade || []).sort((x, y) => x - y); const n = a.length;
    return n ? { n, min: a[0], p10: a[Math.floor(n * 0.1)], median: a[Math.floor(n / 2)],
      mean: +(a.reduce((x, y) => x + y, 0) / n).toFixed(3), max: a[n - 1] } : null; })(),
    peakAll: stat.peakAll, roomCalls: stat.roomCalls || 0, meanFill: Math.round(stat.fill / stat.samples),
    drop25: stat.drop25.slice(0, 10), line: stat.line, detail, live: window.__live(), ai: g.ai.length,
    view: b.map((v) => Math.round(v)), ppm: +g.renderer.PPM.toFixed(1), W: g.renderer.W, H: g.renderer.H };
});
console.log(JSON.stringify({ cfg: { W, H, AI, SECS, LEVEL, SURF, COLD, SMOKE, ENG, NODRIPS, EXTRA: env.EXTRA || '' }, aiNow,
  wallS: Math.round((Date.now() - t0) / 1000), ...out }));
await ctx.close(); await browser.close(); server.stop();
