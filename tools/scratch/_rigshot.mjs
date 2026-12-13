// _rigshot.mjs - A RIG FIELD MID-RACE (scratch, ?aitrailers): 844x390 shots of the field at the
// given sim seconds after the load. TRAILER=box SECS=33,36,40 OUT=dir CHECK_PORT=8092 node ...
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
import { installDeterminism, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';

const LEVEL_ID = process.env.LEVEL || 'thruston', OUT = process.env.OUT || 'tools/scratch/out/rigdrive';
const TRAILER = process.env.TRAILER || 'box';
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser();
const errors = [];
try {
  const context = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2,
    isMobile: true, hasTouch: true });
  const page = await context.newPage();
  page.on('pageerror', (error) => errors.push(String(error)));
  await page.addInitScript(installDeterminism);
  await gotoGame(page, `${server.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&level=${LEVEL_ID}`
    + '&autopilot=1&aitrailers=1', 'window.__rt');
  await page.waitForTimeout(SETTLE_MS);
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
  await page.evaluate((seed) => window.__rt.seed(seed), Number(process.env.SEED || 1));
  await page.evaluate(launchLevel, [LEVEL_ID, { car: 'scanyah-r450', ai: 5, diff: 2, aiCars: 'same',
    traffic: 0, ...(TRAILER !== 'curtain' ? { trailer: TRAILER } : {}) }]);
  await page.waitForTimeout(SETTLE_MS);
  await page.evaluate(() => window.__rt.step(5));
  let done = 0;
  for (const secs of (process.env.SECS || '33,36,40').split(',').map(Number)) {
    await page.evaluate((frames) => window.__rt.step(frames), Math.round((secs - done) * 60));
    done = secs;
    await page.screenshot({ path: `${OUT}/field-${LEVEL_ID}-${TRAILER}-${secs}s-844x390.png` });
  }
  console.log('errors ' + (errors.slice(0, 3).join(' | ') || 'none'));
} finally { await browser.close(); server.stop?.(); }
