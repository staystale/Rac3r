// em-tc.mjs - Test Centre at 100 % traffic on the plain link: loads, runs SECONDS s, page errors.
// node tools/scratch/em-tc.mjs [seconds=60]
import { startServer, launchBrowser } from '../lib/browser.mjs';
const seconds = +(process.argv[2] || 60);
const srv = await startServer();
const browser = await launchBrowser();
const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (err) => errors.push(err.message));
await page.goto(srv.url + '/?pc=1&guide=0&menu=0&level=testcentre');
await page.waitForFunction('window.__game', null, { timeout: 60000 });
await page.mouse.click(422, 195);
await page.evaluate(() => { const g = window.__game; g.traffic.startRoam(g.level, 1);
  const c = g.car; c.x = -60; c.y = -2; c.vx = c.vy = 0; c.heading = 0; g.renderer.snap(c); });
const samples = [];
for (let s = 0; s < seconds; s += 10) {
  await page.waitForTimeout(10000);
  samples.push(await page.evaluate(() => { const w = window.__game.traffic.roamWorld();
    return { roam: w ? w.cars.length : 0, moving: w ? w.cars.filter((r) => Math.hypot(r.car.vx, r.car.vy) > 0.5).length : 0 }; }));
}
console.log(JSON.stringify({ seconds, errors, samples }));
await browser.close();
srv.stop();
process.exit(0);
