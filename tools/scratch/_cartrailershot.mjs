// _cartrailershot.mjs - THE CAR TRAILER'S CAR ON THE REAL GAME (844x390), the transporter's own
// system: the trailer level with its car, tipping with the car turning over with it, and after the
// roll with the car off the deck on the road. A STAGED roll (the trailer is held parked on the Test
// highway and tipped by the script; the straps and the car's leaving are the game's own).
// node tools/scratch/_cartrailershot.mjs [BODY] -> tools/scratch/cartrailer-shots/
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = new URL('./cartrailer-shots/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const BODY = process.argv[2] || 'car-flatbed';
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
const context = await browser.newContext({ viewport: { width: 844, height: 390 },
  deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const page = await context.newPage();
page.on('pageerror', (err) => errors.push(String(err)));
await page.goto(`${server.url}/?touch=1&guide=0&loadscreen=0&noaudio=1&towing=1&hw=dual`);
await page.waitForFunction('window.__game', null, { timeout: 240000 });
await page.touchscreen.tap(400, 200);
await page.waitForTimeout(1500);
await page.evaluate(([body]) => {
  const game = window.__game;
  game.launch('highway', 'hatch-fwd', { ai: 0, laps: 0, traffic: 0.4, tow: body });
  game.input.update = () => ({ steer: 0, throttle: 0, brake: 1, handbrake: 1, reverse: 0,
    shiftUp: false, shiftDown: false });
}, [BODY]);
await page.waitForTimeout(9000);
const state = () => page.evaluate(() => {
  const trailer = window.__game.car.trailer, load = trailer && trailer.load;
  return { cargo: trailer && trailer.spec.cargo, aboard: load && load.pieces.filter((p) => p.aboard)
    .map((p) => p.carId), lost: load && load.lost, kg: trailer && Math.round(trailer.spec.mass) };
});
console.log('level', JSON.stringify(await state()));
await page.screenshot({ path: `${OUT}level.png` });
// the roll: the trailer tips over onto its side in 2.2 s (staged), the game's own load code takes
// it from there
await page.evaluate(() => {
  const trailer = window.__game.car.trailer, start = performance.now();
  Object.defineProperty(trailer, 'roll', { configurable: true, get: () => {
    const phi = Math.min(1.75, (performance.now() - start) / 1000 * 0.8);
    return { phase: phi < 1.3 ? 'tipping' : 'side', phi, w: phi < 1.75 ? 1.2 : 0 };
  }, set: () => undefined });
  trailer.load.carsOk = true;
});
await page.waitForTimeout(1700);
console.log('tipping', JSON.stringify(await state()));
await page.screenshot({ path: `${OUT}tipping.png` });
await page.waitForTimeout(5000);
console.log('after', JSON.stringify(await state()));
await page.screenshot({ path: `${OUT}after.png` });
console.log('page errors:', errors.length ? errors.join(' | ') : 'none');
await browser.close();
server.stop();
process.exit(0);
