// framestill.mjs - the cost of a frame with the same view every time: the car stands at a Spa tyre
// wall (the walls' stacks all on screen) and the game's own frames are timed (the work its
// requestAnimationFrame callbacks do), CPU x4, the variants INTERLEAVED (off, on, off, on...) so
// the machine's drift falls on both. [VARIANTS="off:|on:&realtyres=1"] node tools/framestill.mjs [rounds=3]
import { startServer, launchBrowser } from './lib/browser.mjs';

const pairs = Number(process.argv[2] || 3), extra = process.argv[3] || '';
const WALL_AT = [-62, 152, 3], FRAMES = 400, SKIP = 40;
const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });

/** One page's frame work (ms per frame) over FRAMES frames at the wall. */
async function work(query) {
  const context = await browser.newContext({ viewport: { width: 844, height: 390 }, isMobile: true,
    hasTouch: true, deviceScaleFactor: 3 });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window);
    window.__work = [];
    window.requestAnimationFrame = (cb) => raf((now) => {
      const began = performance.now();
      try { cb(now); } finally { window.__work.push(performance.now() - began); }
    });
  });
  await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&noaudio=1&loadscreen=0${query}${extra}`);
  await page.waitForFunction('window.__game && window.__game.launch', null, { timeout: 120000 });
  await page.evaluate(() => window.__game.launch('spa', 'rally-4x4',
    { ai: 5, laps: 1, weather: { mode: 'dry', season: 2 }, time: 13 }));
  await page.waitForTimeout(5000);
  await page.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })));
  await page.waitForTimeout(6500);
  await page.evaluate(async ([at]) => {
    const game = window.__game, tw = await import('/src/world/tyrewall.ts');
    const hit = tw.querySubtrack(game.level.subtrack, at[0], at[1]);
    const road = tw.onTrack(game.level.subtrack, hit.trackDist, 0, {});
    const away = Math.hypot(at[0] - road.x, at[1] - road.y) || 1;
    Object.assign(game.car, { x: at[0] + (road.x - at[0]) / away * at[2],
      y: at[1] + (road.y - at[1]) / away * at[2], heading: road.rot, vx: 0, vy: 0, yawRate: 0 });
    game.renderer.debugZoom(0.6);
    window.__work.length = 0;
  }, [WALL_AT]);
  await page.waitForFunction((count) => window.__work.length > count, FRAMES + SKIP, { timeout: 180000 });
  const times = await page.evaluate((skip) => window.__work.slice(skip), SKIP);
  await context.close();
  return times.sort((a, b) => a - b);
}
const at = (list, share) => list[Math.min(list.length - 1, Math.floor(list.length * share))];
// the variants timed, interleaved: name:query, | between (VARIANTS env)
const VARIANTS = (process.env.VARIANTS || 'off:|on:&realtyres=1').split('|')
  .map((one) => [one.slice(0, one.indexOf(':')), one.slice(one.indexOf(':') + 1)]);
const rows = Object.fromEntries(VARIANTS.map(([name]) => [name, []]));
try {
  for (let pair = 0; pair < pairs; pair++) {
    for (const [name, query] of VARIANTS) {
      let times = await work(query);
      // (a page whose race did not start does no work: once more)
      if (at(times, 0.5) < 5) times = await work(query);
      rows[name].push([at(times, 0.5), at(times, 0.95)]);
      console.log(`round ${pair + 1} ${name}: work median ${at(times, 0.5).toFixed(2)} p95 ${at(times, 0.95).toFixed(2)} ms`);
    }
  }
  const mean = (name, index) => rows[name].reduce((sum, row) => sum + row[index], 0) / rows[name].length;
  for (const [name] of VARIANTS) {
    console.log(`MEAN ${name}: work median ${mean(name, 0).toFixed(2)} p95 ${mean(name, 1).toFixed(2)} ms`);
  }
} finally {
  await browser.close();
  server.stop();
}
process.exit(0);
