// _rigfollowshot2.mjs - ?rigfollow photos, 844x390, the camera on an AI rig (you set beside it, your own
// trailer off): its pin is let go; MODE=reset puts it back by hand 0.5 s later (aiReset), MODE=lose
// leaves it to the new watch (put back after the usual stuck wait). Before: the rig and its loose
// trailer; after: the rig with its new trailer, the old one gone.
// [LEVEL=thruston] MODE=reset|lose SHOT=dir CHECK_PORT=8179 RAC3R_QUERY=rigfollow=1 node tools/scratch/_rigfollowshot2.mjs [tag]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
import { openPage, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';

const LEVEL_ID = process.env.LEVEL || 'thruston', MODE = process.env.MODE || 'lose';
const OUT = process.env.SHOT || 'tools/scratch/rigfollow', TAG = process.argv[2] || MODE;
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser();
const errors = [];
try {
  const page = await openPage(browser, server.url, LEVEL_ID, errors, '&cargoloose=1' + extraQuery());
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
  await page.evaluate(() => window.__rt.seed(1));
  await page.evaluate(launchLevel, [LEVEL_ID, { car: 'scanyah-r450', ai: 4, diff: 2, aiCars: 'same',
    traffic: 0, trailer: 'flatbed-pallets' }]);
  await page.waitForTimeout(SETTLE_MS);
  await page.evaluate(() => { window.__rt.step(60 * 16); window.__game.car.trailer = null; });
  const beside = (frames) => page.evaluate(async (count) => {
    const game = window.__game, veh = await import('/src/vehicle.ts');
    for (let frame = 0; frame < count; frame++) {
      const car = game.ai[1].car, cos = Math.cos(car.heading), sin = Math.sin(car.heading);
      veh.reset(game.car, car.x - cos * 14 - sin * 12, car.y - sin * 14 + cos * 12, car.heading);
      game.car.vx = car.vx; game.car.vy = car.vy;
      window.__rt.step(1);
    }
  }, frames);
  const note = (label) => page.evaluate((text) => {
    const entry = window.__game.ai[1], trailer = entry.car.trailer;
    return text + ': trailer ' + (trailer.pinFree ? 'FREE' : 'on') + ' gap '
      + Math.hypot(trailer.x - entry.car.x, trailer.y - entry.car.y).toFixed(1) + ' m, speed '
      + Math.hypot(entry.car.vx, entry.car.vy).toFixed(1) + ', dmg ' + Math.max(...(trailer.dmg || [0])).toFixed(2);
  }, label);
  await beside(30);
  await page.evaluate(() => { window.__game.ai[1].car.trailer.pinFree = true; window.__game.__old = window.__game.ai[1].car.trailer; });
  await beside(60);
  console.log(await note('lost'));
  await page.screenshot({ path: `${OUT}/${TAG}-1lost.png` });
  if (MODE === 'reset') {
    await page.evaluate(async () => (await import('/src/game/ai.ts')).aiReset(window.__game.ai[1], true));
    await beside(30);
  } else {
    let waited = 0;
    while (waited < 600 && await page.evaluate(() => window.__game.ai[1].car.trailer === window.__game.__old)) {
      await beside(15); waited += 15;
    }
    console.log('put back after ' + (60 + waited) / 60 + ' s of loss');
    await beside(30);
  }
  console.log(await note('after'));
  await page.screenshot({ path: `${OUT}/${TAG}-2after.png` });
  console.log('errors ' + (errors.slice(0, 3).join(' | ') || 'none'));
} finally {
  await browser.close();
  server.stop?.();
}
