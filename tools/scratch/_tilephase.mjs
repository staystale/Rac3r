// _tilephase.mjs - THE GROUND TILES OF EVERY DENSITY STEP, ON THE SAME WORLD ROW (scratch): the
// alley's water lane painted as tiles at zoom steps 0, -2 and -3 (renderer.debugTile, no GPU);
// per step the tile's brightness at 0.25 m steps along the row 2.5 m above the lane's middle.
// Streaks painted at the same world positions give the same peaks in every step.
// WINDOW=90,106 node tools/scratch/_tilephase.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';

const WINDOW = (process.env.WINDOW || '90,106').split(',').map(Number);
const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
try {
  const context = await browser.newContext({ viewport: { width: 844, height: 390 },
    isMobile: true, hasTouch: true });
  const page = await context.newPage();
  page.on('pageerror', (error) => console.log('PAGE ERROR', error.message));
  await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&noaudio=1&loadscreen=0`
    + '&testgrounds2=1&night=0' + (process.env.EXTRA || ''), { timeout: 120000 });
  await page.waitForFunction('window.__game && window.__game.launch', null, { timeout: 120000 });
  await page.evaluate(() => window.__game.launch('bowling-alley', 'hatch-fwd', { ai: 0, laps: 1 }));
  await page.waitForTimeout(6000);
  await page.mouse.click(422, 195);
  const rows = await page.evaluate(async (win) => {
    const { ALLEY_LANES } = await import('/src/world/levels/testgrounds-alley.ts');
    const game = window.__game, render = game.renderer, laneY = ALLEY_LANES.find((one) => one.id === 'water').y;
    Object.assign(game.car, { x: 100, y: laneY, heading: 0, vx: 0, vy: 0, yawRate: 0 });
    render.snap?.(game.car);
    // (the zoom is pinned at 1 once it has stopped moving: the camera eases to it, slowly at 10 fps)
    let before = -1;
    for (let tries = 0; tries < 30 && render.PPM !== before; tries++) {
      before = render.PPM;
      render.debugZoom(1);
      await new Promise((done) => setTimeout(done, 2000));
    }
    const viewPPM = render.PPM, // px per metre at zoom 1
       y = laneY - 2.5, out = [];
    for (const step of [0, -2, -3]) {
      const zoom = Math.pow(2, step / 2), cache = new Map(), probe = render.debugTile(step, 0, 0);
      const line = [];
      for (let x = win[0]; x <= win[1]; x += 0.25) {
        const size = probe.w;
        const tw = size / render.dpr / (viewPPM * zoom);
        const i = Math.floor(x / tw), j = Math.floor(y / tw), key = i + '|' + j;
        if (!cache.has(key)) cache.set(key, render.debugTile(step, i, j));
        const tile = cache.get(key);
        const px = Math.min(size - 1, Math.floor((x / tw - i) * size)),
          py = Math.min(size - 1, Math.floor((y / tw - j) * size)), at = (py * size + px) * 4;
        line.push(tile.data[at] + tile.data[at + 1] + tile.data[at + 2]);
      }
      const some = [...cache.values()][0];
      let opaque = 0;
      for (let k = 3; k < some.data.length; k += 4) if (some.data[k]) opaque++;
      out.push(`step ${step} ppm ${viewPPM.toFixed(2)} size ${probe.w} tw ${(probe.w / render.dpr / (viewPPM * zoom)).toFixed(2)} opaque ${opaque} laneY ${laneY} | ${line.join(' ')}`);
    }
    return out;
  }, WINDOW);
  for (const row of rows) console.log(row);
  await context.close();
} finally {
  await browser.close();
  server.stop?.();
}
process.exit(0);
