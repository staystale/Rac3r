// mapcheck.mjs - THE DAKAR MAP'S MARKER ON THE CAR: the car is put at each of a few landmarks and the
// map drawn (menu/dakarmap.ts); the marker's pixels must sit where mapFit puts the car, and move
// with the car. Also writes the map enlarged as tools/scratch/map-<stage>.png.
//   CHECK_PORT=8091 STAGE=dakar-1 node tools/mapcheck.mjs
import { writeFileSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from './lib/browser.mjs';
const id = process.env.STAGE || 'dakar-1';
const srv = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
let bad = 0;
try {
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  await gotoGame(page, `${srv.url}/?touch=1&guide=0&menu=0&dakar=1&noaudio=1&level=${id}&car=rally-4x4&ai=0`);
  await page.waitForTimeout(1500);
  const rows = await page.evaluate(async () => {
    const mod = await import('/src/menu/dakarmap.ts'), lv = window.__game.level, car = window.__game.car;
    const fit = mod.mapFit(lv.dakar.landmarks), out = [];
    const canvas = document.createElement('canvas'); canvas.width = mod.MAP_W; canvas.height = mod.MAP_H;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    for (const mark of lv.dakar.landmarks.filter((m, i) => i % 9 === 0).slice(0, 5)) {
      car.x = mark.x; car.y = mark.y; car.heading = 0;
      mod.drawDakarMap(ctx, lv.dakar);
      const before = ctx.getImageData(0, 0, mod.MAP_W, mod.MAP_H).data;
      mod.drawYou(ctx, lv.dakar, 600);
      const after = ctx.getImageData(0, 0, mod.MAP_W, mod.MAP_H).data;
      let sx = 0, sy = 0, n = 0;
      for (let i = 0; i < after.length; i += 4) if (after[i] !== before[i] || after[i + 1] !== before[i + 1]) { const p = i / 4; sx += p % mod.MAP_W; sy += Math.floor(p / mod.MAP_W); n++; }
      const wantX = Math.max(5, Math.min(mod.MAP_W - 5, fit.left + (mark.x - fit.west) * fit.scale));
      const wantY = Math.max(5, Math.min(mod.MAP_H - 5, fit.top + (mark.y - fit.north) * fit.scale));
      out.push({ kind: mark.kind, changed: n, gotX: +(sx / n).toFixed(1), gotY: +(sy / n).toFixed(1), wantX: +wantX.toFixed(1), wantY: +wantY.toFixed(1) });
    }
    mod.drawDakarMap(ctx, lv.dakar); mod.drawYou(ctx, lv.dakar, 600);
    return { out, png: canvas.toDataURL('image/png') };
  });
  for (const row of rows.out) {
    const ok = row.changed > 0 && Math.abs(row.gotX - row.wantX) <= 2.5 && Math.abs(row.gotY - row.wantY) <= 2.5;
    if (!ok) bad++;
    console.log(ok ? 'OK ' : 'BAD', JSON.stringify(row));
  }
  writeFileSync(`tools/scratch/map-${id}.png`, Buffer.from(rows.png.split(',')[1], 'base64'));
} finally { await browser.close(); srv.stop(); }
process.exit(bad ? 1 : 0);
