import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from './lib/browser.mjs';
mkdirSync('shots', { recursive: true });
const srv = await startServer();
let b;
try {
b = await launchBrowser();
const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
const p = await ctx.newPage();
const errs = [];
p.on('pageerror', e => errs.push(e.message));
p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
// The page opens on the menu, so launch the Surface Bowling Alley (the old lab floor) by its id and
// aim the car down its cone lane, as tools/simhash.mjs's cones-lab run does.
await gotoGame(p, srv.url + '/?dev=1');
await p.evaluate(() => window.__game.launch('bowling-alley', 'hatch-rwd', { ai: 0 }));
await p.waitForTimeout(500);
const before = await p.evaluate(() => window.__game.cones.knocked);
await p.evaluate(() => { const g = window.__game; g.car.x = 60; g.car.y = 296; g.car.heading = 0; });
await p.keyboard.down('w'); await p.waitForTimeout(4200); await p.keyboard.up('w');
await p.waitForTimeout(600);
const after = await p.evaluate(() => ({ knocked: window.__game.cones.knocked,
  moved: window.__game.cones.list.filter(c => c.moved).length,
  carKph: +(Math.hypot(window.__game.car.vx, window.__game.car.vy) * 3.6).toFixed(1) }));
await p.screenshot({ path: 'shots/10-cones.png' });
console.log('before', before, 'after', JSON.stringify(after));
// RESTART must stand them back up
await p.evaluate(() => window.__game.restart()); await p.waitForTimeout(200);
const post = await p.evaluate(() => window.__game.cones.knocked);
console.log('after RESTART:', post);
await b.close();
console.log(errs.length ? 'ERRORS: ' + errs.join(' | ') : 'no console errors');
} finally {
  await b?.close();
  srv.stop();
}
