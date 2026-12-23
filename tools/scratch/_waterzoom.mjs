// _waterzoom.mjs - ONE SPOT AT THREE ZOOMS (scratch): the alley's water lane, or any level's spot.
// OUT=<dir> [LEVEL=bowling-alley LANE=water | LEVEL=<id> AT=x,y] [ZOOMS=0.35,0.6,1] [EXTRA=...]
// node tools/scratch/_waterzoom.mjs [WxH]   (prints each picture as "IMG name base64")
import fs from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const [WIDTH, HEIGHT] = (process.argv[2] || '844x390').split('x').map(Number);
const level = process.env.LEVEL || 'bowling-alley', lane = process.env.LANE || 'water';
const zooms = (process.env.ZOOMS || '0.35,0.6,1').split(',').map(Number);
const out = process.env.OUT || '.';
fs.mkdirSync(out, { recursive: true });
const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
try {
  const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT },
    isMobile: true, hasTouch: true });
  const page = await context.newPage();
  page.on('pageerror', (error) => console.log('PAGE ERROR', error.message));
  await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&noaudio=1&loadscreen=0`
    + '&testgrounds2=1&night=0' + (process.env.EXTRA || ''), { timeout: 120000 });
  await page.waitForFunction('window.__game && window.__game.launch', null, { timeout: 120000 });
  await page.evaluate((id) => window.__game.launch(id, 'hatch-fwd', { ai: 0, laps: 1 }), level);
  await page.waitForTimeout(6000);
  await page.mouse.click(WIDTH / 2, HEIGHT / 2);
  const at = process.env.AT ? process.env.AT.split(',').map(Number) : null;
  await page.evaluate(async ([spot, laneId]) => {
    let [x, y] = spot || [0, 0];
    if (!spot) {
      const { ALLEY_LANES } = await import('/src/world/levels/testgrounds-alley.ts');
      x = 100; y = ALLEY_LANES.find((one) => one.id === laneId).y;
    }
    const game = window.__game;
    Object.assign(game.car, { x, y, heading: 0, vx: 0, vy: 0, yawRate: 0 });
    game.renderer.snap?.(game.car);
  }, [at, lane]);
  for (const zoom of zooms) {
    await page.evaluate((value) => window.__game.renderer.debugZoom(value), zoom);
    await page.waitForTimeout(2500);
    const name = `${level}-z${zoom}-${WIDTH}x${HEIGHT}.jpg`;
    const shot = await page.screenshot({ type: 'jpeg', quality: 80 });
    fs.writeFileSync(`${out}/${name}`, shot);
    console.log('IMG', name, shot.toString('base64'));
  }
  await context.close();
} finally {
  await browser.close();
  server.stop?.();
}
process.exit(0);
