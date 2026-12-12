// _stepfade.mjs - step swap shots: the same view reached from above (step A) and from below (step B)
// at each swap zoom, plus look shots away from a swap.
//   CHECK_PORT=8092 node tools/scratch/_stepfade.mjs <outdir> <tag> <level> <W> <H> <extraQuery>
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
const [outDir, tag, id, W, H, extra = ''] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
const OWNER = 'dakar=1&dakarhills=1&morestones=1&pebblefix=1&wrcshade=1';
const server = await startServer(), browser = await launchBrowser();
try {
  const ctx = await browser.newContext({ viewport: { width: +W, height: +H }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  page.on('pageerror', (error) => console.log('ERR', error.message));
  await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&noaudio=1&level=${id}&${OWNER}${extra}`);
  await page.waitForFunction(() => window.__game && window.__game.launch, null, { timeout: 60000 });
  await page.evaluate(([lv]) => window.__game.launch(lv, 'hatch-rwd', { ai: 0, laps: 1 }), [id]);
  await page.evaluate(async () => {
    const game = window.__game, auto = await import('/src/ai/autodrive.ts');
    const driver = auto.createAutoDriver(game.level.subtrack);
    window.__hold = false;
    game.input.update = () => { const d = driver.drive(game.car); if (window.__hold) { d.throttle = 0; d.brake = 1; } return { ...d, reverse: 0, shiftUp: false, shiftDown: false }; };
  });
  await page.waitForTimeout(1500);
  await page.mouse.click(+W / 2, +H / 2);
  await page.waitForTimeout(9000);
  await page.evaluate(() => { window.__hold = true; });
  for (let i = 0; i < 60; i++) {
    await page.waitForTimeout(500);
    if (await page.evaluate(() => Math.hypot(window.__game.car.vx, window.__game.car.vy)) < 0.02) break;
  }
  await page.waitForTimeout(2000);
  const zoomTo = async (z) => { await page.evaluate((v) => window.__game.renderer.debugZoom(v), z); await page.waitForTimeout(3500); };
  const shot = async (name) => {
    const step = await page.evaluate(() => window.__game.renderer.tileStats.lastStep);
    console.log(name, 'step', step);
    await page.screenshot({ path: `${outDir}/${tag}-${name}.png` });
  };
  // [swap zoom, zoom to arrive from for A (finer step), for B (coarser step)]
  for (const [z, hi, lo] of [[0.47, 0.7, 0.4], [0.335, 0.45, 0.3]]) {
    await zoomTo(hi); await zoomTo(z); await shot(`z${z}-A`);
    await zoomTo(lo); await zoomTo(z); await shot(`z${z}-B`);
  }
  for (const z of [1, 0.6, 0.4]) { await zoomTo(z); await shot(`look-z${z}`); }
  await ctx.close();
} finally { await browser.close(); server.stop?.(); }
