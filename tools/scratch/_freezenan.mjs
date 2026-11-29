// _freezenan.mjs - FREEZE REPRO (worker F, 11-29): the highway in the real game with the owner's
// link, then one traffic car's speed made NaN (what a crash left behind, tools: run.mjs in the
// worker's scratchpad). Counts the requestAnimationFrame callbacks begun and ended over 3 s before
// and after (a callback that throws never ends), the page errors, the report rows, the game
// clock (it runs at half speed when the sim throws once a frame), and saves a screenshot each side.
// CHECK_PORT=8096 SIZE=440x738 OUT=dir node tools/scratch/_freezenan.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';
const [W, H] = (process.env.SIZE || '440x738').split('x').map(Number);
const OUT = process.env.OUT || '.';
const Q = '?report=1&pbzline=1&hillgrade=1&shelsley=1&fuel=1&novice=1&gulfmk2=1&escourt=1'
  + '&silica=1&sierrah=1&pugoat205=1&cinq=1&resetdriven=1&resetfollow=1&fuelstart=1&fuelgauge=1';
const srv = await startServer();
process.on('exit', srv.stop);
const browser = await launchBrowser();
const ctx = await browser.newContext({ viewport: { width: W, height: H }, hasTouch: true });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (err) => errors.push(err.message + ' @ ' + (err.stack || '').split('\n')
  .slice(1, 7).join(' < ')));
await page.addInitScript(() => {
  const raf = window.requestAnimationFrame.bind(window);
  window.__rafStats = { begun: 0, ended: 0 };
  window.requestAnimationFrame = (callback) => raf((now) => {
    window.__rafStats.begun++;
    callback(now);
    window.__rafStats.ended++;
  });
});
await page.goto(`${srv.url}/${Q}`);
await page.waitForFunction(() => window.__game && window.__game.launch, null, { timeout: 30000 });
await page.mouse.click(W / 2, H / 2);
await page.waitForTimeout(500);
await page.evaluate((carId) => {
  window.__game.launch('highway', carId, {});
  window.__game.setAutopilot(true);
}, process.env.CAR || 'novice-gte');
await page.waitForTimeout(8000);
const sample = () => page.evaluate(async () => {
  const clock = (await import('/src/world/clock.ts'));
  return { ...window.__rafStats, gameS: clock.CLOCK.eventS, real: performance.now() };
});
const a0 = await sample();
await page.waitForTimeout(3000);
const a1 = await sample();
await page.screenshot({ path: `${OUT}/freeze-before-${W}x${H}.png` });
const victim = await page.evaluate(() => {
  const game = window.__game;
  const near = game.traffic.cars.slice().sort((one, two) => Math.hypot(one.x - game.car.x,
    one.y - game.car.y) - Math.hypot(two.x - game.car.x, two.y - game.car.y))[0];
  near.vx = NaN;
  return near.spec.id;
});
await page.waitForTimeout(1000);
const b0 = await sample();
await page.waitForTimeout(3000);
const b1 = await sample();
await page.screenshot({ path: `${OUT}/freeze-after-${W}x${H}.png` });
const rate = (from, to) => ({ callbacks: to.begun - from.begun, ended: to.ended - from.ended,
  gamePerRealS: ((to.gameS - from.gameS) / ((to.real - from.real) / 1000)).toFixed(2) });
console.log(`${W}x${H} before: ${JSON.stringify(rate(a0, a1))}`);
console.log(`NaN put in the speed of traffic car ${victim}`);
console.log(`${W}x${H} after:  ${JSON.stringify(rate(b0, b1))}`);
console.log(`page errors: ${errors.length}`);
for (const err of [...new Set(errors)].slice(0, 3)) console.log('  ', err.slice(0, 700));
await browser.close();
process.exit(0);
