// dm-conekershot.mjs - the Bowling Alley's north edge at 844x390: a row of cones flung at the
// edge, a picture 6 s later. Q="&conekerb=1" for the fix; OUT=name.png
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const context = await browser.newContext({ viewport: { width: 844, height: 390 },
  deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const page = await context.newPage();
const errors = [];
page.on('pageerror', (err) => errors.push(String(err)));
await gotoGame(page, `${server.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&level=bowling-alley${process.env.Q || ''}`);
await page.waitForTimeout(1500);
await page.evaluate(() => window.__game.launch('bowling-alley', 'hatch-rwd', { ai: 0 }));
await page.waitForTimeout(2500);
const out = await page.evaluate(() => {
  const game = window.__game;
  game.car.x = 172; game.car.y = 281; game.car.heading = 0; game.car.vx = 0; game.car.vy = 0;
  const list = game.cones.list;
  list.length = 0;
  for (const x of [150, 158, 166, 182, 190]) list.push({ kind: 'cone', mode: 'cone', x, y: 290,
    hx: x, hy: 290, vx: 0, vy: -16, ang: 0, spin: 0, down: 0, moved: true, hitCount: 1,
    rollDist: 0, flipPhase: 0, flipSpeed: 0, wobblePhase: 0, wobbleAmp: 0, mass: 2, r: 0.36 });
  game.cones.rebuildGrid();
  return list.length;
});
await page.waitForTimeout(6000);
const ys = await page.evaluate(() => window.__game.cones.list.map((c) => +c.y.toFixed(2)));
await page.screenshot({ path: process.env.OUT || 'dm-conekerb.png' });
console.log(`${process.env.Q || 'switch off'}: cones ${out}, y at rest (floor edge 270): ${ys.join(' ')}; page errors: ${errors.length || 'none'}`);
await browser.close();
server.stop?.(); await server.close?.();
