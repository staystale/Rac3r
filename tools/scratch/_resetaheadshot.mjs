// _resetaheadshot.mjs - DIAGNOSTIC, the real game (?resetdriven ?resetfollow): your car at LEVEL
// put down 80 m before A, driven to A, put across onto B (a stretch further
// on round the lap, ~13 m away at Moanaco), driven ON_B m along B, then RESET - where it lands
// (its road distance, and photographed at SIZE) against A and B.
// (the car is moved along the road 0.5 m a frame, held still, as a car driven there: the game's
// record steps from its place each frame - game/order.ts noteDriven)
// LEVEL=moanaco A=160 B=1175 ON_B=150 SIZE=844x390 [CHECK_PORT] [RAC3R_QUERY]
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
import { openPage, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';

const LEVEL = process.env.LEVEL || 'moanaco', A = +(process.env.A || 160), B = +(process.env.B || 1175);
const ON_B = +(process.env.ON_B || 150), SIZE = process.env.SIZE || '844x390';
const [width, height] = SIZE.split('x').map(Number);
const server = await startServer();
const browser = await launchBrowser();
try {
  const errors = [];
  const page = await openPage(browser, server.url, LEVEL, errors, extraQuery());
  await page.setViewportSize({ width, height });
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
  await page.evaluate(launchLevel, [LEVEL, { car: 'hatch-rwd', ai: 0 }]);
  await page.waitForTimeout(SETTLE_MS);
  await page.evaluate(() => window.__rt.step(60 * 6));
  await page.evaluate(() => { window.__game.input.update = () => ({ steer: 0, throttle: 0, brake: 1, handbrake: 0, reverse: 0, shiftUp: false, shiftDown: false }); });
  const out = await page.evaluate(async ([a, b, onB]) => {
    const game = window.__game, sub = game.level.subtrack, tyre = await import('/src/world/tyrewall.ts');
    const driven = await import('/src/game/drivenspot.ts'), total = sub.totalDist;
    const put = (dist) => { const p = tyre.onTrack(sub, (dist % total + total) % total, 0, {});
      Object.assign(game.car, { x: p.x, y: p.y, heading: p.rot, vx: Math.cos(p.rot) * 12, vy: Math.sin(p.rot) * 12, yawRate: 0 });
      game.car._p = null; return p; };
    const at = () => tyre.querySubtrack(sub, game.car.x, game.car.y).trackDist;
    const drive = (from, metres) => { for (let m = 0; m <= metres; m += 0.5) { put(from + m); game.car.vx = 0; game.car.vy = 0; window.__rt.step(1); } };
    put(a - 80);
    driven.restartDriven(game.car, (a - 80 + total) % total, 0);
    drive(a - 80, 80);
    const reachedA = at();
    // (across: off the road between, a few frames)
    const pa = tyre.onTrack(sub, a, 0, {}), pb = tyre.onTrack(sub, b, 0, {});
    for (let k = 1; k <= 10; k++) { Object.assign(game.car, { x: pa.x + (pb.x - pa.x) * k / 10, y: pa.y + (pb.y - pa.y) * k / 10 }); game.car._p = null; window.__rt.step(1); }
    drive(b, onB);
    const beforeReset = at();
    game.reset();
    window.__rt.step(30);
    return { reachedA, beforeReset, after: at(), total };
  }, [A, B, ON_B]);
  const ahead = ((out.after - A) % out.total + out.total * 1.5) % out.total - out.total / 2;
  console.log(`${LEVEL} ${extraQuery()}: drove to A ${out.reachedA.toFixed(0)}, put on B ${B}, drove to ${out.beforeReset.toFixed(0)}; RESET -> ${out.after.toFixed(0)} m (${Math.abs(ahead) < 30 ? 'back at A' : 'on B / elsewhere'}, ${ahead.toFixed(0)} m from A); errors: ${errors.slice(0, 2).join(' | ') || 'none'}`);
  await page.screenshot({ path: `tools/scratch/_resetahead-${LEVEL}-${process.env.TAG || 'run'}-${SIZE}.png` });
} finally {
  await browser.close();
  server.stop();
}
