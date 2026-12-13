// _jcres.mjs - ?jokercost: an RX race with AI, cut at FRAC of the way (the game's f.end()), the results rows read and the
// results screen photographed at 844x390 (PIC=path.png). CHECK_PORT=8182 RX=1 node tools/scratch/_jcres.mjs <level> <car> <ai> [extra query]
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { openPage, installDriver } from '../lib/determinism.mjs';
const [lv, car, ai, extra = ''] = process.argv.slice(2); const FRAC = Number(process.env.FRAC || 0.3);
const srv = await startServer(); const b = await launchBrowser(); const errs = [];
try {
  const page = await openPage(b, srv.url, lv, errs, '&skip=world,ground,car' + extra);
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
  await page.evaluate(([lv, car, ai]) => window.__game.launch(lv, car, { ai: Number(ai), rx: true }), [lv, car, ai]);
  await page.waitForTimeout(400);
  await page.evaluate(installDriver);
  const out = await page.evaluate(async (frac) => {
    const g = window.__game, total = g.level.subtrack.totalDist, name = (c) => (c === g.car ? 'player' : '#' + (c.num || '?'));
    for (let n = 0; n < 60 * 1500; n += 6) {
      window.__rt.step(6); const f = g.flow; if (!f) continue;
      if (f.state === 'racing' && Math.max(...f.entries.map((e) => e.car._prog || 0)) >= frac * f.laps * total) { f.end(); break; }
    }
    window.__rt.step(120);
    return g.flow.results.map((r) => ({ who: name(r.car), est: r.est, jokers: r.jokers, time: +r.time.toFixed(2), pen: r.penalty, total: +r.total.toFixed(2), pos: r.pos, dnf: !!r.dnf }));
  }, FRAC);
  console.log(JSON.stringify({ lv, extra, estCost: await page.evaluate(() => window.__game.level.joker && window.__game.level.joker.estCost) }));
  for (const r of out) console.log(JSON.stringify(r));
  if (process.env.PIC) await page.screenshot({ path: process.env.PIC });
  console.log('errors', errs);
} finally { await b.close(); srv.stop(); }
