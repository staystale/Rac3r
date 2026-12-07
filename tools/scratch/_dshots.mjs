// _dshots.mjs: Dakar v2 screenshots (both phone sizes): gate far/near, pit near/far, drop, oasis,
// wadi, bowl, hill, map with marker. SEED/ID: STAGE=dakar-1 OUT=dir node tools/scratch/_dshots.mjs
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const OUT = process.env.OUT || 'tools/scratch/ds', ID = process.env.STAGE || 'dakar-1';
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
      const lv = window.__game.level, bumps = lv.bumps, sub = lv.subtrack;
      const pit = bumps.find((b) => b.kind === 'dip' && b.r < 7 && b.r > 3);
      const drop = bumps.find((b) => b.kind === 'table'), bowl = bumps.find((b) => b.kind === 'bowl');
      const hill = bumps.find((b) => b.kind === 'hump' && b.r > 18), wadi = lv.dakar.landmarks.find((m) => m.kind === 'wadi');
      const oasis = lv.covers[0], gate = lv.dakar.gates[1];
      const back = (s, ang, d) => ({ x: s.x - Math.cos(ang) * d, y: s.y - Math.sin(ang) * d, h: ang });
      const out = {};
      if (pit) { out.pitNear = back(pit, 0, 9); out.pitFar = back(pit, 0, 30); }
      if (drop) out.drop = back(drop, drop.rot, 22);
      if (bowl) { out.bowlIn = { x: bowl.x - bowl.r0 - 3, y: bowl.y, h: 0 }; out.bowlWall = { x: bowl.x - (bowl.r0 + bowl.R) / 2, y: bowl.y, h: 0 }; }
      if (hill) out.hill = back(hill, 0, hill.r + 12);
      if (wadi) out.wadi = { x: wadi.x, y: wadi.y, h: wadi.rot + Math.PI / 2 };
      if (oasis) { out.oasisIn = { x: oasis.x - 14, y: oasis.y + 4, h: 0 }; out.oasisEdge = { x: oasis.x - 24, y: oasis.y, h: 0 }; }
      out.gateNear = back(gate, gate.heading, 14);
      out.gateFar = back(gate, gate.heading, 70);
      return out;
    });
    for (const [name, spot] of Object.entries(spots)) {
      await page.evaluate((s) => { const car = window.__game.car; car.x = s.x; car.y = s.y; car.vx = 0; car.vy = 0; car.heading = s.h; }, spot);
      await page.waitForTimeout(1200);
      await page.screenshot({ path: `${OUT}/${name}-${width}x${height}.png` });
    }
    // the map page with the marker
    const url = await page.evaluate(async () => {
      const mod = await import('/src/menu/dakarmap.ts'), lv = window.__game.level;
      const canvas = document.createElement('canvas'); canvas.width = mod.MAP_W; canvas.height = mod.MAP_H;
      const c2 = canvas.getContext('2d'); mod.drawDakarMap(c2, lv.dakar); mod.drawYou(c2, lv.dakar, 600);
      return canvas.toDataURL('image/png');
    });
    (await import('node:fs')).writeFileSync(`${OUT}/map-${width}x${height}.png`, Buffer.from(url.split(',')[1], 'base64'));
    if (errs.length) console.log('PAGE ERRORS', errs.slice(0, 4).join(' | '));
    console.log(width + 'x' + height, Object.keys(spots).join(','));
    await ctx.close();
  }
} finally { await browser.close(); srv.stop(); }
