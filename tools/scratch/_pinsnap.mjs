// _pinsnap.mjs - ?pinsnap PROOF (scratch): the player's Scanyah with a loaded trailer, a cab roll
// faster than ROLL_SNAP_W with the contact pass's 1.5 m push after it, then a RESET.
// SWITCH=on,off TRAILER=box CHECK_PORT=8092 node tools/scratch/_pinsnap.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { openPage, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';

async function proof(trailerId) {
  const game = window.__game, rt = window.__rt;
  const { startRoll } = await import('/src/roll.ts');
  const { reset } = await import('/src/vehicle.ts');
  const car = game.car, trailer = car.trailer;
  const loadN = () => (trailer.load ? trailer.load.pieces?.length ?? trailer.load.length ?? -1 : -2);
  const home = { x: car.x, y: car.y, heading: car.heading };
  const out = { start: { load: loadN() } };
  rt.step(300);
  car.vx = 12 * Math.cos(car.heading); car.vy = 12 * Math.sin(car.heading);
  startRoll(car, 1, 20);
  car.roll.w = 8;
  // (the trailer going over too: its own trip, as a jack-knife's or a side hit's)
  startRoll(trailer, 1, 14);
  trailer.pinFree = true;
  // (the contact pass's push of a rolling cab)
  car.x += 1.5 * Math.cos(car.heading + 1.57); car.y += 1.5 * Math.sin(car.heading + 1.57);
  rt.step(30);
  out.afterRoll = { cabPhase: car.roll?.phase ?? null, trailerRoll: trailer.roll?.phase ?? null,
    pinFree: !!trailer.pinFree, loadNow: loadN(), thrown: (game.thrown || []).length };
  rt.step(300);
  out.afterRest = { trailerRoll: trailer.roll?.phase ?? null, pinFree: !!trailer.pinFree,
    loadNow: loadN() };
  // (a trailer lying on its side in both runs, as the on run has it)
  if (!trailer.roll) { startRoll(trailer, 1, 14); trailer.pinFree = true; rt.step(300); }
  out.beforeReset = { trailerRoll: trailer.roll?.phase ?? null, pinFree: !!trailer.pinFree };
  // RESET: the cab put down, the trailer must be lined up, upright
  reset(car, home.x, home.y, home.heading);
  rt.step(4);
  const diff = Math.abs(Math.atan2(Math.sin(trailer.heading - car.heading),
    Math.cos(trailer.heading - car.heading)));
  out.afterReset = { trailerRoll: trailer.roll?.phase ?? null, pinFree: !!trailer.pinFree,
    hitchDeg: +(diff * 57.3).toFixed(1),
    gapM: +Math.hypot(trailer.x - car.x, trailer.y - car.y).toFixed(1) };
  return out;
}

const server = await startServer();
const browser = await launchBrowser();
const errors = [];
try {
  for (const sw of (process.env.SWITCH || 'on,off').split(',')) {
    const page = await openPage(browser, server.url, 'thruston', errors,
      '&skip=world,ground,car&cargomore=1&cargoloose=1' + (sw === 'on' ? '&pinsnap=1' : ''));
    await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
    await page.evaluate(launchLevel, ['thruston', { car: 'scanyah-r450', ai: 0, traffic: 0,
      trailer: process.env.TRAILER || 'box' }]);
    await page.waitForTimeout(SETTLE_MS);
    await page.evaluate(() => window.__rt.step(5));
    console.log(sw, JSON.stringify(await page.evaluate(proof, process.env.TRAILER || 'box')));
    await page.context().close();
  }
  console.log('errors ' + (errors.slice(0, 3).join(' | ') || 'none'));
} finally { await browser.close(); server.stop?.(); }
