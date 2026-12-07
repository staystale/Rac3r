// _sardshots.mjs: Sardinia at both phone sizes (start, 25 / 50 / 75 / 95 % of the road) and a whole-stage
// overview. OUT=dir CHECK_PORT=8091 node tools/scratch/_sardshots.mjs
import { writeFileSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const OUT = process.env.OUT || 'tools/scratch/sard';
const srv = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
try {
  for (const [width, height] of [[844, 390], [390, 844]]) {
    const ctx = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true });
    const page = await ctx.newPage(), errs = [];
    page.on('pageerror', (err) => errs.push(err.message));
    await gotoGame(page, `${srv.url}/?touch=1&guide=0&menu=0&sardinia=1&noaudio=1&level=sardinia&car=rally-4x4&ai=0`);
    await page.touchscreen.tap(width / 2, height / 2);
    await page.waitForTimeout(3000);
    const spots = await page.evaluate(() => {
      const lv = window.__game.level, pts = lv.subtrack.pts, fin = lv.stage.finish, out = {};
      for (const f of [0.01, 0.25, 0.5, 0.75, 0.95]) { const p = pts.find((q) => q.dist >= fin * f); out['at' + Math.round(f * 100)] = { x: p.x, y: p.y, h: p.heading }; }
      return out;
    });
    for (const [name, s] of Object.entries(spots)) {
      await page.evaluate((spot) => { const c = window.__game.car; c.x = spot.x; c.y = spot.y; c.vx = 0; c.vy = 0; c.heading = spot.h; }, s);
      await page.waitForTimeout(1200);
      await page.screenshot({ path: `${OUT}/${name}-${width}x${height}.png` });
    }
    if (width === 844) {
      const url = await page.evaluate(() => {
        const lv = window.__game.level, b = lv.bounds, canvas = document.createElement('canvas'); canvas.width = 900; canvas.height = 500;
        const c2 = canvas.getContext('2d'), sc = Math.min(880 / (b.x1 - b.x0), 480 / (b.y1 - b.y0));
        const px = (x) => 10 + (x - b.x0) * sc, py = (y) => 10 + (y - b.y0) * sc;
        c2.fillStyle = '#6b6a40'; c2.fillRect(0, 0, 900, 500); c2.strokeStyle = '#e0d2a0'; c2.lineWidth = 2; c2.beginPath();
        lv.subtrack.pts.forEach((p, i) => { if (p.dist < lv.stage.finish) (i ? c2.lineTo : c2.moveTo).call(c2, px(p.x), py(p.y)); }); c2.stroke();
        for (const p of lv.props) { c2.fillStyle = p.kind === 'tree' ? '#2d4a22' : '#777'; c2.fillRect(px(p.x), py(p.y), 1.5, 1.5); }
        return canvas.toDataURL('image/png');
      });
      writeFileSync(`${OUT}/overview.png`, Buffer.from(url.split(',')[1], 'base64'));
    }
    if (errs.length) console.log('PAGE ERRORS', errs.slice(0, 4).join(' | '));
    console.log(width + 'x' + height, Object.keys(spots).join(','));
    await ctx.close();
  }
} finally { await browser.close(); srv.stop(); }
