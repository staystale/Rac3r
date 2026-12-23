// gf2-edgeframes.mjs - ms of the game's own frame work (its rAF callback) with the car driving
// along the outside of a level's east edge, ?openedge on and off. CPU=4 by default (phone
// stand-in). Prints median / p95 / mean of 300 frames. A PC that is busy gives worse numbers.
// node tools/scratch/gf2-edgeframes.mjs   env: LEVEL=dakar-1 CPU=4 SIZE=440x746
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const LEVEL = process.env.LEVEL || 'dakar-1';
const [WIDTH, HEIGHT] = (process.env.SIZE || '440x746').split('x').map(Number);
const CPU = Number(process.env.CPU || 4);
const base = '&story=1&storyhub=1&flylive=1&menu=0&loadscreen=0&night=0';

const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
setTimeout(() => { console.log('gf2-edgeframes: timeout'); process.exit(2); }, 12 * 60 * 1000).unref();

/** Times 300 frames of the car driving north along the outside of the east edge. */
async function measure(extra) {
  const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT },
    isMobile: true, hasTouch: true });
  await context.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window);
    window.__work = [];
    window.__rawRaf = raf;
    window.requestAnimationFrame = (callback) => raf((time) => {
      const began = performance.now();
      try { callback(time); } finally { window.__work.push(performance.now() - began); }
    });
  });
  const page = await context.newPage();
  const client = await context.newCDPSession(page);
  await client.send('Emulation.setCPUThrottlingRate', { rate: CPU });
  await gotoGame(page, `http://localhost:${process.env.CHECK_PORT || '8090'}/?touch=1&level=`
    + `${LEVEL}${base}${extra}`);
  await page.touchscreen.tap(WIDTH / 2, HEIGHT / 2);
  await page.waitForTimeout(4000);
  await page.evaluate(async () => {
    const bounds = await import('/src/world/bounds.ts');
    const car = window.__game.car;
    Object.assign(car, { x: bounds.FX1 + 40, y: bounds.FY1 - 600, heading: -Math.PI / 2 });
    window.__game.renderer.snap?.(car);
    const tick = () => {
      car.vx = 0; car.vy = -20; car.heading = -Math.PI / 2;
      if (car.y < bounds.FY0 + 100) car.y = bounds.FY1 - 600;
      window.__rawRaf(tick);
    };
    tick();
  });
  await page.waitForTimeout(8000);
  await page.evaluate(() => { window.__work.length = 0; });
  await page.waitForFunction('window.__work.length > 300', null, { timeout: 240000 });
  const work = await page.evaluate(() => window.__work.slice(0, 300));
  work.sort((one, two) => one - two);
  const mean = work.reduce((sum, ms) => sum + ms, 0) / work.length;
  await context.close();
  return { medianMs: +work[150].toFixed(2), p95Ms: +work[285].toFixed(2), meanMs: +mean.toFixed(2) };
}

const on = await measure('&openedge=1'), off = await measure('');
console.log(`${LEVEL} CPU x${CPU} ${WIDTH}x${HEIGHT}: openedge ON ${JSON.stringify(on)} | OFF `
  + JSON.stringify(off));
await browser.close();
server.stop?.();
process.exit(0);
