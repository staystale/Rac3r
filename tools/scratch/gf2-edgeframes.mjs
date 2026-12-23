// gf2-edgeframes.mjs - what the countryside costs a frame at a level's edge (PC): the view held
// over the floor's east edge, the renderer's frame called back to back and timed (JS time), with
// ?openedge on and off. node tools/scratch/gf2-edgeframes.mjs   env: LEVEL=dakar-1 ZOOM=0.5
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const LEVEL = process.env.LEVEL || 'dakar-1';
const [WIDTH, HEIGHT] = (process.env.SIZE || '440x746').split('x').map(Number);
const ZOOMS = (process.env.ZOOMS || '0.5,0.3').split(',').map(Number);
const FRAMES = 40, RATES = (process.env.RATES || '1,4').split(',').map(Number);
const base = '&story=1&storyhub=1&flylive=1&menu=0&loadscreen=0&night=0';

const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
setTimeout(() => { console.log('gf2-edgeframes: timeout'); process.exit(2); }, 14 * 60 * 1000).unref();

/** Times FRAMES frames at the edge. */
async function measure(extra, rate, zoom) {
  const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT },
    isMobile: true, hasTouch: true });
  const page = await context.newPage();
  const client = await context.newCDPSession(page);
  if (rate > 1) await client.send('Emulation.setCPUThrottlingRate', { rate });
  await gotoGame(page, `http://localhost:${process.env.CHECK_PORT || '8090'}/?touch=1&level=`
    + `${LEVEL}${base}${extra}`);
  await page.touchscreen.tap(WIDTH / 2, HEIGHT / 2);
  await page.waitForTimeout(4000);
  const result = await page.evaluate(async ([view, frames]) => {
    const bounds = await import('/src/world/bounds.ts');
    const game = window.__game, renderer = game.renderer;
    const centreY = Math.max(bounds.FY0, Math.min(bounds.FY1, game.car.y));
    renderer.setScene({ x: bounds.FX1 + 40, y: centreY, zoom: view });
    await new Promise((done) => setTimeout(done, 9000));
    const times = [];
    for (let frame = 0; frame < frames; frame++) {
      const began = performance.now();
      renderer.frame(game, 0.016, performance.now() / 1000);
      times.push(performance.now() - began);
    }
    times.sort((one, two) => one - two);
    return { medianMs: Math.round(times[frames >> 1] * 10) / 10,
      meanMs: Math.round(times.reduce((sum, ms) => sum + ms, 0) / frames * 10) / 10,
      worstMs: Math.round(times[frames - 1]) };
  }, [zoom, FRAMES]);
  await context.close();
  return result;
}

for (const rate of RATES) for (const zoom of ZOOMS) {
  const on = await measure('&openedge=1', rate, zoom);
  const off = await measure('', rate, zoom);
  console.log(`${LEVEL} CPU x${rate} zoom ${zoom} ${WIDTH}x${HEIGHT}: openedge ON ${JSON.stringify(on)} | OFF ${JSON.stringify(off)}`);
}
await browser.close();
server.stop();
process.exit(0);
