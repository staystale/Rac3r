// _dshots2.mjs: Dakar ground, dunes, holes, junk, stones and the map's red X at both phone sizes.
// STAGE=dakar-1 OUT=dir CHECK_PORT=8091 node tools/scratch/_dshots2.mjs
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
      for (let i = 0; i < pts.length && !out.blend; i += 2) {
        const p = pts[i], x = p.x - Math.sin(p.heading) * 8, y = p.y + Math.cos(p.heading) * 8;
        const here = field.idAt(x, y), there = field.idAt(x + 6, y + 6);
        if (here === 'sand' && there === 'gravel' && field.idAt(x + 3, y) !== here) out.blend = { x: x + 3, y: y + 2, h: 0 };
      }
      const dune = lv.bumps.filter((b) => b.kind === 'hump' && b.r > 30).sort((a, b) => b.h - a.h)[0];
      if (dune) out.bigDune = { x: dune.x - dune.r * 0.9, y: dune.y, h: 0 };
      const hole = lv.bumps.find((b) => b.kind === 'bowl') || lv.bumps.find((b) => b.kind === 'dip' && b.r > 4);
      if (hole) out.hole = { x: hole.x - ((hole.R || hole.r) * 0.8), y: hole.y, h: 0 };
      const junk = lv.cones.filter((c) => ['pallet', 'crate', 'woodrail', 'mesh', 'tumbleweed', 'fencepost'].includes(c.kind));
      if (junk[3]) out.junk = { x: junk[3].x - 6, y: junk[3].y, h: 0 };
      const st = lv.cones.filter((c) => c.kind === 'stonemid' || c.kind === 'stone');
      if (st[40]) out.stones = { x: st[40].x - 6, y: st[40].y, h: 0 };
      const mid = pts.find((q) => q.dist >= lv.stage.finish * 0.5); out.mapAt = { x: mid.x + 60, y: mid.y + 30, h: 0 };
      return out;
    });
    for (const [name, s] of Object.entries(spots)) {
      await page.evaluate((spot) => { const c = window.__game.car; c.x = spot.x; c.y = spot.y; c.vx = 0; c.vy = 0; c.heading = spot.h; }, s);
      await page.waitForTimeout(1500);
      if (name !== 'mapAt') await page.screenshot({ path: `${OUT}/${ID}-${name}-${width}x${height}.png` });
    }
    const url = await page.evaluate(async () => {
      const mod = await import('/src/menu/dakarmap.ts'), lv = window.__game.level;
      const canvas = document.createElement('canvas'); canvas.width = mod.MAP_W; canvas.height = mod.MAP_H;
      const c2 = canvas.getContext('2d'); mod.drawDakarMap(c2, lv.dakar); mod.drawYou(c2, lv.dakar);
      const big = document.createElement('canvas'); big.width = mod.MAP_W * 4; big.height = mod.MAP_H * 4;
      const c3 = big.getContext('2d'); c3.imageSmoothingEnabled = false; c3.drawImage(canvas, 0, 0, big.width, big.height);
      return big.toDataURL('image/png');
    });
    writeFileSync(`${OUT}/${ID}-map-${width}x${height}.png`, Buffer.from(url.split(',')[1], 'base64'));
    if (errs.length) console.log('PAGE ERRORS', errs.slice(0, 4).join(' | '));
    console.log(width + 'x' + height, Object.keys(spots).join(','));
    await ctx.close();
  }
} finally { await browser.close(); srv.stop(); }
