// dl-still.mjs - is the ground's speckle fixed to the world? The camera is put still at a row of
// places a whole number of device px apart (the car teleported, the camera settled), a picture
// taken at each, and each against the one before it shifted by that move: any pixel that differs
// is a pixel the world drew differently there. No sub-pixel resampling is involved (the shift is
// whole), so the count is the popping itself.
// node tools/scratch/dl-still.mjs <level> [--spot mud|salt|route:<m>|x,y] [--count 40] [--px 12]
//   [--w 844 --h 390] [--q "&softedge=1..."] [--axis x|y] [--zoom <ppm-held>]
//   OUT=<dir> saves the worst pair.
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

/** Page side: where to stand: the route point with most of the wanted material round it. */
function findSpot([want, wanted]) {
  const game = window.__game, field = game.level.groundField, sub = game.level.subtrack;
  if (wanted === 'rim') {
    // the rim of the biggest loose ellipse patch: where the softedge squares are
    const ellipses = (game.level.patches || []).filter((patch) => !patch.sq && !patch.bush && !patch.blend
      && !patch.surface.hard).sort((one, two) => two.w * two.h - one.w * one.h);
    const patch = ellipses[0];
    if (!patch) return { x: 0, y: 0, heading: 0, mix: { none: 1 } };
    return { x: patch.x + (patch.w / 2) * Math.cos(patch.rot || 0), y: patch.y + (patch.w / 2) * Math.sin(patch.rot || 0), heading: 0, mix: { ellipses: ellipses.length, w: patch.w, h: patch.h, surface: patch.surface.id } };
  }
  if (wanted && wanted.includes(',')) {
    const [x, y] = wanted.split(',').map(Number);
    return { x, y, heading: 0, mix: {} };
  }
  if (wanted && wanted.startsWith('route:')) {
    const dist = +wanted.slice(6), pts = sub.pts;
    let i = 0;
    while (i < pts.length - 2 && pts[i + 1].dist <= dist) i++;
    return { x: pts[i].x, y: pts[i].y, heading: pts[i].heading, mix: {} };
  }
  let best = null;
  for (let i = 0; i < sub.pts.length; i += 2) {
    const pt = sub.pts[i], mix = {};
    for (let ox = -14; ox <= 14; ox += 1) for (let oy = -7; oy <= 7; oy += 1) {
      const id = field ? field.idAt(pt.x + ox, pt.y + oy) : null;
      mix[id || 'base'] = (mix[id || 'base'] || 0) + 1;
    }
    const others = 435 - (mix[want] || 0), score = (mix[want] || 0) * others;
    if (!best || score > best.score) best = { x: pt.x, y: pt.y, heading: pt.heading, mix, score };
  }
  return best;
}

/** Page side: the row of still pictures, each compared with the last. */
function runRow([spot, count, axisX, shiftPx, settle]) {
  const game = window.__game, renderer = game.renderer, car = game.car;
  const dpr = renderer.dpr;
  const grab = () => {
    const screen = document.getElementById('c'), ground = document.getElementById('glground');
    const picture = document.createElement('canvas');
    picture.width = screen.width; picture.height = screen.height;
    const gfx = picture.getContext('2d', { willReadFrequently: true });
    if (ground) gfx.drawImage(ground, 0, 0);
    gfx.drawImage(screen, 0, 0);
    const image = gfx.getImageData(0, 0, picture.width, picture.height);
    return { data: image.data, width: picture.width, height: picture.height };
  };
  const rows = [];
  let prev = null, worst = null;
  const settleHere = (x, y) => {
    car.x = x; car.y = y; car.vx = car.vy = 0; car.heading = spot.heading;
    for (let n = 0; n < settle; n++) { car.x = x; car.y = y; car.vx = car.vy = 0; window.__rt.step(1); }
  };
  // (the fly-in and the zoom ease: settle long once, then read the scale)
  const longSettle = settle * 8;
  car.x = spot.x; car.y = spot.y;
  for (let n = 0; n < longSettle; n++) { car.x = spot.x; car.y = spot.y; car.vx = car.vy = 0; window.__rt.step(1); }
  const ppm0 = renderer.PPM;
  const metresPerPx = 1 / (ppm0 * (document.getElementById('c').width / renderer.W));
  const stepM = shiftPx * metresPerPx;
  for (let n = 0; n < count; n++) {
    settleHere(spot.x + (axisX ? n * stepM : 0), spot.y + (axisX ? 0 : n * stepM));
    const shot = grab();
    const now = { shot, camX: renderer.cam.x, camY: renderer.cam.y, ppm: renderer.PPM,
      step: renderer.tileStats.lastStep };
    if (prev) {
      const { width, height, data } = shot;
      let best = null;
      for (let dd = -3; dd <= 3; dd++) {
        const sx = axisX ? -(shiftPx + dd) : 0, sy = axisX ? 0 : -(shiftPx + dd);
        let diff = 0, total = 0;
        for (let y = 30; y < height - 30; y += 2) for (let x = 30; x < width - 30; x += 2) {
          const px = x - sx, py = y - sy;
          if (px < 0 || py < 0 || px >= width || py >= height) continue;
          const a = (y * width + x) * 4, b = (py * width + px) * 4;
          total++;
          if (Math.abs(data[a] - prev.shot.data[b]) + Math.abs(data[a + 1] - prev.shot.data[b + 1])
            + Math.abs(data[a + 2] - prev.shot.data[b + 2]) > 20) diff++;
        }
        if (!best || diff < best.diff) best = { diff, total, sx, sy, dd };
      }
      rows.push({ n, diff: best.diff, total: best.total, dd: best.dd, ppm: now.ppm, prevPpm: prev.ppm,
        step: now.step, camMove: [now.camX - prev.camX, now.camY - prev.camY], shiftPx: [best.sx, best.sy] });
      if (!worst || best.diff > worst.diff) {
        worst = { diff: best.diff, sx: best.sx, sy: best.sy, now: shot, prev: prev.shot };
      }
    }
    prev = now;
  }
  window.__worst = worst;
  return { rows, ppm0, dpr, devPerM: ppm0 * (document.getElementById('c').width / renderer.W), canvas: [prev.shot.width, prev.shot.height] };
}

