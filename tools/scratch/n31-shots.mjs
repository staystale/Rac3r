// n31-shots.mjs - a level in the real game at both phone sizes: the car put on the road at each
// SPOTS lap distance (m), the camera on it, and the whole-map overview (a thumbnail render).
//   LEVEL=lagunaseca EXTRA=lagunaseca=1 SPOTS=andretti:215,trap2:495,corkscrew:1225 OUT=<dir>
//   [NIGHT=1] node tools/scratch/n31-shots.mjs      (CHECK_PORT=n; run on the PC by pc-run.sh)
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const { LEVEL, OUT } = process.env;
const EXTRA = (process.env.EXTRA || '').split(',').filter(Boolean).map((part) => '&' + part).join('');
const NIGHT = process.env.NIGHT ? '&night=0.85' : '';
const TAG = process.env.NIGHT ? 'night' : 'day';
const spots = (process.env.SPOTS || '').split(',').filter(Boolean)
  .map((item) => [item.split(':')[0], Number(item.split(':')[1])]);
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
try {
  for (const [width, height] of [[844, 390], [390, 844]]) {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1,
      isMobile: true, hasTouch: true });
    const page = await context.newPage();
    page.on('pageerror', (err) => errors.push(`${width}x${height}: ${err.message}`));
    await gotoGame(page, `${server.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&noaudio=1`
      + `&level=${LEVEL}${EXTRA}${NIGHT}`);
    await page.mouse.click(width / 2, height / 2);
    await page.waitForTimeout(1500);
    await page.evaluate((level) => window.__game.launch(level, 'hatch-rwd', { ai: 0 }), LEVEL);
    await page.waitForTimeout(3000);
    for (const [name, dist] of spots) {
      await page.evaluate((where) => {
        const game = window.__game;
        let best = game.level.subtrack.pts[0];
        for (const point of game.level.subtrack.pts) if (point.dist <= where) best = point;
        Object.assign(game.car, { x: best.x, y: best.y, heading: best.heading, vx: 0, vy: 0 });
        if (new URLSearchParams(location.search).get('night')) game.car.lightsOn = true;
        game.renderer.snap(game.car);
      }, dist);
      await page.waitForTimeout(1200);
      await page.screenshot({ path: `${OUT}/${LEVEL}-${name}-${TAG}-${width}x${height}.png` });
    }
    const url = await page.evaluate(() => {
      window.__game.selectLevel(window.__game.level.id);
      return window.__game.renderer.thumbnail(1400).toDataURL();
    });
    writeFileSync(`${OUT}/${LEVEL}-overview-${TAG}-${width}x${height}.png`,
      Buffer.from(url.split(',')[1], 'base64'));
    await context.close();
  }
} finally {
  console.log('page errors:', errors.length ? errors.join(' | ') : 'none');
  await browser.close();
  server.stop?.();
}
