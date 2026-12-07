// resetcheck.mjs - THE DAKAR RESET (Level.resetToTrail): drive off the route, crash, RESET: the car is
// back on its own trail about 2 s earlier, facing the way it went, not on the route.
//   CHECK_PORT=8091 STAGE=dakar-1 node tools/resetcheck.mjs
import { startServer, launchBrowser } from './lib/browser.mjs';
import { openPage } from './lib/determinism.mjs';
const id = process.env.STAGE || 'dakar-1', srv = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
let bad = 0;
try {
  const errors = [];
  const page = await openPage(browser, srv.url, id, errors, '&dakar=1&noaudio=1&skip=world,ground,car');
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
  await page.evaluate(([level]) => window.__game.launch(level, 'rally-4x4', { ai: 0 }), [id]);
  await page.waitForTimeout(400);
  const result = await page.evaluate(async () => {
    const game = window.__game, sub = game.level.subtrack, car = game.car;
    const mid = sub.pts.find((p) => p.dist >= game.level.stage.finish * 0.4);
    // 160 m off the route, heading along it
    car.x = mid.x - Math.sin(mid.heading) * 160; car.y = mid.y + Math.cos(mid.heading) * 160;
    car.heading = mid.heading; car.vx = Math.cos(mid.heading) * 12; car.vy = Math.sin(mid.heading) * 12;
    game.input.update = () => ({ steer: 0, throttle: 1, brake: 0, handbrake: 0, reverse: 0, shiftUp: false, shiftDown: false });
    for (let i = 0; i < 8; i++) window.__rt.step(60);   // 8 s of driving: crumbs dropped
    const trail = window.__game.shared ? null : null;
    const before = { x: car.x, y: car.y, speed: Math.hypot(car.vx, car.vy) };
    car.vx = 0; car.vy = 0;   // the crash
    game.input.update = () => ({ steer: 0, throttle: 0, brake: 1, handbrake: 0, reverse: 0, shiftUp: false, shiftDown: false });
    window.__rt.step(20);
    const crash = { x: car.x, y: car.y, heading: car.heading };
    game.reset();
    const route = Math.min(...sub.pts.filter((p, i) => i % 2 === 0 && p.dist < game.level.stage.finish).map((p) => Math.hypot(p.x - car.x, p.y - car.y)));
    return { before, crash, after: { x: car.x, y: car.y, heading: car.heading }, awayFromCrashM: Math.hypot(car.x - crash.x, car.y - crash.y), fromRouteM: route, routeHeading: mid.heading };
  });
  console.log(id, JSON.stringify(result));
  const headingErr = Math.abs(Math.atan2(Math.sin(result.after.heading - result.routeHeading), Math.cos(result.after.heading - result.routeHeading)));
  const ok = Math.abs(result.awayFromCrashM - 2 * result.before.speed) < result.before.speed && result.fromRouteM > 60 && headingErr < 0.5;
  if (!ok) bad++;
  console.log(ok ? 'OK ' : 'BAD', 'back on its own trail', result.awayFromCrashM.toFixed(0), 'm behind the crash, ', result.fromRouteM.toFixed(0), 'm off the route, heading error', headingErr.toFixed(2), 'rad');
  if (errors.length) { bad++; console.log('PAGE ERRORS', errors.slice(0, 3).join(' | ')); }
} finally { await browser.close(); srv.stop(); }
process.exit(bad ? 1 : 0);
