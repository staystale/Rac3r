// gf2-trees.mjs - what the countryside's TREES cost a frame at the Story fly's peak (?flylive):
// the view held at the peak zoom over the countryside's thickest wood, the renderer's frame called
// back to back and timed (JS time, the draw calls), with the props layer drawn and skipped
// (?skip=props). node tools/scratch/gf2-trees.mjs   env: LEVEL=knobhill  SIZE=440x746  ZOOM=0.1
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const LEVEL = process.env.LEVEL || 'knobhill';
const [WIDTH, HEIGHT] = (process.env.SIZE || '440x746').split('x').map(Number);
const ZOOM = Number(process.env.ZOOM) || 0.1;
const FRAMES = 40, RATES = (process.env.RATES || '1,4').split(',').map(Number);
const base = '&story=1&storyhub=1&flylive=1&menu=0&loadscreen=0&night=0';

const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
setTimeout(() => { console.log('gf2-trees: timeout'); process.exit(2); }, 14 * 60 * 1000).unref();

/** Times FRAMES renderer frames over the thickest wood; returns the figures. */
async function measure(skip, rate) {
  const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT },
    isMobile: true, hasTouch: true });
  const page = await context.newPage();
  const client = await context.newCDPSession(page);
  if (rate > 1) await client.send('Emulation.setCPUThrottlingRate', { rate });
  await gotoGame(page, `http://localhost:${process.env.CHECK_PORT || '8090'}/?touch=1&level=`
    + `${LEVEL}${base}${skip ? '&skip=props' : ''}`);
  await page.touchscreen.tap(WIDTH / 2, HEIGHT / 2);
  await page.waitForTimeout(4000);
  const result = await page.evaluate(async ([zoom, frames]) => {
    const country = await import('/src/world/countryside.ts');
    const ring = country.countryRing();
    const game = window.__game, renderer = game.renderer;
    const ppm = Math.max(18, Math.min(26, Math.min(renderer.W, renderer.H) / 17)) * zoom;
    const halfW = renderer.W / 2 / ppm, halfH = renderer.H / 2 / ppm;
    // (the view with the most trees of the countryside in it)
    let best = { trees: -1, x: 0, y: 0 };
    for (let x = ring.x0 + halfW; x < ring.x1 - halfW; x += halfW) {
      for (let y = ring.y0 + halfH; y < ring.y1 - halfH; y += halfH) {
        let trees = 0;
        country.eachCountryCell({ x0: x - halfW, y0: y - halfH, x1: x + halfW, y1: y + halfH },
          (cell) => { trees += cell.trees.length; });
        if (trees > best.trees) best = { trees, x, y };
      }
    }
    renderer.setScene({ x: best.x, y: best.y, zoom });
    renderer.setLift({ x: 0, y: 0, zoom });
    await new Promise((done) => setTimeout(done, 2500));
    const times = [];
    for (let frame = 0; frame < frames; frame++) {
      const began = performance.now();
      renderer.frame(game, 0.016, performance.now() / 1000);
      times.push(performance.now() - began);
    }
    times.sort((one, two) => one - two);
    return { treesInCells: best.trees, medianMs: Math.round(times[frames >> 1] * 10) / 10,
      meanMs: Math.round(times.reduce((sum, ms) => sum + ms, 0) / frames * 10) / 10,
      worstMs: Math.round(times[frames - 1]) };
  }, [ZOOM, FRAMES]);
  await context.close();
  return result;
}

for (const rate of RATES) {
  const withTrees = await measure(false, rate);
  const without = await measure(true, rate);
  console.log(`CPU x${rate} ${WIDTH}x${HEIGHT} zoom ${ZOOM}: props drawn ${JSON.stringify(withTrees)}`
    + ` | props skipped ${JSON.stringify(without)}`);
}
await browser.close();
server.stop();
process.exit(0);
