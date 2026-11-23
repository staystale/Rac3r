// _spikeslook.mjs - SPIKES PEAK's looks (?spikespeak and its rework switches by RAC3R_QUERY): the
// car put on the road at each AT game m (stopped, facing up the road), the ground left to settle,
// a photo; the hill shade's cost (render/glshade.ts: chunks computed and their ms) and the frame
// rate read with each. tools/scratch/_spikeslook-<NAME>-at<m>-<view>.png.
// The jump to each spot builds every shade chunk in view at once: that stall is printed apart and
// the frame-rate meter cleared after it, so the LOW read is the spot's own.
// [NAME=base] [VIEW=390x844] [AT=1818,6467,9484] node tools/scratch/_spikeslook.mjs
import { startServer, launchBrowser, gotoGame, extraQuery } from '../lib/browser.mjs';

// (env LEVEL: another climbing level's id - Shelsley Squalls' with RAC3R_QUERY=shelsley=1)
const LEVEL_ID = process.env.LEVEL || 'spikes-peak';
const NAME = process.env.NAME || 'base', AT = (process.env.AT || '1818,6467,9484').split(',')
  .map(Number);
const [width, height] = (process.env.VIEW || '390x844').split('x').map(Number);
const server = await startServer();
const browser = await launchBrowser();
try {
  const page = await (await browser.newContext({ viewport: { width, height } })).newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await gotoGame(page, `${server.url}/?pc=1&guide=0&rules=0&noaudio=1&spikespeak=1` + extraQuery());
  const began = Date.now();
  await page.evaluate((lv) => window.__game.launch(lv, 'saloon-rwd', { ai: 0, laps: 1,
    weather: { mode: 'dry', season: 2, seed: 4 } }), LEVEL_ID);
  await page.waitForFunction((lv) => window.__game.mode === 'session' && window.__game.level.id
    === lv, LEVEL_ID, { polling: 100, timeout: 60000 });
  console.log('loaded ms', Date.now() - began, 'loose', await page.evaluate(() =>
    window.__game.cones && window.__game.cones.list ? window.__game.cones.list.length : null));
  await page.mouse.click(width / 2, height / 2);
  for (const dist of AT) {
    await page.evaluate((at) => {
      const game = window.__game, pts = game.level.subtrack.pts;
      let best = pts[0];
      for (const pt of pts) if (Math.abs(pt.dist - at) < Math.abs(best.dist - at)) best = pt;
      const car = game.car;
      car.x = best.x;
      car.y = best.y;
      car.heading = Math.atan2(best.dirY, best.dirX);
      car.vx = 0;
      car.vy = 0;
      car.yawRate = 0;
      if (game.renderer.snap) game.renderer.snap(car);
    }, dist);
    // (the jump there builds every shade chunk in view at once - a stall no drive makes: reported
    // apart, and the frame-rate meter's worst window cleared after it, so LOW reads the spot)
    const before = await page.evaluate(() => ({ ...window.__game.renderer.shadeStats }));
    await page.waitForTimeout(800);
    const stall = await page.evaluate((was) => { const now = window.__game.renderer.shadeStats;
      window.__game.fpsClear = true;
      return { chunks: now.chunks - was.chunks, ms: Math.round(now.ms - was.ms) }; }, before);
    console.log(`at ${dist} the jump's stall`, JSON.stringify(stall));
    await page.waitForTimeout(+(process.env.SETTLE_MS || 2500));
    const stats = await page.evaluate(() => ({ shade: window.__game.renderer.shadeStats,
      fps: Math.round(window.__game.fps), low: Math.round(window.__game.fpsLow) }));
    await page.screenshot({ path: `tools/scratch/_spikeslook-${NAME}-at${dist}-${width}x${height}.png` });
    console.log(`at ${dist}`, JSON.stringify({ ...stats, msPerChunk: stats.shade
      ? +(stats.shade.ms / Math.max(1, stats.shade.chunks)).toFixed(3) : null }));
  }
  console.log('errors', errors.length ? errors.slice(0, 3).join(' | ') : 'none');
} finally {
  await browser.close();
  server.stop();
}
