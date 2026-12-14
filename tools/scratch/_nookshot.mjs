// _nookshot.mjs - Nitrous Nook's east hairpin as the AI wedges in it (scratch): the car parked where a
// d3 AI stood still against the bank (X Y HEADING), zoomed out, 844x390.
// OUT=dir ZOOM=0.5 X=93.4 Y=-150.8 HEADING=-1.6 CHECK_PORT=8189 node tools/scratch/_nookshot.mjs
import fs from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const OUT = process.env.OUT || 'shots/nookshot', ZOOM = +(process.env.ZOOM || 0.5);
const spot = { x: +(process.env.X || 93.4), y: +(process.env.Y || -150.8),
  heading: +(process.env.HEADING || 24.31) };
fs.mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser();
try {
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await gotoGame(page, `${server.url}/?pc=1&guide=0&menu=0&noaudio=1&level=nitrousnook`);
  await page.mouse.click(422, 195);
  await page.waitForTimeout(1500);
  await page.evaluate(() => window.__game.launch('nitrousnook', window.__game.car.spec.id,
    { ai: 0, laps: 1 }));
  await page.waitForTimeout(2500);
  await page.evaluate(async (where) => {
    const game = window.__game, { reset } = await import('/src/vehicle.ts');
    game.car.crossing = -1;
    reset(game.car, where.x, where.y, where.heading);
    game.input.update = () => ({ throttle: 0, brake: 1, steer: 0, handbrake: 0, reverse: 0,
      shiftUp: false, shiftDown: false });
  }, spot);
  await page.evaluate((zoom) => window.__game.renderer.debugZoom(zoom), ZOOM);
  await page.waitForTimeout(900);
  const file = `${OUT}/nitrousnook-hairpin-844x390.png`;
  await page.screenshot({ path: file });
  console.log(file, 'errors', errors.length ? errors.join(' | ') : 'none');
} finally {
  await browser.close();
  server.stop();
}
