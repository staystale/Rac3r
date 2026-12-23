// _caravansample.mjs - ART SAMPLE (not wired into the game): one small single-axle touring
// caravan in the game's pixel car style (render/carsprite.ts: a 1 px dark outline, flat body, a
// top light band and a bottom shade, cut corners, black glass, the wheels under the body), top
// down, front = +x, real size (about 4.75 m with the A-frame drawbar, 2.15 m wide). Drawn beside a
// roster car, hitched in line, at game size and enlarged, on a sheet.
// node tools/scratch/_caravansample.mjs  -> tools/scratch/caravan-shots/sheet.png
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = new URL('./caravan-shots/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const CAR = process.env.CAR || 'hatch-rwd';

const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const context = await browser.newContext({ viewport: { width: 1000, height: 700 } });
const page = await context.newPage();
const errors = [];
page.on('pageerror', (err) => errors.push(String(err)));
await page.goto(`${server.url}/?touch=1&guide=0&menu=1&loadscreen=0`);
await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 240000 });
await page.waitForTimeout(2000);

const data = await page.evaluate(async (carId) => {
  const PPM = 17.3;   // sprite px a metre (render/shared.ts SPRITE_PPM)
  const { shade } = await import('/src/render.ts');
  // ---- the caravan painter: metres in, a sprite canvas out (front = +x) ----
  function paintCaravan(opts) {
    const bodyPx = Math.round(opts.bodyM * PPM), barPx = Math.round(opts.drawbarM * PPM);
    const lengthPx = bodyPx + barPx, widthPx = Math.round(opts.widM * PPM) | 1;
    const canvas = document.createElement('canvas');
    canvas.width = lengthPx + 4;
    canvas.height = widthPx + 4;
    const ctx = canvas.getContext('2d');
    const block = (x, y, width, height, col) => {
      if (width <= 0 || height <= 0) return;
      ctx.fillStyle = col;
      ctx.fillRect(2 + Math.round(x), 2 + Math.round(y), Math.round(width), Math.round(height));
    };
    const clear = (x, y) => ctx.clearRect(2 + x, 2 + y, 1, 1);
    const paint = opts.paint, outline = shade(paint, 0.40), dark = shade(paint, 0.70),
      light = shade(paint, 1.08), roofShade = shade(paint, 0.95), stripe = opts.stripe;
    const GLASS = '#15171d', GLASS_HI = '#3d4658', ALU = '#c9ccd4', STEEL = '#3b4048',
      STEEL_HI = '#6b7380', TYRE = '#16171c', TREAD = '#3a3d47', TAIL = '#c8342a',
      AMBER = '#e2a02c', mid = (widthPx - 1) / 2;
    const axleX = Math.round(bodyPx * 0.46);
    // wheels first (under the body): the tyre pokes two pixels out of each side
    for (const y of [-2, widthPx - 2]) {
      block(axleX - 5, y, 10, 4, TYRE);
      block(axleX - 4, y === -2 ? -2 : widthPx + 1, 8, 1, TREAD);
    }
    // the A-frame drawbar: two bars from the body's front corners to the coupling head
    const tipX = lengthPx - 3, barY = [Math.round(mid) - 8, Math.round(mid) + 8];
    for (const startY of barY) {
      const steps = tipX - bodyPx;
      for (let i = 0; i <= steps; i++) {
        const y = Math.round(startY + (mid - startY) * (i / steps));
        block(bodyPx - 1 + i, y, 1, 1, STEEL);
        block(bodyPx - 1 + i, y + (startY < mid ? -1 : 1), 1, 1, STEEL_HI);
      }
    }
    // the coupling head, a gas locker on the frame and the jockey wheel
    block(tipX - 1, Math.round(mid) - 2, 4, 5, STEEL);
    block(tipX, Math.round(mid) - 1, 2, 3, STEEL_HI);
    block(bodyPx, Math.round(mid) - 5, 7, 11, '#4a5360');
    block(bodyPx + 1, Math.round(mid) - 4, 5, 9, '#8b98a5');
    block(bodyPx + 3, Math.round(mid) - 4, 1, 9, '#6f7c89');
    block(bodyPx + 9, Math.round(mid) - 3, 3, 2, TYRE);
    block(bodyPx + 9, Math.round(mid) + 1, 3, 2, TYRE);
    block(bodyPx + 10, Math.round(mid) - 1, 1, 2, STEEL_HI);
    // the body: outline, fill, rounded corners (the nose more), top light, bottom shade
    block(0, 0, bodyPx, widthPx, outline);
    block(1, 1, bodyPx - 2, widthPx - 2, paint);
    for (const [x, y] of [[0, 0], [0, widthPx - 1], [bodyPx - 1, 0], [bodyPx - 1, widthPx - 1],
      [bodyPx - 2, 0], [bodyPx - 2, widthPx - 1], [bodyPx - 1, 1], [bodyPx - 1, widthPx - 2],
      [bodyPx - 3, 0], [bodyPx - 3, widthPx - 1], [bodyPx - 1, 2], [bodyPx - 1, widthPx - 3]]) {
      clear(x, y);
    }
    block(2, 1, bodyPx - 6, 2, light);
    block(2, widthPx - 3, bodyPx - 4, 2, dark);
    // the nose cap (the moulded front, a shade darker) and the rear panel
    block(bodyPx - 9, 3, 7, widthPx - 6, roofShade);
    block(1, 3, 3, widthPx - 6, dark);
    // the stripe: a thin band along each side of the roof and across the rear
    block(6, 6, bodyPx - 20, 1, stripe);
    block(6, widthPx - 7, bodyPx - 20, 1, stripe);
    block(5, 6, 1, widthPx - 12, stripe);
    // side windows seen under the roof edge
    for (const y of [4, widthPx - 6]) {
      block(13, y, 12, 2, GLASS);
      block(14, y, 10, 1, GLASS_HI);
      block(34, y, 10, 2, GLASS);
      block(35, y, 8, 1, GLASS_HI);
    }
    // front panoramic window and the small rear window
    block(bodyPx - 8, 9, 5, widthPx - 18, GLASS);
    block(bodyPx - 8, 9, 5, 1, GLASS_HI);
    block(4, 11, 3, widthPx - 22, GLASS);
    // the roof light (a hinged hatch) and a small fan vent
    const vx = Math.round(bodyPx * 0.5), vy = Math.round(mid);
    block(vx - 4, vy - 5, 9, 11, '#7e848e');
    block(vx - 3, vy - 4, 7, 9, '#d9dde3');
    block(vx, vy - 4, 1, 9, '#aab0ba');
    block(vx - 3, vy - 1, 7, 1, '#aab0ba');
    block(Math.round(bodyPx * 0.22) - 2, vy - 2, 5, 5, '#8d939d');
    block(Math.round(bodyPx * 0.22) - 1, vy - 1, 3, 3, '#cfd3d9');
    // tail lamps (red), side markers (amber) and the number plate
    for (const y of [3, widthPx - 6]) block(0, y, 2, 3, TAIL);
    block(0, Math.round(mid) - 3, 1, 7, '#e8e8e2');
    for (const y of [1, widthPx - 2]) block(bodyPx - 6, y, 2, 1, AMBER);
    return canvas;
  }
  const caravan = paintCaravan({ bodyM: 3.95, drawbarM: 0.8, widM: 2.15, paint: '#ece9df',
    stripe: '#2f7d8c' });
  // ---- a roster car for scale (the garage's sprite, wheels and all) ----
  const cars = await import('/src/cars.ts');
  const seen = window.__game.renderer.pixelCarWithWheels(cars.spec(carId));
  const carCanvas = seen.c || seen;
  // ---- the sheet ----
  const sheet = document.createElement('canvas');
  sheet.width = 1000;
  sheet.height = 520;
  const ctx = sheet.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#7d8f6a';
  ctx.fillRect(0, 0, 1000, 520);
  ctx.fillStyle = '#22262d';
  ctx.font = '14px sans-serif';
  const row = (top, scale, label) => {
    ctx.fillStyle = '#10131a';
    ctx.fillText(label, 10, top + 14);
    const gap = Math.round(-1 * scale);
    const caravanW = caravan.width * scale, carW = carCanvas.width * scale;
    const x0 = 20;
    ctx.drawImage(caravan, x0, top + 24, caravanW, caravan.height * scale);
    ctx.drawImage(carCanvas, x0 + caravanW + gap, top + 24 + Math.round(
      (caravan.height - carCanvas.height) / 2 * scale), carW, carCanvas.height * scale);
    return carW + caravanW;
  };
  row(0, 2, 'game size (2 screen px a sprite px): caravan hitched to ' + carId);
  row(100, 6, 'enlarged 6x');
  // the caravan alone, big
  ctx.drawImage(caravan, 20, 380, caravan.width * 1, caravan.height * 1);
  ctx.fillStyle = '#10131a';
  ctx.fillText('1x: ' + caravan.width + ' x ' + caravan.height + ' px = '
    + (caravan.width / PPM).toFixed(2) + ' x ' + (caravan.height / PPM).toFixed(2)
    + ' m incl. 2 px margin; the car is ' + carCanvas.width + ' x ' + carCanvas.height + ' px', 130, 410);
  return sheet.toDataURL('image/png');
}, CAR);
writeFileSync(`${OUT}sheet.png`, Buffer.from(data.split(',')[1], 'base64'));
console.log('page errors:', errors.length ? errors.join(' | ') : 'none');
console.log('pictures in', OUT);
await browser.close();
server.stop();
process.exit(errors.length ? 1 : 0);
