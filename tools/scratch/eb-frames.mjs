// eb-frames.mjs - FRAME COST AT 100 % (?tcbusy): the Test Centre at 844x390 with the roaming traffic at the top of the slider,
// the switch off and on, the car parked in the middle of the site, CPU x4 (phone class). rAF gaps over SECONDS s, median and p95.
// node tools/scratch/eb-frames.mjs [seconds=20] [cpu=4]   (CHECK_PORT; ONE browser, nothing else running)
import { startServer, launchBrowser } from '../lib/browser.mjs';
const seconds = +(process.argv[2] || 20), cpu = +(process.argv[3] || 4);
const srv = await startServer();
process.on('exit', srv.stop);
const browser = await launchBrowser();
const BASE = '/?pc=1&guide=0&menu=0&tcmap=1&tcpark=1&parkedsys=1&tclicence=1&level=testcentre';
const frames = (page) => page.evaluate((secs) => new Promise((done) => {
  const gaps = []; let last = performance.now(); const end = last + secs * 1000;
  const tick = (now) => { gaps.push(now - last); last = now; if (now < end) requestAnimationFrame(tick); else { gaps.sort((a, b) => a - b); done({ frames: gaps.length, median: +gaps[gaps.length >> 1].toFixed(2), p95: +gaps[Math.floor(gaps.length * 0.95)].toFixed(2), max: +gaps[gaps.length - 1].toFixed(1) }); } };
  requestAnimationFrame(tick);
}), seconds);
for (const round of [1, 2]) for (const [label, query] of [['off', ''], ['busy', '&tcbusy=1&tcminimap=1']]) {
  const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await page.goto(srv.url + BASE + query);
  await page.waitForFunction('window.__game', null, { timeout: 60000 });
  await page.mouse.click(422, 195);
  await page.waitForTimeout(2000);
  await page.evaluate(() => { const game = window.__game; game.traffic.startRoam(game.level, 1); const car = game.car; car.x = -60; car.y = -2; car.vx = car.vy = 0; car.heading = 0; game.renderer.snap(car); });
  await page.waitForTimeout(6000);
  const session = await ctx.newCDPSession(page);
  await session.send('Emulation.setCPUThrottlingRate', { rate: cpu });
  const res = await frames(page);
  const live = await page.evaluate(() => ({ live: window.__game.traffic.cars.length, roam: window.__game.traffic.roamWorld()?.cars.length }));
  console.log(JSON.stringify({ round, label, cpu, ...res, ...live, errors: errors.length }));
  await ctx.close();
}
await browser.close();
srv.stop();
process.exit(0);
