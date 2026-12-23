// _f1race.mjs - an F1 team car in the race view, driven and steered: crops of the car at speed.
// node tools/scratch/_f1race.mjs [car id] [out dir]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const CAR = process.argv[2] || 'f1t-honder';
const OUT = process.argv[3] || new URL('./f1race/', import.meta.url).pathname
  .replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
// DPR=3 SIZE=390x844: the phone's screen (default 844x390 at dpr 2)
const [WIDE, HIGH] = (process.env.SIZE || '844x390').split('x').map(Number);
const context = await browser.newContext({ viewport: { width: WIDE, height: HIGH },
  deviceScaleFactor: Number(process.env.DPR) || 2, isMobile: true, hasTouch: true });
const page = await context.newPage();
const errors = [];
page.on('pageerror', (err) => errors.push(String(err)));
await page.goto(`${server.url}/?guide=0&menu=0&touch=1&level=knobhill&car=${CAR}&noaudio=1`);
await page.waitForFunction('window.__game', null, { timeout: 120000 });
await page.waitForTimeout(3000);
await page.touchscreen.tap(WIDE / 2, HIGH / 2);
await page.waitForTimeout(1500);
await page.keyboard.down('ArrowUp');
// (the start: wait until the car is moving, 40 s at the most)
await page.waitForFunction(
  () => Math.hypot(window.__game.car.vx, window.__game.car.vy) > 8, null, { timeout: 40000 })
  .catch(() => console.log('the car never moved'));
// DAMAGE=1: every corner worn (car.dmg); the pulses of steering are short, to stay on the road
if (process.env.DAMAGE) await page.evaluate(() => { window.__game.car.dmg = [0.6, 0.6, 0.6, 0.6]; });
// FLAT=1: the front-left tyre on its rim (the pale scored line a rim leaves on hard ground)
if (process.env.FLAT) {
  await page.evaluate(() => {
    const car = window.__game.car;
    car.onRim[0] = true;
    car.tyreP[0] = 0;
  });
}
for (let shot = 0; shot < 10; shot++) {
  await page.keyboard.down(shot % 2 ? 'ArrowLeft' : 'ArrowRight');
  await page.waitForTimeout(200);
  await page.screenshot({ path: `${OUT}${CAR}-${shot}.png`,
    clip: { x: WIDE / 2 - 100, y: HIGH / 2 - 100, width: 200, height: 200 } });
  const state = await page.evaluate(() => {
    const car = window.__game.car;
    return [car.heading.toFixed(2), Math.hypot(car.vx, car.vy).toFixed(1), car.delta.toFixed(2),
      'rim', String(car.onRim), 'tyreP', car.tyreP.map((one) => one.toFixed(2)).join('/')];
  });
  console.log(CAR, shot, 'heading/speed/steer', state.join(' '));
  await page.keyboard.up('ArrowLeft');
  await page.keyboard.up('ArrowRight');
  await page.waitForTimeout(250);
}
console.log(errors.length ? 'PAGE ERRORS ' + errors.join(' | ') : 'page errors: none');
await browser.close();
server.stop?.();
process.exit(0);
