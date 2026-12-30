// _n58perf.mjs - THE CARSTLE HUB WITH N DIFFERENT CARS (?homegarage): the renderer's frame cost
// (mean, 95th percentile), how long the hub takes to appear after STORY is pressed, the JS heap and
// the number of canvases, rounds interleaved so the PC's own load spreads over every count.
// node tools/scratch/_n58perf.mjs [counts 0,100,120,250] [rounds 3]
// env: SIZE=440x746 DSF=2
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { ROSTER } from '../../src/cars.ts';
import { CAR_VALUES } from '../../src/carvalues.ts';
import { stockLevels } from '../../src/carlevels.ts';

const COUNTS = (process.argv[2] || '0,100,120,250').split(',').map(Number);
const ROUNDS = Number(process.argv[3]) || 3;
const [WIDTH, HEIGHT] = (process.env.SIZE || '440x746').split('x').map(Number);
const POOL = ROSTER.filter((row) => CAR_VALUES[row.id] && row.len < 5.6 && stockLevels(row.id));
const storeOf = (count) => ({ v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 900000,
  rep: 1700, licences: [], done: ['tc1', 'tc2'], tried: true, started: true, home: 'carstle',
  carstleTrack: 'a', cards: { homes: ['carstle'], offers: [], guides: ['garage'] },
  owned: Array.from({ length: count || 1 }, (unused, i) => ({ id: 'c' + (i + 1),
    carId: POOL[i % POOL.length].id, condition: 'fair', levels: stockLevels(POOL[i % POOL.length].id),
    uses: i })) } });
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const results = {};
// (VARIANTS: the layer on, then every car live, in turn so the machine's load spreads over both)
const VARIANTS = process.env.BOTH ? ['', '&skip=parkedbake'] : [process.env.EXTRA || ''];
for (let round = 0; round < ROUNDS; round++) for (const count of COUNTS) for (const variant of VARIANTS) {
  const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT },
    deviceScaleFactor: Number(process.env.DSF || 2), isMobile: true, hasTouch: true });
  await context.addInitScript((store) => localStorage.setItem('carsim.story.v1',
    JSON.stringify(store)), storeOf(count));
  // (every canvas the page makes, so the pictures' memory can be added up: width x height x 4)
  await context.addInitScript(() => {
    const make = document.createElement.bind(document);
    window.__canv = [];
    document.createElement = (tag, ...rest) => {
      const element = make(tag, ...rest);
      if (String(tag).toLowerCase() === 'canvas') window.__canv.push(new WeakRef(element));
      return element;
    };
  });
  const page = await context.newPage();
  page.setDefaultTimeout(120000);
  await page.goto('/?touch=1&story=1&storyhub=1&storybank=1&storymoney=1&homecars=1&homebuy=1'
    .replace('/?', `${server.url}/?`) + '&carstle=1&homegarage=1&owncards=1&menu=1&loadscreen=0'
    + '&night=0&flylive=1&flyfields=1&noaudio=1&guide=0' + variant);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
  await page.waitForTimeout(2000);
  const began = Date.now();
  await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
  await page.waitForFunction("window.__game.level && window.__game.level.id === 'storyhub-carstle-a' "
    + "&& document.querySelector('.hmenu')", null, { timeout: 120000 });
  await page.waitForFunction('!window.__game.renderer.flyView?.stats.phase');
  const appearedMs = Date.now() - began;
  // (the opening: every frame's cost from the moment the hub is up, the longest one too)
  const opening = await page.evaluate(() => new Promise((done) => {
    const renderer = window.__game.renderer, real = renderer.frame, spent = [];
    renderer.frame = (...args) => {
      const start = performance.now();
      const out = real.apply(renderer, args);
      spent.push(performance.now() - start);
      return out;
    };
    setTimeout(() => {
      renderer.frame = real;
      done(spent);
    }, 8000);
  }));
  await page.waitForTimeout(6000);
  const times = await page.evaluate(() => new Promise((done) => {
    const renderer = window.__game.renderer, real = renderer.frame, spent = [];
    renderer.frame = (...args) => {
      const began = performance.now();
      const out = real.apply(renderer, args);
      spent.push(performance.now() - began);
      return out;
    };
    setTimeout(() => {
      renderer.frame = real;
      done(spent);
    }, 6000);
  }));
  const memory = await page.evaluate(() => ({
    heapMb: +(((performance.memory || {}).usedJSHeapSize || 0) / 1048576).toFixed(1),
    canvases: window.__canv.map((ref) => ref.deref()).filter(Boolean).length,
    canvasMb: +(window.__canv.map((ref) => ref.deref()).filter(Boolean)
      .reduce((sum, el) => sum + el.width * el.height * 4, 0) / 1048576).toFixed(1),
    parked: window.__game.traffic.parked.length }));
  const sorted = [...times].sort((a, b) => a - b);
  const mean = times.reduce((a, b) => a + b, 0) / times.length;
  const label = count + (variant ? ' live' : ' baked');
  (results[label] ||= []).push({ mean, p95: sorted[Math.floor(sorted.length * 0.95)],
    appearedMs, longest: Math.max(...opening), ...memory });
  console.log(`round ${round + 1} cars=${label} parked=${memory.parked} frames=${times.length} `
    + `longest-in-opening=${Math.max(...opening).toFixed(1)} mean=${mean.toFixed(2)} p95=${results[label].at(-1).p95.toFixed(2)} appeared=${appearedMs} ms `
    + `heap=${memory.heapMb} MB canvases=${memory.canvases} (${memory.canvasMb} MB)`);
  await context.close();
}
for (const count of Object.keys(results)) {
  const runs = results[count], avg = (key) => runs.reduce((a, b) => a + b[key], 0) / runs.length;
  console.log(`SUMMARY cars=${count}: mean ${avg('mean').toFixed(2)} ms, p95 ${avg('p95').toFixed(2)} ms,`
    + ` longest frame in the opening ${avg('longest').toFixed(1)} ms, appears ${avg('appearedMs').toFixed(0)} ms, heap ${avg('heapMb').toFixed(1)} MB,`
    + ` canvases ${avg('canvases').toFixed(0)} = ${avg('canvasMb').toFixed(1)} MB`);
}
await browser.close();
server.stop?.();
process.exit(0);
