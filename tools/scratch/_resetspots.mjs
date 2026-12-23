// _resetspots.mjs - WHERE RESET PUTS THE PLAYER: the demo driver drives the lap continuously
// (the game's own fake clock, nothing drawn); at 5 places round the lap the car is braked to a stop
// and RESET pressed (game.reset = doReset), then it drives on. Logged per place: the road distance
// it stopped at, the road distance it is put at, and the way back along the road between them (m,
// + = behind), the offset from the centre line and how far off the road it stopped.
// OFFROAD=1: before each reset the car is stopped, turned square away from the road and driven
// straight out 25 m into the open ground.
// LEVELS=slidden-hill,brands-snatch,stage-llanfairsheepdip QUERY="&openedge=1" node tools/scratch/_resetspots.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { openPage } from '../lib/determinism.mjs';

const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
for (const id of (process.env.LEVELS || 'slidden-hill').split(',')) {
  const errors = [];
  const page = await openPage(browser, server.url, id, errors,
    '&noaudio=1&skip=world,ground,car' + (process.env.QUERY || ''));
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
  await page.evaluate(([level]) => window.__game.launch(level, 'hatch-fwd', { ai: 0, laps: 9 }), [id]);
  await page.waitForTimeout(400);
  const rows = await page.evaluate(async (offRoad) => {
    const lab = await import('/src/lab.ts');
    const { createAutoDriver } = await import('/src/ai/autodrive.ts');
    const game = window.__game, sub = game.level.subtrack, total = sub.totalDist;
    const driver = createAutoDriver(sub);
    const drive = () => driver.drive(game.car);
    const stop = { steer: 0, throttle: 0, brake: 1, handbrake: 0, reverse: 0, shiftUp: false,
      shiftDown: false };
    game.input.update = drive;
    const targets = [0.15, 0.35, 0.55, 0.75, 0.9].map((share) => share * Math.min(total, 2400));
    const out = [];
    let progress = 0, last = lab.querySubtrack(sub, game.car.x, game.car.y).trackDist, frames = 0;
    for (const target of targets) {
      while (progress < target && frames < 60 * 600) {
        window.__rt.step(6);
        frames += 6;
        const now = lab.querySubtrack(sub, game.car.x, game.car.y).trackDist;
        let delta = now - last;
        if (delta < -total / 2) delta += total;
        if (delta > total / 2) delta -= total;
        progress += delta;
        last = now;
      }
      if (offRoad) {
        // (stopped on the road, turned square away from it, driven straight out 25 m)
        game.input.update = () => stop;
        window.__rt.step(120);
        const hit = lab.querySubtrack(sub, game.car.x, game.car.y);
        const centre = lab.onTrack(sub, hit.trackDist, 0, {});
        const across = lab.onTrack(sub, hit.trackDist, 1, {});
        let normalX = across.x - centre.x, normalY = across.y - centre.y;
        const sign = ((game.car.x - centre.x) * normalX + (game.car.y - centre.y) * normalY) < 0
          ? -1 : 1;
        normalX *= sign;
        normalY *= sign;
        game.car.heading = Math.atan2(normalY, normalX);
        game.input.update = () => ({ steer: 0, throttle: 0.7, brake: 0, handbrake: 0, reverse: 0,
          shiftUp: false, shiftDown: false });
        for (let i = 0; i < 60 && lab.querySubtrack(sub, game.car.x, game.car.y).dist < 25; i++) {
          window.__rt.step(15);
        }
      }
      game.input.update = () => stop;
      window.__rt.step(150);
      const before = lab.querySubtrack(sub, game.car.x, game.car.y);
      const record = game.car._driven ? { dist: Math.round(game.car._driven.dist),
        sinceM: Math.round(game.car._driven.sinceM), held: !!game.car._driven.held } : null;
      game.reset();
      window.__rt.step(12);
      const after = lab.querySubtrack(sub, game.car.x, game.car.y);
      let back = before.trackDist - after.trackDist;
      if (back < -total / 2) back += total;
      if (back > total / 2) back -= total;
      out.push({ stoppedAt: Math.round(before.trackDist), putAt: Math.round(after.trackDist),
        backM: Math.round(back), offsetM: +after.dist.toFixed(1), wasOffM: +before.dist.toFixed(1), record });
      game.input.update = drive;
      const here = lab.querySubtrack(sub, game.car.x, game.car.y).trackDist;
      last = here;
      progress = target;
      window.__rt.step(60);
    }
    return out;
  }, !!process.env.OFFROAD);
  console.log('RESETSPOTS', id, (process.env.QUERY || 'off') + (process.env.OFFROAD ? ' offroad' : ''),
    JSON.stringify(rows), 'page errors', errors.length);
  await page.context().close();
}
await browser.close();
process.exit(0);
