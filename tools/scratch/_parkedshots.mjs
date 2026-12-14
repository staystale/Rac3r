// _parkedshots.mjs - the night picture with ?parkedsys off and on (parked cars' lights), and a hit
// parked car's smoke: Test Centre at ?night=0.85 beside a row of bay cars, 844x390.
// node tools/scratch/_parkedshots.mjs <outdir>   (CHECK_PORT=8192; one browser slot)
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { mkdirSync } from 'node:fs';
const out = process.argv[2];
mkdirSync(out, { recursive: true });
const srv = await startServer();
process.on('exit', srv.stop);
const browser = await launchBrowser();
for (const [tag, flag] of [['off', ''], ['on', '&parkedsys=1']]) {
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 },
    deviceScaleFactor: 2 })).newPage();
  page.on('pageerror', (err) => console.log('PAGEERROR', err.message));
  await page.goto(`${srv.url}/?pc=1&guide=0&menu=0&tcmap=1&level=testcentre&night=0.85${flag}`);
  await page.waitForFunction('window.__game', null, { timeout: 60000 });
  await page.mouse.click(422, 195);
  await page.waitForTimeout(2500);
  // the player beside the first row of bay cars, the camera snapped to it
  await page.evaluate(() => {
    const game = window.__game, bay = game.traffic.parked[0].bay, car = game.car;
    car.x = bay.x + 3; car.y = bay.y - 8; car.vx = car.vy = 0; car.heading = 0;
    game.renderer.snap(car);
  });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${out}/night-${tag}.png` });
  // a hit on the nearest bay car, then 3 s of smoke
  await page.evaluate(() => {
    const game = window.__game, car = game.car, tgt = game.traffic.parked[0].car;
    car.x = tgt.x - 9; car.y = tgt.y; car.heading = 0; car.vx = 9; car.vy = 0;
  });
  await page.waitForTimeout(3500);
  await page.screenshot({ path: `${out}/hit-${tag}.png` });
  console.log(tag, JSON.stringify(await page.evaluate(() => {
    const entry = window.__game.traffic.parked[0];
    return { dmg: !!entry.car.dmg, engineOff: entry.car.engineOff, lightsOn: entry.car.lightsOn };
  })));
  await page.context().close();
}
await browser.close();
srv.stop();
