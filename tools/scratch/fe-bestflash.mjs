// fe-bestflash.mjs - ?hudcolours: the new-best flash and the P1 position, gold against lightning blue,
// each in the lap box (844x390, cropped, 3x). CHECK_PORT=8198 node tools/scratch/fe-bestflash.mjs <outdir>
import { startServer, launchBrowser } from '../lib/browser.mjs';
const outDir = process.argv[2];
const srv = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const context = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 3,
  isMobile: true, hasTouch: true });
const page = await context.newPage();
const errors = [];
page.on('pageerror', (err) => errors.push(String(err)));
await page.goto(`${srv.url}/?touch=1&guide=0&rules=0&menu=0&autopilot=1&hudcolours=1`);
await page.waitForFunction('window.__game', null, { timeout: 40000 });
await page.waitForTimeout(800);
await page.touchscreen.tap(422, 195);
await page.waitForTimeout(500);
await page.evaluate(() => window.__game.launch('castle-cum', 'hatch-rwd', { ai: 5 }));
await page.waitForFunction(() => window.__game.start && window.__game.start.on && !window.__game.start.green,
  null, { polling: 25, timeout: 30000 });
await page.waitForFunction(() => window.__game.start.green, null, { polling: 25, timeout: 60000 });
await page.waitForTimeout(4000);
// hold the new-best flash on its first (gold) step and the player in P1: read-time getters
await page.evaluate(() => {
  const game = window.__game;
  Object.defineProperty(game, 'bestFlashAt', { get: () => performance.now() - 30, set: () => {},
    configurable: true });
  Object.defineProperty(game, 'position', { get: () => 1, set: () => {}, configurable: true });
  Object.defineProperty(game.lap, 'bestTime', { get: () => 83.45, set: () => {}, configurable: true });
});
const clip = { x: 700, y: 120, width: 144, height: 60 };
for (const [name, colour] of [['gold', '#f2c21b'], ['blue', '#4fd8ff']]) {
  await page.evaluate(async (value) => { (await import('/src/hud/hudpalette.ts')).HUDCOL.gold = value; }, colour);
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${outDir}/best-${name}.png`, clip });
}
console.log('page errors: ' + (errors.length ? errors.join(' | ') : 'none'));
await browser.close();
srv.stop();
process.exit(errors.length ? 1 : 0);
