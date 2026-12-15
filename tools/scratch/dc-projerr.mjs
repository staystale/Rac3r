// dc-projerr.mjs - the ERROR of the unfinished-car projection (?projtime): a staggered stage run
// to the END with nobody ending it (the player's entry is marked not-a-player so the flow waits
// for every car); every SNAP_S of race time each running car's projection is taken, then compared
// with its REAL finish.   node tools/scratch/dc-projerr.mjs <level> <diff> [ai] [car] [&extra]
// Per cut-off (a share of the field's median real time) it prints the bias (projection / real - 1:
// mean, sd, min, max, % under) for (lin) the linear elapsed / share rule and (pln) the plan rule,
// and with PEN=k the same after a penalty k x the projected time x the unknown share.
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { openPage, launchLevel, installDriver, SETTLE_MS } from '../lib/determinism.mjs';
const [level = 'croatia', diff = '4', ai = '16', car = 'delta-integrale', extra = '&aiwide=1&projtime=1'] = process.argv.slice(2);
const SNAP_S = 5;
const srv = await startServer();
let browser;
try {
  browser = await launchBrowser();
  const errors = [];
  const page = await openPage(browser, srv.url, level, errors, '&skip=world,ground,car' + extra);
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
  await page.evaluate(launchLevel, [level, { ai: Number(ai), diff: Number(diff), car }]);
  await page.waitForTimeout(SETTLE_MS);
  await page.evaluate(installDriver);
  await page.evaluate(() => { for (const e of window.__game.flow.entries) e.player = false; });
  const snaps = [];
  let frames = 0;
  const MAXT = Number(process.env.MAXT || 420);
  while (frames < MAXT * 60) {
    await page.evaluate((n) => window.__rt.step(n), SNAP_S * 60);
    frames += SNAP_S * 60;
    const snap = await page.evaluate(async () => {
      const g = window.__game, f = g.flow, fin = f.stage.finish, rf = await import('/src/raceflow.ts');
      const rows = [];
      f.entries.forEach((e, i) => {
        if (e.finish != null) return;
        const c = e.car, prog = c._prog === undefined ? -1 : c._prog, elapsed = e.start == null ? 0 : f.t - e.start;
        const fb = (c._predT || Infinity) * (c._projK ?? 1);
        rows.push({ i, share: Math.max(0, prog) / fin, elapsed, fb,
          lin: rf.projectedTime(elapsed, Math.max(0, prog) / fin, fb),
          pln: rf.plannedProjection(c, elapsed, Math.max(0, prog), fin, fb),
          full: rf.projectedStageTimeAt(f, e, fin, fin) });
      });
      return { t: f.t, rows, left: f.entries.filter((e) => e.finish == null).length };
    });
    snaps.push(snap);
    if (snap.left === 0) break;
  }
  const real = await page.evaluate(() => window.__game.flow.entries.map((e) => (e.finish != null ? e.time : null)));
  const plan = await page.evaluate(() => window.__game.flow.entries.map((e) => e.car._predRaw ?? null));
  const ratios = real.map((x, i) => (x != null && plan[i] ? x / plan[i] : null)).filter((x) => x != null);
  if (ratios.length) console.log('real / plan (finished, started on the line or earlier): mean', (ratios.reduce((a, b) => a + b, 0) / ratios.length).toFixed(3), 'min', Math.min(...ratios).toFixed(3), 'max', Math.max(...ratios).toFixed(3));
  if (process.env.CARS) {
    const info = await page.evaluate(() => window.__game.flow.entries.map((e) => {
      const t = e.car._traits;
      return t ? { slot: e.car._slot, pace: +t.pace.toFixed(3), skill: +t.skill.toFixed(2), mistake: +t.mistake.toFixed(3), lineQ: +t.lineQ.toFixed(2), home: e.start != null && e.start < 0, risk: t.risk && +t.risk.toFixed(2) } : null;
    }));
    real.forEach((x, i) => info[i] && console.log('CAR', JSON.stringify({ ...info[i], plan: plan[i] && +plan[i].toFixed(1), real: x && +x.toFixed(1), ratio: x && plan[i] ? +(x / plan[i]).toFixed(3) : null })));
  }
  const done = real.filter((x) => x != null).sort((a, b) => a - b);
  const med = done[Math.floor(done.length / 2)];
  console.log(level, 'diff', diff, 'ai', ai, 'car', car, extra, 'finished', done.length + '/' + real.length,
    'real min/med/max', done[0]?.toFixed(1), med?.toFixed(1), done[done.length - 1]?.toFixed(1), 'errors', errors.length, errors[0] || '');
  const stat = (a) => { if (!a.length) return 'n=0'; const m = a.reduce((x, y) => x + y, 0) / a.length,
    sd = Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / a.length);
    return `n=${a.length} mean ${(100 * m).toFixed(1)}% sd ${(100 * sd).toFixed(1)}% min ${(100 * Math.min(...a)).toFixed(1)} max ${(100 * Math.max(...a)).toFixed(1)} under ${(100 * a.filter((x) => x < 0).length / a.length).toFixed(0)}%`; };
  const bins = [0.5, 0.7, 0.85, 1.0, 1.15];
  const all = { lin: [], pln: [], pen: [] };
  for (const frac of bins) {
    const snap = snaps.reduce((b, s) => (Math.abs(s.t - frac * med) < Math.abs(b.t - frac * med) ? s : b));
    const lin = [], pln = [], fb = [], pen = [];
    for (const r of snap.rows) {
      const rl = real[r.i]; if (rl == null) continue;
      (r.share > 0.05 ? lin : fb).push(r.lin / rl - 1);
      if (r.share > 0.05) pln.push(r.pln / rl - 1);
      all.lin.push(r.lin / rl - 1); all.pln.push(r.pln / rl - 1); all.pen.push(r.full / rl - 1); pen.push(r.full / rl - 1);
    }
    console.log(`cut ${snap.t.toFixed(0)}s (${frac}x median) running ${snap.rows.length}`);
    console.log('  with a run (>5%) lin', stat(lin));
    console.log('  with a run (>5%) pln', stat(pln));
    console.log('  fallback only       ', stat(fb));
    console.log('  all, plan + PENALTY ', stat(pen));
  }
  console.log('ALL cuts, all running  lin', stat(all.lin)); console.log('ALL cuts, all running  pln', stat(all.pln)); console.log('ALL cuts, all running  pen (plan + penalty)', stat(all.pen));
  if (process.env.RAW) console.log('RAW', JSON.stringify({ real, snaps }));
  await page.context().close();
} finally { await browser?.close(); srv.stop(); }
