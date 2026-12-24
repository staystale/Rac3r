// _ghudgap.mjs - the highway race panel's gap line beside a long place (P20/21, +1,234 M): a
// screenshot per case in tools/scratch/ghud-shots (RAC3R_VIEW=390x844 or 844x390 for the size).
// node tools/scratch/_ghudgap.mjs
import fs from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { openPage, SETTLE_MS } from '../lib/determinism.mjs';

setTimeout(() => { console.log('TIMEOUT'); process.exit(1); }, 420000);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
fs.mkdirSync('tools/scratch/ghud-shots', { recursive: true });
const size = process.env.RAC3R_VIEW || '844x390';
try {
  const page = await openPage(browser, server.url, 'highway', errors,
    '&skip=world,ground,car&autopilot=1');
  await page.evaluate(() => {
    dispatchEvent(new KeyboardEvent('keydown', { key: 'x' }));
    window.__rt.step(10);
  });
  await page.evaluate(() => window.__game.launch('highway', 'hatch-fwd', { ai: 20, diff: 1,
    aiCars: 'class', road: 'motorway', scenery: 'countryside', traffic: 0, litter: 0,
    finish: 'km5' }));
  await page.waitForTimeout(SETTLE_MS);
  await page.evaluate(() => Object.defineProperty(window.__game, 'position',
    { get: () => 20, set() {}, configurable: true }));
  await page.evaluate(() => window.__rt.step(120));
  // (for the one frame the panel is drawn, every rival reads as `far` m up the road: +247 M ahead,
  // +1,234 M ahead, or 88 m behind - then each rival is put back)
  for (const [name, far] of [['near', 247], ['long', 1234], ['huge', 12345], ['behind', -88]]) {
    await page.evaluate((gap) => {
      const game = window.__game, mine = game.car._hwf.s;
      game.__saved = game.ai.map((entry) => entry.car._hwf);
      game.ai.forEach((entry, i) => {
        Object.defineProperty(entry.car, '_hwf', { get: () => ({ ...game.__saved[i], s: mine + gap
          + i * 3 }), set() {}, configurable: true });
      });
      window.__rt.step(1);
      game.ai.forEach((entry, i) => {
        delete entry.car._hwf;
        entry.car._hwf = game.__saved[i];
      });
    }, far);
    await page.screenshot({ path: `tools/scratch/ghud-shots/gap-${size}-${name}.png` });
    console.log('shot ' + name + ' ' + size);
  }
} catch (err) { console.log('FAIL ' + err); }
console.log('page errors: ' + (errors.length ? errors.slice(0, 3).join(' | ') : 'none'));
await browser.close();
server.stop?.();
process.exit(0);
