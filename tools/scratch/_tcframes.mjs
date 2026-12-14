// tools/scratch/_tcframes.mjs - frame work (ms the game's rAF callbacks take, CPU x4) standing at
// chosen spots of the TEST CENTRE, and at the Sandbox's start for comparison.
// CHECK_PORT=.. node tools/scratch/_tcframes.mjs   (take the timing slot first)
import { startServer, launchBrowser } from '../lib/browser.mjs';
const SPOTS = [['testcentre', 'supermarket', 140, -109], ['testcentre', 'car park A', -110, -59],
  ['testcentre', 'park street', 60, 62], ['testcentre', 'roundabout R3', 0, 0],
  ['testcentre', 'ring start', -78, -167], ['testcentre', 'residential', -255, -100],
  ['sandbox', 'sandbox start', null, null]];
const srv = await startServer();
const browser = await launchBrowser();
for (const [level, label, x, y] of SPOTS) {
  const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 3,
    isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window); window.__work = [];
    window.requestAnimationFrame = (cb) => raf((t) => {
      const t0 = performance.now(); try { cb(t); } finally { window.__work.push(performance.now() - t0); }
    });
  });
  await page.goto(`${srv.url}/?touch=1&guide=0&menu=0&tcmap=1&level=${level}&car=track-rwd`);
  await page.waitForFunction('window.__game', null, { timeout: 60000 });
  await page.waitForTimeout(1500);
  await page.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })));
  await page.waitForTimeout(2500);
  if (x !== null) await page.evaluate(([px, py]) => {
    const car = window.__game.car; car.x = px; car.y = py; car.vx = 0; car.vy = 0; car.heading = 0;
    window.__game.renderer.snap(car);
  }, [x, y]);
  await page.waitForTimeout(2500);
  await page.evaluate(() => { window.__work.length = 0; });
  await page.waitForTimeout(6000);
  const work = await page.evaluate(() => window.__work.slice());
  const sorted = work.slice().sort((a, b) => a - b), pct = (q) => sorted[Math.floor(sorted.length * q)];
  console.log(`${label.padEnd(15)} frames ${work.length} work median ${pct(0.5).toFixed(1)} p95 ${pct(0.95).toFixed(1)} worst ${sorted[sorted.length - 1].toFixed(1)} ms`);
  await ctx.close();
}
await browser.close();
srv.stop();
