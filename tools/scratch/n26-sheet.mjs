// n26-sheet.mjs - a contact sheet of cars drawn by the game's own garage painter, nose up, one
// scale, each car in its stock paint or in a paint given as id@#rrggbb (?cars26=1 sheets).
// node tools/scratch/n26-sheet.mjs out.png scale "id,id@#d8262d,..." [extra query]
import { startServer, launchBrowser, gotoGame, extraQuery } from '../lib/browser.mjs';
import { writeFileSync } from 'node:fs';

const [out, scaleArg = '4', carsArg = ''] = process.argv.slice(2);
const server = await startServer();
const browser = await launchBrowser();
try {
  const page = await browser.newPage({ viewport: { width: 844, height: 390 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await gotoGame(page, `${server.url}/?pc=1&guide=0&menu=0&noaudio=1${extraQuery()}`);
  await page.waitForTimeout(1500);
  const url = await page.evaluate(async ([scale, tokens]) => {
    const cars = await import('/src/cars.ts'), veh = await import('/src/vehicle.ts');
    const rows = tokens.map((token) => {
      const [id, paint] = token.split('@');
      return { id, paint, row: cars.ROSTER.find((each) => each.id === id) };
    });
    const missing = rows.filter((each) => !each.row).map((each) => each.id);
    if (missing.length) throw new Error('not in the roster: ' + missing.join(','));
    const renderer = window.__game.renderer;
    const pics = rows.map((each) => {
      const spec = cars.applyLivery(veh.makeCar(each.id).spec, each.paint ? { paint: each.paint }
        : null);
      const pic = renderer.pixelCarWithWheels(spec);
      return pic.c || pic.canvas || pic;
    });
    const longest = Math.max(80, ...pics.map((pic) => pic.width));
    const widest = Math.max(45, ...pics.map((pic) => pic.height));
    const cols = Math.min(6, rows.length), cellW = widest * scale + 30,
      cellH = longest * scale + 50;
    const sheet = document.createElement('canvas');
    sheet.width = cols * cellW;
    sheet.height = Math.ceil(rows.length / cols) * cellH;
    const sctx = sheet.getContext('2d');
    sctx.fillStyle = '#5a7a4a';
    sctx.fillRect(0, 0, sheet.width, sheet.height);
    sctx.imageSmoothingEnabled = false;
    rows.forEach((each, i) => {
      const canvas = pics[i], cx = (i % cols) * cellW + cellW / 2;
      const top = Math.floor(i / cols) * cellH, cy = top + cellH / 2 - 10;
      sctx.save();
      sctx.translate(cx, cy);
      sctx.rotate(-Math.PI / 2);
      sctx.drawImage(canvas, -canvas.width * scale / 2, -canvas.height * scale / 2,
        canvas.width * scale, canvas.height * scale);
      sctx.restore();
      sctx.fillStyle = '#fff';
      sctx.font = '13px sans-serif';
      sctx.textAlign = 'center';
      sctx.fillText(each.row.name, cx, top + cellH - 14);
      sctx.fillStyle = '#d8e6c8';
      sctx.font = '11px sans-serif';
      sctx.fillText(each.id + ' (' + each.row.len + ' m)', cx, top + cellH - 2);
    });
    return sheet.toDataURL('image/png');
  }, [+scaleArg, carsArg.split(',')]);
  writeFileSync(out, Buffer.from(url.split(',')[1], 'base64'));
  console.log('saved ' + out + (errors.length ? ' | PAGE ERRORS ' + errors.slice(0, 2).join(' | ')
    : ' | 0 page errors'));
} finally {
  await browser.close();
  server.stop();
}
