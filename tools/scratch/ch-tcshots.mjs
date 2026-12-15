// ch-tcshots.mjs - THE LEARNER TRAFFIC IN THE REAL GAME (?tctraffic): pictures at 844x390 and
// 390x844 of loop cars driving, a car parking, a car held at a roundabout line and a bay car
// pulling out, plus the frame time with and without the traffic (rAF gaps over FRAME_S seconds).
// node tools/scratch/ch-tcshots.mjs <outdir> [maxSeconds]   (CHECK_PORT=...; one browser slot)
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { mkdirSync } from 'node:fs';
const out = process.argv[2], limitS = +(process.argv[3] || 300), FRAME_S = 15;
mkdirSync(out, { recursive: true });
const srv = await startServer();
process.on('exit', srv.stop);
const browser = await launchBrowser();
const BASE = '/?pc=1&guide=0&menu=0&tcmap=1&tcpark=1&parkedsys=1&tclicence=1&level=testcentre';
async function open(size, query) {
  const page = await (await browser.newContext({ viewport: { width: size[0], height: size[1] }, deviceScaleFactor: 1 })).newPage();
  const errors = [];
  page.on('pageerror', (err) => { errors.push(err.message); console.log('PAGEERROR', err.message); });
  await page.goto(srv.url + BASE + query);
  await page.waitForFunction('window.__game', null, { timeout: 60000 });
  await page.mouse.click(size[0] / 2, size[1] / 2);
  await page.waitForTimeout(2500);
  return { page, errors };
}
const frames = (page) => page.evaluate((seconds) => new Promise((done) => {
  const gaps = []; let last = performance.now(); const end = last + seconds * 1000;
  const tick = (now) => { gaps.push(now - last); last = now; if (now < end) requestAnimationFrame(tick); else { gaps.sort((a, b) => a - b); done({ median: gaps[gaps.length >> 1], p95: gaps[Math.floor(gaps.length * 0.95)], fps: 1000 * gaps.length / (gaps.reduce((s, g) => s + g, 0)) }); } };
  requestAnimationFrame(tick);
}), FRAME_S);
const rows = [];
for (const [label, query] of [['off', ''], ['on', '&tctraffic=1']]) {
  const { page, errors } = await open([844, 390], query);
  const res = await frames(page);
  const live = await page.evaluate(() => window.__game.traffic.cars.length);
  rows.push({ label, live, ...res, errors: errors.length });
  console.log('frames', JSON.stringify(rows[rows.length - 1]));
  await page.context().close();
}
for (const size of [[844, 390], [390, 844]]) {
  const { page, errors } = await open(size, '&tctraffic=1');
  const tag = `${size[0]}x${size[1]}`;
  const view = () => page.evaluate(() => { const w = window.__game.traffic.loopWorld(); return w ? w.cars.map((c, i) => ({ i, x: c.car.x, y: c.car.y, v: Math.hypot(c.car.vx, c.car.vy), loop: w.paths.indexOf(c.path), poss: c.possessed, hold: c.holding, phase: c.host ? c.host.state.park?.phase ?? 'ring' : '-' })) : []; });
  const look = (a, dx = 0, dy = 0) => page.evaluate(([x, y]) => { const c = window.__game.car; c.x = x; c.y = y; c.vx = c.vy = 0; c.heading = 0; window.__game.renderer.snap(c); }, [a.x + dx, a.y + dy]);
  const taken = new Set(); const t0 = Date.now();
  while (Date.now() - t0 < limitS * 1000 && taken.size < 5) {
    const cars = await view();
    for (const a of cars) {
      const kind = taken.has('drive') ? (a.hold && a.v < 0.5 ? 'giveway' : a.phase === 'in' && a.v > 0.5 ? 'parking' : a.phase === 'stand' && !a.poss ? 'parked' : a.poss && a.phase === 'back' ? 'pullout' : null) : (a.loop === 0 && a.v > 4 ? 'drive' : null);
      if (!kind || taken.has(kind)) continue;
      taken.add(kind);
      await look(a, 0, kind === 'drive' ? 7 : -6);
      await page.waitForTimeout(150);
      await page.screenshot({ path: `${out}/${tag}-${kind}.png` });
      console.log('shot', tag, kind, JSON.stringify(a));
    }
    await page.waitForTimeout(300);
  }
  console.log('seen', tag, [...taken].join(','), 'page errors', errors.length);
  await page.context().close();
}
await browser.close();
srv.stop();
