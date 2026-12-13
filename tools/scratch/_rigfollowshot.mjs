// _rigfollowshot.mjs - ?rigfollow photos: an AI rig on the endless road, its trailer folded and
// hurt, before and 0.5 s after its put-back (aiReset), 844x390, the camera on it (you set beside it).
// [LEVEL=highway] SHOT=dir CHECK_PORT=8190 RAC3R_QUERY=rigfollow=1 node tools/scratch/_rigfollowshot.mjs [tag]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
import { openPage, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';

const LEVEL_ID = process.env.LEVEL || 'highway';
const OUT = process.env.SHOT || 'tools/scratch/rigfollow', TAG = process.argv[2] || 'off';
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser();
const errors = [];
try {
  const page = await openPage(browser, server.url, LEVEL_ID, errors,
    '&cargoloose=1&autopilot=1' + extraQuery());
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
  await page.evaluate(() => window.__rt.seed(1));
  await page.evaluate(launchLevel, [LEVEL_ID, { car: 'scanyah-r450', ai: 4, diff: 2, aiCars: 'same',
    traffic: 0, trailer: 'flatbed-pallets' }]);
  await page.waitForTimeout(SETTLE_MS);
  await page.evaluate(() => {
    window.__rt.step(60 * 16);
    // (your own trailer off: it scattered its load over the field when you were set beside the rig)
    window.__game.car.trailer = null;
  });
  // (you set beside the rig each frame at its speed, so the camera stays on it)
  const beside = (frames) => page.evaluate(async (count) => {
    const game = window.__game, veh = await import('/src/vehicle.ts');
    for (let frame = 0; frame < count; frame++) {
      const car = game.ai[1].car, cos = Math.cos(car.heading), sin = Math.sin(car.heading);
      veh.reset(game.car, car.x - cos * 26 - sin * 5, car.y - sin * 26 + cos * 5, car.heading);
      game.car.vx = car.vx; game.car.vy = car.vy;
      window.__rt.step(1);
    }
  }, frames);
  await beside(40);
  await page.evaluate(() => {
    const car = window.__game.ai[1].car;
    car.trailer.heading = car.heading + 0.9;
    if (car.trailer.load) car.trailer.load.lost = 3;
    });
  await beside(3);
  const where = (label) => page.evaluate((text) => window.__game.ai.map((entry, index) => {
    const car = entry.car, trailer = car.trailer;
    return text + ' ai' + index + ' ' + car.spec.id + ' trailer ' + (trailer ? trailer.spec.id + ' gap '
      + Math.hypot(trailer.x - car.x, trailer.y - car.y).toFixed(1) + ' pinFree ' + !!trailer.pinFree
      + ' dmg ' + JSON.stringify(trailer.dmg) : 'none');
  }).join('\n'), label);
  console.log(await where('before'));
  await page.screenshot({ path: `${OUT}/${TAG}-1before.png` });
  const info = await page.evaluate(async () => {
    const ai = await import('/src/game/ai.ts');
    ai.aiReset(window.__game.ai[1], false);
    return 'reset';
  });
  await beside(30);
  console.log(await where('after'));
  await page.screenshot({ path: `${OUT}/${TAG}-2after.png` });
  console.log(info, 'errors ' + (errors.slice(0, 3).join(' | ') || 'none'));
} finally {
  await browser.close();
  server.stop?.();
}
