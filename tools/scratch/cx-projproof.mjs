// cx-projproof.mjs - ?projtime proof: a scripted race on the fake clock, then the results rows.
// node tools/scratch/cx-projproof.mjs <stage|circuit|allfinish> [&extra=query]
// stage: Croatian Crumble, 19 AI, staggered starts; the player is put 30 m before the finish after
// <teleport> s, so he finishes fast and the AI are still running when the stage ends (STAGE_WAIT).
// Prints one line per result row: pos, num, car, est, time, total, and the time the rule gives from
// the car's own run (elapsed / share) so the two can be compared.
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { openPage, launchLevel, installDriver, SETTLE_MS } from '../lib/determinism.mjs';
const [mode = 'stage', extra = ''] = process.argv.slice(2);
const RUNS = {
  stage: { level: 'croatia', opts: { ai: 19, diff: Number(process.env.DIFF || 4) }, teleport: Number(process.env.TELEPORT || 90), max: 20000 },
  circuit: { level: 'thruston', opts: { ai: 5, diff: 2, laps: 3 }, teleport: 0, max: 30000 },
  allfinish: { level: 'thruston', opts: { ai: 2, diff: 2, laps: 1 }, teleport: 0, max: 30000 },
};
const run = RUNS[mode];
const srv = await startServer();
let browser;
try {
  browser = await launchBrowser();
  const errors = [];
  const page = await openPage(browser, srv.url, run.level, errors, '&skip=world,ground,car' + extra);
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
  await page.evaluate(launchLevel, [run.level, run.opts]);
  await page.waitForTimeout(SETTLE_MS);
  await page.evaluate(installDriver);
  let done = false, frames = 0;
  while (!done && frames < run.max) {
    await page.evaluate((n) => window.__rt.step(n), 60);
    frames += 60;
    if (run.teleport && frames === run.teleport * 60) {
      await page.evaluate(async () => {
        const g = window.__game, { lineRun } = await import('/src/ai/line.ts');
        const finish = g.level.stage.finish, r = lineRun(g.level, g.car.spec, 1, 1e9, finish - 25);
        g.car.x = r.x; g.car.y = r.y; g.car.heading = r.h; g.car.vx = Math.cos(r.h) * 25; g.car.vy = Math.sin(r.h) * 25;
        window.__tp = { x: r.x, y: r.y, dist: r.dist };
      });
    }
    if (process.env.END_AT && frames === Number(process.env.END_AT) * 60) await page.evaluate(() => window.__game.flow.end());
    done = await page.evaluate(() => window.__game.flow && window.__game.flow.state === 'done');
  }
  const out = await page.evaluate(() => {
    const g = window.__game, f = g.flow, fin = f.stage ? f.stage.finish : 0, total = g.level.subtrack.totalDist;
    const rows = f.results.map((r) => {
      const e = f.entries.find((x) => x.car === r.car), prog = r.car._prog;
      const elapsed = e.start == null ? null : f.t - e.start;
      const course = f.stage ? fin : f.laps * total;
      const share = prog > 0 ? prog / course : 0;
      return { pos: r.pos, num: r.num, id: r.car.spec.id, player: r.player, est: r.est, dnf: !!r.dnf,
        time: +r.time.toFixed(2), pen: r.penalty, total: +r.total.toFixed(2), gap: +(r.gap || 0).toFixed(2),
        share: +share.toFixed(3), elapsed: elapsed == null ? null : +elapsed.toFixed(1),
        own: share > 0 && elapsed > 0 ? +(elapsed / share).toFixed(2) : null };
    });
    return { endT: +f.t.toFixed(1), state: f.state, rows, stageFinish: fin };
  });
  await page.evaluate(() => window.__rt.step(30));
  console.log('reported', await page.evaluate(() => window.__game.flowReported))
  console.log(mode, extra, 'frames', frames, 'endT', out.endT, 'errors', errors.length, errors[0] || '');
  for (const r of out.rows) console.log(JSON.stringify(r));
  await page.waitForTimeout(800);
  await page.context().close();
} finally { await browser?.close(); srv.stop(); }
