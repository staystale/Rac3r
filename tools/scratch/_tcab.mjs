// tools/scratch/_tcab.mjs - A/B at one TEST CENTRE spot: frame work with everything, then with the
// painted marks / props / parked cars emptied (CPU x4). node ... [x y]
import { startServer, launchBrowser } from '../lib/browser.mjs';
const [px, py] = [Number(process.argv[2] ?? -110), Number(process.argv[3] ?? -59)];
const srv = await startServer();
const browser = await launchBrowser();
const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
const page = await ctx.newPage();
const cdp = await ctx.newCDPSession(page);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await page.addInitScript(() => {
  const raf = window.requestAnimationFrame.bind(window); window.__work = [];
  window.requestAnimationFrame = (cb) => raf((t) => { const t0 = performance.now(); try { cb(t); } finally { window.__work.push(performance.now() - t0); } });
});
await page.goto(`${srv.url}/?touch=1&guide=0&menu=0&tcmap=1&level=testcentre&car=track-rwd`);
await page.waitForFunction('window.__game', null, { timeout: 60000 });
await page.waitForTimeout(1500);
await page.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })));
await page.waitForTimeout(2500);
await page.evaluate(([x, y]) => { const car = window.__game.car; car.x = x; car.y = y; car.vx = 0; car.vy = 0; car.heading = 0; window.__game.renderer.snap(car); }, [px, py]);
async function measure(label) {
  await page.waitForTimeout(2500);
  await page.evaluate(() => { window.__work.length = 0; });
  await page.waitForTimeout(8000);
  const work = await page.evaluate(() => window.__work.slice());
  const sorted = work.slice().sort((a, b) => a - b);
  console.log(label.padEnd(22), 'frames', work.length, 'median', sorted[Math.floor(sorted.length / 2)].toFixed(1), 'p95', sorted[Math.floor(sorted.length * 0.95)].toFixed(1));
}
await measure('all');
const keepLong = await page.evaluate(() => { const lv = window.__game.level; const all = lv.paint.slice(); const shortOnes = all.filter((m) => m.kind === 'line' && m.pts.length <= 2).length; lv.paint.splice(0, lv.paint.length, ...all.filter((m) => !(m.kind === 'line' && m.pts.length <= 2))); window.__all = all; return [all.length, shortOnes]; });
console.log('paint', keepLong[0], 'two-point marks removed', keepLong[1]);
await measure('no short marks');
await page.evaluate(() => { window.__game.level.paint.length = 0; });
await measure('no paint at all');
await browser.close();
srv.stop();
