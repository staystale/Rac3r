// _turinirework_buildai.mjs - 5 AI WRZ (4WD) up a built stage in winter snow, fake time stepped fast.
// STAGE=turini-1|turini-2 DIFF=2 SECS=420 CHECK_PORT=8177 node tools/scratch/_turinirework_buildai.mjs
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
import { installDeterminism, SETTLE_MS } from '../lib/determinism.mjs';
import { writeFileSync } from 'node:fs';
const STAGE = process.env.STAGE || 'turini-1', DIFF = +(process.env.DIFF || 2), SECS = +(process.env.SECS || 420);
const server = await startServer(), browser = await launchBrowser();
try {
  const context = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const page = await context.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await page.addInitScript(installDeterminism);
  await gotoGame(page, `${server.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&level=${STAGE}&noaudio=1&skip=world,ground,car&turinirework=1`, 'window.__rt');
  await page.waitForTimeout(SETTLE_MS);
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
  await page.evaluate(() => window.__rt.seed(11));
  await page.evaluate(([id, diff]) => window.__game.launch(id, 'wrz-awd', { ai: 5, diff, laps: 1, aiCars: 'same', traffic: 0, weather: { mode: 'snow', season: 0, seed: 1 } }), [STAGE, DIFF]);
  await page.waitForTimeout(SETTLE_MS);
  await page.evaluate(() => { window.__game.input.update = () => ({ steer: 0, throttle: 0, brake: 1, handbrake: 1, reverse: 0, shiftUp: false, shiftDown: false }); });
  await page.evaluate(() => { window.__aiAll = window.__game.ai.map((a) => a); });
  const snap = () => page.evaluate(async () => { const { querySubtrack } = await import('/src/world/tyrewall.ts'); const game = window.__game, sub = game.level.subtrack;
    return window.__aiAll.map((a) => { const q = querySubtrack(sub, a.car.x, a.car.y); return { d: q.trackDist, v: Math.hypot(a.car.vx, a.car.vy) * 3.6, off: q.dist, fin: !!a.finished, x: a.car.x, y: a.car.y }; }); });
  const best = [0, 0, 0, 0, 0], lastGain = [0, 0, 0, 0, 0], rows = []; const finT = [null, null, null, null, null];
  for (let t = 0; t < SECS; t += 10) {
    await page.evaluate(() => window.__rt.step(600));
    const s2 = await snap(); s2.forEach((p, i) => { if (p.d > best[i] + 1 && p.d < 1e9) { best[i] = p.d; lastGain[i] = t + 10; } if (p.fin && finT[i] == null) finT[i] = t + 10; });
    rows.push([t + 10, ...s2.map((p) => Math.round(p.d) + '@' + Math.round(p.v))]);
  }
  // per car: started (d < finish + 300), finish second, longest stretch of 30+ s with under 5 m gained before the finish
  const finish0 = await page.evaluate(() => window.__game.level.stage.finish);
  const series = rows.map((r) => r.slice(1).map((c) => +c.split('@')[0]));
  const summary = [0, 1, 2, 3, 4].map((i) => { let fin = null, stuck = 0, stuckAt = 0, run = 0, prev = null; for (let k = 0; k < series.length; k++) { const d = series[k][i]; if (d > finish0 + 300) { prev = null; continue; } if (d >= finish0 - 40 && fin == null) fin = rows[k][0]; if (fin != null) break; if (prev != null && d - prev < 5) { run += 10; if (run > stuck) { stuck = run; stuckAt = Math.round(d); } } else run = 0; prev = d; } return { fin, stuckS: stuck, stuckAtM: stuckAt, endM: series.at(-1)[i] }; });
  console.log('SUMMARY', JSON.stringify(summary));
  const final = await snap(), finish = await page.evaluate(() => window.__game.level.stage.finish);
  const solids = await page.evaluate(() => (window.__game.level.solids || []).length);
  console.log(STAGE, 'diff', DIFF, 'finish', Math.round(finish), 'solids', solids, '\nbest road m', best.map(Math.round).join(' '), '\nlast gain at s', lastGain.join(' '), '\nfinished at s', finT.join(' '), '\nfinal', JSON.stringify(final.map((p) => ({ d: Math.round(p.d), v: Math.round(p.v), off: +p.off.toFixed(1), fin: p.fin }))), errs.length ? 'ERRS ' + errs.join('|') : 'no page errors');
  console.log(rows.filter((_, i) => i % 3 === 2).map((r) => r.join(' ')).join('\n'));
  writeFileSync(`tools/scratch/turini/build/ai-${STAGE}-d${DIFF}.json`, JSON.stringify({ best, lastGain, finT, final, rows, finish, errs }));
} finally { await browser.close(); server.stop(); }
