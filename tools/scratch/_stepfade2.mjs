// _stepfade2.mjs - look check in ONE page: ?stepfade toggled live (FIX.stepfade) over the same view.
//   CHECK_PORT=8092 node tools/scratch/_stepfade2.mjs <outdir> <tag> <level> <W> <H> [still]
// still = the car at the start line, nothing driven (a view the base build can draw identically)
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
const [outDir, tag, id, W, H, still] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
const OWNER = 'dakar=1&dakarhills=1&morestones=1&pebblefix=1&wrcshade=1';
const server = await startServer(), browser = await launchBrowser();
try {
  const ctx = await browser.newContext({ viewport: { width: +W, height: +H }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  page.on('pageerror', (error) => console.log('ERR', error.message));
  await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&noaudio=1&level=${id}&${OWNER}`);
  await page.waitForFunction(() => window.__game && window.__game.launch, null, { timeout: 60000 });
  await page.evaluate(([lv]) => window.__game.launch(lv, 'hatch-rwd', { ai: 0, laps: 1 }), [id]);
  await page.waitForTimeout(1500);
  await page.mouse.click(+W / 2, +H / 2);
  await page.waitForTimeout(8000);
  const zoomTo = async (z) => { await page.evaluate((v) => window.__game.renderer.debugZoom(v), z); await page.waitForTimeout(3500); };
  const setFix = (on) => page.evaluate(async (flag) => { (await import('/src/core/fixes.ts')).FIX.stepfade = flag; }, on);
  const zooms = still ? [1, 0.6, 0.47, 0.4] : [1, 0.6, 0.47, 0.4, 0.335];
  for (const z of zooms) {
    await zoomTo(z);
    for (const mode of ['off', 'on']) {
      await setFix(mode === 'on');
      await page.waitForTimeout(400);
      await page.screenshot({ path: `${outDir}/${tag}-${mode}-look-z${z}.png` });
      const gl = await page.evaluate(() => document.getElementById('glground').toDataURL('image/png'));
      writeFileSync(`${outDir}/${tag}-${mode}-gl-z${z}.png`, Buffer.from(gl.split(',')[1], 'base64'));
    }
    console.log('zoom', z, 'step', await page.evaluate(() => window.__game.renderer.tileStats.lastStep));
  }
  await ctx.close();
} finally { await browser.close(); server.stop?.(); }
