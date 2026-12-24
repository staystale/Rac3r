// _storytowleak.mjs - a Test mode TOWING pick (a boat trailer) must not follow the car into Story:
// the Test launch tows it, then Story's hub and a Story highway run (no tow option) show none.
// node tools/scratch/_storytowleak.mjs [OUT] -> OUT/hub.png (844x390)
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = process.argv[2] || 'tools/scratch/storytowleak';
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
const context = await browser.newContext({ viewport: { width: 844, height: 390 },
  deviceScaleFactor: 1, isMobile: true, hasTouch: true });
const page = await context.newPage();
page.on('pageerror', (err) => errors.push(String(err)));
await page.goto(`${server.url}/?touch=1&guide=0&loadscreen=0&noaudio=1&towing=1&story=1`
  + '&storyhub=1&menu=1');
await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 240000 });
await page.waitForTimeout(2000);
const tows = () => page.evaluate(() => ({ body: window.__game.car.towBody ?? null,
  trailer: window.__game.car.trailer ? window.__game.car.trailer.spec.id : null }));
await page.evaluate(() => window.__game.launch('highway', 'hatch-rwd',
  { ai: 0, laps: 0, traffic: 0, tow: 'boat-trailer' }));
await page.waitForTimeout(4000);
console.log('test launch', JSON.stringify(await tows()));
await page.evaluate(async () => {
  const flow = await import('/src/game/menuflow.ts');
  // (the hub's signature gained a levels argument: both builds are driven)
  await new Promise((done) => (flow.enterHub.length === 3 ? flow.enterHub('hatch-rwd', null, done)
    : flow.enterHub('hatch-rwd', null, undefined, done)));
});
await page.waitForTimeout(3000);
console.log('story hub', JSON.stringify(await tows()));
await page.screenshot({ path: `${OUT}/hub.png` });
await page.evaluate(() => window.__game.launch('highway', 'hatch-rwd',
  { ai: 0, laps: 0, traffic: 0 }));
await page.waitForTimeout(4000);
console.log('story highway run', JSON.stringify(await tows()));
console.log('page errors:', errors.length ? errors.join(' | ') : 'none');
await browser.close();
server.stop();
process.exit(0);
