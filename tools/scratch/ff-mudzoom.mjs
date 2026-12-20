// ff-mudzoom.mjs - a scripted zoom sweep on a Dakar stage (the camera still on a mud spot, the zoom
// pinned frame by frame down to 0.3 and back), each frame measured: the share of dark (mud) pixels
// in a window clear of the car. A frame whose share falls under half the sweep's median has its
// patches gone. node tools/scratch/ff-mudzoom.mjs [level] [--per 0.01] [--png n] OUT=<dir>
//   RAC3R_QUERY="&mudzoom=1" for the switch on
import { writeFileSync, mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame, extraQuery } from '../lib/browser.mjs';
import { installDeterminism, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';

const opt = (name, fallback) => {
  const at = process.argv.indexOf(name);
  return at > 0 ? process.argv[at + 1] : fallback;
};
const level = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'dakar-1';
const W = +opt('--w', '844'), H = +opt('--h', '390');
const OUT = process.env.OUT || 'ff-out';
const per = +opt('--per', '0.01');

function findSpot() {
  const game = window.__game, field = game.level.groundField, sub = game.level.subtrack;
  let best = null;
  for (let i = 0; i < sub.pts.length; i += 2) {
    const pt = sub.pts[i];
    let count = 0, others = 0;
    for (let ox = -14; ox <= 14; ox += 1) for (let oy = -7; oy <= 7; oy += 1) {
      if (field.idAt(pt.x + ox, pt.y + oy) === 'mud') count++; else others++;
    }
    if (!best || count * others > best.score) best = { x: pt.x, y: pt.y, heading: pt.heading, score: count * others };
  }
  return best;
}

function sweep([spot, zooms, pngAt]) {
  const game = window.__game, renderer = game.renderer, car = game.car;
  const screen = document.getElementById('c'), ground = document.getElementById('glground');
  const picture = document.createElement('canvas');
  picture.width = screen.width; picture.height = screen.height;
  const gfx = picture.getContext('2d', { willReadFrequently: true });
  const rows = [], pngs = {};
  zooms.forEach((zoom, n) => {
    renderer.debugZoom(zoom);
    car.x = spot.x; car.y = spot.y; car.vx = car.vy = 0; car.heading = spot.heading;
    window.__rt.step(1);
    gfx.clearRect(0, 0, picture.width, picture.height);
    if (ground) gfx.drawImage(ground, 0, 0);
    gfx.drawImage(screen, 0, 0);
    const x0 = Math.round(picture.width * 0.5), x1 = Math.round(picture.width * 0.95);
    const y0 = Math.round(picture.height * 0.05), y1 = Math.round(picture.height * 0.95);
    const data = gfx.getImageData(x0, y0, x1 - x0, y1 - y0).data;
    let dark = 0, total = 0;
    for (let i = 0; i < data.length; i += 4) { total++; if ((data[i] + data[i + 1] + data[i + 2]) / 3 < 95) dark++; }
    rows.push({ n, zoom, dark: dark / total * 100, step: renderer.tileStats?.lastStep });
    if (pngAt.includes(n)) pngs[n] = picture.toDataURL('image/png');
  });
  return { rows, pngs };
}

const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--disable-accelerated-2d-canvas', '--disable-gpu-rasterization'] });
try {
  const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(String(err)));
  await page.addInitScript(installDeterminism);
  await gotoGame(page, `${server.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&level=${level}`
    + `&skip=world,car,hud&dakar=1&dakar456=1${extraQuery()}`, 'window.__rt');
  await page.waitForTimeout(SETTLE_MS);
  await page.evaluate(() => window.__rt.step(10));
  await page.evaluate(launchLevel, [level, { ai: 0 }]);
  await page.waitForTimeout(SETTLE_MS);
  const spot = await page.evaluate(findSpot);
  const zooms = [];
  for (let z = 1; z >= 0.3 - 1e-9; z -= per) zooms.push(+z.toFixed(4));
  for (let z = 0.3 + per; z <= 1 + 1e-9; z += per) zooms.push(+z.toFixed(4));
  // settle at zoom 1 first
  await page.evaluate(([s]) => { const g = window.__game; g.renderer.debugZoom(1); for (let n = 0; n < 200; n++) { g.car.x = s.x; g.car.y = s.y; g.car.vx = g.car.vy = 0; g.car.heading = s.heading; window.__rt.step(1); } }, [spot]);
  const { rows, pngs } = await page.evaluate(sweep, [spot, zooms, opt('--png', '').split(',').filter(Boolean).map(Number)]);
  const sorted = rows.map((r) => r.dark).sort((a, b) => a - b), median = sorted[sorted.length >> 1];
  const blank = rows.filter((r) => r.dark < median * 0.5);
  console.log(`${level} ${W}x${H} query "${process.env.RAC3R_QUERY || ''}" frames ${rows.length} median dark ${median.toFixed(1)} % blank ${blank.length} min ${Math.min(...rows.map(r => r.dark)).toFixed(1)}`);
  console.log('blank at', blank.map((r) => `${r.n}(z${r.zoom} s${r.step})`).join(' '));
  console.log('steps', [...new Set(rows.map((r) => r.step))].join(','));
  console.log('dark%', rows.map((r) => r.dark.toFixed(0)).join(' '));
  console.log('errors', errors.length, errors.slice(0, 2).join(' | '));
  mkdirSync(OUT, { recursive: true });
  for (const [n, url] of Object.entries(pngs)) writeFileSync(`${OUT}/ff-${level}-${n}.png`, Buffer.from(url.split(',')[1], 'base64'));
  await context.close();
} finally {
  await browser.close();
  server.stop();
}
process.exit(0);
