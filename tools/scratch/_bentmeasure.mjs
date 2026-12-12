// _bentmeasure.mjs - car.dmg per corner after a head-on hit into a barrier at set km/h.
// KINDS=armco,pitwall KMH=30,60,100 CHECK_PORT=8091 node tools/scratch/_bentmeasure.mjs [carId] [level]
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { installDeterminism, SETTLE_MS, launchLevel } from '../lib/determinism.mjs';
const carId = process.argv[2] || 'hatch-rwd', LEVEL = process.argv[3] || 'brands-snatch';
const server = await startServer(); const browser = await launchBrowser({ args: ['--disable-gpu'] });
const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true });
const page = await ctx.newPage();
page.on('pageerror', (e) => console.log('PAGE ERROR', String(e)));
await page.addInitScript(installDeterminism);
await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&level=${LEVEL}`);
await page.waitForFunction('window.__game && window.__rt', null, { polling: 50, timeout: 30000 });
await page.waitForTimeout(SETTLE_MS);
await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
for (const kind of (process.env.KINDS || 'pitwall,armco').split(',')) {
  for (const kmh of (process.env.KMH || '30,60,100').split(',').map(Number)) {
    await page.evaluate(launchLevel, [LEVEL, { ai: 0, car: carId, weather: { mode: 'dry', season: 2 } }]);
    await page.waitForTimeout(SETTLE_MS);
    const row = await page.evaluate(async ([kind, kmh]) => {
      const st = await import('/src/world/state.ts'), g = window.__game, car = g.car;
      g.input.update = () => ({ throttle: 0, brake: 0, steer: 0, handbrake: 0, reverse: 0, shiftUp: false, shiftDown: false });
      const rail = st.LEVEL.barriers.filter((b) => b.kind === kind).sort((a, b) => b.pts.length - a.pts.length)[0];
      const k = Math.floor(rail.pts.length / 2), [x0, y0] = rail.pts[k], [x1, y1] = rail.pts[k + 1];
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, len = Math.hypot(x1 - x0, y1 - y0);
      let nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
      if ((car.x - mx) * nx + (car.y - my) * ny < 0) { nx = -nx; ny = -ny; }
      const v = kmh / 3.6;
      car.dmg = null; car.dmgBill = 0;
      car.x = mx + nx * 10; car.y = my + ny * 10; car.heading = Math.atan2(-ny, -nx);
      car.vx = -nx * v; car.vy = -ny * v; car.yawRate = 0;
      window.__rt.step(150);
      return { kind, kmh, segLen: +len.toFixed(1), dmg: (car.dmg || [0, 0, 0, 0]).map((d) => +d.toFixed(2)),
        wheelOff: car.wheelOff.map(Number).join(''), vAfter: +Math.hypot(car.vx, car.vy).toFixed(1) };
    }, [kind, kmh]);
    console.log(JSON.stringify(row));
  }
}
await ctx.close(); await browser.close(); server.stop();
