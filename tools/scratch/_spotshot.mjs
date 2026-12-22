// _spotshot.mjs - ONE PICTURE OF A LEVEL AT A SPOT (scratch): the car parked at x, y.
// OUT=<dir> LEVEL=dakar-1 AT=874,105 EXTRA="&saltsplit=1" node tools/scratch/_spotshot.mjs 390x844
import fs from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const [WIDTH, HEIGHT] = (process.argv[2] || '390x844').split('x').map(Number);
const [SPOT_X, SPOT_Y] = (process.env.AT || '0,0').split(',').map(Number);
const out = process.env.OUT || 'tools/scratch/spotshots';
fs.mkdirSync(out, { recursive: true });
const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
try {
  const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT },
    isMobile: true, hasTouch: true });
  const page = await context.newPage();
  page.on('pageerror', (error) => console.log('PAGE ERROR', error.message));
  await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&noaudio=1&loadscreen=0&night=0`
    + (process.env.EXTRA || ''), { timeout: 120000 });
  await page.waitForFunction('window.__game && window.__game.launch', null, { timeout: 120000 });
  await page.evaluate((level) => window.__game.launch(level, 'hatch-fwd', { ai: 0, laps: 1 }),
    process.env.LEVEL || 'lab');
  await page.waitForTimeout(8000);
  await page.mouse.click(WIDTH / 2, HEIGHT / 2);
  await page.evaluate(([x, y]) => {
    const game = window.__game;
    Object.assign(game.car, { x, y, heading: 0, vx: 0, vy: 0, yawRate: 0 });
    game.renderer.snap?.(game.car);
  }, [SPOT_X, SPOT_Y]);
  await page.waitForTimeout(3000);
  const name = `${process.env.LEVEL || 'lab'}-${SPOT_X}_${SPOT_Y}-${WIDTH}x${HEIGHT}.png`;
  fs.writeFileSync(`${out}/${name}`, await page.screenshot());
  console.log('saved', name);
} finally {
  await browser.close();
  server.stop?.();
}
process.exit(0);
