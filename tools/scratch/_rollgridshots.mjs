// _rollgridshots.mjs - PHOTOS OF THE ROLLING GRID (?rollgrid): the real game, drawn, deterministic
// (tools/lib/determinism.mjs), a rolling-start circuit VS AI. Per phone size (844x390, 390x844): the
// HUD at each step of the count - ROLLING START, 3, 2, 1 (the reds), GO - and the grid 0.05 s before
// the green and 0.5 s after it; each frame's gap to slot and speeds are printed. LEVEL=dieatona
// AI=11 SEED=1 TRAFFIC=0 OUT=dir ZOOM=0.6 (the camera's debug zoom, to see the whole grid); a switch through
// RAC3R_QUERY (rollgrid=1). node tools/scratch/_rollgridshots.mjs
import { startServer, launchBrowser, gotoGame, extraQuery } from '../lib/browser.mjs';
import { installDeterminism, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';

const LEVEL_ID = process.env.LEVEL || 'dieatona', AI = Number(process.env.AI || 11);
const SEED = Number(process.env.SEED || 1), OUT = process.env.OUT || 'tools/scratch';
const ZOOM = Number(process.env.ZOOM || 0);
// [name, s relative to the green] - the shots
// ABS=3,5.8: shots at those times on the start's clock instead (a start whose green has no time)
const SHOTS = process.env.ABS ? process.env.ABS.split(',').map((sec) => ['t' + sec, Number(sec), true])
  : [['rolling', -3.6], ['red3', -2.5], ['red2', -1.5], ['red1', -0.5],
  ['before', -0.05], ['go', 0.15], ['after', 0.5]];

/** Page side: frames until the start's clock reaches a time (relative to its green, or abs). */
function runTo([rel, abs]) {
  const start = window.__game.start;
  let guard = 0;
  while ((abs ? start.t < rel : start.t - start.tGreen < rel) && guard++ < 4000)
    window.__rt.step(1);
  return { t: start.t, tGreen: start.tGreen };
}

/** Page side: where the cars are - speeds and the gap to the pole in m. */
function readGrid() {
  const game = window.__game, speeds = [game.car, ...game.ai.map((entry) => entry.car)]
    .map((car) => Math.hypot(car.vx, car.vy));
  return { vMin: Math.min(...speeds), vMax: Math.max(...speeds), n: speeds.length };
}

const server = await startServer();
const browser = await launchBrowser();
try {
  for (const [width, height] of [[844, 390], [390, 844]]) {
    const errors = [];
    const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2,
      isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    page.on('pageerror', (err) => errors.push(String(err)));
    await page.addInitScript(installDeterminism);
    await gotoGame(page, `${server.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&noaudio=1`
      + `&level=${LEVEL_ID}${extraQuery()}`, 'window.__rt');
    await page.waitForTimeout(SETTLE_MS);
    await page.evaluate(() => {
      dispatchEvent(new KeyboardEvent('keydown', { key: 'x' }));
      window.__rt.step(10);
    });
    await page.evaluate((seed) => window.__rt.seed(seed), SEED);
    await page.evaluate(launchLevel, [LEVEL_ID, { car: 'saloon-rwd', ai: AI, diff: 2,
      aiCars: 'class', traffic: Number(process.env.TRAFFIC || 0) }]);
    await page.waitForTimeout(SETTLE_MS);
    await page.evaluate(() => { window.__rt.step(60); });
    if (ZOOM) await page.evaluate((zoom) => window.__game.renderer.debugZoom(zoom), ZOOM);
    for (const [name, rel, abs] of SHOTS) {
      const at = await page.evaluate(runTo, [rel, abs]);
      await page.evaluate(() => { window.__rt.step(1); });
      const grid = await page.evaluate(readGrid);
      const file = `${OUT}/_rgshot-${LEVEL_ID}-${process.env.RAC3R_QUERY ? 'on' : 'off'}-${width}x${
        height}-${name}.png`;
      await page.screenshot({ path: file });
      console.log(JSON.stringify({ file, name, t: +at.t.toFixed(3), tGreen: +at.tGreen.toFixed(3),
        vMin: +grid.vMin.toFixed(2), vMax: +grid.vMax.toFixed(2), cars: grid.n }));
    }
    console.log('errors ' + (errors.slice(0, 2).join(' | ') || 'none'));
    await ctx.close();
  }
} finally {
  await browser.close();
  server.stop();
}
