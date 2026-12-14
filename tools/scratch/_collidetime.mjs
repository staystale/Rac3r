// _collidetime.mjs - FRAME COST OF THE CONTACT PASS (?freetrailer, ?rolledcar): the highway with 5 AI
// Scanyahs towing trailers (?aitrailers) and your own rig, traffic 1, the demo driver on the player, drawn,
// real time: SECONDS s of the game's own rAF work per frame (median, p95, worst), CPU throttle x4.
// Run it for off and on back to back, on browser slot 1 (timing).
// SWITCHES="&freetrailer=1&rolledcar=1" SECONDS=60 CHECK_PORT=8192 node tools/scratch/_collidetime.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';

const LEVEL_ID = process.env.LEVEL || 'highway', SECONDS = Number(process.env.SECONDS || 60);
const rate = Number(process.env.CPU || 4), extra = process.env.SWITCHES || '';
const server = await startServer();
const browser = await launchBrowser();
try {
  const context = await browser.newContext({ viewport: { width: 844, height: 390 },
    deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate });
  await page.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window);
    window.__raf = raf;
    window.__work = [];
    window.requestAnimationFrame = (callback) => raf((time) => {
      const start = performance.now();
      try { callback(time); } finally { window.__work.push(performance.now() - start); }
    });
  });
  await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&level=${LEVEL_ID}`
    + `&cargomore=1&cargoloose=1&aitrailers=1${extra}`);
  await page.waitForFunction('window.__game', null, { timeout: 30000 });
  await page.waitForTimeout(3000);
  await page.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })));
  const result = await page.evaluate(async ([level, seconds, trailer]) => {
    const game = window.__game, auto = await import('/src/ai/autodrive.ts');
    game.launch(level, 'scanyah-r450', { ai: 5, diff: 2, aiCars: 'same', traffic: 1, trailer });
    await new Promise((done) => setTimeout(done, 3000));
    const driver = auto.createAutoDriver(game.level.subtrack);
    game.input.update = () => ({ ...driver.drive(game.car), reverse: 0, shiftUp: false,
      shiftDown: false });
    await new Promise((done) => setTimeout(done, 7000));
    const first = window.__work.length, gaps = [];
    let last = performance.now();
    const end = last + seconds * 1000;
    return await new Promise((done) => {
      const tick = (now) => {
        gaps.push(now - last);
        last = now;
        if (now < end) window.__raf(tick);
        else done({ work: window.__work.slice(first), gaps,
          trailers: game.ai.filter((entry) => entry.car.trailer).length });
      };
      window.__raf(tick);
    });
  }, [LEVEL_ID, SECONDS, process.env.TRAILER || 'curtain']);
  const stat = (values) => {
    const sorted = values.slice(30).sort((a, b) => a - b);
    const at = (q) => sorted[Math.floor(q * (sorted.length - 1))].toFixed(1);
    return `median ${at(0.5)} | p95 ${at(0.95)} | worst ${sorted[sorted.length - 1].toFixed(1)} (${sorted.length} frames)`;
  };
  console.log(`${LEVEL_ID} switches '${extra}' CPU x${rate} AI with trailer ${result.trailers}/5`);
  console.log('  work ms ' + stat(result.work));
  console.log('  gap  ms ' + stat(result.gaps));
  console.log('  errors ' + (errors.slice(0, 2).join(' | ') || 'none'));
} finally {
  await browser.close();
  server.stop?.();
}
