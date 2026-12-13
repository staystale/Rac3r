// _afest.mjs - worker AF: ?finishest proof. A race is cut (the game's own end, or forced the moment the first car is home),
// the estimated rows are read, then the race is LET RUN ON and each car's real finish is taken.
// CHECK_PORT=8183 node tools/scratch/_afest.mjs <level> <car> <ai> <natural|early> [extra query]
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { openPage, installDriver } from '../lib/determinism.mjs';
const [lv, car, ai, mode, extra = ''] = process.argv.slice(2); const FRAC = Number(process.env.FRAC || 0.55);
const srv = await startServer(); const b = await launchBrowser(); const errs = [];
try {
  const page = await openPage(b, srv.url, lv, errs, '&skip=world,ground,car' + extra);
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
  const rx = process.env.RX === '1';
  await page.evaluate(([lv, car, ai, rx]) => window.__game.launch(lv, car, { ai: Number(ai), rx }), [lv, car, ai, rx]);
  await page.waitForTimeout(400);
  await page.evaluate(installDriver);
  const out = await page.evaluate(async ([mode, FRAC]) => {
    const g = window.__game; window.__frac = FRAC; const dt = 1000 / 60;
    const total = g.level.subtrack.totalDist, stage = g.level.stage ? g.level.stage.finish : null;
    const target = () => (stage != null ? stage : g.flow.laps * total);
    let rows = null, cutAt = null; const real = new Map(); let clock = 0;
    const nameOf = (c) => (c === g.car ? 'player' : '#' + (c.num || '?'));
    for (let n = 0; n < 60 * 1500; n += 6) {
      window.__rt.step(6); clock += 6 * dt / 1000;
      const f = g.flow; if (!f) continue;
      if (!rows && mode === 'early' && f.state === 'racing' && f.firstHome != null) f.end();
      if (!rows && mode === 'mid' && f.state === 'racing' && Math.max(...f.entries.map((e) => e.car._prog || 0)) >= Number(window.__frac || 0.55) * target()) f.end();
      if (!rows && f.state === 'done' && f.results) {
        rows = f.results.map((r) => ({ who: nameOf(r.car), est: r.est, time: +r.time.toFixed(2), pen: r.penalty, total: +r.total.toFixed(2), pos: r.pos, dnf: !!r.dnf, jokers: r.jokers, laps: r.laps }));
        cutAt = clock; for (const r of f.results) if (!r.est) real.set(r.car, { t: r.time, pen: r.penalty });
      }
      if (rows) {
        for (const r of f.results) if (r.est && !real.has(r.car) && (r.car._prog || 0) >= target()) {
          const e = f.entries.find((x) => x.car === r.car); const from = stage != null && e.start != null ? e.start : 0;
          // race clock = endT + wall since the cut
          const t = f.endT + (clock - cutAt) - from;
          const j = r.car._jokers || 0, pen = (g.level.joker && f.entries && g.race.on ? g.level.joker.penalty * (j === 0 ? 1 : j - 1) : 0) + (r.car._cutPen || 0);
          real.set(r.car, { t, pen });
        }
        if (f.results.every((r) => !r.est || real.has(r.car) || r.dnf) ) break;
      }
    }
    const ests = rows ? rows.filter((r) => r.est) : [];
    const detail = [];
    if (rows) for (const r of g.flow.results) if (r.est) { const rl = real.get(r.car); detail.push({ who: nameOf(r.car), jokers: r.jokers, estTime: +r.time.toFixed(1), estPen: r.penalty, realTime: rl ? +rl.t.toFixed(1) : null, realPen: rl ? rl.pen : null, estTotal: +r.total.toFixed(1), realTotal: rl ? +(rl.t + rl.pen).toFixed(1) : null, estPos: r.pos }); }
    // real order among all by real total
    const all = g.flow.results.map((r) => ({ who: nameOf(r.car), tot: r.est ? (real.get(r.car) ? real.get(r.car).t + real.get(r.car).pen : Infinity) : r.total }));
    all.sort((a, c) => a.tot - c.tot); const realPos = Object.fromEntries(all.map((a, i) => [a.who, i + 1]));
    for (const d of detail) d.realPos = realPos[d.who];
    return { cutFlowT: g.flow.endT, rowsN: rows ? rows.length : 0, estN: ests.length, detail };
  }, [mode, FRAC]);
  console.log(JSON.stringify({ lv, mode, extra }));
  console.log('cut at flow t', out.cutFlowT && out.cutFlowT.toFixed(1), 'rows', out.rowsN, 'estimated', out.estN);
  for (const d of out.detail) console.log(JSON.stringify(d));
  console.log('errors', errs);
} finally { await b.close(); srv.stop(); }
