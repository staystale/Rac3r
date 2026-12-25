// _carsheet32.mjs - batch 19's contact sheet: each car's pixel sprite (with wheels) nose up, a road
// car plain ('id') or a race version at its race levels ('id:climb', 'id:drift': its looks by
// levelsOf / looksOf, its spec by levelSpecOf), with its name. node tools/scratch/_carsheet32.mjs
// [out.png] [scale] [cars comma list]
import { startServer, launchBrowser, gotoGame, extraQuery } from '../lib/browser.mjs';
import { writeFileSync } from 'node:fs';

const [out = 'tools/scratch/_carsheet32.png', scaleArg = '4', carsArg = ''] = process.argv.slice(2);
const server = await startServer();
const browser = await launchBrowser();
try {
  const page = await browser.newPage({ viewport: { width: 844, height: 390 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await gotoGame(page, `${server.url}/?pc=1&guide=0&menu=0&noaudio=1${extraQuery()}`);
  await page.waitForTimeout(1500);
  const url = await page.evaluate(async ([scale, only]) => {
    const cars = await import('/src/cars.ts'), veh = await import('/src/vehicle.ts');
    const lv = await import('/src/carlevels.ts'), lk = await import('/src/upgradelooks.ts');
    const ls = await import('/src/levelspec.ts');
    const items = only.map((token) => {
      const [id] = token.split(':');
      const row = lv.rallyRowOf(token) && token.includes(':') ? lv.rallyRowOf(token) : null;
      const road = cars.ROSTER.find((each) => each.id === id);
      const levels = token.includes(':') ? lv.rallyLevels(token) : null;
      const spec = { ...cars.applyLivery(veh.makeCar(id).spec, null),
        ...(levels ? { ...(ls.levelSpecOf(token, levels) || {}), looks: lk.looksOf(id, levels) }
          : {}) };
      return { name: row ? row.name : road.name, token, spec };
    });
    const r = window.__game.renderer, cols = Math.min(6, items.length);
    const pics = items.map((item) => r.pixelCarWithWheels(item.spec));
    const sizes = pics.map((pic) => pic.c || pic.canvas || pic);
    const longest = Math.max(80, ...sizes.map((each) => each.width));
    const widest = Math.max(45, ...sizes.map((each) => each.height));
    const cellW = widest * scale + 30, cellH = longest * scale + 50;
    const sheet = document.createElement('canvas');
    sheet.width = cols * cellW; sheet.height = Math.ceil(items.length / cols) * cellH;
    const sctx = sheet.getContext('2d');
    sctx.fillStyle = '#5a7a4a'; sctx.fillRect(0, 0, sheet.width, sheet.height);
    sctx.imageSmoothingEnabled = false;
    items.forEach((item, i) => {
      const canvas = sizes[i];
      const cx = (i % cols) * cellW + cellW / 2, cy = Math.floor(i / cols) * cellH + cellH / 2 - 10;
      sctx.save(); sctx.translate(cx, cy); sctx.rotate(-Math.PI / 2);
      sctx.drawImage(canvas, -canvas.width * scale / 2, -canvas.height * scale / 2,
        canvas.width * scale, canvas.height * scale);
      sctx.restore();
      sctx.fillStyle = '#fff'; sctx.font = '13px sans-serif'; sctx.textAlign = 'center';
      sctx.fillText(item.name, cx, Math.floor(i / cols) * cellH + cellH - 14);
      sctx.fillStyle = '#d8e6c8'; sctx.font = '11px sans-serif';
      sctx.fillText(item.token, cx, Math.floor(i / cols) * cellH + cellH - 2);
    });
    return sheet.toDataURL('image/png');
  }, [+scaleArg, carsArg.split(',').filter(Boolean)]);
  writeFileSync(out, Buffer.from(url.split(',')[1], 'base64'));
  console.log('saved ' + out + (errors.length ? ' | PAGE ERRORS ' + errors.slice(0, 2).join(' | ') : ''));
} finally { await browser.close(); server.stop(); }
