// eh-frames.mjs - FRAME COST AT 30 MOVING (?tcrules, worker EH): the Test Centre at 844x390, the car
// parked mid-site, the slider at 100 %, "today" (?tcbusy: 10-12 moving) against ?tcbusy+?tcrules
// with 30 moving, CPU x4 (phone class), rAF gaps over SECONDS s, two rounds interleaved.
// node tools/scratch/eh-frames.mjs [seconds=20] [cpu=4] [moving=30]  (ONE browser, nothing else running)
import { startServer, launchBrowser } from '../lib/browser.mjs';
const seconds = +(process.argv[2] || 20), cpu = +(process.argv[3] || 4), moving = +(process.argv[4] || 30);
const srv = await startServer();
process.on('exit', srv.stop);
const browser = await launchBrowser();
const BASE = '/?pc=1&guide=0&menu=0&tcmap=1&tcpark=1&parkedsys=1&tclicence=1&level=testcentre';
const frames = (page) => page.evaluate((secs) => new Promise((done) => {
  const gaps = []; let last = performance.now(); const end = last + secs * 1000;
  const tick = (now) => { gaps.push(now - last); last = now; if (now < end) requestAnimationFrame(tick); else { gaps.sort((a, b) => a - b); done({ frames: gaps.length, median: +gaps[gaps.length >> 1].toFixed(2), p95: +gaps[Math.floor(gaps.length * 0.95)].toFixed(2), max: +gaps[gaps.length - 1].toFixed(1) }); } };
  requestAnimationFrame(tick);
}), seconds);
for (const round of [1, 2]) for (const [label, query] of [['today', '&tcbusy=1'], ['rules', '&tcbusy=1&tcrules=1']]) {
  const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await page.goto(srv.url + BASE + query);
  await page.waitForFunction('window.__game', null, { timeout: 60000 });
  await page.mouse.click(422, 195);
  await page.waitForTimeout(2000);
  await page.evaluate(async ([isRules, count]) => {
    const game = window.__game;
    if (isRules) { const { RULES_TOP } = await import('/src/ai/roamBusy.ts'); RULES_TOP[0] = count; RULES_TOP[1] = count; }
    game.traffic.startRoam(game.level, 1);
    const car = game.car; car.x = -60; car.y = -2; car.vx = car.vy = 0; car.heading = 0; game.renderer.snap(car);
  }, [label === 'rules', moving]);
  await page.waitForTimeout(6000);
  const session = await ctx.newCDPSession(page);
  await session.send('Emulation.setCPUThrottlingRate', { rate: cpu });
  const res = await frames(page);
  const live = await page.evaluate(() => ({ live: window.__game.traffic.cars.length, roam: window.__game.traffic.roamWorld()?.cars.length, moving: window.__game.traffic.roamWorld()?.balance.moving }));
  console.log(JSON.stringify({ round, label, cpu, ...res, ...live, errors: errors.length }));
  await ctx.close();
}
await browser.close();
srv.stop();
process.exit(0);
