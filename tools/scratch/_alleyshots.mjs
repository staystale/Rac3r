// _alleyshots.mjs - the Surface Bowling Alley's object lanes (?testgrounds2) up close, the car
// parked at the lane's edge beside its objects: one picture per lane at a phone size, day.
// OUT=<folder> node tools/scratch/_alleyshots.mjs [WxH] [lane,lane...]
import fs from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const [WIDTH, HEIGHT] = (process.argv[2] || '844x390').split('x').map(Number);
const LANES = (process.argv[3] || 'lab,racetarmac,tarmac,concrete,broken,kerb,thickMud').split(',');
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
  await page.evaluate(() => window.__game.launch('bowling-alley', 'hatch-fwd', { ai: 0, laps: 1 }));
  await page.waitForTimeout(6000);
  await page.mouse.click(WIDTH / 2, HEIGHT / 2);
  for (const id of LANES) {
    const where = await page.evaluate(async (laneId) => {
      const { ALLEY_LANES } = await import('/src/world/levels/testgrounds-alley.ts');
      const lane = ALLEY_LANES.find((one) => one.id === laneId);
      if (!lane) return null;
      const game = window.__game;
      Object.assign(game.car, { x: 176, y: lane.y - 4.6, heading: 0, vx: 0, vy: 0, yawRate: 0 });
      game.renderer.snap?.(game.car);
      return { y: lane.y, kinds: lane.kinds.join(' ') };
    }, id);
    if (!where) {
      console.log('no lane', id);
      continue;
    }
    await page.waitForTimeout(2500);
    const name = `alley-${id}${process.env.EXTRA ? '-x' : ''}-${WIDTH}x${HEIGHT}.png`;
    fs.writeFileSync(`${out}/${name}`, await page.screenshot());
    console.log(`saved ${name}: ${where.kinds}`);
  }
  await context.close();
} finally {
  await browser.close();
  server.stop?.();
}
process.exit(0);
