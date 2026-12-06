// _turinishots.mjs: Col de Turini in the real game: both phone sizes at the start, a hairpin, a drop, the
// crowd, the finish; and the whole stage from above (road, rise colour) drawn by the tool.
// OUT=tools/scratch/turini node tools/scratch/_turinishots.mjs
import { writeFileSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const OUT = process.env.OUT || 'tools/scratch/turini';
const srv = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
try {
  for (const [width, height] of [[844, 390], [390, 844]]) {
    const ctx = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    const errs = [];
    page.on('pageerror', (err) => errs.push(err.message));
    await gotoGame(page, `${srv.url}/?touch=1&guide=0&menu=0&turini=1&noaudio=1&level=turini&car=rally-4x4&ai=2`);
    await page.touchscreen.tap(width / 2, height / 2);
    await page.waitForTimeout(3500);
    console.log(width + 'x' + height, await page.evaluate(() => `${window.__game.level.id} km ${(window.__game.level.stage.finish / 1000).toFixed(2)} ai ${window.__game.ai.length}`));
    await page.screenshot({ path: `${OUT}/start-${width}x${height}.png` });
    const spots = await page.evaluate(() => {
      const level = window.__game.level, sub = level.subtrack, fin = level.stage.finish;
      const at = (dist) => { const pt = sub.pts.find((p) => p.dist >= dist) || sub.pts[0]; return { x: pt.x, y: pt.y, h: pt.heading }; };
      // the tightest bend: most heading change over 30 m
      let best = { dist: 100, turn: 0 };
      for (let d = 100; d < fin - 100; d += 6) {
        const a = at(d - 15), b = at(d + 15), turn = Math.abs(Math.atan2(Math.sin(b.h - a.h), Math.cos(b.h - a.h)));
        if (turn > best.turn) best = { dist: d, turn };
      }
      const crowd = level.props.find((p) => p.kind === 'crowd');
      return { hairpin: at(best.dist), mid: at(fin * 0.5), finish: at(fin - 30), crowd: crowd && { x: crowd.x - 8, y: crowd.y, h: 0 }, hairpinTurn: best.turn };
    });
    for (const [name, spot] of [['hairpin', spots.hairpin], ['mid', spots.mid], ['finish', spots.finish], ['crowd', spots.crowd]]) {
      if (!spot) continue;
      await page.evaluate((target) => { const car = window.__game.car; car.x = target.x; car.y = target.y; car.vx = 0; car.vy = 0; car.heading = target.h; }, spot);
      await page.waitForTimeout(1500);
      await page.screenshot({ path: `${OUT}/${name}-${width}x${height}.png` });
    }
    if (width === 844) {
      const url = await page.evaluate(() => {
        const level = window.__game.level, sub = level.subtrack, b = level.bounds;
        const canvas = document.createElement('canvas'); canvas.width = 700; canvas.height = 900;
        const ctx2 = canvas.getContext('2d');
        const scale = Math.min(680 / (b.x1 - b.x0), 880 / (b.y1 - b.y0));
        const px = (x) => 10 + (x - b.x0) * scale, py = (y) => 10 + (y - b.y0) * scale;
        ctx2.fillStyle = '#4d6040'; ctx2.fillRect(0, 0, 700, 900);
        ctx2.lineWidth = 2; ctx2.strokeStyle = '#eee'; ctx2.beginPath();
        sub.pts.forEach((pt, i) => { if (pt.dist < level.stage.finish) (i ? ctx2.lineTo : ctx2.moveTo).call(ctx2, px(pt.x), py(pt.y)); });
        ctx2.stroke();
        for (const p of level.props) { ctx2.fillStyle = p.kind === 'tree' ? '#2b4a2b' : p.kind === 'rock' ? '#777' : p.kind === 'crowd' ? '#f40' : '#c9a'; ctx2.fillRect(px(p.x), py(p.y), 1.5, 1.5); }
        return canvas.toDataURL('image/png');
      });
      writeFileSync(`${OUT}/overview.png`, Buffer.from(url.split(',')[1], 'base64'));
    }
    if (errs.length) console.log('PAGE ERRORS', errs.slice(0, 5).join(' | '));
    await ctx.close();
  }
} finally { await browser.close(); srv.stop(); }
