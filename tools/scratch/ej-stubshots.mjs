// ej-stubshots.mjs - a car after losing wheels (the real tear: wheelBits), close up, 844x390.
// node tools/scratch/ej-stubshots.mjs "<query>" car1,car2  -> lines "PNG name base64"
import { startServer, launchBrowser } from '../lib/browser.mjs';
const [extra = '', cars = 'track-rwd'] = process.argv.slice(2);
const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
const STATES = { whole: [], fl: [0], rl: [2], front: [0, 1], all: [0, 1, 2, 3] };
try {
  const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&noaudio=1&${extra}`);
  await page.waitForFunction(() => window.__game && window.__game.launch, null, { timeout: 60000 });
  for (const id of cars.split(',')) {
    await page.evaluate(([car]) => window.__game.launch('test-track', car, { ai: 0, laps: 1 }), [id]);
    await page.waitForTimeout(1500);
    await page.mouse.click(422, 195);
    for (const [name, list] of Object.entries(STATES)) {
      await page.evaluate(async ([ids, spec]) => {
        const g = window.__game, deb = await import('/src/world/debris.ts');
        g.car.vx = 0; g.car.vy = 0;
        g.car.wheelOff = [false, false, false, false]; g.car.suspOff = [0, 0, 0, 0]; g.car.tearSize = [0, 0, 0, 0];
        for (const c of ids) { g.car.wheelOff[c] = true; deb.wheelBits(g.car, c, 0.7); }
        g.renderer.debugZoom(g.car.spec.len > 6 ? 2.2 : 4.2);
      }, [list, id]);
      await page.waitForTimeout(900);
      const shot = await page.screenshot();
      console.log(`PNG ej-${id}-${name}.png ${shot.toString('base64')}`);
    }
  }
  console.log('errors', errors.length ? errors.join(' | ') : 'none');
} finally { await browser.close(); server.stop(); }
process.exit(0);
