// _roadprobe.mjs: the ground ids away from the car's start, along its normal. LEVEL=thruston
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const srv = await startServer();
const browser = await launchBrowser({ args: ['--autoplay-policy=no-user-gesture-required'] });
try {
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  page.on('pageerror', (err) => console.log('PAGEERR', err.message));
  await gotoGame(page, `${srv.url}/?pc=1&guide=0&menu=0&level=${process.env.LEVEL || 'thruston'}&car=hatch-fwd&roadsfx=1`);
  await page.mouse.click(400, 200);
  await page.waitForTimeout(1500);
  const out = await page.evaluate(async () => {
    const wear = await import('/src/world/wear.ts');
    const car = window.__game.car, nx = -Math.sin(car.heading), ny = Math.cos(car.heading);
    const res = { start: [car.x, car.y, car.heading], left: [], right: [] };
    for (const [key, sgn] of [['left', 1], ['right', -1]]) {
      let last = '';
      for (let d = 0; d < 150; d += 1) {
        const id = wear.groundAt(car.x + sgn * nx * d, car.y + sgn * ny * d).surface.id;
        if (id !== last) { res[key].push(d + ':' + id); last = id; }
      }
    }
    return res;
  });
  console.log(JSON.stringify(out));
} finally { await browser.close(); srv.stop(); }
