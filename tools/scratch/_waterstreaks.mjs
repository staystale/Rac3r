// _waterstreaks.mjs - WHERE THE WATER'S THIN SHEEN LINE LIES IN THE WORLD, ACROSS A ZOOM (scratch):
// the car on the alley's water lane, the zoom stepped 0.3 -> 1.2; per zoom the world x (m) of the
// thin bright line on the row 2.5 m above the lane's middle, within the window. The line is
// shallow (slope 0.25), so one pixel row moves its x by 4 pixels: the x is read on the two pixel
// rows round the world row and taken at exactly that row. A line anchored in the world gives the
// same x at every zoom.
// The line is found first at zoom 1 (the brightest point within SEARCH, default 94,100); the
// window is 1.5 m each side of it. Prints each zoom's x and, last, the spread (max - min) over the
// zooms from 0.35 up.
// [SEARCH=94,100] node tools/scratch/_waterstreaks.mjs [extra query, e.g. &steepsheen=1]
import { startServer, launchBrowser } from '../lib/browser.mjs';

const SEARCH = (process.env.SEARCH || '94,100').split(',').map(Number);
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
  // the line: the brightest point of the row at zoom 1 inside SEARCH
  await page.evaluate(() => window.__game.renderer.debugZoom(1));
  await page.waitForTimeout(4000);
  await page.evaluate(() => window.__game.renderer.debugZoom(1));
  await page.waitForTimeout(2000);
  const found = await page.evaluate(([y, search]) => {
    const render = window.__game.renderer;
    const canvas = [...document.querySelectorAll('canvas')].sort((first, second) =>
      second.width * second.height - first.width * first.height)[0];
    const copy = document.createElement('canvas');
    copy.width = canvas.width; copy.height = canvas.height;
    const gfx = copy.getContext('2d');
    gfx.drawImage(canvas, 0, 0);
    const scale = canvas.width / render.W, row = Math.round(render.toScreenY(y - 2.5) * scale);
    const data = gfx.getImageData(0, row, canvas.width, 1).data;
    let best = -1, bestAt = 0;
    for (let px = Math.floor(render.toScreenX(search[0]) * scale);
      px <= Math.ceil(render.toScreenX(search[1]) * scale); px++) {
      const lum = data[px * 4] + data[px * 4 + 1] + data[px * 4 + 2];
      if (lum > best) { best = lum; bestAt = px; }
    }
    return render.cam.x + (bestAt / scale - render.W / 2) / render.PPM;
  }, [laneY, SEARCH]);
  const WINDOW = [found - 1.5, found + 1.5], xs = [];
  console.log('line found at', found.toFixed(2));
  for (let zoom = 0.3; zoom < 1.25; zoom += 0.05) {
    await page.evaluate((value) => window.__game.renderer.debugZoom(value), zoom);
    await page.waitForTimeout(1500);
    const line = await page.evaluate(([y, win]) => {
      const render = window.__game.renderer;
      const canvas = [...document.querySelectorAll('canvas')].sort((first, second) =>
        second.width * second.height - first.width * first.height)[0];
      const copy = document.createElement('canvas');
      copy.width = canvas.width; copy.height = canvas.height;
      const gfx = copy.getContext('2d');
      gfx.drawImage(canvas, 0, 0);
      const scale = canvas.width / render.W;
      // the thin line's x on a pixel row: the brightness above the band round it (the window's
      // median), weighted
      const centreAt = (row) => {
        const data = gfx.getImageData(0, row, canvas.width, 1).data, cols = [];
        const first = Math.floor(render.toScreenX(win[0]) * scale),
          last = Math.ceil(render.toScreenX(win[1]) * scale);
        for (let px = first; px <= last; px++) {
          cols.push({ px, lum: data[px * 4] + data[px * 4 + 1] + data[px * 4 + 2] });
        }
        const median = cols.map((col) => col.lum).sort((p, q) => p - q)[cols.length >> 1];
        let sum = 0, weight = 0;
        for (const col of cols) {
          const gain = Math.max(0, col.lum - median - 25);
          sum += gain * (col.px + 0.5); weight += gain;
        }
        return weight ? render.cam.x + (sum / weight / scale - render.W / 2) / render.PPM : NaN;
      };
      const rowF = render.toScreenY(y - 2.5) * scale - 0.5, row0 = Math.floor(rowF);
      const x0 = centreAt(row0), x1 = centreAt(row0 + 1);
      return `ppm ${render.PPM.toFixed(1)} line x ${(x0 + (x1 - x0) * (rowF - row0)).toFixed(3)}`;
    }, [laneY, WINDOW]);
    console.log(zoom.toFixed(2), line);
    if (zoom > 0.34) xs.push(+line.split('line x ')[1]);
  }
  console.log('spread', (Math.max(...xs) - Math.min(...xs)).toFixed(3), 'm over', xs.length, 'zooms');
  await context.close();
} finally {
  await browser.close();
  server.stop?.();
}
process.exit(0);
