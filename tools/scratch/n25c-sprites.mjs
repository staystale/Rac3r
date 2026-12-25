// n25c-sprites.mjs - batch 19 chunk 6's cars as pixel sprites (with wheels), nose up, x SCALE: the
// four new road twins as road car and with the rally kit, the two other new Rally4 / R2 and the two
// kit-car builds with the kit, beside older cars of both classes, one sheet, printed as base64
// between markers (for a run on the second PC). node tools/scratch/n25c-sprites.mjs
import { startServer, launchBrowser, gotoGame, extraQuery } from '../lib/browser.mjs';

const scale = +(process.argv[2] || 4);
// [id, looks]: '' the road car, KIT with the rally kit; the last six are older cars of the classes
const KIT = ',flares,lip,wing,scoop,flaps,';
const CELLS = [['renolt-cleo5', ''], ['renolt-cleo5', KIT], ['coarsa-f', ''], ['coarsa-f', KIT],
  ['fyat-500abarth', ''], ['fyat-500abarth', KIT], ['renolt-cleo2', ''], ['renolt-cleo2', KIT],
  ['pugoat-208gti', KIT], ['citrone-ds3rx', KIT], ['coarsa-c', KIT], ['fyat-puntos16', KIT],
  ['adumb-r2', KIT], ['pugoat-208r4', KIT], ['renolt-twingo', KIT], ['fiester-mk7', KIT],
  ['saxo-kit', KIT], ['pumah-s1600', KIT], ['swiff-s1600', KIT], ['pugoat-206', KIT]];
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
    const renderer = window.__game.renderer, cols = 4;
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
