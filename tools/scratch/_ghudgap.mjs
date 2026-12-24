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
  await page.evaluate(() => window.__rt.step(300));
  const cases = [['near', 20, 247], ['long', 20, 1234], ['behind', 21, -88]];
  for (const [name, place, gap] of cases) {
    await page.evaluate(([pos, far]) => {
      const game = window.__game, mine = game.car._hwf.s;
      Object.defineProperty(game, 'position', { get: () => pos, set() {}, configurable: true });
      game.ai.forEach((entry, i) => { if (entry.car._hwf) entry.car._hwf.s = mine + far + i * 3; });
      window.__rt.step(1);
    }, [place, gap]);
    await page.screenshot({ path: `tools/scratch/ghud-shots/gap-${size}-${name}.png` });
    console.log('shot ' + name + ' ' + size);
  }
} catch (err) { console.log('FAIL ' + err); }
console.log('page errors: ' + (errors.length ? errors.slice(0, 3).join(' | ') : 'none'));
await browser.close();
server.stop?.();
process.exit(0);
