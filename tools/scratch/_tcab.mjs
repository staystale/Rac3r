// tools/scratch/_tcab.mjs - A/B at one TEST CENTRE spot: frame work with everything, then with the
// parked real cars moved out of the world (CPU x4). node ... [x y]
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
async function measure() {
  await page.waitForTimeout(1500);
  await page.evaluate(() => { window.__work.length = 0; });
  await page.waitForTimeout(5000);
  const work = await page.evaluate(() => window.__work.slice());
  const sorted = work.slice().sort((x, y) => x - y);
  return { frames: work.length, median: sorted[Math.floor(sorted.length / 2)] };
}
// alternate with and without the parked cars (a loaded laptop drifts: the pairs cancel it)
const parked = await page.evaluate(() => {
  const list = window.__game.cones.list.filter((cone) => cone.carId);
  window.__parked = list.map((cone) => cone.x);
  window.__list = list;
  return list.length;
});
console.log('parked cars:', parked);
const withCars = [], without = [];
for (let round = 0; round < 4; round++) {
  await page.evaluate(() => window.__list.forEach((cone, i) => { cone.x = window.__parked[i]; }));
  withCars.push(await measure());
  await page.evaluate(() => window.__list.forEach((cone) => { cone.x += 5000; }));
  without.push(await measure());
}
const med = (list) => list.map((one) => one.median).sort((x, y) => x - y);
console.log('with cars   median work ms per round', med(withCars).map((v) => v.toFixed(1)).join(' '), 'frames', withCars.map((one) => one.frames).join(' '));
console.log('cars away   median work ms per round', med(without).map((v) => v.toFixed(1)).join(' '), 'frames', without.map((one) => one.frames).join(' '));
await browser.close();
srv.stop();
