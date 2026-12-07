import { startServer, launchBrowser } from '../lib/browser.mjs';
const srv = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
try {
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  await page.goto(`${srv.url}/?touch=1&guide=0&level=turini&car=rally-4x4&turini=1&noaudio=1`);
  await page.waitForFunction(() => window.__game && window.__game.level, null, { timeout: 30000 });
  await page.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })));
  await page.waitForTimeout(1500);
  const r = await Promise.race([
    page.evaluate(async () => { const A = await import('/src/ai/autodrive.ts'); const t = performance.now(); const d = A.createAutoDriver(window.__game.level.subtrack); const mk = performance.now() - t; const t1 = performance.now(); for (let i = 0; i < 200; i++) d.drive(window.__game.car); return { id: window.__game.level.id, makeMs: mk, driveMsPer: (performance.now() - t1) / 200, state: window.__game.stage.state }; }),
    new Promise((res) => setTimeout(() => res('HUNG >40 s'), 40000))]);
  console.log(JSON.stringify(r), errs.slice(0, 3));
} finally { await browser.close(); srv.stop(); }
