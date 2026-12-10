// _h_bowai.mjs - THE BOW WAVE'S COST WITH AI IN THE WATER: Safari's first ford (&safari=1&safariford=1),
// the player and 10 AI put 60 m before it and driven through; counted per frame: puffs made (the
// pool's push, every kind) and the pool's peak size (render/puffstat.ts), while any car is in the
// ford. CHECK_PORT=8090 node tools/scratch/_h_bowai.mjs "&bowwave=1"
import { startServer, launchBrowser } from '../lib/browser.mjs';
const extra = process.argv[2] ?? '';
const srv = await startServer(), browser = await launchBrowser();
try {
  const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1,
    isMobile: true, hasTouch: true });
  await ctx.addInitScript(() => {
    window.__made = 0;
    const push0 = Array.prototype.push;
    Array.prototype.push = function (...items) {
      const item = items[0];
      if (item && typeof item === 'object' && 'r0' in item && 'grow' in item && 'age' in item) window.__made++;
      return push0.apply(this, items);
    };
  });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (err) => errs.push(err.message));
  await page.goto(`${srv.url}/?touch=1&guide=0&menu=0&rules=0&level=safari&seed=1&safari=1&safariford=1&report=1${extra}`);
  await page.waitForFunction(() => window.__game && window.__game.launch, null, { timeout: 60000 });
  await page.evaluate(() => window.__game.launch('safari', 'hatch-rwd', { ai: 10, laps: 1 }));
  await page.waitForTimeout(1500);
  await page.mouse.click(422, 195);
  await page.waitForTimeout(800);
  const out = await page.evaluate(async () => {
    const game = window.__game, auto = await import('/src/ai/autodrive.ts');
    const stat = await import('/src/render/puffstat.ts');
    const driver = auto.createAutoDriver(game.level.subtrack);
    game.input.update = () => ({ ...driver.drive(game.car), reverse: 0, shiftUp: false,
      shiftDown: false });
    const sub = game.level.subtrack, finish = sub.pts[sub.pts.length - 1].dist;
    const spot = sub.pts.find((p) => p.dist >= finish * 0.38);
    const at = (back) => [...sub.pts].reverse().find((p) => p.dist <= spot.dist - back) || sub.pts[0];
    const cars = [game.car, ...game.ai.map((rival) => rival.car)];
    cars.forEach((car, i) => { const p = at(60 + Math.floor(i / 3) * 5), side = (i % 3 - 1) * 2.2;
      Object.assign(car, { x: p.x - Math.sin(p.heading) * side, y: p.y + Math.cos(p.heading) * side, heading: p.heading, vx: 14 * Math.cos(p.heading),
        vy: 14 * Math.sin(p.heading), yawRate: 0 }); });
    stat.takePuffStats();
    const rows = [];
    let last = window.__made, wetFrames = 0, peak = 0;
    await new Promise((done) => {
      const t0 = performance.now();
      const frame = () => {
        const wet = cars.filter((car) => game.marks.wheelsOf(car).some((w) => w.liquid)).length;
        const made = window.__made - last; last = window.__made;
        if (wet > 0) { rows.push({ wet, made }); wetFrames++; }
        peak = Math.max(peak, stat.peekPuffStats().peakPool);
        if (performance.now() - t0 > 25000) done(); else requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    });
    const most = Math.max(...rows.map((r) => r.wet), 0);
    const busy = rows.filter((r) => r.wet >= Math.max(1, most - 1));
    const avg = (list) => list.length ? list.reduce((s, r) => s + r.made, 0) / list.length : 0;
    return { wetFrames, mostCarsWet: most, avgMadePerFrameAnyWet: avg(rows),
      avgMadePerFrameBusiest: avg(busy), maxMadeInAFrame: Math.max(...rows.map((r) => r.made), 0),
      peakPool: peak, ai: game.ai.length };
  });
  console.log(`[${extra}] ${JSON.stringify(out)} errs ${errs.join('|') || 'none'}`);
} finally { await browser.close(); srv.stop(); }
