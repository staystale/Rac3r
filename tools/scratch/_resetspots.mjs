// _resetspots.mjs - WHERE RESET PUTS THE PLAYER: for each level the car is put on the road at 5
// places round the lap, driven by the demo driver for DRIVE_S seconds, stopped, and RESET pressed
// (game.reset = doReset). Logged: the road distance it was at, the road distance it is put at, the
// distance back along the road between them (m, + = behind), and the offset from the centre line.
// LEVELS=slidden-hill,brands-snatch,stage-llanfairsheepdip QUERY="&openedge=1" node tools/scratch/_resetspots.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';

const DRIVE_S = Number(process.env.DRIVE_S || 6);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
for (const level of (process.env.LEVELS || 'slidden-hill').split(',')) {
  const context = await browser.newContext({ viewport: { width: 844, height: 390 },
    isMobile: true, hasTouch: true });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&noaudio=1&loadscreen=0&night=0`
    + (process.env.QUERY || ''), { timeout: 120000 });
  await page.waitForFunction('window.__game && window.__game.launch', null, { timeout: 120000 });
  await page.evaluate((id) => window.__game.launch(id, 'hatch-fwd', { ai: 0, laps: 3 }), level);
  await page.waitForTimeout(6000);
  await page.mouse.click(422, 195);
  const rows = await page.evaluate(async (driveSeconds) => {
    const lab = await import('/src/lab.ts');
    const { createAutoDriver } = await import('/src/ai/autodrive.ts');
    const game = window.__game, sub = game.level.subtrack, total = sub.totalDist;
    const driver = createAutoDriver(sub);
    game.input.update = () => driver.drive(game.car);
    const out = [];
    for (const share of [0.1, 0.3, 0.5, 0.7, 0.9]) {
      const point = lab.onTrack(sub, share * total, 0, {});
      Object.assign(game.car, { x: point.x, y: point.y, heading: point.rot,
        vx: Math.cos(point.rot) * 12, vy: Math.sin(point.rot) * 12, yawRate: 0 });
      game.renderer.snap?.(game.car);
      driver.relocate?.();
      await new Promise((resolve) => setTimeout(resolve, driveSeconds * 1000));
      game.input.update = () => ({ steer: 0, throttle: 0, brake: 1, handbrake: 0, reverse: 0,
        shiftUp: false, shiftDown: false });
      await new Promise((resolve) => setTimeout(resolve, 1500));
      const before = lab.querySubtrack(sub, game.car.x, game.car.y);
      game.reset();
      await new Promise((resolve) => setTimeout(resolve, 300));
      const after = lab.querySubtrack(sub, game.car.x, game.car.y);
      let back = before.trackDist - after.trackDist;
      if (back < -total / 2) back += total;
      if (back > total / 2) back -= total;
      out.push({ share, beforeM: Math.round(before.trackDist), afterM: Math.round(after.trackDist),
        backM: Math.round(back), offsetM: +after.dist.toFixed(1),
        wasOffM: +before.dist.toFixed(1) });
      game.input.update = () => driver.drive(game.car);
    }
    return out;
  }, DRIVE_S);
  console.log('RESETSPOTS', level, process.env.QUERY || 'off', JSON.stringify(rows),
    'page errors', errors.length);
  await context.close();
}
await browser.close();
process.exit(0);
