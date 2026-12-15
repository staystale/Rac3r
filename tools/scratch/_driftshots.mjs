// _driftshots.mjs - the AI drifting on the drift track in the real game (?drift=1), on the stepped fake
// clock of tools/lib/determinism.mjs (a steady 60 frames a second whatever the machine's speed): the
// player's car is parked on the grass inside a bend and the AI cars race past it; a frame every
// EVERY steps. CHECK_PORT=8193 OUT=<dir> ZONE=1 node tools/scratch/_driftshots.mjs (take the slot first)
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { installDeterminism, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';
const OUT = process.env.OUT, EVERY = Number(process.env.EVERY ?? 12), N = Number(process.env.N ?? 30);
const ZONE = Number(process.env.ZONE ?? 1), WARM = Number(process.env.WARM ?? 300);
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
for (const [name, width, height] of [['land', 844, 390], ['port', 390, 844]]) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: true,
    hasTouch: true });
  const page = await context.newPage();
  page.on('pageerror', (err) => errors.push(String(err)));
  await page.addInitScript(installDeterminism);
  await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&drift=1&level=ebisoo`);
  await page.waitForFunction('window.__rt', null, { timeout: 30000, polling: 50 });
  for (let tries = 0; tries < 100 && !(await page.evaluate(() => !!window.__game)); tries++) {
    await page.evaluate(() => window.__rt.step(5));
    await page.waitForTimeout(100);
  }
  await page.waitForTimeout(SETTLE_MS);
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
  await page.evaluate(launchLevel, ['ebisoo', { car: 'drift-s13', ai: 3 }]);
  await page.waitForTimeout(1500);
  await page.evaluate(async (zoneNo) => {
    const game = window.__game, veh = await import('/src/vehicle.ts');
    const zone = game.level.drift.zones[zoneNo];
    const point = game.level.subtrack.pts.find((item) => item.dist >= zone.at);
    veh.reset(game.car, point.x - point.nx * 14, point.y - point.ny * 14, point.heading);
    window.__drift = { n: 0, slide: 0 };
    window.__probe = () => {
      for (const entry of game.ai) {
        const car = entry.car, cosH = Math.cos(car.heading), sinH = Math.sin(car.heading);
        const beta = Math.atan2(-car.vx * sinH + car.vy * cosH, Math.max(1, car.vx * cosH + car.vy * sinH));
        window.__drift.n++;
        if (Math.abs(beta) > 0.26 && Math.hypot(car.vx, car.vy) > 8) window.__drift.slide++;
      }
    };
  }, ZONE);
  await page.evaluate((count) => window.__rt.step(count), WARM);
  for (let i = 0; i < N; i++) {
    await page.evaluate((count) => { for (let k = 0; k < count; k++) { window.__rt.step(1); window.__probe(); } }, EVERY);
    await page.screenshot({ path: `${OUT}/step_${name}_${String(i).padStart(2, '0')}.png` });
  }
  console.log(name, JSON.stringify(await page.evaluate(() => window.__drift)));
  await page.context().close();
}
console.log('page errors:', errors.length ? errors.join(' | ') : 'none');
await browser.close();
server.stop();
