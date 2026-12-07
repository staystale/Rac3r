// _ounishots.mjs: Ouninpohja at both phone sizes: the start, each jump (40 m before, the crest, the landing),
// the yellow house, and a whole-stage overview. OUT=dir CHECK_PORT=8091 node tools/scratch/_ounishots.mjs
import { writeFileSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const OUT = process.env.OUT || 'tools/scratch/ouni';
const srv = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
try {
  for (const [width, height] of [[844, 390], [390, 844]]) {
    const ctx = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true });
    const page = await ctx.newPage(), errs = [];
    page.on('pageerror', (err) => errs.push(err.message));
    await gotoGame(page, `${srv.url}/?touch=1&guide=0&menu=0&ouninpohja=1&noaudio=1&level=ouninpohja&car=rally-4x4&ai=0`);
    await page.touchscreen.tap(width / 2, height / 2);
    await page.waitForTimeout(3000);
    const spots = await page.evaluate(async () => {
      const lv = window.__game.level, pts = lv.subtrack.pts;
      const mod = await import('/src/world/levels/ouninpohjadress.ts');
      const jumps = mod.placeJumps(lv.subtrack, lv.stage.finish);
      const at = (d) => { const p = pts.find((q) => q.dist >= d) || pts[0]; return { x: p.x, y: p.y, h: p.heading }; };
      const out = { start: at(20) };
      jumps.forEach((j, i) => { out[`j${i + 1}before`] = at(j.at - 45); out[`j${i + 1}crest`] = at(j.at); out[`j${i + 1}landing`] = at(j.at + j.half * 1.8); });
      const house = lv.props.find((p) => p.kind === 'block'); if (house) out.house = { x: house.x - 12, y: house.y, h: 0 };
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
        c2.fillStyle = '#3f5b34'; c2.fillRect(0, 0, 900, 500); c2.strokeStyle = '#d9c28a'; c2.lineWidth = 2; c2.beginPath();
        lv.subtrack.pts.forEach((p, i) => { if (p.dist < lv.stage.finish) (i ? c2.lineTo : c2.moveTo).call(c2, px(p.x), py(p.y)); }); c2.stroke();
        for (const p of lv.props) { c2.fillStyle = p.kind === 'tree' ? '#1f3a1f' : p.kind === 'crowd' ? '#f40' : p.kind === 'block' ? '#ee0' : '#999'; c2.fillRect(px(p.x), py(p.y), 1.5, 1.5); }
        return canvas.toDataURL('image/png');
      });
      writeFileSync(`${OUT}/overview.png`, Buffer.from(url.split(',')[1], 'base64'));
    }
    if (errs.length) console.log('PAGE ERRORS', errs.slice(0, 4).join(' | '));
    console.log(width + 'x' + height, Object.keys(spots).join(','));
    await ctx.close();
  }
} finally { await browser.close(); srv.stop(); }
