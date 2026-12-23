// _horsebox.mjs - ART SAMPLE (not in the game): a two-horse box towed on a ball, drawn in the car
// sprites' pixel style and shown as the game draws a towed body, level (0 degrees) and tipped 60
// degrees. The game's files are served patched for this run only (a horse box in the caravan's
// row, its sprite painter and its side-view profile): nothing in src/ is changed.
// node tools/scratch/_horsebox.mjs  -> tools/scratch/horsebox-shots/
import { mkdirSync, readFileSync } from 'node:fs';
import { transform } from 'esbuild';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = new URL('./horsebox-shots/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const SRC = new URL('../../src/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const CAR = process.env.CAR || 'hatch-fwd';

/** TypeScript to the JavaScript the browser runs (as serve.mjs does). */
const js = async (text) => (await transform(text, { loader: 'ts', format: 'esm' })).code;

/** The file with one piece swapped for another (it must be there). */
function swap(text, from, to) {
  if (!text.includes(from)) throw new Error('not found: ' + from.slice(0, 50));
  return text.replace(from, to);
}

const HORSE_BODY = `
function paintHorseBody(pen, bodyPx, widthPx, colours) {
  const { block, clear } = pen, mid = Math.round((widthPx - 1) / 2);
  const paint = colours.paint, outline = shade(paint, 0.40), dark = shade(paint, 0.72),
    light = shade(paint, 1.06), ridge = shade(paint, 1.12), rib = shade(paint, 0.88);
  block(0, 0, bodyPx, widthPx, outline);
  block(1, 1, bodyPx - 2, widthPx - 2, paint);
  // the nose is cut at the corners, the tail square
  for (let i = 0; i < 4; i++) for (const y of [0, widthPx - 1]) {
    for (let k = 0; k <= 3 - i; k++) clear(bodyPx - 1 - k, y === 0 ? i : widthPx - 1 - i);
  }
  // the roof: a lighter ridge down the middle, darker eaves, a rib every 7 px
  block(2, 1, bodyPx - 8, 2, dark);
  block(2, widthPx - 3, bodyPx - 8, 2, dark);
  block(3, mid - 3, bodyPx - 14, 7, light);
  block(3, mid - 1, bodyPx - 14, 3, ridge);
  for (let x = 9; x < bodyPx - 12; x += 7) block(x, 3, 1, widthPx - 6, rib);
  // the rear ramp: its hinge seam and a darker panel, the tail lamps, the plate
  block(1, 2, 4, widthPx - 4, dark);
  block(5, 2, 1, widthPx - 4, outline);
  for (const y of [2, widthPx - 5]) block(0, y, 2, 3, '#c8342a');
  block(0, mid - 3, 1, 7, '#e8e8e2');
  // the tack room at the nose (a darker cap) with its front window, and two roof vents
  block(bodyPx - 11, 3, 8, widthPx - 6, shade(paint, 0.93));
  block(bodyPx - 6, 8, 4, widthPx - 16, '#15171d');
  block(bodyPx - 6, 8, 4, 1, '#3d4658');
  for (const x of [Math.round(bodyPx * 0.3), Math.round(bodyPx * 0.58)]) {
    block(x - 3, mid - 4, 7, 9, '#7e848e');
    block(x - 2, mid - 3, 5, 7, '#d9dde3');
    block(x, mid - 3, 1, 7, '#aab0ba');
  }
  // the side stripe along each eave, and amber side markers at the front corners
  block(8, 4, bodyPx - 28, 1, colours.stripe);
  block(8, widthPx - 5, bodyPx - 28, 1, colours.stripe);
  for (const y of [1, widthPx - 2]) block(bodyPx - 8, y, 2, 1, '#e2a02c');
}
`;
const HORSE_SIDE = `function caravanSide(paint: Paint, frame: Frame, stripe: number): void {
  const { scale } = frame;
  paint(0, rowOf(frame, 1.0), frame.len, scale * 0.5, 0x4a4f58);
  paint(0, rowOf(frame, 1.0) + scale * 0.5, frame.len, 1, 0x2a2d34);
  paint(colOf(frame, 0.02), rowOf(frame, 1.75), colOf(frame, 0.96), Math.max(2, scale * 0.1),
    stripe);
  paint(0, rowOf(frame, 2.3), colOf(frame, 0.95), 1, 0xf6f4ec);
  paint(colOf(frame, 0.62), rowOf(frame, 2.2), 1, rowOf(frame, 0.55) - rowOf(frame, 2.2), 0x6d727a);
  paint(colOf(frame, 0.62) + 3, rowOf(frame, 1.3), 2, 3, 0xcbd0d6);
  paint(0, rowOf(frame, 1.35), 2, 3, 0xc8342a);
}
`;

const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];

