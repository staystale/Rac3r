// ff-mudjump.mjs - a ZOOM JUMP on a Dakar stage's mud: the zoom pinned at A, settled, then at B, and
// each of the next frames' dark (mud) pixel count against the settled picture at B (ratio).
// node tools/scratch/ff-mudjump.mjs [level] OUT=dir; RAC3R_QUERY="&mudzoom=1"
import { startServer, launchBrowser, gotoGame, extraQuery } from '../lib/browser.mjs';
import { installDeterminism, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';
const level = process.argv[2] || 'dakar-1';
const W = 844, H = 390;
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
function jumps([spot, pairs, frames]) {
  const game = window.__game, renderer = game.renderer, car = game.car;
  const screen = document.getElementById('c'), ground = document.getElementById('glground');
  const picture = document.createElement('canvas');
  picture.width = screen.width; picture.height = screen.height;
  const gfx = picture.getContext('2d', { willReadFrequently: true });
  const hold = (zoom, count) => { renderer.debugZoom(zoom);
    for (let n = 0; n < count; n++) { car.x = spot.x; car.y = spot.y; car.vx = car.vy = 0; car.heading = spot.heading; window.__rt.step(1); } };
  const dark = () => { gfx.clearRect(0, 0, picture.width, picture.height);
    if (ground) gfx.drawImage(ground, 0, 0); gfx.drawImage(screen, 0, 0);
    const data = gfx.getImageData(0, 0, picture.width, picture.height).data; let count = 0;
    for (let i = 0; i < data.length; i += 4) if ((data[i] + data[i + 1] + data[i + 2]) / 3 < 95) count++;
    return count; };
  const out = [];
  for (const [from, to] of pairs) {
    hold(from, 150);
    hold(to, 300); const settled = dark();
    hold(from, 150);
    const ratios = [];
    renderer.debugZoom(to);
    for (let n = 0; n < frames; n++) { car.x = spot.x; car.y = spot.y; car.vx = car.vy = 0; car.heading = spot.heading; window.__rt.step(1); ratios.push(dark() / settled); }
    out.push({ from, to, settled, ratios });
  }
  return out;
}
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--disable-accelerated-2d-canvas', '--disable-gpu-rasterization'] });
try {
  const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(String(err)));
  await page.addInitScript(installDeterminism);
  await gotoGame(page, `${server.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&level=${level}&skip=world,car,hud&dakar=1&dakar456=1${extraQuery()}`, 'window.__rt');
  await page.waitForTimeout(SETTLE_MS);
  await page.evaluate(() => window.__rt.step(10));
  await page.evaluate(launchLevel, [level, { ai: 0 }]);
  await page.waitForTimeout(SETTLE_MS);
  const spot = await page.evaluate(findSpot);
  const pairs = [[1, 0.6], [0.6, 0.4], [0.4, 0.3], [0.3, 0.5], [0.5, 0.8], [0.8, 1]];
  const res = await page.evaluate(jumps, [spot, pairs, 40]);
  let bad = 0;
  for (const r of res) {
    const gone = r.ratios.filter((x) => x < 0.7).length; bad += gone;
    console.log(`${r.from}->${r.to} settled ${r.settled} ratios`, r.ratios.map((x) => x.toFixed(2)).join(' '));
  }
  console.log(`query "${process.env.RAC3R_QUERY || ''}" frames under 0.7 of settled: ${bad}; errors ${errors.length}`);
  await context.close();
} finally { await browser.close(); server.stop(); }
process.exit(0);
