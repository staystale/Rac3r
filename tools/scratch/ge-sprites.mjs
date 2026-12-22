// ge-sprites.mjs - the WRC class's road twins' pixel sprites (with wheels), nose up, x SCALE: each
// car as its road car and with its WRC kit (flares, wing, scoop, flaps) over it, on one sheet,
// printed as base64 between markers (for a run on the second PC). The roster cars that gain a
// WRC version are on it too. CHECK_PORT=8191 node tools/scratch/ge-sprites.mjs [scale]
import { startServer, launchBrowser, gotoGame, extraQuery } from '../lib/browser.mjs';

const scale = +(process.argv[2] || 4);
const CARS = (process.env.CARS || 'citrone-see4,lanced-evo9,flabia-vrs,focust-rs,yawris-gr,'
  + 'hiyundai-i20c,wrz-awd,minnie-countryman').split(',');
const KIT = ',flares,lip,wing,scoop,flaps,';
const LABEL = process.env.LABEL || ' + WRC kit';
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
    const cells = ids.flatMap((id) => [{ id, looks: '' }, { id, looks: kit }]);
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
  }, [scale, CARS, KIT, LABEL]);
  console.log('PNG64:sprites<<' + url.split(',')[1] + '>>');
  console.log('page errors:', errors.length, errors.join(' | '));
} finally { await browser.close(); server.stop(); }
