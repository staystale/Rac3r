// _transitprobe.mjs - foreman probe (12-21): photographs real levels from high up with the game's
// own renderer (the camera held by renderer.setScene, the HUD skipped), to pick the scenery the
// fly's transit strips are cut from. One square shot per level, centred on its track.
// node tools/scratch/_transitprobe.mjs [id,id...]  -> tools/scratch/transit/probe-<id>.png
import fs from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const OUT = new URL('./transit/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
fs.mkdirSync(OUT, { recursive: true });
const LEVELS = (process.argv[2] || 'testcentre,moanaco,dakar-1,sillystone,sweaty-lamb,highway')
  .split(',');
// css px: the shot's side; the zoom it is taken at (just over the tiles' hand-over, full detail)
const SIDE = 2000, ZOOM = 0.3;
const server = await startServer();
const browser = await launchBrowser();
const errors = [];
for (const levelId of LEVELS) {
  const context = await browser.newContext({ viewport: { width: SIDE, height: SIDE },
    deviceScaleFactor: 1 });
  const page = await context.newPage();
  page.on('pageerror', (err) => errors.push(levelId + ': ' + err.message));
  const extra = levelId === 'highway' ? '&hw=motorway' : '';
  await gotoGame(page, `${server.url}/index.html?touch=1&guide=0&menu=0&night=0&skip=hud`
    + `&level=${levelId}&car=hatch-rwd${extra}`, 'window.__game.level');
  await page.mouse.click(SIDE / 2, SIDE / 2);
  await page.waitForTimeout(2500);
  const where = await page.evaluate((zoom) => {
    const game = window.__game, level = game.level, pts = level.subtrack ? level.subtrack.pts : [];
    let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
    for (const point of pts) {
      left = Math.min(left, point.x); right = Math.max(right, point.x);
      top = Math.min(top, point.y); bottom = Math.max(bottom, point.y);
    }
    const x = pts.length ? (left + right) / 2 : game.car.x;
    const y = pts.length ? (top + bottom) / 2 : game.car.y - 150;
    game.renderer.setScene({ x, y, zoom });
    return { x: Math.round(x), y: Math.round(y), w: Math.round(right - left),
      h: Math.round(bottom - top), ppm: game.renderer.PPM };
  }, ZOOM);
  await page.addStyleTag({ content: 'body *:not(canvas){visibility:hidden !important}'
    + ' canvas{visibility:visible !important}' });
  await page.waitForTimeout(6000);
  await page.screenshot({ path: OUT + 'probe-' + levelId + '.png' });
  console.log(levelId, JSON.stringify(where));
  await context.close();
}
await browser.close();
server.stop();
console.log('page errors:', errors.length ? errors.join(' / ') : 'none');
