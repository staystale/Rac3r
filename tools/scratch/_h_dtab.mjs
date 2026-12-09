// _h_dtab.mjs - frame time of the OG Lab slide loop (as tools/puffvanish.mjs), no counters read, so
// it runs on any checkout: rAF dt mean / p95 and the game's own draw ms.
//   CHECK_PORT=8090 node tools/scratch/_h_dtab.mjs "&clockfix=1" 30
import { startServer, launchBrowser } from '../lib/browser.mjs';
const extra = process.argv[2] ?? '', SECONDS = Number(process.argv[3] || 30);
const srv = await startServer(), browser = await launchBrowser();
try {
  const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1,
    isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.goto(`${srv.url}/?touch=1&guide=0&menu=0&rules=0&level=lab&seed=1${extra}`);
  await page.waitForFunction(() => window.__game && window.__game.launch, null, { timeout: 60000 });
  await page.evaluate(() => window.__game.launch('lab', 'rally-4x4'));
  await page.waitForTimeout(1500);
  await page.mouse.click(422, 195);
  await page.waitForTimeout(800);
  await page.evaluate(() => {
    const game = window.__game, start = performance.now();
    window.__dts = []; window.__draws = [];
    let last = start, cycle = -1;
    const tick = (now) => { window.__dts.push(now - last); last = now; requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
    setInterval(() => window.__draws.push(game.drawMs || 0), 250);
    game.input.update = () => {
      const t = (performance.now() - start) / 1000, now = Math.floor(t / 5);
      if (now !== cycle) {
        cycle = now;
        Object.assign(game.car, { x: 106, y: 60, heading: 0, vx: 12, vy: 0 });
      }
      const phase = t % 5;
      return { steer: Math.floor(phase / 0.7) % 2 ? 1 : -1, throttle: 1, brake: 0,
        handbrake: phase % 1.4 < 0.5, reverse: 0, shiftUp: false, shiftDown: false };
    };
  });
  await page.waitForTimeout(SECONDS * 1000);
  const out = await page.evaluate(() => {
    const dts = window.__dts.slice(5).sort((a, b) => a - b), draws = window.__draws.slice(8);
    return { mean: dts.reduce((s, v) => s + v, 0) / dts.length, p95: dts[Math.floor(dts.length * 0.95)],
      draw: draws.reduce((s, v) => s + v, 0) / Math.max(1, draws.length) };
  });
  console.log(`[${extra}] dt mean ${out.mean.toFixed(2)} p95 ${out.p95.toFixed(1)} draw ms ${out.draw.toFixed(3)}`);
} finally { await browser.close(); srv.stop(); }
