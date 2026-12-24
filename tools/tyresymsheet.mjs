// tyresymsheet.mjs - how far each car's drawn tyres stick out past its body, top side against
// bottom side (sprite px), measured from the real painters: the garage lift's composite
// (pixelCarWithWheels) and the in-game picture (paintCarPicture, heading 0, the shadow ignored by
// its alpha). Every ROSTER car, then a sheet of the six worst on the lift, enlarged.
// A PC job (browser): OUT=<dir> [FLAGS=realtyres=1] [LIMIT=6] node tools/tyresymsheet.mjs
import fs from 'node:fs';
import { startServer, launchBrowser, gotoGame } from './lib/browser.mjs';

const out = process.env.OUT || 'tyresym-out';
fs.mkdirSync(out, { recursive: true });
const flags = process.env.FLAGS ? '&' + process.env.FLAGS.replace(/,/g, '&') : '';
const worstCount = Number(process.env.LIMIT || 6);
const server = await startServer();
const browser = await launchBrowser();
try {
  const page = await (await browser.newContext({ viewport: { width: 900, height: 500 } })).newPage();
  page.on('pageerror', (error) => console.log('PAGE ERROR', error.message));
  await gotoGame(page, server.url + '/?touch=1&menu=0&guide=0&noaudio=1' + flags);
  const result = await page.evaluate(measureAll, worstCount);
  const rows = result.rows;
  const lift = rows.filter((row) => Math.abs(row.liftTop - row.liftBottom) > 1);
  const play = rows.filter((row) => Math.abs(row.playTop - row.playBottom) > 1);
  console.log(`cars ${rows.length}; lift differs > 1 px: ${lift.length}; play differs > 1 px: ${play.length}`);
  const sorted = [...rows].sort((a, b) => Math.abs(b.liftTop - b.liftBottom)
    - Math.abs(a.liftTop - a.liftBottom));
  for (const row of process.env.ALL ? rows : sorted.slice(0, 40)) {
    console.log(`${row.id} Wp ${row.Wp} tyreWid ${row.wid}/${row.widR} lift top ${row.liftTop} bottom `
      + `${row.liftBottom} | play top ${row.playTop} bottom ${row.playBottom}`);
  }
  fs.writeFileSync(`${out}/worst.png`, Buffer.from(result.sheet.split(',')[1], 'base64'));
  fs.writeFileSync(`${out}/rows.json`, JSON.stringify(rows));
} finally {
  await browser.close();
  server.stop();
}
process.exit(0);

