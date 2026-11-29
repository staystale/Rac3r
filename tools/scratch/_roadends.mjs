// _roadends.mjs - DIAGNOSTIC: a hill climb's road ends at the game's zoom. Your car put (still) on
// the road at the finish line, through the stop zone to its end (the ghost segment, sub.ghost.d0),
// past it, and at the run-up's start (sub.ghost.d1) and the start line; photographed at
// 844x390 or 390x844 (SIZE), with the road's state there printed (the course m, the road's
// edge, what the ground is).
// [LEVELS=shelsley-squalls,prescot-free,spikes-peak] [SIZE=844x390] [CHECK_PORT] [RAC3R_QUERY]
// node tools/scratch/_roadends.mjs
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame, extraQuery } from '../lib/browser.mjs';

const LEVELS = (process.env.LEVELS || 'shelsley-squalls,prescot-free,spikes-peak').split(',');
const [width, height] = (process.env.SIZE || '844x390').split('x').map(Number);
const OUT = 'tools/scratch/_roadends';
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser();
try {
  for (const level of LEVELS) {
    const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 3,
      isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (err) => errors.push(String(err)));
    await gotoGame(page, `${server.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&level=${level}${extraQuery()}`);
    await page.waitForTimeout(2500);
    await page.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })));
    await page.mouse.click(Math.round(width / 2), Math.round(height / 2));
    await page.waitForTimeout(1500);
    const spots = await page.evaluate(async () => {
      const game = window.__game, sub = game.level.subtrack, tyre = await import('/src/world/tyrewall.ts');
      const finish = game.level.stage?.finish ?? 0, ghost = sub.ghost || { d0: sub.totalDist, d1: 0 };
      return [['finish', finish], ['stop-mid', (finish + ghost.d0) / 2], ['stop-end-20', ghost.d0 - 20],
        ['stop-end', ghost.d0 - 2], ['runup-start', ghost.d1 + 2], ['runup-start+20', ghost.d1 + 20],
        ['start', sub.totalDist - 6]]
        .map(([name, dist]) => { const pose = tyre.onTrack(sub, dist, 0, {}); return { name, dist, x: pose.x, y: pose.y, rot: pose.rot }; })
        .concat([{ info: { total: sub.totalDist, finish, ghost } }]);
    });
    const info = spots.pop().info;
    console.log(`${level}: lap ${info.total.toFixed(0)} m, finish ${info.finish.toFixed(0)}, ghost ${info.ghost.d0.toFixed(0)} -> ${info.ghost.d1.toFixed(0)} (stop zone ${(info.ghost.d0 - info.finish).toFixed(0)} m, run-up ${(info.total - info.ghost.d1).toFixed(0)} m)`);
    for (const spot of spots) {
      await page.evaluate((one) => {
        const game = window.__game, car = game.car;
        Object.assign(car, { x: one.x, y: one.y, heading: one.rot, vx: 0, vy: 0, yawRate: 0 });
        car._p = null;
        game.input.update = () => ({ steer: 0, throttle: 0, brake: 1, handbrake: 1, reverse: 0, shiftUp: false, shiftDown: false });
        game.renderer.snap(car);
      }, spot);
      await page.waitForTimeout(700);
      await page.screenshot({ path: `${OUT}/${level}-${spot.name}-${width}x${height}.png` });
    }
    // (DRIVE=1: the demo driver from 50 m before the finish at 30 m/s, on for 30 s - how far past the
    // finish a car driving on gets, and a photo there)
    if (process.env.DRIVE) {
      const drove = await page.evaluate(async () => {
        const game = window.__game, sub = game.level.subtrack, tyre = await import('/src/world/tyrewall.ts');
        const auto = await import('/src/ai/autodrive.ts'), finish = game.level.stage.finish;
        const pose = tyre.onTrack(sub, finish - 50, 0, {});
        Object.assign(game.car, { x: pose.x, y: pose.y, heading: pose.rot, vx: Math.cos(pose.rot) * 30, vy: Math.sin(pose.rot) * 30, yawRate: 0 });
        game.car._p = null;
        const driver = auto.createAutoDriver(sub);
        game.input.update = () => ({ ...driver.drive(game.car), reverse: 0, shiftUp: false, shiftDown: false });
        const log = [];
        let px = game.car.x, py = game.car.y, live = true;
        const watch = () => { const car = game.car; if (Math.hypot(car.x - px, car.y - py) > 15) { const q = tyre.querySubtrack(sub, car.x, car.y), q0 = tyre.querySubtrack(sub, px, py); log.push(`JUMP from ${(q0.trackDist - finish).toFixed(0)}m off${q0.dist.toFixed(1)} to ${(q.trackDist - finish).toFixed(0)}m off${q.dist.toFixed(1)} (${Math.hypot(car.x - px, car.y - py).toFixed(0)} m) v${(Math.hypot(car.vx, car.vy) * 3.6).toFixed(0)}`); } px = car.x; py = car.y; if (live) requestAnimationFrame(watch); };
        requestAnimationFrame(watch);
        for (let sec = 0; sec < 30; sec++) {
          await new Promise((done) => setTimeout(done, 1000));
          const car = game.car, q = tyre.querySubtrack(sub, car.x, car.y);
          log.push(`${sec + 1}s ${(q.trackDist - finish).toFixed(0)}m ${(Math.hypot(car.vx, car.vy) * 3.6).toFixed(0)}kmh${game.flow?.over || game.flow?.ended ? ' OVER' : ''}${game.paused ? ' PAUSED' : ''}`);
        }
        live = false;
        return { past: tyre.querySubtrack(sub, game.car.x, game.car.y).trackDist - finish, end: sub.ghost.d0 - finish, log: log.join(' | '), flowKeys: Object.keys(game.flow || {}).join(',') };
      });
      await page.screenshot({ path: `${OUT}/${level}-drive30s-${width}x${height}.png` });
      console.log('  drive log: ' + drove.log + ' || flow: ' + drove.flowKeys);
      console.log(`  driving on from the finish for 30 s: ${drove.past.toFixed(0)} m past it (the road ends ${drove.end.toFixed(0)} m past it)`);
    }
    console.log(`  shots: ${spots.map((one) => one.name).join(', ')}; page errors: ${errors.slice(0, 2).join(' | ') || 'none'}`);
    await ctx.close();
  }
} finally {
  await browser.close();
  server.stop();
}
