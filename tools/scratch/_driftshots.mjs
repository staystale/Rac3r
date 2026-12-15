// _driftshots.mjs - the AI drifting on the drift track in the real game (?drift=1): the player car is
// handed to the AI driver (the one AI, the event's ask) and photographed every STEP_MS.
// CHECK_PORT=8193 OUT=<dir> node tools/scratch/_driftshots.mjs   (take the browser slot first)
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
const OUT = process.env.OUT, STEP_MS = Number(process.env.STEP_MS ?? 1000), N = Number(process.env.N ?? 24);
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
for (const [name, W, H] of [['land', 844, 390], ['port', 390, 844]]) {
  const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true,
    hasTouch: true });
  const page = await context.newPage();
  page.on('pageerror', (err) => errors.push(`${name}: ${err}`));
  await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&drift=1&level=ebisoo&zone=${process.env.ZONE ?? 1}`);
  await page.waitForFunction('window.__game', null, { timeout: 30000 });
  await page.evaluate(() => window.__game.launch('ebisoo', 'drift-s13', { ai: 3 }));
  await page.waitForTimeout(1500);
  await page.touchscreen.tap(W / 2, H / 2);
  // the player's car is parked on the grass inside a bend (ZONE of the event), the AI cars race past
  await page.evaluate(async () => {
    const game = window.__game, veh = await import('/src/vehicle.ts');
    const zone = game.level.drift.zones[Number(new URLSearchParams(location.search).get('zone') || 1)];
    const sub = game.level.subtrack, point = sub.pts.find((item) => item.dist >= zone.at);
    veh.reset(game.car, point.x + point.nx * -14, point.y + point.ny * -14, point.heading);
    window.__drift = { n: 0, slide: 0, cars: game.ai.length };
    const tick = () => {
      for (const entry of game.ai) {
        const car = entry.car, cosH = Math.cos(car.heading), sinH = Math.sin(car.heading);
        const beta = Math.atan2(-car.vx * sinH + car.vy * cosH, Math.max(1, car.vx * cosH + car.vy * sinH));
        window.__drift.n++;
        if (Math.abs(beta) > 0.26 && Math.hypot(car.vx, car.vy) * 3.6 > 50) window.__drift.slide++;
      }
      requestAnimationFrame(tick);
    };
    tick();
  });
  for (let i = 0; i < N; i++) {
    await page.waitForTimeout(STEP_MS);
    await page.screenshot({ path: `${OUT}/ai_${name}_${String(i).padStart(2, '0')}.png` });
  }
  console.log(name, JSON.stringify(await page.evaluate(() => window.__drift)));
  await context.close();
}
console.log('page errors:', errors.length ? errors.join(' | ') : 'none');
await browser.close();
server.stop();