// runs in the page: every car's pokes and the sheet of the worst few
async function measureAll(worstCount) {
  const cars = await import('/src/cars.ts');
  const vehicle = await import('/src/vehicle.ts');
  const carsLayer = await import('/src/render/cars.ts');
  const damage = await import('/src/render/cardamage.ts');
  const renderer = window.__game.renderer;
  const ENLARGE = 4;
  const holder = document.createElement('canvas');
  const view = { ctx: holder.getContext('2d'), W: 100, H: 100 };
  const { damagedSprite, silhouette, faceCache } = damage.createCarDamage();
  const layer = carsLayer.createCars(view, { x: 0, y: 0 }, {
    PPMz: () => 17.3, toScreenX: () => 0, toScreenY: () => 0, pixelCar: renderer.pixelCar,
    damagedSprite, silhouette, faceCache,
  });
  const pixels = (canvas) => {
    const ctx = canvas.getContext('2d');
    return { data: ctx.getImageData(0, 0, canvas.width, canvas.height).data,
      width: canvas.width, height: canvas.height };
  };
  // per column: first and last row with alpha >= min
  const extents = (image, min) => {
    const top = new Array(image.width).fill(-1), bottom = new Array(image.width).fill(-1);
    for (let y = 0; y < image.height; y++) {
      for (let x = 0; x < image.width; x++) {
        if (image.data[(y * image.width + x) * 4 + 3] < min) continue;
        if (top[x] < 0) top[x] = y;
        bottom[x] = y;
      }
    }
    return { top, bottom };
  };
  // poke past the body per side, in px of `unit` canvas px; offsets place the body in the picture
  const poke = (picture, body, offsetX, offsetY, unit, min) => {
    const all = extents(picture, min), solid = extents(body, 128);
    let top = 0, bottom = 0;
    for (let x = 0; x < body.width; x++) {
      if (solid.top[x] < 0 || all.top[x + offsetX] < 0) continue;
      top = Math.max(top, solid.top[x] + offsetY - all.top[x + offsetX]);
      bottom = Math.max(bottom, all.bottom[x + offsetX] - (solid.bottom[x] + offsetY));
    }
    return { top: top / unit, bottom: bottom / unit };
  };
  const rows = [];
  for (const row of cars.ROSTER) {
    const car = vehicle.makeCar(row.id);
    car.heading = 0;
    const spec = carsLayer.drawnSpec(car.spec);
    const body = renderer.pixelCar(spec);
    const bodyPixels = pixels(body.c);
    // the garage lift: the composite's body sits at round(mid - size / 2)
    const lift = layer.pixelCarWithWheels(car.spec);
    const liftX = Math.round(lift.c.width / 2 - body.c.width / 2);
    const liftY = Math.round(lift.c.height / 2 - body.c.height / 2);
    const onLift = poke(pixels(lift.c), bodyPixels, liftX, liftY, 1, 250);
    // the game's picture: the body drawn alone the way drawPixelCar draws it
    const picture = layer.paintCarPicture(car, ENLARGE);
    const bodyCanvas = document.createElement('canvas');
    bodyCanvas.width = picture.canvas.width;
    bodyCanvas.height = picture.canvas.height;
    const bodyCtx = bodyCanvas.getContext('2d');
    bodyCtx.imageSmoothingEnabled = false;
    bodyCtx.translate(picture.originX, picture.originY);
    bodyCtx.scale(ENLARGE, ENLARGE);
    bodyCtx.drawImage(body.c, -body.Lp / 2 - 2, -body.Wp / 2 - 2);
    const inGame = poke(pixels(picture.canvas), pixels(bodyCanvas), 0, 0, ENLARGE, 250);
    rows.push({ id: row.id, Wp: body.Wp,
      wid: carsLayer.tyreBox(spec, false).wid, widR: carsLayer.tyreBox(spec, true).wid,
      liftTop: onLift.top, liftBottom: onLift.bottom, playTop: inGame.top, playBottom: inGame.bottom });
  }
  // the sheet: the worst few lift pictures, 6x, nose right, on dark
  const worst = [...rows].sort((a, b) => Math.abs(b.liftTop - b.liftBottom)
    - Math.abs(a.liftTop - a.liftBottom)).slice(0, worstCount);
  const SCALE = 5, CELL_W = 330, CELL_H = 190;
  const sheet = document.createElement('canvas');
  sheet.width = CELL_W * 3;
  sheet.height = CELL_H * Math.ceil(worst.length / 3);
  const sheetCtx = sheet.getContext('2d');
  sheetCtx.imageSmoothingEnabled = false;
  sheetCtx.fillStyle = '#23252b';
  sheetCtx.fillRect(0, 0, sheet.width, sheet.height);
  worst.forEach((row, index) => {
    const lift = layer.pixelCarWithWheels(vehicle.makeCar(row.id).spec);
    const cellX = (index % 3) * CELL_W, cellY = Math.floor(index / 3) * CELL_H;
    const wide = Math.min(lift.c.width * SCALE, CELL_W - 8);
    const high = Math.min(lift.c.height * SCALE, CELL_H - 30);
    sheetCtx.drawImage(lift.c, cellX + 4, cellY + 26, wide, high);
    sheetCtx.fillStyle = '#e8e8ee';
    sheetCtx.font = '14px sans-serif';
    sheetCtx.fillText(`${row.id} top ${row.liftTop} bottom ${row.liftBottom}`, cellX + 6, cellY + 16);
  });
  return { rows, sheet: sheet.toDataURL('image/png') };
}
