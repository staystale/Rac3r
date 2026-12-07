// _perf.mjs: Dakar frame work (ms per rAF callback) at CPU x4 at spots on the stage: start, mid route,
// an oasis, a hill, a bowl. CHECK_PORT=8091 STAGE=dakar-1 node tools/scratch/_perf.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';
const id = process.env.STAGE || 'dakar-1';
const srv = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
try {
  const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await ctx.newCDPSession(page).then((cdp) => cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }));
  await page.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window); window.__work = [];
    window.requestAnimationFrame = (cb) => raf((t) => { const t0 = performance.now(); try { cb(t); } finally { window.__work.push(performance.now() - t0); } });
  });
  await page.goto(`${srv.url}/?touch=1&guide=0&menu=0&dakar=1&noaudio=1&level=${id}&car=rally-4x4&ai=0`);
  await page.waitForFunction(() => window.__game && window.__game.level, null, { timeout: 30000 });
  await page.waitForTimeout(500);
  await page.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })));
  await page.waitForTimeout(4000);
  if (process.env.OFF === 'field') await page.evaluate(() => { window.__game.level.groundField = undefined; });
  const spots = await page.evaluate(() => {
    const lv = window.__game.level, pts = lv.subtrack.pts, n = lv.stage.finish;
    const at = (f) => { const p = pts.find((q) => q.dist >= n * f); return { x: p.x, y: p.y, h: p.heading }; };
    const hill = lv.bumps.find((b) => b.kind === 'hump' && b.r > 18), oasis = lv.covers[0], bowl = lv.bumps.find((b) => b.kind === 'bowl');
    const out = { start: at(0.02), mid: at(0.5), end: at(0.9) };
    if (hill) out.hill = { x: hill.x - 15, y: hill.y, h: 0 };
    if (oasis) out.oasis = { x: oasis.x - 25, y: oasis.y, h: 0 };
    if (bowl) out.bowl = { x: bowl.x - 5, y: bowl.y, h: 0 };
    return out;
  });
  for (const [name, s] of Object.entries(spots)) {
    await page.evaluate((spot) => { const c = window.__game.car; c.x = spot.x; c.y = spot.y; c.vx = 0; c.vy = 0; c.heading = spot.h; window.__work.length = 0; }, s);
    await page.waitForTimeout(3500);
    const w = await page.evaluate(() => window.__work.slice(10).sort((a, b) => a - b));
    const q = (f) => w[Math.floor(f * (w.length - 1))].toFixed(1);
    console.log(id, name, 'frames', w.length, 'work ms median', q(0.5), 'p95', q(0.95), 'worst', w[w.length - 1].toFixed(1));
  }
} finally { await browser.close(); srv.stop(); }
