// _reporterrors.mjs - the page's errors in the phone report (src/ui/pageerrors.ts), proved in the
// real game: ?report=1, the highway, then a thrown error (a timer), an unhandled rejection, and a
// throw every frame (NaN put in a traffic car's speed - the 11-29 freeze, ?hillgrade's link
// without ?nanguard) for 3 s; the page left (its last post). Then tools/phonereport.mjs reads it.
// CHECK_PORT=8096 RAC3R_REPORT_LOG=<file> SIZE=440x738 node tools/scratch/_reporterrors.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';
const [W, H] = (process.env.SIZE || '440x738').split('x').map(Number);
const srv = await startServer();
process.on('exit', srv.stop);
const browser = await launchBrowser();
const ctx = await browser.newContext({ viewport: { width: W, height: H }, hasTouch: true });
const page = await ctx.newPage();
let pageErrors = 0;
page.on('pageerror', () => pageErrors++);
await page.goto(`${srv.url}/?report=1&hillgrade=1`);
await page.waitForFunction(() => window.__game && window.__game.launch, null, { timeout: 30000 });
await page.mouse.click(W / 2, H / 2);
await page.waitForTimeout(500);
await page.evaluate(() => {
  window.__game.launch('highway', 'hatch-rwd', {});
  window.__game.setAutopilot(true);
});
await page.waitForTimeout(8000);
await page.evaluate(() => {
  setTimeout(() => { throw new Error('forced test throw (a timer)'); }, 0);
  Promise.reject(new Error('forced test rejection'));
  const game = window.__game;
  const near = game.traffic.cars.slice().sort((one, two) => Math.hypot(one.x - game.car.x,
    one.y - game.car.y) - Math.hypot(two.x - game.car.x, two.y - game.car.y))[0];
  near.vx = NaN;
});
await page.waitForTimeout(3000);
await page.goto('about:blank');
await page.waitForTimeout(1500);
console.log(`${W}x${H}: page errors seen by the browser ${pageErrors}`);
await browser.close();
process.exit(0);
