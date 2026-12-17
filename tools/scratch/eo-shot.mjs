// eo-shot.mjs - one 844x390 picture of the Test Centre at 100 % traffic with ?tcperf=1 (worker EO).
// CHECK_PORT=8193 node tools/scratch/eo-shot.mjs OUT.png
import { startServer, launchBrowser } from '../lib/browser.mjs';
const srv = await startServer();
process.on('exit', srv.stop);
const browser = await launchBrowser();
const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
await page.goto(srv.url + '/?pc=1&guide=0&menu=0&tcmap=1&tcpark=1&parkedsys=1&tclicence=1&level=testcentre&tcmissions2=1&tcexaminer=1&tcperf=1');
await page.waitForFunction('window.__game', null, { timeout: 60000 });
await page.mouse.click(422, 195);
await page.waitForTimeout(2000);
await page.evaluate(() => {
  const game = window.__game;
  game.traffic.startRoam(game.level, 1);
  const car = game.car; car.x = -60; car.y = -2; car.vx = car.vy = 0; car.heading = 0; game.renderer.snap(car);
});
await page.waitForTimeout(20000);
// the player is put at road nodes in turn until a roaming car is within 25 m
for (let i = 0; i < 60; i++) {
  const near = await page.evaluate((i) => {
    const g = window.__game, w = g.traffic.roamWorld(), nodes = w.graph.nodes, c = g.car;
    const nd = nodes[(i * 7919 + 13) % nodes.length];
    c.x = nd.x; c.y = nd.y; c.vx = c.vy = 0; c.heading = 0; g.renderer.snap(c);
    return 0;
  }, i);
  await page.waitForTimeout(1200);
  const count = await page.evaluate(() => { const g = window.__game, c = g.car; return g.traffic.roamWorld().cars.filter((r) => !r.car.engineOff && Math.hypot(r.car.x - c.x, r.car.y - c.y) < 25).length; });
  if (count >= 2) break;
}
console.log(await page.evaluate(() => { const g = window.__game, w = g.traffic.roamWorld(), c = g.car; return JSON.stringify(w.cars.filter((r) => Math.hypot(r.car.x - c.x, r.car.y - c.y) < 40).map((r) => [Math.round(r.car.x - c.x), Math.round(r.car.y - c.y), +Math.hypot(r.car.vx, r.car.vy).toFixed(1)])); }));
await page.screenshot({ path: process.argv[2] });
await browser.close();
srv.stop();
process.exit(0);