/** Page side: the worst pair as data URLs. */
function worstPair() {
  const worst = window.__worst;
  if (!worst || !worst.diff) return null;
  const { width, height } = worst.now;
  const make = (fn) => {
    const canvas = document.createElement('canvas');
    canvas.width = width; canvas.height = height;
    const ctx = canvas.getContext('2d'), out = ctx.createImageData(width, height);
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) fn(out.data, (y * width + x) * 4, x, y);
    ctx.putImageData(out, 0, 0);
    return canvas.toDataURL('image/png');
  };
  const at = (x, y) => {
    const px = x - worst.sx, py = y - worst.sy;
    return px < 0 || py < 0 || px >= width || py >= height ? -1 : (py * width + px) * 4;
  };
  return {
    now: make((out, i) => { for (let c = 0; c < 4; c++) out[i + c] = worst.now.data[i + c]; }),
    prev: make((out, i, x, y) => {
      const b = at(x, y);
      for (let c = 0; c < 3; c++) out[i + c] = b < 0 ? 0 : worst.prev.data[b + c];
      out[i + 3] = 255;
    }),
    diff: make((out, i, x, y) => {
      const b = at(x, y);
      const d = b < 0 ? 0 : Math.abs(worst.now.data[i] - worst.prev.data[b])
        + Math.abs(worst.now.data[i + 1] - worst.prev.data[b + 1])
        + Math.abs(worst.now.data[i + 2] - worst.prev.data[b + 2]);
      out[i] = d > 20 ? 255 : 0; out[i + 1] = d > 20 ? 0 : worst.now.data[i + 1] >> 2;
      out[i + 2] = d > 20 ? 0 : worst.now.data[i + 2] >> 2; out[i + 3] = 255;
    }),
  };
}

const server = await startServer();
const browser = await launchBrowser({
  args: ['--disable-gpu', '--disable-accelerated-2d-canvas', '--disable-gpu-rasterization'] });
try {
  const context = await browser.newContext({ viewport: { width: W, height: H },
    deviceScaleFactor: +opt('--dsf', '3'), isMobile: true, hasTouch: true });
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
  const want = opt('--spot', 'mud');
  const spot = await page.evaluate(findSpot, [want, want]);
  console.log('spot', JSON.stringify(spot));
  const out = await page.evaluate(runRow, [spot, +opt('--count', '40'), opt('--axis', 'x') === 'x',
    +opt('--px', '12'), +opt('--settle', '70')]);
  const diffs = out.rows.map((row) => row.diff / row.total * 1e4);
  const sorted = [...diffs].sort((a, b) => a - b);
  const pct = (q) => sorted[Math.floor(q * (sorted.length - 1))].toFixed(2);
  console.log(`${level} ${W}x${H} [${query}] ${out.rows.length} moves of ${opt('--px', '12')} px, ppm ${out.ppm0.toFixed(3)}`
    + ` canvas ${out.canvas}: changed per 10k px: median ${pct(0.5)} p95 ${pct(0.95)} max ${pct(1)};`
    + ` moves with change ${diffs.filter((d) => d > 0).length}; best shift offsets ${[...new Set(out.rows.map((r) => r.dd))]};`
    + ` zooms ${[...new Set(out.rows.map((r) => r.ppm.toFixed(3)))]}; steps ${[...new Set(out.rows.map((r) => r.step))]};`
    + ` errors ${errors.length}`);
  mkdirSync(OUT, { recursive: true });
  const tag = `${level}-${W}x${H}-${opt('--tag', 'run')}`;
  const pair = await page.evaluate(worstPair);
  if (pair) for (const [name, url] of Object.entries(pair)) {
    writeFileSync(`${OUT}/${tag}-worst-${name}.png`, Buffer.from(url.split(',')[1], 'base64'));
  }
  writeFileSync(`${OUT}/${tag}-rows.json`, JSON.stringify(out.rows));
  await context.close();
} finally {
  await browser.close();
  server.stop();
}
