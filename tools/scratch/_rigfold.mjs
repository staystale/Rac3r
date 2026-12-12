// _rigfold.mjs - WHAT FOLDS A RIG (scratch): the player's Scanyah and trailer on the Lab's flat at
// SPEED m/s, steered STEER deg for 4 s with a brake pedal BRAKE (held, or from t = 1 s): the
// peak hitch angle and the speed lost. TRAILER=box SPEED=15 STEERS=3,6,10 BRAKES=0,0.3,0.7
// CHECK_PORT=8092 node tools/scratch/_rigfold.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { openPage, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';

async function runOne([speed, steerDeg, brake, hold]) {
  const game = window.__game, rt = window.__rt, car = game.car, tr = car.trailer;
  rt.step(100);
  const h = car.heading;
  for (const body of [car, tr]) { body.vx = Math.cos(h) * speed; body.vy = Math.sin(h) * speed; }
  tr.heading = h;
  let frame = 0;
  game.input.update = () => {
    const t = frame / 60;
    return { steer: Math.min(1, t / 0.5) * steerDeg / 30, throttle: brake > 0 ? 0 : 0.2, brake: t >= hold ? brake : 0,
      handbrake: 0, reverse: 0, shiftUp: false, shiftDown: false };
  };
  let peak = 0, peakAt = 0;
  for (; frame < 240; frame++) {
    rt.step(1);
    const hitch = Math.abs(Math.atan2(Math.sin(tr.heading - car.heading), Math.cos(tr.heading - car.heading))) * 57.3;
    if (hitch > peak) { peak = hitch; peakAt = frame / 60; }
  }
  return { peakDeg: +peak.toFixed(1), at: +peakAt.toFixed(2), vEnd: +Math.hypot(car.vx, car.vy).toFixed(1),
    trailerRolled: !!tr.roll, cabRolled: !!car.roll };
}
const server = await startServer();
const browser = await launchBrowser();
const errors = [];
const list = (n, d) => (process.env[n] || d).split(',').map(Number);
try {
  for (const steer of list('STEERS', '3,6,10')) for (const brake of list('BRAKES', '0,0.3,0.7')) {
    const page = await openPage(browser, server.url, 'thruston', errors, '&skip=world,ground,car');
    await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
    await page.evaluate(launchLevel, ['lab', { car: 'scanyah-r450', ai: 0, traffic: 0,
      ...(process.env.TRAILER && process.env.TRAILER !== 'curtain' ? { trailer: process.env.TRAILER } : {}) }]);
    await page.waitForTimeout(SETTLE_MS);
    console.log(`speed ${process.env.SPEED || 15} steer ${steer} brake ${brake}`,
      JSON.stringify(await page.evaluate(runOne, [Number(process.env.SPEED || 15), steer, brake, Number(process.env.HOLD || 1)])));
    await page.context().close();
  }
  console.log('errors ' + (errors.slice(0, 3).join(' | ') || 'none'));
} finally { await browser.close(); server.stop?.(); }
