// gn-speed.mjs - how long 120 stepped frames take on a level (a PC job; the pictures job hung at
// the 24 s drive): LEVEL=montreal SWITCH=&montreal=1 node tools/scratch/gn-speed.mjs
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
import { installDeterminism, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';

const LEVEL = process.env.LEVEL || 'montreal';
const SWITCH = process.env.SWITCH === undefined ? '&montreal=1' : process.env.SWITCH;
const srv = await startServer();
process.on('exit', srv.stop);
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const context = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2,
  isMobile: true, hasTouch: true });
const page = await context.newPage();
await page.addInitScript(installDeterminism);
await gotoGame(page, `${srv.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&noaudio=1&level=${LEVEL}&autopilot=1${SWITCH}`,
  'window.__rt');
await page.waitForTimeout(SETTLE_MS);
await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
await page.evaluate(launchLevel, [LEVEL, { car: 'hatch-rwd', ai: 5 }]);
await page.waitForTimeout(SETTLE_MS);
for (let round = 0; round < 3; round++) {
  const t0 = Date.now();
  await Promise.race([page.evaluate(() => window.__rt.step(120)), new Promise((r) => setTimeout(r, 120000))]);
  console.log(LEVEL, 'round', round, '120 frames ms', Date.now() - t0);
}
await browser.close();
srv.stop();
process.exit(0);
