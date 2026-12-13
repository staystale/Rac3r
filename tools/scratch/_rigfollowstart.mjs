// _rigfollowstart.mjs - WHEN the field's trailers come off their pins on a level (scratch): each
// 0.5 s from the launch, how many of the AI rigs have a free pin / a trailer beyond 20 m.
// LEVEL=highway CHECK_PORT=8190 node tools/scratch/_rigfollowstart.mjs
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
import { openPage, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';

const LEVEL_ID = process.env.LEVEL || 'highway';
const server = await startServer();
const browser = await launchBrowser();
const errors = [];
try {
  const page = await openPage(browser, server.url, LEVEL_ID, errors, extraQuery());
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
  await page.evaluate(() => window.__rt.seed(1));
  await page.evaluate(launchLevel, [LEVEL_ID, { car: 'scanyah-r450', ai: 4, diff: 2, aiCars: 'same',
    traffic: 0, trailer: 'flatbed-pallets' }]);
  await page.waitForTimeout(SETTLE_MS);
  for (let at = 0; at < 24; at++) {
    const line = await page.evaluate(() => {
      window.__rt.step(30);
      return window.__game.ai.map((entry) => {
        const car = entry.car, trailer = car.trailer;
        return trailer ? (trailer.pinFree ? 'FREE' : 'on') + ' ' + Math.hypot(trailer.x - car.x,
          trailer.y - car.y).toFixed(0) + 'm v' + Math.hypot(car.vx, car.vy).toFixed(0) : 'none';
      }).join(' | ');
    });
    console.log(((at + 1) * 0.5).toFixed(1) + 's ' + line);
  }
  console.log('errors ' + (errors.slice(0, 3).join(' | ') || 'none'));
} finally {
  await browser.close();
  server.stop?.();
}