/** A page whose game files are served with the horse box in the caravan's place. */
async function open(width, height) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 3,
    isMobile: true, hasTouch: true });
  await context.route('**/src/render/caravansprite.ts', async (route) => {
    let text = readFileSync(SRC + 'render/caravansprite.ts', 'utf8');
    text = swap(text, 'paintBody(pen, bodyPx, widthPx, { paint: spec.paint, stripe: spec.trim });',
      'paintHorseBody(pen, bodyPx, widthPx, { paint: spec.paint, stripe: spec.trim });');
    await route.fulfill({ contentType: 'text/javascript', body: await js(text + HORSE_BODY) });
  });
  await context.route('**/src/physics/towbodies.ts', async (route) => {
    let text = readFileSync(SRC + 'physics/towbodies.ts', 'utf8');
    text = swap(text, "bodyM: 3.95, drawbarM: 0.95,\n    widthM: 2.14, trackM: 1.8, massKg: 900, noseShare: 0.065, cgM: 1.15, axles: 1,\n    axleSpreadM: 0,",
      "bodyM: 3.4, drawbarM: 1.1,\n    widthM: 1.95, trackM: 1.7, massKg: 1700, noseShare: 0.07, cgM: 1.3, axles: 2,\n    axleSpreadM: 0.9,");
    text = swap(text, "drawAheadM: 0.475, paint: '#ece9df', stripe: '#2f7d8c'",
      "drawAheadM: 0.55, paint: '#e4e6e8', stripe: '#2c4f7a'");
    await route.fulfill({ contentType: 'text/javascript', body: await js(text) });
  });
  await context.route('**/src/render/cargoroll.ts', async (route) => {
    let text = readFileSync(SRC + 'render/cargoroll.ts', 'utf8');
    const start = text.indexOf('function caravanSide('), end = text.indexOf('/** A cargo trailer');
    text = text.slice(0, start) + HORSE_SIDE + '\n' + text.slice(end);
    text = swap(text, "const CARAVAN_PROFILE: CarProfile = { len: 3.95, glass: [0, 0],\n  windows: [[0.12, 0.3, 1.55, 2.1], [0.45, 0.62, 1.55, 2.1], [0.89, 0.97, 1.6, 2.15]],\n  roof: [[0, 0.45], [0.012, 2.3], [0.04, 2.5], [0.93, 2.5], [0.985, 2.3], [1, 1.2]] };",
      "const CARAVAN_PROFILE: CarProfile = { len: 3.4, glass: [0, 0],\n  windows: [[0.2, 0.34, 1.7, 2.1], [0.4, 0.54, 1.7, 2.1], [0.9, 0.96, 1.7, 2.1]],\n  roof: [[0, 0.55], [0.012, 2.15], [0.05, 2.3], [0.84, 2.3], [0.93, 2.2], [0.985, 1.9], [1, 1.1]] };");
    await route.fulfill({ contentType: 'text/javascript', body: await js(text) });
  });
  const page = await context.newPage();
  page.on('pageerror', (err) => errors.push(String(err)));
  await page.goto(`${server.url}/?touch=1&guide=0&towing=1&level=test-track&car=${CAR}`);
  await page.waitForFunction('window.__game', null, { timeout: 240000 });
  return { page, context };
}
for (const [width, height] of [[844, 390]]) {
  const { page, context } = await open(width, height);
  await page.touchscreen.tap(400, 200);
  await page.waitForTimeout(1500);
  await page.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })));
  await page.evaluate(([car]) => {
    const game = window.__game;
    game.launch('test-track', car, { ai: 0, laps: 0, tow: 'caravan-single' });
    game.input.update = () => ({ steer: 0, throttle: 0, brake: 1, handbrake: 1, reverse: 0,
      shiftUp: false, shiftDown: false });
  }, [CAR]);
  await page.waitForTimeout(9000);
  for (const [name, degrees] of [['0', 0], ['60', 60]]) {
    await page.evaluate((deg) => {
      const body = window.__game.car.trailer;
      const phi = deg * Math.PI / 180;
      const phase = deg === 0 ? 'none' : deg < 80 ? 'tipping' : deg < 120 ? 'side' : 'roof';
      Object.defineProperty(body, 'roll', { configurable: true,
        get: () => (deg ? { phase, phi, w: 0 } : null), set: () => undefined });
    }, degrees);
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${OUT}horsebox-${name}-${width}x${height}.png` });
    // (the horse box and the car's tail, enlarged: the whole picture is small at game zoom)
    await page.screenshot({ path: `${OUT}horsebox-${name}-close.png`,
      clip: { x: 235, y: 145, width: 190, height: 110 } });
    console.log('shot', name);
  }
  await context.close();
}
console.log('page errors:', errors.length ? errors.join(' | ') : 'none');
await browser.close();
server.stop();
process.exit(errors.length ? 1 : 0);
