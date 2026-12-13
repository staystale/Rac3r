// _turinirework_probe.mjs - where an AI car sits (stage 2, diff 3, car 5 stood still) and what is near it
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
import { installDeterminism, SETTLE_MS } from '../lib/determinism.mjs';
let PREV = 0;
const STAGE = process.env.STAGE || 'turini-2', DIFF = +(process.env.DIFF || 3);
const server = await startServer(), browser = await launchBrowser();
try {
  const context = await browser.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true });
  const page = await context.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await page.addInitScript(installDeterminism);
  await gotoGame(page, `${server.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&level=${STAGE}&noaudio=1&skip=world,ground,car&turinirework=1`, 'window.__rt');
  await page.waitForTimeout(SETTLE_MS);
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
  await page.evaluate(() => window.__rt.seed(11));
  await page.evaluate(([id, diff]) => window.__game.launch(id, 'wrz-awd', { ai: 5, diff, laps: 1, aiCars: 'same', traffic: 0, weather: { mode: 'snow', season: 0, seed: 1 } }), [STAGE, DIFF]);
  await page.waitForTimeout(SETTLE_MS);
  await page.evaluate(() => { window.__game.input.update = () => ({ steer: 0, throttle: 0, brake: 1, handbrake: 1, reverse: 0, shiftUp: false, shiftDown: false }); });
  for (const sec of [0, 60, 150]) {
    if (sec) { await page.evaluate((s) => window.__rt.step(s * 60), sec - PREV); PREV = sec; }
    const out = await page.evaluate(async () => { const { querySubtrack } = await import('/src/world/tyrewall.ts'); const g = window.__game, sub = g.level.subtrack;
      return { total: sub.totalDist, player: { x: +g.car.x.toFixed(1), y: +g.car.y.toFixed(1), d: Math.round(querySubtrack(sub, g.car.x, g.car.y).trackDist) }, cars: g.ai.map((a) => { const c = a.car, q = querySubtrack(sub, c.x, c.y); return { x: +c.x.toFixed(1), y: +c.y.toFixed(1), h: +c.heading.toFixed(2), d: Math.round(q.trackDist), off: +q.dist.toFixed(1), v: +(Math.hypot(c.vx, c.vy) * 3.6).toFixed(1),
        near: (g.level.solids || []).filter((s) => Math.hypot(s.x - c.x, s.y - c.y) < 14).map((s) => `${s.kind}@${(s.x - c.x).toFixed(0)},${(s.y - c.y).toFixed(0)} ${s.w}x${s.h}`), state: a.state || a.mode } }) }; });
    console.log('t', sec, 'total', Math.round(out.total), 'player', JSON.stringify(out.player)); out.cars.filter((c) => c.d > 3500).forEach((c) => console.log(' stuck?', JSON.stringify(c)));
  }
  console.log(errs.length ? 'ERRS ' + errs : 'no page errors');
} finally { await browser.close(); server.stop(); }
