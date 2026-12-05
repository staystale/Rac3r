// _dripcount.mjs - ?nodrips: the puff pool with a field of AI cars ALL leaking water and oil
// (engLeak / oilLeak at the worst rate, topped up so they never run dry), 60 s of fake time in the
// real game; counts puffs thrown by colour, the pool's live fill and puffs let go early when it is
// full (makeRoom). Also PHOTOS of a leaking car at 844x390 and 390x844.
// CHECK_PORT=8092 node tools/scratch/_dripcount.mjs [count|shot] [nodrips] [level] [ai]
import { writeFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { installDeterminism, SETTLE_MS, launchLevel, installDriver } from '../lib/determinism.mjs';

const [mode = 'count', sw = '', level = 'knobhill', aiArg = '7'] = process.argv.slice(2);
const AI = +aiArg, ON = sw === 'nodrips';
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const size = mode === 'shot' && process.env.PORTRAIT ? { width: 390, height: 844 }
  : { width: 844, height: 390 };
const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 3, isMobile: true,
  hasTouch: true });
const page = await ctx.newPage();
page.on('pageerror', (err) => console.log('PAGE ERROR', String(err)));
await page.addInitScript(installDeterminism);
await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&level=${level}`
  + `&faults=1${ON ? '&nodrips=1' : ''}`);
await page.waitForFunction('window.__game && window.__rt', null, { polling: 50, timeout: 30000 });
await page.waitForTimeout(SETTLE_MS);
await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
await page.evaluate(launchLevel, [level, { ai: AI }]);
await page.waitForTimeout(SETTLE_MS);
await page.evaluate(installDriver);
// page side: hooks on the pools, the leak top-up
await page.evaluate(([count]) => {
  const pools = new Set(), thrown = {}, stat = { early: 0, peak: 0, fill: 0, samples: 0 };
  const push0 = Array.prototype.push, splice0 = Array.prototype.splice;
  Array.prototype.push = function (...items) {
    const first = items[0];
    if (first && typeof first === 'object' && 'r0' in first && 'grow' in first) {
      pools.add(this);
      thrown[first.rgb] = (thrown[first.rgb] || 0) + items.length;
    }
    return push0.apply(this, items);
  };
  Array.prototype.splice = function (...args) {
    if (pools.has(this) && this.length >= 1600 && args[1] === 1) stat.early++;
    return splice0.apply(this, args);
  };
  window.__dc = { pools, thrown, stat, count };
  window.__leakAll = () => {
    const g = window.__game, cars = [g.car, ...g.ai.map((rival) => rival.car)];
    for (const car of cars) {
      car.engLeak = 1 / 30; car.oilLeak = 1 / 30;
      car.engWater = Math.max(car.engWater, 0.9); car.engOil = Math.max(car.engOil, 0.9);
    }
  };
  window.__sample = () => {
    let total = 0;
    for (const pool of pools) total += pool.length;
    stat.peak = Math.max(stat.peak, total); stat.fill += total; stat.samples++;
  };
}, [mode === 'count']);
const SECONDS = mode === 'count' ? 60 : 14;
for (let sec = 0; sec < SECONDS; sec++) {
  await page.evaluate(() => { window.__leakAll(); window.__rt.step(30); window.__sample();
    window.__leakAll(); window.__rt.step(30); window.__sample(); });
}
if (mode === 'count') {
  const out = await page.evaluate(() => {
    const { thrown, stat } = window.__dc;
    let live = 0; const kinds = {};
    for (const pool of window.__dc.pools) for (const puff of pool) {
      live++; kinds[puff.rgb] = (kinds[puff.rgb] || 0) + 1; }
    return { thrown, live, kinds, early: stat.early, peak: stat.peak,
      meanFill: Math.round(stat.fill / stat.samples) };
  });
  console.log((ON ? 'NODRIPS' : 'OFF'), level, AI + ' AI + you, all leaking, 60 s:', JSON.stringify(out));
} else {
  const url = await page.evaluate(() => {
    const screen = document.getElementById('c'), ground = document.getElementById('glground');
    const out = document.createElement('canvas'); out.width = screen.width; out.height = screen.height;
    const gfx = out.getContext('2d'); if (ground) gfx.drawImage(ground, 0, 0);
    gfx.drawImage(screen, 0, 0); return out.toDataURL('image/png');
  });
  const name = `tools/scratch/_nodrips-${ON ? 'on' : 'off'}-${size.width}x${size.height}.png`;
  writeFileSync(name, Buffer.from(url.split(',')[1], 'base64'));
  console.log('saved', name);
}
await ctx.close(); await browser.close(); server.stop();
