// _tcparkshots.mjs - photographs the AI parking in the real game (?tcmap=1&tcpark=1&ai=N): waits for a
// driver to park, and takes a picture mid-approach, parked square and backing out, at 844x390.
// node tools/scratch/_tcparkshots.mjs <outdir> [maxSeconds]   (CHECK_PORT=...; one browser slot)
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { mkdirSync } from 'node:fs';
const out = process.argv[2], limitS = +(process.argv[3] || 600);
mkdirSync(out, { recursive: true });
const srv = await startServer();
process.on('exit', srv.stop);
const browser = await launchBrowser();
const page = await (await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 })).newPage();
let errors = 0;
page.on('pageerror', (err) => { errors++; console.log('PAGEERROR', err.message); });
await page.goto(srv.url + '/?pc=1&guide=0&menu=0&tcmap=1&tcpark=1&level=testcentre&ai=4');
await page.waitForFunction('window.__game', null, { timeout: 60000 });
await page.mouse.click(422, 195);
await page.waitForTimeout(2000);
const state = () => page.evaluate(() => {
  const g = window.__game;
  return (g.ai || []).map((a, i) => { const p = a.drv && a.drv.state && a.drv.state.park;
    return { i, id: a.car.spec.id, x: a.car.x, y: a.car.y, h: a.car.heading, v: Math.hypot(a.car.vx, a.car.vy),
      phase: p ? p.phase : '-', toBay: p && p.pick ? Math.hypot(p.pick.bay.x - a.car.x, p.pick.bay.y - a.car.y) : 99, left: p && p.course ? p.course.along[p.course.count - 1] - p.course.along[p.course.at] : -1,
      done: p ? p.completed : 0 }; });
});
// the player's car is parked out of the way, the camera on it; to look at an AI the car is moved
// beside it (a still car beside the aisle), the AI untouched
const look = (a) => page.evaluate(([x, y]) => { const c = window.__game.car; c.x = x; c.y = y; c.vx = c.vy = 0;
  c.heading = 0; window.__game.renderer.snap(c); }, [a.x + 2, a.y - 5.5]);
const taken = new Set();
const want = ['in', 'stand', 'back'];
let t0 = Date.now();
while (Date.now() - t0 < limitS * 1000 && taken.size < 3) {
  const cars = await state();
  for (const a of cars) {
    const kind = a.phase === 'in' && a.toBay < 10 && a.toBay > 4 ? 'approach' : a.phase === 'stand' ? 'parked' : a.phase === 'back' && a.v > 0.3 ? 'backing' : null;
    if (!kind || taken.has(kind)) continue;
    taken.add(kind);
    await look(a);
    await page.waitForTimeout(120);
    await page.screenshot({ path: `${out}/${kind}.png` });
    console.log('shot', kind, JSON.stringify(a));
  }
  await page.waitForTimeout(250);
}
console.log('phases seen at the end', JSON.stringify(await state()), 'page errors', errors);
await browser.close();
srv.stop();
