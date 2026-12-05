// _crashrace.mjs - ?crashspill in a REAL RACE: the game in the browser, fake time, a knobhill race
// with AI, your car on the demo driver. Every frame, per car: did its dmgHits go up? Then the hit's
// damage (the last damage event's amt), and the oil cells (gen 3 = a crash's, drips are gen 2) and
// wet cells that appeared that frame. Prints the histogram of hit damage and the cells per hit.
// [CHECK_PORT=8093] SEED=1 SECS=180 AI=11 EXTRA=&crashspill=1 node tools/scratch/_crashrace.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { installDeterminism, SETTLE_MS, launchLevel, installDriver } from '../lib/determinism.mjs';

const env = process.env;
const SEED = +(env.SEED || 1), SECS = +(env.SECS || 180), AI = +(env.AI || 11);
const LEVEL = env.LEVEL || 'knobhill';
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1,
  isMobile: true, hasTouch: true });
const page = await ctx.newPage();
page.on('pageerror', (err) => console.log('PAGE ERROR', String(err)));
await page.addInitScript(installDeterminism);
await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&level=${LEVEL}`
  + `&faults=1${env.EXTRA || ''}`);
await page.waitForFunction('window.__game && window.__rt', null, { polling: 50, timeout: 30000 });
await page.waitForTimeout(SETTLE_MS);
await page.evaluate((seed) => { window.__rt.seed(seed); dispatchEvent(new KeyboardEvent('keydown',
  { key: 'x' })); window.__rt.step(10); }, SEED);
await page.evaluate(launchLevel, [LEVEL, { ai: AI, weather: { mode: 'dry', season: 2 } }]);
await page.waitForTimeout(SETTLE_MS);
await page.evaluate(installDriver);
await page.evaluate(async () => {
  const wear = await import('/src/world/wear.ts'), g = window.__game;
  const seen = new WeakSet(), last = new Map(), hits = [];
  let wetPrev = new Set();
  window.__watch = () => {
    window.__rt.step(1);
    const cars = [g.car, ...g.ai.map((rival) => rival.car)], got = [];
    cars.forEach((car, i) => { const now = car.dmgHits || 0;
      if (now > (last.get(car) || 0)) { const ev = car.dmgEvents || [];
        got.push({ who: i, amt: ev.length ? ev[ev.length - 1].amt : 0 }); }
      last.set(car, now); });
    let oil = 0, wet = 0; const wetNow = new Set();
    for (const cell of wear.wearMap.values()) {
      if (cell.cover === 'oil' && cell.oilGen === 3 && !seen.has(cell)) { seen.add(cell); oil++; }
      if (cell.cover === 'wet') { wetNow.add(cell); if (!wetPrev.has(cell)) wet++; }
    }
    wetPrev = wetNow;
    if (got.length) hits.push({ n: got.length, amt: Math.max(...got.map((hit) => hit.amt)), oil, wet });
  };
  window.__hits = hits;
});
for (let sec = 0; sec < SECS; sec++) await page.evaluate(() => { for (let k = 0; k < 60; k++) window.__watch(); });
const hits = await page.evaluate(() => window.__hits);
const bins = [['<0.2', 0, 0.2], ['0.2-0.4', 0.2, 0.4], ['0.4-0.8', 0.4, 0.8], ['0.8-1.2', 0.8, 1.2],
  ['1.2+', 1.2, 1e9]];
const lines = bins.map(([name, lo, hi]) => { const pick = hits.filter((hit) => hit.amt >= lo && hit.amt < hi);
  const sum = (key) => pick.reduce((a, hit) => a + hit[key], 0);
  return `${name}: ${pick.length} hits, oil ${sum('oil')}, wet ${sum('wet')}, max oil+wet in one ${
    Math.max(0, ...pick.map((hit) => hit.oil + hit.wet))}`; });
console.log(`SEED ${SEED} ${env.EXTRA || '(off)'}: ${hits.length} hit frames\n${lines.join('\n')}\nTOTAL oil `
  + `${hits.reduce((a, hit) => a + hit.oil, 0)} wet ${hits.reduce((a, hit) => a + hit.wet, 0)}; max oil in one `
  + `${Math.max(0, ...hits.map((hit) => hit.oil))}, wet in one ${Math.max(0, ...hits.map((hit) => hit.wet))}`);
await ctx.close(); await browser.close(); server.stop();
