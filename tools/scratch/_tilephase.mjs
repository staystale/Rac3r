// _tilephase.mjs - THE GROUND TILES OF EVERY DENSITY STEP, ON THE SAME WORLD ROW (scratch): the
// alley's water lane painted as tiles at zoom steps 0, -2 and -3 (renderer.debugTile, no GPU);
// per step the world x of the thin sheen line on the row 2.5 m above the lane's middle (read
// between two pixel rows, so the pixel grid does not move it).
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
      const zoom = Math.pow(2, step / 2), probe = render.debugTile(step, 0, 0), size = probe.w;
      const tw = size / render.dpr / (viewPPM * zoom), cache = new Map();
      const tileAt = (i, j) => {
        const key = i + '|' + j;
        if (!cache.has(key)) cache.set(key, render.debugTile(step, i, j));
        return cache.get(key);
      };
      // the thin line's centre along the pixel row r of the tile row j: the brightness above the
      // band round it (median of the window), weighted
      const centreAt = (j, r) => {
        const cols = [];
        for (let x = win[0]; x <= win[1]; x += tw / size) {
          const i = Math.floor(x / tw), tile = tileAt(i, j);
          const px = Math.min(size - 1, Math.floor((x / tw - i) * size)), at = (r * size + px) * 4;
          cols.push({ x, lum: tile.data[at] + tile.data[at + 1] + tile.data[at + 2] });
        }
        const median = cols.map((col) => col.lum).sort((p, q) => p - q)[cols.length >> 1];
        let sum = 0, weight = 0;
        for (const col of cols) {
          const w = Math.max(0, col.lum - median - 25);
          sum += w * col.x; weight += w;
        }
        return weight ? sum / weight : NaN;
      };
      // two pixel rows round the world row y, the line's x read at exactly y between them
      const j = Math.floor(y / tw), rowF = (y / tw - j) * size - 0.5, r0 = Math.floor(rowF);
      const x0 = centreAt(j, r0), x1 = centreAt(j, r0 + 1), frac = rowF - r0;
      out.push(`step ${step} px ${(tw / size).toFixed(3)} m: line at x ${(x0 + (x1 - x0) * frac).toFixed(3)} (rows ${x0.toFixed(2)}, ${x1.toFixed(2)})`);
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
