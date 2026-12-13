// _alshots.mjs - ?airework SCREENSHOTS at 844x390: an AI field (the player on the demo driver) on a circuit,
// off and on, every SECS seconds from FROM: the start's first corner and the bends after. OUT=<dir> LEVEL=pembreezy
// CHECK_PORT=8189 node tools/scratch/_alshots.mjs
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
import { installDeterminism, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';
const LEVEL_ID = process.env.LEVEL || 'pembreezy', OUT = process.env.OUT || 'tools/scratch/out/airework';
const FROM = +(process.env.FROM || 4), EVERY = +(process.env.SECS || 4), COUNT = +(process.env.COUNT || 6);
const server = await startServer();
const browser = await launchBrowser();
const errors = [];
try {
  for (const sw of ['off', 'on']) {
    const context = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    page.on('pageerror', (error) => errors.push(String(error)));
    await page.addInitScript(installDeterminism);
    await gotoGame(page, `${server.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&noaudio=1&autopilot=1&level=${LEVEL_ID}${sw === 'on' ? '&airework=1' : ''}`, 'window.__rt');
    await page.waitForTimeout(SETTLE_MS);
    await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
    await page.evaluate((value) => window.__rt.seed(value), 3);
    await page.evaluate(launchLevel, [LEVEL_ID, { car: 'hatch-rwd', ai: 5, diff: 2, aiCars: 'same', traffic: 0 }]);
    await page.waitForTimeout(SETTLE_MS);
    await page.evaluate(() => window.__rt.step(60 * 3));   // the lights
    await page.evaluate((s) => window.__rt.step(60 * s), FROM);
    for (let k = 0; k < COUNT; k++) {
      await page.screenshot({ path: `${OUT}/${LEVEL_ID}-${sw}-${String(FROM + k * EVERY).padStart(2, '0')}s.png` });
      await page.evaluate((s) => window.__rt.step(60 * s), EVERY);
    }
    await context.close();
  }
  console.log('errors ' + (errors.slice(0, 3).join(' | ') || 'none'));
} finally { await browser.close(); server.stop?.(); }
