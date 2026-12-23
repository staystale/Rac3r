// _waterstrip.mjs - THE ALLEY WATER LANE'S COLOUR ACROSS A ZOOM (scratch): the car on the lane,
// the zoom stepped from 0.3 to 1.2; per zoom the mean colour of a strip above the car's nose.
// node tools/scratch/_waterstrip.mjs [LANE] [extra query]
import { startServer, launchBrowser } from '../lib/browser.mjs';

const lane = process.argv[2] || 'water', extra = process.argv[3] || '';
const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
try {
  const context = await browser.newContext({ viewport: { width: 844, height: 390 },
    isMobile: true, hasTouch: true });
  const page = await context.newPage();
  page.on('pageerror', (error) => console.log('PAGE ERROR', error.message));
  await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&noaudio=1&loadscreen=0`
    + '&testgrounds2=1&night=0' + extra, { timeout: 120000 });
  await page.waitForFunction('window.__game && window.__game.launch', null, { timeout: 120000 });
  await page.evaluate(() => window.__game.launch('bowling-alley', 'hatch-fwd', { ai: 0, laps: 1 }));
  await page.waitForTimeout(6000);
  await page.mouse.click(422, 195);
  await page.evaluate(async (laneId) => {
    const { ALLEY_LANES } = await import('/src/world/levels/testgrounds-alley.ts');
    const game = window.__game, y = ALLEY_LANES.find((one) => one.id === laneId).y;
    Object.assign(game.car, { x: 100, y, heading: 0, vx: 0, vy: 0, yawRate: 0 });
    game.renderer.snap?.(game.car);
  }, lane);
  for (let zoom = 0.3; zoom < 1.25; zoom += 0.05) {
    await page.evaluate((value) => window.__game.renderer.debugZoom(value), zoom);
    await page.waitForTimeout(1500);
    const shot = await page.evaluate(() => {
      const canvas = [...document.querySelectorAll('canvas')].sort((first, second) =>
        second.width * second.height - first.width * first.height)[0];
      const copy = document.createElement('canvas');
      copy.width = canvas.width; copy.height = canvas.height;
      copy.getContext('2d').drawImage(canvas, 0, 0);
      const rows = [];
      for (const dy of [-30, -22, 22, 30]) {
        const y = Math.round(canvas.height / 2 + dy * canvas.height / 390);
        const data = copy.getContext('2d').getImageData(Math.round(canvas.width * 0.15), y,
          Math.round(canvas.width * 0.2), 2).data;
        const sum = [0, 0, 0];
        for (let i = 0; i < data.length; i += 4) for (let c = 0; c < 3; c++) sum[c] += data[i + c];
        rows.push(sum.map((v) => Math.round(v / (data.length / 4))).join(','));
      }
      return rows.join(' | ');
    });
    console.log(zoom.toFixed(2), shot);
  }
  await context.close();
} finally {
  await browser.close();
  server.stop?.();
}
process.exit(0);
