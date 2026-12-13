// _airandomshot.mjs - THE GRID AND THE FIRST 10 S, WITH MIXED TRAILERS (scratch, ?aitrailers).
// 844x390; LEVELS=thruston,naffcar OUT=<dir> CHECK_PORT=8176 [ZOOM=0.5]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
import { installDeterminism, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';

const OUT = process.env.OUT || 'tools/scratch/out/airandom';
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser();
const errors = [];
try {
  for (const [li, level] of (process.env.LEVELS || 'thruston,castle-cum').split(',').entries()) {
    const context = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2,
      isMobile: true, hasTouch: true });
    const page = await context.newPage();
    page.on('pageerror', (error) => errors.push(String(error)));
    await page.addInitScript(installDeterminism);
    await gotoGame(page, `${server.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&level=${level}`
      + '&autopilot=1&cargomore=1&cargoloose=1&aitrailers=1&noaudio=1', 'window.__rt');
    await page.waitForTimeout(SETTLE_MS);
    await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
    await page.evaluate((s) => window.__rt.seed(s), 77 + 500 * li);
    await page.evaluate(launchLevel, [level, { car: 'scanyah-r450', ai: 5, diff: 2, aiCars: 'same',
      traffic: 0, trailer: 'box', laps: 3 }]);
    await page.waitForTimeout(SETTLE_MS);
    if (process.env.ZOOM) await page.evaluate((zoom) => window.__game.renderer.debugZoom(zoom), Number(process.env.ZOOM));
    await page.evaluate((n) => window.__rt.step(n), Number(process.env.GRIDSTEPS || 60));
    console.log(level, JSON.stringify(await page.evaluate(() => window.__game.ai.map((entry) => entry.car.trailer
      ? entry.car.trailer.spec.cargo || 'curtain' : '-'))));
    await page.screenshot({ path: `${OUT}/${level}-grid.png` });
    // (the lights, then the first 10 s of the race)
    let waited = 0;
    while (waited < 60 * 20 && !(await page.evaluate(() => window.__game.raceTime > 0.5 || (window.__game.car.raceT || 0) > 0.5))) {
      await page.evaluate(() => window.__rt.step(30)); waited += 30;
    }
    for (const sec of [2, 5, 10]) {
      await page.evaluate((s) => window.__rt.step(s), sec === 2 ? 120 : sec === 5 ? 180 : 300);
      await page.screenshot({ path: `${OUT}/${level}-t${sec}.png` });
    }
    await context.close();
  }
  console.log('errors ' + (errors.slice(0, 3).join(' | ') || 'none'));
} finally {
  await browser.close();
  server.stop?.();
}
