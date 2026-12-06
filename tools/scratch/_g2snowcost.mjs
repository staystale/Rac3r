// _g2snowcost.mjs: the cover field's chunk build cost (ms per 8 m chunk) and the frame time, with and
// without ?snowedge=1, on a circuit and the endless highway, snow forced to 1.15, the car driving 12 s.
// Needs a temporary __chunkStats counter in glfield.ts computeChunk. node tools/scratch/_g2snowcost.mjs
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const srv = await startServer();
const browser = await launchBrowser();
try {
  for (const round of [1]) for (const level of ['thruston', 'highway', 'stage-llanfairsheepdip']) for (const on of [false, true]) {
    const page = await (await browser.newContext({ viewport: { width: 844, height: 390 },
      deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
    const errs = []; page.on('pageerror', (e) => errs.push(e.message));
    await gotoGame(page, srv.url + '/?touch=1&menu=0&guide=0' + (on ? '&snowedge=1' : ''));
    await page.touchscreen.tap(422, 195);
    await page.waitForTimeout(1500);
    await page.evaluate((lv) => window.__game.launch(lv, 'hatch-fwd',
      { weather: { mode: 'snow', season: 0 }, time: 12 }), level);
    await page.waitForFunction(() => window.__game.mode === 'session' && !window.__game.raceHeld,
      null, { timeout: 40000 });
    await page.evaluate(async () => {
      const cover = await import('/src/world/coverfield.ts');
      setInterval(() => { cover.FIELD.snow = 1.15; }, 100);
      window.__frames = [];
      let last = performance.now();
      const tick = () => { const now = performance.now(); window.__frames.push(now - last); last = now; requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
      globalThis.__chunkStats = { n: 0, ms: 0 };
    });
    await page.keyboard.down('ArrowUp');
    await page.waitForTimeout(12000);
    await page.keyboard.up('ArrowUp');
    const out = await page.evaluate(() => {
      const f = window.__frames.slice(30).sort((a, b) => a - b), s = globalThis.__chunkStats;
      return { n: s.n, ms: s.ms, median: f[f.length >> 1], p95: f[Math.floor(f.length * 0.95)],
        mean: f.reduce((a, b) => a + b, 0) / f.length, frames: f.length };
    });
    console.log(`${round} ${level.padEnd(8)} snowedge ${on ? 'on ' : 'off'}: ${out.n} chunks, ${(out.ms / Math.max(1, out.n)).toFixed(3)} ms/chunk (8 m); frame median ${out.median.toFixed(2)} p95 ${out.p95.toFixed(2)} mean ${out.mean.toFixed(2)} ms (${out.frames} frames)${errs.length ? ' ERR ' + errs.join('|') : ''}`);
    await page.context().close();
  }
} finally { await browser.close(); srv.stop(); }
