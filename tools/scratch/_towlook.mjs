// _towlook.mjs - A TOWED BODY AS THE GAME DRAWS IT (?towing): the body behind a hatch on the test
// track, parked, level (0 degrees) and tipped 60 degrees, whole frame and a close crop of each.
// node tools/scratch/_towlook.mjs [BODY ...]  (default horsebox-two)  -> tools/scratch/towlook-shots/
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = new URL('./towlook-shots/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const BODIES = process.argv.length > 2 ? process.argv.slice(2) : ['horsebox-two'];
const CAR = process.env.CAR || 'hatch-fwd';
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
for (const body of BODIES) {
  const context = await browser.newContext({ viewport: { width: 844, height: 390 },
    deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  page.on('pageerror', (err) => errors.push(`${body}: ${err}`));
  await page.goto(`${server.url}/?touch=1&guide=0&towing=1&level=test-track&car=${CAR}`);
  await page.waitForFunction('window.__game', null, { timeout: 240000 });
  await page.touchscreen.tap(400, 200);
  await page.waitForTimeout(1500);
  await page.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })));
  await page.evaluate(([car, id]) => {
    const game = window.__game;
    game.launch('test-track', car, { ai: 0, laps: 0, tow: id });
    game.input.update = () => ({ steer: 0, throttle: 0, brake: 1, handbrake: 1, reverse: 0,
      shiftUp: false, shiftDown: false });
  }, [CAR, body]);
  await page.waitForTimeout(9000);
  for (const degrees of [0, 60]) {
    await page.evaluate((deg) => {
      const trailer = window.__game.car.trailer;
      const phi = deg * Math.PI / 180;
      const phase = deg === 0 ? 'none' : deg < 80 ? 'tipping' : deg < 120 ? 'side' : 'roof';
      Object.defineProperty(trailer, 'roll', { configurable: true,
        get: () => (deg ? { phase, phi, w: 0 } : null), set: () => undefined });
    }, degrees);
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${OUT}${body}-${degrees}.png` });
    await page.screenshot({ path: `${OUT}${body}-${degrees}-close.png`,
      clip: { x: 215, y: 135, width: 230, height: 120 } });
    console.log('shot', body, degrees);
  }
  await context.close();
}
console.log('page errors:', errors.length ? errors.join(' | ') : 'none');
await browser.close();
server.stop();
process.exit(errors.length ? 1 : 0);
