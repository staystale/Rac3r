// cx-projshot.mjs - the RESULTS table of the scripted Croatian Crumble stage (19 AI) with the menu
// up, at 844x390 and 390x844, as pictures. node tools/scratch/cx-projshot.mjs <outdir> [&extra]
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
import { installDeterminism, launchLevel, installDriver, SETTLE_MS } from '../lib/determinism.mjs';
const [outDir, extra = ''] = process.argv.slice(2);
const srv = await startServer();
let browser;
try {
  browser = await launchBrowser();
  for (const [w, h] of [[844, 390], [390, 844]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
    await page.addInitScript(installDeterminism);
    await gotoGame(page, `${srv.url}/?touch=1&guide=0&menu=1&rules=0&loadscreen=0&skip=world,ground,car${extra}`, 'window.__rt');
    await page.waitForTimeout(SETTLE_MS);
    await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
    await page.evaluate(launchLevel, ['croatia', { ai: 19, diff: 4 }]);
    await page.waitForTimeout(SETTLE_MS);
    await page.evaluate(installDriver);
    for (let f = 0; f < 20000; f += 60) {
      await page.evaluate((n) => window.__rt.step(n), 60);
      if (f === 90 * 60) await page.evaluate(async () => {
        const g = window.__game, { lineRun } = await import('/src/ai/line.ts');
        const r = lineRun(g.level, g.car.spec, 1, 1e9, g.level.stage.finish - 25);
        g.car.x = r.x; g.car.y = r.y; g.car.heading = r.h; g.car.vx = Math.cos(r.h) * 25; g.car.vy = Math.sin(r.h) * 25;
      });
      if (await page.evaluate(() => window.__game.flowShown)) break;
    }
    await page.evaluate(() => window.__rt.step(60));
    await page.waitForTimeout(500);
    await page.locator('#menu button', { hasText: 'RESULTS' }).first().click();
    await page.evaluate(() => window.__rt.step(30));
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${outDir}/table-${w}x${h}-top.png` });
    await page.evaluate(() => { for (const el of document.querySelectorAll('#menu *')) if (el.scrollHeight > el.clientHeight + 20) el.scrollTop = 1e6; });
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${outDir}/table-${w}x${h}-bottom.png` });
    // the table's own box: does any cell overflow its pane?
    const over = await page.evaluate(() => {
      const bad = [];
      for (const el of document.querySelectorAll('#menu .res > div')) {
        const r = el.getBoundingClientRect();
        if (r.right > innerWidth + 0.5 || r.left < -0.5 || el.scrollWidth > el.clientWidth + 1) bad.push(el.textContent);
      }
      return bad.slice(0, 5);
    });
    console.log(w + 'x' + h, 'errors', errors.length, errors[0] || '', 'overflow', JSON.stringify(over));
    await ctx.close();
  }
} finally { await browser?.close(); srv.stop(); }
