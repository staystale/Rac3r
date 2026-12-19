// eu-wait.mjs - THE RESULTS WAIT: seconds from YOUR finish to the results screen, per event type
// (race, rally stage, hill climb, Dakar, highway, Test Centre mission). The player is teleported
// near the end of the course ahead of the field (the worst case: the AI are all still racing),
// then it counts the frames from your finish to game.flowShown (fake clock: 60 frames = 1 s).
// node tools/scratch/eu-wait.mjs [case,case] [&extra]     cases: race stage hill dakar highway
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
import { installDeterminism, launchLevel, installDriver, SETTLE_MS } from '../lib/determinism.mjs';
const only = (process.argv[2] || 'race,stage,hill,dakar,highway').split(',');
const extra = process.argv[3] || '';
const CASES = {
  race: { level: 'thruston', opts: { ai: 7, laps: 1, diff: 3 }, gap: 60, at: 15 },
  rx: { level: 'knobhill', opts: { ai: 5, rx: true, laps: 2, diff: 3 }, gap: 60, at: 15 },
  stage: { level: 'gen-forest-medium-mixed-1001', opts: { ai: 7, diff: 3 }, gap: 30, at: 45, stage: true },
  hill: { level: 'spikes-peak', opts: { ai: 3, diff: 3 }, gap: 30, at: 25, stage: true },
  dakar: { level: 'dakar-1', opts: { ai: 7, diff: 3 }, gap: 30, at: 45, stage: true, long: true },
  highway: { level: 'highway', opts: { ai: 0, traffic: 0, finish: 'min3' }, gap: 0, at: 0, hw: true },
};
const srv = await startServer();
let browser;
try {
  browser = await launchBrowser();
  for (const name of only) {
    const cs = CASES[name];
    const errors = [];
    const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    page.on('pageerror', (err) => errors.push(String(err)));
    await page.addInitScript(installDeterminism);
    await gotoGame(page, `${srv.url}/?touch=1&menu=1&guide=0&rules=0&loadscreen=0&level=${cs.level}&skip=world,ground,car&aiwide=1${extra}`, 'window.__rt');
    await page.waitForTimeout(SETTLE_MS);
    await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
    await page.evaluate(launchLevel, [cs.level, { ...cs.opts, car: 'delta-integrale' }]);
    await page.waitForTimeout(SETTLE_MS);
    await page.evaluate(installDriver);
    let parked = false, frames = 0, fin = null, shown = null, done = null, did = false;
    const limit = 60 * (cs.hw ? 400 : Number(process.env.LIMIT || (cs.long ? 900 : 400)));
    while (frames < limit && shown == null) {
      await page.evaluate(() => window.__rt.step(12));
      frames += 12;
      // (the field parked at 5 s: the worst case for the wait, every AI still on the course when you finish)
      if (!parked && frames >= 300) {
        parked = true;
        await page.evaluate(() => { for (const e of window.__game.ai) { const orig = e.drv.drive.bind(e.drv); e.drv.drive = (...args) => ({ ...orig(...args), throttle: 0, brake: 1 }); } });
      }
      if (!did && cs.gap && cs.tele && frames >= cs.at * 60) {
        did = true;
        await page.evaluate(([gap, stage]) => {
          // (the point on the course 'gap' m before the end, on the player's own road; moving at 25 m/s)
          const g = window.__game, pts = g.level.subtrack.pts;
          const to = (stage ? g.level.stage.finish : g.level.subtrack.totalDist) - gap;
          let at = 0; while (at < pts.length - 2 && pts[at].dist < to) at++;
          const pt = pts[at], h = Math.atan2(pt.dirY, pt.dirX);
          g.car.x = pt.x; g.car.y = pt.y; g.car.heading = h; g.car.vx = Math.cos(h) * 25; g.car.vy = Math.sin(h) * 25;
        }, [cs.gap, !!cs.stage]);
      }
      const st = await page.evaluate(() => { const g = window.__game, f = g.flow; const me = f && f.entries ? f.entries.find((e) => e.player) : null;
        return { fin: me && me.finish != null ? f.t : (f && f.endWhy === 'finish' ? f.t : null), done: f && f.state === 'done', shown: !!g.flowShown, ft: f ? f.t : 0 }; });
      if (process.env.DEBUG && frames % 600 === 0) console.log('  dbg', name, 'frame', frames, JSON.stringify(await page.evaluate(() => { const g = window.__game, f = g.flow; const me = f && f.entries && f.entries.find((e) => e.player); return { t: f && +f.t.toFixed(1), prog: me && Math.round(me.car._prog), start: me && me.start, fin: me && me.finish, state: f && f.state, pos: g.position }; })));
      if (cs.hw && st.done && st.fin == null) st.fin = st.ft;
      if (st.fin != null && fin == null) fin = { frames, t: st.ft };
      if (st.done && done == null) done = { frames, t: st.ft };
      if (st.shown) shown = { frames, t: st.ft };
    }
    // (frame resolution 30: refine by stepping back is not needed at this scale)
    const res = await page.evaluate(() => { const f = window.__game.flow; return f && f.results ? f.results.map((r) => (r.player ? 'ME' : '') + (r.est ? '~' : '')).join(' ') : ''; });
    console.log(name.padEnd(8), 'finish t', fin && fin.t.toFixed(1), 'race ends t', done && done.t.toFixed(1), 'results shown t', shown && shown.t.toFixed(1),
      'WAIT finish->shown', fin && shown ? ((shown.frames - fin.frames) / 60).toFixed(1) + ' s' : 'n/a', 'end->shown', done && shown ? ((shown.frames - done.frames) / 60).toFixed(1) : 'n/a',
      'errors', errors.length, '|', res);
    await ctx.close();
  }
} finally { await browser?.close(); srv.stop(); }
process.exit(0);
