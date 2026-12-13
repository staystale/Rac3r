// _trailwheelstime.mjs - FRAME COST OF ?trailwheels (scratch): the player's Scanyah and 5 AI Scanyahs
// with trailers on a SNOWY circuit (cover snow 1.15), demo driver on the player, real time, CPU x4:
// after the start lights, SECONDS s of the game's own rAF work per frame (median, p95, worst).
// SWITCH=on|off  LEVEL=thruston  CPU=4  SECONDS=40
// SWITCH=on CHECK_PORT=8180 node tools/scratch/_trailwheelstime.mjs   (browser slot 1 alone, "timing")
import { startServer, launchBrowser } from '../lib/browser.mjs';

const LEVEL_ID = process.env.LEVEL || 'thruston', SECONDS = Number(process.env.SECONDS || 40);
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
    + `&cargomore=1&cargoloose=1${on ? '&trailwheels=1' : ''}`);
  await page.waitForFunction('window.__game', null, { timeout: 30000 });
  await page.waitForTimeout(3000);
  await page.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })));
  const result = await page.evaluate(async ([level, seconds]) => {
    const game = window.__game, auto = await import('/src/ai/autodrive.ts');
    const cover = await import('/src/world/coverfield.ts');
    game.launch(level, 'scanyah-r450', { ai: 5, diff: 2, aiCars: 'same', traffic: 0,
      trailer: 'curtain', weather: { mode: 'snow', season: 0 } });
    setInterval(() => { cover.FIELD.snow = 1.15; }, 100);
    await new Promise((done) => setTimeout(done, 3000));
    const driver = auto.createAutoDriver(game.level.subtrack);
    game.input.update = () => ({ ...driver.drive(game.car), reverse: 0, shiftUp: false,
      shiftDown: false });
    await new Promise((done) => setTimeout(done, 7000));
    const first = window.__work.length;
    await new Promise((done) => setTimeout(done, seconds * 1000));
    return { work: window.__work.slice(first),
      trailers: game.ai.filter((entry) => entry.car.trailer).length };
  }, [LEVEL_ID, SECONDS]);
  const sorted = result.work.slice(30).sort((a, b) => a - b);
  const at = (q) => sorted[Math.floor(q * (sorted.length - 1))].toFixed(1);
  console.log(`${LEVEL_ID} snow, trailwheels ${on ? 'on' : 'off'}, CPU x${rate}, AI trailers ${result.trailers}/5: work ms median ${at(0.5)} | p95 ${at(0.95)} | worst ${sorted[sorted.length - 1].toFixed(1)} (${sorted.length} frames); errors ${errors.slice(0, 2).join(' | ') || 'none'}`);
} finally {
  await browser.close();
  server.stop?.();
}
