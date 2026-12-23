// _cutrule.mjs - HOW A BIG SHORTCUT IS TREATED TODAY: a car drives a lap with the demo driver, with
// and without a shortcut across the open ground (the lap passing close to itself: the far stretch
// found as in _cutreset.mjs; the car is slid straight across at 15 m/s on the game's fake clock).
// Logged per run: the laps counted and their times, the cut penalty (s), the cuts counted and the
// notices. MODE=rx launches an RX race (the joker rules, cut penalties), MODE=race a lap race,
// MODE=practice the free launch.
// LEVELS=slidden-hill MODE=rx node tools/scratch/_cutrule.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { openPage } from '../lib/determinism.mjs';

const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const mode = process.env.MODE || 'practice';
for (const id of (process.env.LEVELS || 'slidden-hill').split(',')) {
  for (const doCut of [false, true]) {
    const errors = [];
    const page = await openPage(browser, server.url, id, errors,
      '&noaudio=1&skip=world,ground,car' + (process.env.QUERY || ''));
    await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
    await page.evaluate(([level, launchMode]) => window.__game.launch(level, 'hatch-fwd',
      { ai: launchMode === 'race' ? 1 : 0, laps: 3,
      ...(launchMode === 'rx' ? { rx: true } : {}) }), [id, mode]);
    await page.waitForTimeout(400);
    const row = await page.evaluate(async (cutAtAll) => {
      const lab = await import('/src/lab.ts');
      const { createAutoDriver } = await import('/src/ai/autodrive.ts');
      const game = window.__game, sub = game.level.subtrack, total = sub.totalDist;
      const driver = createAutoDriver(sub);
      game.input.update = () => driver.drive(game.car);
      const at = (dist) => lab.onTrack(sub, ((dist % total) + total) % total, 0, {});
      let best = null;
      for (let from = 100; from < total - 400; from += 10) {
        for (let ahead = 200; ahead < total / 2; ahead += 10) {
          const gap = Math.hypot(at(from).x - at(from + ahead).x, at(from).y - at(from + ahead).y);
          if (gap < 90 && (!best || ahead > best.ahead)) best = { from, ahead, gap };
        }
      }
      const where = () => lab.querySubtrack(sub, game.car.x, game.car.y).trackDist;
      const mine = () => (game.flow ? game.flow.entries.find((entry) => entry.car === game.car) : null);
      const lapNow = () => { const entry = mine(); return entry ? entry.lapDone + (entry.finish != null ? 1 : 0) : 0; };
      let frames = 0;
      const notices = [];
      const watch = () => { if (game.notice && !notices.includes(game.notice.text)) notices.push(game.notice.text); };
      if (cutAtAll && best) {
        while (where() < best.from && frames < 60 * 300) { window.__rt.step(6); frames += 6; watch(); }
        const start = { x: game.car.x, y: game.car.y }, target = at(best.from + best.ahead);
        const steps = Math.ceil(best.gap / 0.25);
        for (let i = 1; i <= steps; i++) {
          const heading = Math.atan2(target.y - start.y, target.x - start.x);
          Object.assign(game.car, { x: start.x + (target.x - start.x) * i / steps,
            y: start.y + (target.y - start.y) * i / steps, heading,
            vx: Math.cos(heading) * 15, vy: Math.sin(heading) * 15 });
          window.__rt.step(1);
          watch();
        }
      }
      const afterCut = { prog: Math.round(game.car._prog ?? NaN), at: Math.round(where()),
        offM: +lab.querySubtrack(sub, game.car.x, game.car.y).dist.toFixed(1) };
      const startLap = lapNow();
      while (lapNow() < startLap + 1 && frames < 60 * 400) { window.__rt.step(6); frames += 6; watch(); }
      const entry = mine();
      return { cut: cutAtAll ? best : null, flow: game.flow ? game.flow.state : 'none (no race flow: cuts are not judged)',
        lapsDone: lapNow(), lapTimes: entry ? entry.laps.map((time) => +time.toFixed(1)) : null,
        finish: entry ? entry.finish : null, penaltyS: game.car._cutPen || 0,
        cuts: game.car._cuts || 0, cutLog: game.car._cutLog || [], notices, afterCut,
        end: { prog: Math.round(game.car._prog ?? NaN), at: Math.round(where()),
          speed: Math.round(Math.hypot(game.car.vx, game.car.vy)) } };
    }, doCut);
    console.log('CUTRULE', id, mode, doCut ? 'with a shortcut' : 'no shortcut', JSON.stringify(row),
      'page errors', errors.length);
    await page.context().close();
  }
}
await browser.close();
process.exit(0);
