// _climbdrive.mjs - DIAGNOSTIC: the demo driver from a hill climb's start line up the whole course
// and on past the finish (no teleport), in the real game: each LOG_S s the m past the finish, the
// m off the road, the speed; any jump of the car of 15 m+ in a frame; the furthest it got past the
// finish and a photo at the end. PAST_M=end: on to 30 m short of the road's end (the stop zone's,
// sub.ghost.d0), with the slowest speed and the furthest off the road's middle on the way past the
// finish. [LEVELS] [SIZE=844x390] [PAST_M=400|end] [LIMIT_S=420] [CHECK_PORT]
// [RAC3R_QUERY]   node tools/scratch/_climbdrive.mjs
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame, extraQuery } from '../lib/browser.mjs';

const LEVELS = (process.env.LEVELS || 'prescot-free,spikes-peak').split(',');
const [width, height] = (process.env.SIZE || '844x390').split('x').map(Number);
const PAST_M = process.env.PAST_M === 'end' ? 'end' : +(process.env.PAST_M || 400);
const LIMIT_S = +(process.env.LIMIT_S || 420);
const OUT = 'tools/scratch/_climbdrive';
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser();
try {
  for (const level of LEVELS) {
    const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2,
      isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (err) => errors.push(String(err)));
    await gotoGame(page, `${server.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&level=${level}${extraQuery()}`);
    await page.waitForTimeout(2500);
    await page.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })));
    await page.mouse.click(Math.round(width / 2), Math.round(height / 2));
    await page.waitForTimeout(1500);
    const result = await page.evaluate(async ([pastM, limitS]) => {
      const game = window.__game, sub = game.level.subtrack;
      const tyre = await import('/src/world/tyrewall.ts'), auto = await import('/src/ai/autodrive.ts');
      const finish = game.level.stage.finish, driver = auto.createAutoDriver(sub);
      const stopAt = pastM === 'end' ? sub.ghost.d0 - 30 - finish : pastM;
      let slowest = Infinity, widest = 0;
      game.input.update = () => ({ ...driver.drive(game.car), reverse: 0, shiftUp: false, shiftDown: false });
      const log = [], jumps = [];
      let prevX = game.car.x, prevY = game.car.y, live = true, best = -Infinity, nanSeen = false;
      const watch = () => {
        const car = game.car;
        if (!Number.isFinite(car.x + car.y + car.vx + car.vy)) nanSeen = true;
        if (Math.hypot(car.x - prevX, car.y - prevY) > 15) {
          const from = tyre.querySubtrack(sub, prevX, prevY), to = tyre.querySubtrack(sub, car.x, car.y);
          jumps.push(`${(from.trackDist - finish).toFixed(0)} -> ${(to.trackDist - finish).toFixed(0)} m`);
        }
        prevX = car.x; prevY = car.y;
        if (live) requestAnimationFrame(watch);
      };
      requestAnimationFrame(watch);
      const t0 = performance.now();
      for (let sec = 1; sec <= limitS; sec++) {
        await new Promise((done) => setTimeout(done, 1000));
        const car = game.car, hit = tyre.querySubtrack(sub, car.x, car.y);
        const along = driver.state.d > sub.ghost.d1 ? driver.state.d - sub.totalDist : driver.state.d;
        const past = along - finish;
        best = Math.max(best, past);
        if (past > -300 || sec % 15 === 0) log.push(`${sec}s ${past.toFixed(0)}m off${hit.dist.toFixed(1)} ${(Math.hypot(car.vx, car.vy) * 3.6).toFixed(0)}kmh`);
        if (past > 0) {
          slowest = Math.min(slowest, Math.hypot(car.vx, car.vy) * 3.6);
          widest = Math.max(widest, hit.dist);
        }
        if (past > stopAt) break;
      }
      live = false;
      return { log: log.join(' | '), jumps: jumps.join('; ') || 'none', best, nanSeen, s: (performance.now() - t0) / 1000,
        end: sub.ghost.d0 - finish, slowest, widest, half: sub.width / 2 };
    }, [PAST_M, LIMIT_S]);
    await page.screenshot({ path: `${OUT}/${level}-end-${width}x${height}.png` });
    console.log(`${level}: furthest past the finish ${result.best.toFixed(0)} m (the road ends ${result.end.toFixed(0)} m past it) in ${result.s.toFixed(0)} s; past the finish slowest ${result.slowest.toFixed(0)} km/h, furthest off the middle ${result.widest.toFixed(1)} m (half width ${result.half.toFixed(1)}); jumps ${result.jumps}; NaN ${result.nanSeen}; page errors ${errors.slice(0, 2).join(' | ') || 'none'}`);
    console.log(`  log: ${result.log}`);
    await ctx.close();
  }
} finally {
  await browser.close();
  server.stop();
}
