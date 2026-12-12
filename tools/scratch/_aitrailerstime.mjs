// _aitrailerstime.mjs - FRAME COST OF A GRID OF RIGS (scratch, ?aitrailers). The player's Scanyah and
// 5 AI Scanyahs, drawn, the demo driver on the player, real time: after the start lights, SECONDS s
// of the game's own rAF work per frame (median, p95, worst) and the display gap. SWITCH=on|off
// (off: the same AI lorries with no trailers), TRAILER, CPU (throttle, default 4).
// LEVEL=thruston SWITCH=on CPU=4 SECONDS=60 CHECK_PORT=8094 node tools/scratch/_aitrailerstime.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';

const LEVEL_ID = process.env.LEVEL || 'thruston', SECONDS = Number(process.env.SECONDS || 60);
const rate = Number(process.env.CPU || 4), on = (process.env.SWITCH || 'on') === 'on';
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
    + `&cargomore=1&cargoloose=1${on ? '&aitrailers=1' : ''}`);
  await page.waitForFunction('window.__game', null, { timeout: 30000 });
  await page.waitForTimeout(3000);
  await page.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })));
  const result = await page.evaluate(async ([level, seconds, trailer]) => {
    const game = window.__game, auto = await import('/src/ai/autodrive.ts');
    game.launch(level, 'scanyah-r450', { ai: 5, diff: 2, aiCars: 'same', traffic: 0, trailer });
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
  console.log(`${LEVEL_ID} switch ${on ? 'on' : 'off'} CPU x${rate} AI with trailer ${result.trailers}/5`);
  console.log('  work ms ' + stat(result.work));
  console.log('  gap  ms ' + stat(result.gaps));
  console.log('  errors ' + (errors.slice(0, 2).join(' | ') || 'none'));
} finally {
  await browser.close();
  server.stop?.();
}
