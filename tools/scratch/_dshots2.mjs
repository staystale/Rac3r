// _dshots2.mjs: the Dakar ground field: a materials overview and close-ups at both phone sizes.
// STAGE=dakar-1 OUT=dir CHECK_PORT=8097 node tools/scratch/_dshots2.mjs
import { writeFileSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const OUT = process.env.OUT || 'tools/scratch/dg', ID = process.env.STAGE || 'dakar-1';
const srv = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
try {
  for (const [width, height] of [[844, 390], [390, 844]]) {
    const ctx = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true });
    const page = await ctx.newPage(), errs = [];
    page.on('pageerror', (err) => errs.push(err.message));
    await gotoGame(page, `${srv.url}/?touch=1&guide=0&menu=0&dakar=1&noaudio=1&level=${ID}&car=rally-4x4&ai=0`);
    await page.touchscreen.tap(width / 2, height / 2);
    await page.waitForTimeout(3000);
    const spots = await page.evaluate(() => {
      const lv = window.__game.level, pts = lv.subtrack.pts, field = lv.groundField, out = {};
      const want = { sandEdge: 'sand', gravel: 'gravel', saltPan: 'concrete', rock: 'broken' };
      for (const [name, id] of Object.entries(want)) {
        for (let i = 0; i < pts.length; i += 3) {
          const p = pts[i], x = p.x - Math.sin(p.heading) * 6, y = p.y + Math.cos(p.heading) * 6;
          if (field.idAt(x, y) === id && field.idAt(x + 5, y) !== id && field.idAt(x - 5, y) !== id) { out[name] = { x, y, h: p.heading }; break; }
        }
      }
      return out;
    });
    for (const [name, s] of Object.entries(spots)) {
      await page.evaluate((spot) => { const c = window.__game.car; c.x = spot.x; c.y = spot.y; c.vx = 0; c.vy = 0; c.heading = spot.h; }, s);
      await page.waitForTimeout(1500);
      await page.screenshot({ path: `${OUT}/${ID}-${name}-${width}x${height}.png` });
    }
    if (width === 844) {
      const url = await page.evaluate(() => {
        const lv = window.__game.level, b = lv.bounds, f = lv.groundField, canvas = document.createElement('canvas');
        canvas.width = 900; canvas.height = 500; const c2 = canvas.getContext('2d');
        const sc = Math.min(880 / (b.x1 - b.x0), 480 / (b.y1 - b.y0)), px = (x) => 10 + (x - b.x0) * sc, py = (y) => 10 + (y - b.y0) * sc;
        const colour = { sand: '#e0c48a', gravel: '#7d7468', concrete: '#e9e6dc', broken: '#a07a5a' };
        c2.fillStyle = '#8a6a48'; c2.fillRect(0, 0, 900, 500);
        const step = 12;
        for (let x = b.x0; x < b.x1; x += step) for (let y = b.y0; y < b.y1; y += step) { const id = f.idAt(x, y); if (id) { c2.fillStyle = colour[id] || '#f0f'; c2.fillRect(px(x), py(y), Math.max(1, step * sc), Math.max(1, step * sc)); } }
        c2.strokeStyle = '#102030'; c2.lineWidth = 1.5; c2.beginPath();
        lv.subtrack.pts.forEach((p, i) => { if (p.dist < lv.stage.finish) (i ? c2.lineTo : c2.moveTo).call(c2, px(p.x), py(p.y)); }); c2.stroke();
        return canvas.toDataURL('image/png');
      });
      writeFileSync(`${OUT}/${ID}-overview.png`, Buffer.from(url.split(',')[1], 'base64'));
    }
    if (errs.length) console.log('PAGE ERRORS', errs.slice(0, 4).join(' | '));
    console.log(width + 'x' + height, Object.keys(spots).join(','));
    await ctx.close();
  }
} finally { await browser.close(); srv.stop(); }
