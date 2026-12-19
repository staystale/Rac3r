// eu-driftwait.mjs - THE DRIFT EVENT'S WAIT (real clock): from the end of your LAST qualifying run
// to the next screen you can act on (the tandem bracket's board; with one driver, the sheet), and
// the board's waits between your runs. Your runs are scripted as game cv-qualify.mjs does.
// AI=7 DIFF=3 CPU=1 node tools/scratch/eu-driftwait.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';
const AI = Number(process.env.AI ?? 7), DIFF = Number(process.env.DIFF ?? 3), CPU = Number(process.env.CPU ?? 1);
const srv = await startServer();
let browser;
try {
  browser = await launchBrowser({ args: ['--disable-gpu'] });
  const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(String(err)));
  const cdp = await ctx.newCDPSession(page);
  if (CPU > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
  await page.goto(`${srv.url}/?touch=1&menu=1&guide=0&rules=0&loadscreen=0`);
  await page.waitForFunction('window.__game', null, { timeout: 30000 });
  await page.waitForTimeout(1500);
  const info = () => page.evaluate(async () => (await import('/src/game/driftqual.ts')).driftQualInfo());
  const btn = () => page.evaluate(() => { const b = document.querySelector('#menu button.go'); return b ? (b.classList.contains('is-locked') ? 'locked' : 'ready') : 'none'; });
  await page.evaluate(([ai, diff]) => window.__game.launch('ebisoo', 'drift-s13', { ai, diff }), [AI, DIFF]);
  await page.waitForTimeout(1500);
  const t0 = Date.now(), log = [];
  let runs = 0, lastEnd = null, waitStart = null, waited = 0, seed = 0, ended = null;
  for (let guard = 0; guard < 8000; guard++) {
    const st = await info();
    if (!st) { await page.waitForTimeout(100); continue; }
    if (st.phase === 'ending' && runs >= 2 && lastEnd == null) lastEnd = Date.now();
    if (st.phase === 'tandem' || st.phase === 'sheet') {
      const b = st.phase === 'tandem' ? await btn() : 'ready';
      if (lastEnd) { ended = { phase: st.phase, ms: Date.now() - lastEnd, btn: b }; break; }
    }
    if (st.phase === 'board') {
      const b = await btn();
      if (b === 'locked') { waitStart ??= Date.now(); await page.waitForTimeout(50); continue; }
      if (waitStart) { waited += Date.now() - waitStart; log.push('board wait ' + (Date.now() - waitStart) + ' ms before run ' + (runs + 1)); waitStart = null; }
      if (b !== 'ready') { await page.waitForTimeout(100); continue; }
      runs++;
      await page.waitForTimeout(900);
      await page.click('#menu button.go');
      await page.evaluate(async ([skill, sd]) => {
        const game = window.__game, circuit = await import('/src/ai/circuit.ts'), traits = await import('/src/ai/traits.ts');
        const drv = circuit.createAIDriver(game.level, traits.aiTraits(skill, 0, 1, sd));
        game.input.update = () => ({ ...drv.drive(game.car, 1 / 60, { cars: [], lap: 1, laps: 1, drift: game.level.drift }), reverse: 0, shiftUp: false, shiftDown: false });
      }, [0, [12, 14][seed++ % 2]]);
      await page.waitForTimeout(8000);
    } else await page.waitForTimeout(100);
  }
  console.log(JSON.stringify({ ai: AI, cpu: CPU, playerRuns: runs, boardWaits: log, boardWaitMs: waited, afterLastRun: ended, totalMs: Date.now() - t0, errors: errors.length }));
  await ctx.close();
} finally { await browser?.close(); srv.stop(); }
process.exit(0);
