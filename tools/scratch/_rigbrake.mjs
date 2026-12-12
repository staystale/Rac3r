// _rigbrake.mjs - A RIG'S FULL BRAKING (scratch): the player's Scanyah straight on the flat from SPEED m/s,
// full brake: m to stop and the mean m/s2, with each trailer type and with none.
// SPEED=20 CHECK_PORT=8092 node tools/scratch/_rigbrake.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { openPage, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';

async function stop(speed) {
  const game = window.__game, rt = window.__rt, car = game.car;
  rt.step(200);
  const h = car.heading;
  car.vx = Math.cos(h) * speed; car.vy = Math.sin(h) * speed;
  if (car.trailer) { car.trailer.vx = car.vx; car.trailer.vy = car.vy; }
  game.input.update = () => ({ steer: 0, throttle: 0, brake: 1, handbrake: 0, reverse: 0, shiftUp: false, shiftDown: false });
  const x0 = car.x, y0 = car.y;
  let frames = 0;
  while (Math.hypot(car.vx, car.vy) > 0.3 && frames < 2000) { rt.step(1); frames++; }
  const dist = Math.hypot(car.x - x0, car.y - y0);
  return { distM: +dist.toFixed(1), decel: +(speed * speed / (2 * dist)).toFixed(2), s: +(frames / 60).toFixed(1) };
}
const server = await startServer();
const browser = await launchBrowser();
const errors = [];
try {
  for (const trailer of (process.env.TRAILERS || 'none,curtain,box,flatbed-pallets,tanker-fuel,haulage-logs,transporter-loaded').split(',')) {
    const page = await openPage(browser, server.url, 'thruston', errors, '&skip=world,ground,car');
    await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
    await page.evaluate(launchLevel, ['lab', { car: 'scanyah-r450', ai: 0, traffic: 0, ...(trailer !== 'curtain' ? { trailer } : {}) }]);
    await page.waitForTimeout(SETTLE_MS);
    console.log(trailer, JSON.stringify(await page.evaluate(stop, Number(process.env.SPEED || 20))));
    await page.context().close();
  }
  console.log('errors ' + (errors.slice(0, 3).join(' | ') || 'none'));
} finally { await browser.close(); server.stop?.(); }
