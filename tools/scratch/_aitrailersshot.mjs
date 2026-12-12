// _aitrailersshot.mjs - SCREENSHOTS OF A GRID OF RIGS (scratch, ?aitrailers): 6 rigs on the grid at
// 844x390 and 390x844, and one mid-race, per trailer in TRAILERS. OUT=<dir>
// [LEVEL=thruston] TRAILERS=curtain,tanker-fuel OUT=tools/scratch/out/aitrailers CHECK_PORT=8094
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
import { installDeterminism, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';

const LEVEL_ID = process.env.LEVEL || 'thruston', OUT = process.env.OUT || 'tools/scratch/out/aitrailers';
const server = await startServer();
const browser = await launchBrowser();
const errors = [];
try {
  for (const trailer of (process.env.TRAILERS || 'curtain,tanker-fuel').split(',')) {
    for (const [width, height] of [[844, 390], [390, 844]]) {
      const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2,
        isMobile: true, hasTouch: true });
      const page = await context.newPage();
      page.on('pageerror', (error) => errors.push(String(error)));
      await page.addInitScript(installDeterminism);
      await gotoGame(page, `${server.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&level=${LEVEL_ID}`
        + '&autopilot=1&cargomore=1&cargoloose=1&aitrailers=1', 'window.__rt');
      await page.waitForTimeout(SETTLE_MS);
      await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
      await page.evaluate(launchLevel, [LEVEL_ID, { car: 'scanyah-r450', ai: 5, diff: 2,
        aiCars: 'same', traffic: 0, trailer }]);
      await page.waitForTimeout(SETTLE_MS);
      if (process.env.ZOOM) await page.evaluate((zoom) => window.__game.renderer.debugZoom(zoom), Number(process.env.ZOOM));
      await page.evaluate(() => window.__rt.step(120));
      const tag = `${LEVEL_ID}-${trailer}-${width}x${height}`;
      await page.screenshot({ path: `${OUT}/grid-${tag}.png` });
      await page.evaluate(() => window.__rt.step(60 * 40));
      await page.screenshot({ path: `${OUT}/race-${tag}.png` });
      await context.close();
    }
  }
  console.log('errors ' + (errors.slice(0, 3).join(' | ') || 'none'));
} finally {
  await browser.close();
  server.stop?.();
}
