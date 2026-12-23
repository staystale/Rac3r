// _waterstreaks.mjs - WHERE THE WATER'S SHEEN STREAKS LIE IN THE WORLD, ACROSS A ZOOM (scratch):
// the car on the alley's water lane, the zoom stepped 0.3 -> 1.2; per zoom the world x (m) of every
// light streak crossing the row 2.5 m above the lane's middle, within 25 m of the car.
// Streaks anchored in the world give the SAME x list at every zoom.
// node tools/scratch/_waterstreaks.mjs [extra query]
import { startServer, launchBrowser } from '../lib/browser.mjs';

const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
try {
  const context = await browser.newContext({ viewport: { width: 844, height: 390 },
    isMobile: true, hasTouch: true });
  const page = await context.newPage();
  page.on('pageerror', (error) => console.log('PAGE ERROR', error.message));
  await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&noaudio=1&loadscreen=0`
    + '&testgrounds2=1&night=0' + (process.argv[2] || ''), { timeout: 120000 });
  await page.waitForFunction('window.__game && window.__game.launch', null, { timeout: 120000 });
  await page.evaluate(() => window.__game.launch('bowling-alley', 'hatch-fwd', { ai: 0, laps: 1 }));
  await page.waitForTimeout(6000);
  await page.mouse.click(422, 195);
  const laneY = await page.evaluate(async () => {
    const { ALLEY_LANES } = await import('/src/world/levels/testgrounds-alley.ts');
    const game = window.__game, y = ALLEY_LANES.find((one) => one.id === 'water').y;
    Object.assign(game.car, { x: 100, y, heading: 0, vx: 0, vy: 0, yawRate: 0 });
    game.renderer.snap?.(game.car);
    return y;
  });
  for (let zoom = 0.3; zoom < 1.25; zoom += 0.05) {
    await page.evaluate((value) => window.__game.renderer.debugZoom(value), zoom);
    await page.waitForTimeout(1500);
    const line = await page.evaluate((y) => {
      const render = window.__game.renderer;
      const canvas = [...document.querySelectorAll('canvas')].sort((first, second) =>
        second.width * second.height - first.width * first.height)[0];
      const copy = document.createElement('canvas');
      copy.width = canvas.width; copy.height = canvas.height;
      const gfx = copy.getContext('2d');
      gfx.drawImage(canvas, 0, 0);
      const scale = canvas.width / render.W;
      const row = Math.round(render.toScreenY(y - 2.5) * scale);
      const data = gfx.getImageData(0, row, canvas.width, 1).data;
      const hits = [];
      let start = -1;
      for (let px = 0; px <= canvas.width; px++) {
        const light = px < canvas.width && data[px * 4] >= 78 && data[px * 4 + 2] >= 118
          && data[px * 4 + 2] < 140;
        if (light && start < 0) start = px;
        if (!light && start >= 0) {
          const mid = (start + px) / 2 / scale;
          const world = render.cam.x + (mid - render.W / 2) / render.PPM;
          if (Math.abs(world - 100) < 25) hits.push(world.toFixed(2));
          start = -1;
        }
      }
      return `ppm ${render.PPM.toFixed(1)} cam.x ${render.cam.x.toFixed(2)} | ${hits.join(' ')}`;
    }, laneY);
    console.log(zoom.toFixed(2), line);
  }
  await context.close();
} finally {
  await browser.close();
  server.stop?.();
}
process.exit(0);
