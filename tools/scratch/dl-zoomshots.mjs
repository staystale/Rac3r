// dl-zoomshots.mjs - the same world spot at several camera zooms (the camera still, the zoom
// pinned by renderer.debugZoom), as pictures, to see whether the speckle looks the same at each.
// node tools/scratch/dl-zoomshots.mjs <level> [--spot mud|x,y] [--zooms 1,0.6,0.45,0.354,0.3]
//   [--w 844 --h 390] [--q "&softedge=1..."] [--tag name]   OUT=<dir>
import { writeFileSync, mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
import { installDeterminism, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';

const opt = (name, fallback) => {
  const at = process.argv.indexOf(name);
  return at > 0 ? process.argv[at + 1] : fallback;
};
const level = process.argv[2] || 'dakar-1';
const W = +opt('--w', '844'), H = +opt('--h', '390');
const query = opt('--q', '&softedge=1&dakar=1&dakar456=1&saltwear=1');
const OUT = process.env.OUT || 'dl-out';

/** Page side: a spot of the wanted ground on the route (or the x,y given). */
function findSpot(wanted) {
  const game = window.__game, field = game.level.groundField, sub = game.level.subtrack;
  if (wanted.includes(',')) {
    const [x, y] = wanted.split(',').map(Number);
    return { x, y, heading: 0 };
  }
  let best = null;
  for (let i = 0; i < sub.pts.length; i += 2) {
    const pt = sub.pts[i];
    let count = 0, others = 0;
    for (let ox = -14; ox <= 14; ox += 1) for (let oy = -7; oy <= 7; oy += 1) {
      if ((field ? field.idAt(pt.x + ox, pt.y + oy) : null) === wanted) count++; else others++;
    }
    if (!best || count * others > best.score) best = { x: pt.x, y: pt.y, heading: pt.heading, score: count * others };
  }
  return best;
}

/** Page side: pin the zoom, settle, return the picture. */
function shoot([spot, zoom, settle]) {
  const game = window.__game, renderer = game.renderer, car = game.car;
  renderer.debugZoom(zoom);
  for (let n = 0; n < settle; n++) {
    car.x = spot.x; car.y = spot.y; car.vx = car.vy = 0; car.heading = spot.heading;
    window.__rt.step(1);
  }
  const screen = document.getElementById('c'), ground = document.getElementById('glground');
  const picture = document.createElement('canvas');
  picture.width = screen.width; picture.height = screen.height;
  const gfx = picture.getContext('2d');
  if (ground) gfx.drawImage(ground, 0, 0);
  gfx.drawImage(screen, 0, 0);
  // the speckle as numbers over the world window round the spot (+-6 x +-3 m): the share of dark and
  // light pixels and the changes between neighbours a metre, so a look that depends on the zoom shows
  const scale = screen.width / renderer.W, pxPerM = renderer.PPM * scale;
  const data = gfx.getImageData(0, 0, picture.width, picture.height).data;
  const x0 = Math.round(picture.width / 2 - 6 * pxPerM), x1 = Math.round(picture.width / 2 + 6 * pxPerM);
  const y0 = Math.round(picture.height / 2 - 3 * pxPerM), y1 = Math.round(picture.height / 2 + 3 * pxPerM);
  let dark = 0, light = 0, total = 0, edges = 0, sum = 0;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const i = (y * picture.width + x) * 4, lum = (data[i] + data[i + 1] + data[i + 2]) / 3;
    total++; sum += lum;
    if (lum < 95) dark++; else if (lum > 190) light++;
    const j = i + 4;
    if (Math.abs(data[j] - data[i]) + Math.abs(data[j + 1] - data[i + 1]) + Math.abs(data[j + 2] - data[i + 2]) > 30) edges++;
  }
  const stats = { dark: dark / total * 100, light: light / total * 100, mean: sum / total,
    edgesPerM: edges / ((x1 - x0) * (y1 - y0)) * pxPerM };
  return { stats, png: picture.toDataURL('image/png'), ppm: renderer.PPM, step: renderer.tileStats.lastStep,
    scale: screen.width / renderer.W, cam: [renderer.cam.x, renderer.cam.y] };
}

const server = await startServer();
const browser = await launchBrowser({
  args: ['--disable-gpu', '--disable-accelerated-2d-canvas', '--disable-gpu-rasterization'] });
try {
  const context = await browser.newContext({ viewport: { width: W, height: H },
    deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(String(err)));
  await page.addInitScript(installDeterminism);
  await gotoGame(page, `${server.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&level=${level}`
    + `&skip=world,car,hud${query}`, 'window.__rt');
  await page.waitForTimeout(SETTLE_MS);
  await page.evaluate(() => window.__rt.step(10));
  await page.evaluate(launchLevel, [level, { ai: 0 }]);
  await page.waitForTimeout(SETTLE_MS);
  const spot = await page.evaluate(findSpot, opt('--spot', 'mud'));
  console.log('spot', JSON.stringify(spot));
  mkdirSync(OUT, { recursive: true });
  for (const zoom of opt('--zooms', '1,0.6,0.45,0.354,0.3').split(',').map(Number)) {
    const shot = await page.evaluate(shoot, [spot, zoom, +opt('--settle', '300')]);
    console.log(`zoom ${zoom}: stats ${JSON.stringify(shot.stats, (k, v) => typeof v === 'number' ? +v.toFixed(2) : v)} ppm ${shot.ppm.toFixed(2)} step ${shot.step} scale ${shot.scale}`);
    if (!process.argv.includes('--nopng')) writeFileSync(`${OUT}/${level}-${W}x${H}-${opt('--tag', 'zoom')}-z${zoom}.png`,
      Buffer.from(shot.png.split(',')[1], 'base64'));
  }
  console.log('errors', errors.length);
  await context.close();
} finally {
  await browser.close();
  server.stop();
}
