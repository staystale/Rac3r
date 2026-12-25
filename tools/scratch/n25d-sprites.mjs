// n25d-sprites.mjs - batch 19 chunk 7's cars as pixel sprites (with wheels), nose up, x SCALE: the six
// new road twins as road car and with the race kit, the Clio I and 106 with the kit, beside older
// cars of both classes, one sheet, printed as base64 between markers (for a run on the second PC).
// node tools/scratch/n25d-sprites.mjs [scale]
import { startServer, launchBrowser, gotoGame, extraQuery } from '../lib/browser.mjs';

const scale = +(process.argv[2] || 3);
// [id, looks]: '' the road car, KIT with the rally kit; the last six are older cars of the classes
const KIT = ',flares,lip,wing,scoop,flaps,';
const CELLS = [['seat-ibiza6k', ''], ['seat-ibiza6k', KIT], ['escourt-rs2000z', ''],
  ['escourt-rs2000z', KIT], ['renolt-cleo12', KIT], ['pugoat-106', KIT],
  ['meggarn-maxi', KIT], ['coupay-kit', KIT], ['citrone-xsarah', KIT], ['kit-2l', KIT],
  ['delta-s4', ''], ['delta-s4', KIT], ['pugoat-205t16', ''], ['pugoat-205t16', KIT],
  ['emgee-6r4', ''], ['emgee-6r4', KIT], ['citrone-bx4tc', ''], ['citrone-bx4tc', KIT],
  ['fjord-rs200', KIT], ['lunchia-037', KIT], ['vaxhaul-manta400', KIT], ['renolt-cinqt2', KIT],
  ['rally-4x4', KIT], ['emgee-metro', '']];
const server = await startServer();
const browser = await launchBrowser();
try {
  const page = await browser.newPage({ viewport: { width: 844, height: 390 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await gotoGame(page, `${server.url}/?pc=1&guide=0&menu=0&noaudio=1${extraQuery()}`);
  await page.waitForTimeout(1500);
  const url = await page.evaluate(async ([zoom, ids, kit, label]) => {
    const cars = await import('/src/cars.ts'), veh = await import('/src/vehicle.ts');
    const cells = ids.map(([id, looks]) => ({ id, looks }));
    const renderer = window.__game.renderer, cols = 6;
    const specOf = (cell) => ({ ...cars.applyLivery(veh.makeCar(cell.id).spec, null),
      ...(cell.looks ? { looks: cell.looks } : {}) });
    const cellW = 45 * zoom + 30, cellH = 80 * zoom + 50;
    const sheet = document.createElement('canvas');
    sheet.width = cols * cellW; sheet.height = Math.ceil(cells.length / cols) * cellH;
    const ctx = sheet.getContext('2d');
    ctx.fillStyle = '#5a7a4a'; ctx.fillRect(0, 0, sheet.width, sheet.height);
    ctx.imageSmoothingEnabled = false;
    cells.forEach((cell, i) => {
      const pic = renderer.pixelCarWithWheels(specOf(cell)), canvas = pic.c || pic.canvas || pic;
      const cx = (i % cols) * cellW + cellW / 2, top = Math.floor(i / cols) * cellH;
      ctx.save(); ctx.translate(cx, top + cellH / 2 - 10); ctx.rotate(-Math.PI / 2);
      ctx.drawImage(canvas, -canvas.width * zoom / 2, -canvas.height * zoom / 2,
        canvas.width * zoom, canvas.height * zoom);
      ctx.restore();
      ctx.fillStyle = '#fff'; ctx.font = '13px sans-serif'; ctx.textAlign = 'center';
      const row = cars.ROSTER.find((each) => each.id === cell.id);
      ctx.fillText(row.name + (cell.looks ? label : ''), cx, top + cellH - 14);
    });
    return sheet.toDataURL('image/png');
  }, [scale, CELLS, KIT, ' + kit']);
  console.log('PNG64:sprites<<' + url.split(',')[1] + '>>');
  console.log('page errors:', errors.length, errors.join(' | '));
} finally { await browser.close(); server.stop(); }
