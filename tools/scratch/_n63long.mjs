// _n63long.mjs - EVERY FRAME OVER 25 ms on the Carstle's track with 250 and with 0 cars at home (?homegarage),
// alternating, the AI driving (?autopilot): per frame the whole callback, the renderer's draw, the
// rest (sim), pictures repainted (count, ms), zoom step, heap change, the gap outside the callback,
// browser long tasks, and the PC's CPU load. node tools/scratch/_n63long.mjs [layout c] [runs 5] [seconds 30]
import { mkdirSync } from 'node:fs';
import os from 'node:os';
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { ROSTER } from '../../src/cars.ts';
import { CAR_VALUES } from '../../src/carvalues.ts';
import { stockLevels } from '../../src/carlevels.ts';

const KEY = process.argv[2] || 'c', RUNS = Number(process.argv[3] || 5);
const SECONDS = Number(process.argv[4] || 30);
const [WIDTH, HEIGHT] = (process.env.SIZE || '440x746').split('x').map(Number);
const POOL = ROSTER.filter((row) => CAR_VALUES[row.id] && row.len < 5.6 && stockLevels(row.id));
if (process.env.PICS) mkdirSync(process.env.PICS, { recursive: true });
const storeOf = (count, key) => ({ v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 900000,
  rep: 1700, licences: [], done: ['tc1', 'tc2'], tried: true, started: true, home: 'carstle',
  carstleTrack: key, cards: { homes: ['carstle'], offers: [], guides: ['garage'] },
  owned: Array.from({ length: Math.max(1, count) }, (unused, i) => ({ id: 'c' + (i + 1),
    carId: POOL[(i * 7) % POOL.length].id, condition: 'fair',
    levels: stockLevels(POOL[(i * 7) % POOL.length].id), uses: i })) } });
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [], all = [];
// the PC's busy share, sampled here on the PC every 250 ms (what the page reads as __cpu)
let lastTimes = os.cpus().map((cpu) => cpu.times), busy = 0;
const sampler = setInterval(() => {
  const now = os.cpus().map((cpu) => cpu.times);
  let idle = 0, total = 0;
  now.forEach((times, i) => {
    const before = lastTimes[i];
    idle += times.idle - before.idle;
    total += Object.values(times).reduce((sum, value) => sum + value, 0)
      - Object.values(before).reduce((sum, value) => sum + value, 0);
  });
  busy = total ? Math.round(100 * (1 - idle / total)) : 0;
  lastTimes = now;
}, 250);
for (let run = 1; run <= RUNS; run++) for (const count of [250, 0]) {
  const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT },
    deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await context.addInitScript((store) => {
    localStorage.setItem('carsim.story.v1', JSON.stringify(store));
    window.__frames = [];
    window.__cpu = 0;
    window.__longTasks = [];
    try {
      new PerformanceObserver((list) => list.getEntries().forEach((entry) => window.__longTasks
        .push([Math.round(entry.startTime), Math.round(entry.duration)]))).observe({ type: 'longtask',
        buffered: true });
    } catch { /* (no long task entries here) */ }
    const raf = window.requestAnimationFrame.bind(window);
    let previous = 0;
    window.requestAnimationFrame = (frame) => raf((now) => {
      const began = performance.now(), heap = (performance.memory || {}).usedJSHeapSize || 0;
      window.__draw = 0;
      try { frame(now); } finally {
        const work = performance.now() - began;
        // (only the game's frame: the one that drew)
        if (window.__watch && window.__draw > 0) window.__frames.push([work, began - previous, heap,
          began, window.__cpu, window.__sample()]);
        if (window.__draw > 0) previous = began + work;
      }
    });
  }, storeOf(count, KEY));
  const page = await context.newPage();
  page.setDefaultTimeout(180000);
  page.on('pageerror', (err) => errors.push(`${count}: ${err}`));
  await page.goto(`${server.url}/?touch=1&story=1&storyhub=1&storybank=1&storymoney=1&homecars=1`
    + '&homebuy=1&carstle=1&owncards=1&homegarage=1&storyevents=1&newevents=1&menu=1&loadscreen=0'
    + '&flylive=1&flyfields=1&noaudio=1&guide=0&autopilot=1&night=0');
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
  await page.waitForTimeout(2000);
  await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
  await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 120000 });
  await page.waitForFunction('!window.__game.renderer.flyView?.stats.phase');
  await page.waitForTimeout(3000);
  await page.locator('#menu button', { hasText: /EVENTS/ }).first().click();
  await page.waitForTimeout(2500);
  await page.locator('#menu button', { hasText: /THE CARSTLE TRACK/ }).first().click();
  await page.waitForFunction("window.__game.level && /-track$/.test(window.__game.level.id)", null,
    { timeout: 180000 });
  await page.waitForTimeout(3000);
  // (what each frame took: the renderer's draw, the repaints, the zoom)
  await page.evaluate(async () => {
    const cars = await import('/src/render/repaintshare.ts'), renderer = window.__game.renderer;
    const real = renderer.frame;
    window.__draw = 0;
    renderer.frame = (...args) => {
      const began = performance.now();
      const out = real.apply(renderer, args);
      window.__draw = performance.now() - began;
      return out;
    };
    let last = { n: 0, ms: 0, stale: 0 };
    window.__sample = () => {
      const now = { n: cars.REPAINT_STATS.count, ms: cars.REPAINT_STATS.ms,
        stale: cars.REPAINT_STATS.stale };
      const out = [window.__draw, now.n - last.n, now.ms - last.ms, now.stale - last.stale,
        renderer.toScreenX(1) - renderer.toScreenX(0)];
      last = now;
      return out;
    };
    window.__watch = true;
  });
  const feed = setInterval(() => page.evaluate((value) => { window.__cpu = value; }, busy).catch(() => {}), 250);
  await page.waitForTimeout(SECONDS * 1000);
  clearInterval(feed);
  const data = await page.evaluate(() => ({ frames: window.__frames, tasks: window.__longTasks, awake: window.__game.traffic.cars.length }));
  const slow = [];
  // (the rAF wrapper's list and the poll's list are one per frame, the poll's one frame behind its own)
  let beforePpm = 0;
  data.frames.forEach((row, i) => {
    const [draw, repaints, repaintMs, stale, ppm] = row[5];
    const enlargeNow = Math.ceil(ppm * 2 / 17.3 - 0.01), enlargeBefore = Math.ceil(beforePpm * 2 / 17.3 - 0.01);
    if (row[0] > 25) slow.push({ run, count, work: +row[0].toFixed(1), draw: +draw.toFixed(1),
      sim: +(row[0] - draw).toFixed(1), repaints, repaintMs: +repaintMs.toFixed(1), stale,
      zoomStep: !!beforePpm && enlargeNow !== enlargeBefore, ppm: +ppm.toFixed(2),
      heapMb: +((row[2] - (data.frames[i - 1]?.[2] ?? row[2])) / 1048576).toFixed(1),
      outsideMs: +row[1].toFixed(1), cpu: row[4] });
    beforePpm = ppm;
  });
  all.push(...slow);
  slow.forEach((row) => console.log('  slow ' + JSON.stringify(row)));
  console.log(`run ${run} cars=${count}: ${data.frames.length} frames, ${slow.length} over 25 ms, `
    + `long tasks ${data.tasks.length}`);
  await context.close();
}
clearInterval(sampler);
console.log('THE TEN LONGEST FRAMES (all runs):');
all.sort((one, two) => two.work - one.work).slice(0, 10).forEach((row) => console.log('  ' + JSON.stringify(row)));
for (const count of [250, 0]) {
  const mine = all.filter((row) => row.count === count);
  console.log(`cars=${count}: ${mine.length} frames over 25 ms; with a repaint ${mine.filter((row) => row.repaints)
    .length}; with a zoom step ${mine.filter((row) => row.zoomStep).length}; PC busy over 90 % in `
    + `${mine.filter((row) => row.cpu > 90).length}`);
}
console.log(errors.length ? 'PAGE ERRORS ' + errors.join(' | ') : 'page errors: none');
await browser.close();
server.stop?.();
process.exit(0);
