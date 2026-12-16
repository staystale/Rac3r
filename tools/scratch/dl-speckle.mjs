// dl-speckle.mjs - does the ground's speckle (the ground field's mud / salt, the blend squares) pop
// as the camera moves? The real game at a phone size, deterministic (fake clock), the demo driver
// at speed, only the ground drawn. Each frame the finished picture (GPU ground + screen canvas) is
// read; against the previous frame (the camera's move in device px, rounded) every overlapping
// pixel is compared, so a pixel that shows another colour than it did one frame ago, with the
// same zoom and tile step, is a pixel that CHANGED in the world, not one that moved with it.
// node tools/scratch/dl-speckle.mjs <level> [--frames 300] [--warm 120] [--w 844 --h 390] [--q "&softedge=1"]
//   OUT=<dir> saves the worst pair (frame, previous, diff) as PNGs.
import { writeFileSync, mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { installDeterminism, launchLevel, installDriver, SETTLE_MS } from '../lib/determinism.mjs';
import { gotoGame } from '../lib/browser.mjs';

const opt = (name, fallback) => {
  const at = process.argv.indexOf(name);
  return at > 0 ? process.argv[at + 1] : fallback;
};
const level = process.argv[2] || 'dakar-1';
const W = +opt('--w', '844'), H = +opt('--h', '390');
const query = opt('--q', '&softedge=1&dakar=1&dakar456=1&saltwear=1');
const OUT = process.env.OUT || 'dl-out';

/** Page side: steps frames, compares each with the one before. */
async function measure([frames, keep, from, speed, warm]) {
  const game = window.__game, renderer = game.renderer;
  const screen = document.getElementById('c'), ground = document.getElementById('glground');
  const picture = document.createElement('canvas');
  picture.width = screen.width; picture.height = screen.height;
  const gfx = picture.getContext('2d', { willReadFrequently: true });
  const blockPx = Math.max(2, Math.round(1.3 * Math.min(2, devicePixelRatio)));
  const rows = [];
  let prev = null;
  const grab = () => {
    gfx.clearRect(0, 0, picture.width, picture.height);
    if (ground) gfx.drawImage(ground, 0, 0);
    gfx.drawImage(screen, 0, 0);
    return gfx.getImageData(0, 0, picture.width, picture.height);
  };
  const sub = game.level.subtrack, car = game.car;
  const place = (dist) => {
    const pts = sub.pts;
    let i = 0;
    while (i < pts.length - 2 && pts[i + 1].dist <= dist) i++;
    const a = pts[i], b = pts[i + 1], t = Math.max(0, Math.min(1, (dist - a.dist) / ((b.dist - a.dist) || 1)));
    car.x = a.x + (b.x - a.x) * t; car.y = a.y + (b.y - a.y) * t;
    car.heading = Math.atan2(b.y - a.y, b.x - a.x);
    car.vx = Math.cos(car.heading) * speed; car.vy = Math.sin(car.heading) * speed;
  };
  for (let frame = -warm; frame < frames; frame++) {
    if (speed) place(from + speed * frame / 60);
    window.__rt.step(1);
    if (frame < 0) continue;
    const image = grab(), pixels = image.data;
    const devPerMetre = renderer.PPM * (screen.width / renderer.W);
    const now = { x: renderer.cam.x, y: renderer.cam.y, ppm: renderer.PPM, step: renderer.tileStats.lastStep,
      pixels, devPerMetre };
    if (prev && prev.ppm === now.ppm && prev.step === now.step) {
      const width = picture.width, height = picture.height;
      // the move of the world on screen, device px; try the rounded move and its neighbours
      const moveX = -(now.x - prev.x) * devPerMetre, moveY = -(now.y - prev.y) * devPerMetre;
      let best = null;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const shiftX = Math.round(moveX) + dx, shiftY = Math.round(moveY) + dy;
        let diff = 0, total = 0;
        for (let y = 40; y < height - 40; y += 3) for (let x = 40; x < width - 40; x += 3) {
          const px = x - shiftX, py = y - shiftY;
          if (px < 0 || py < 0 || px >= width || py >= height) continue;
          const a = (y * width + x) * 4, b = (py * width + px) * 4;
          total++;
          if (Math.abs(pixels[a] - prev.pixels[b]) + Math.abs(pixels[a + 1] - prev.pixels[b + 1])
            + Math.abs(pixels[a + 2] - prev.pixels[b + 2]) > 30) diff++;
        }
        if (!best || diff < best.diff) best = { diff, total, shiftX, shiftY };
      }
      // POPS: a pixel with no match within 2 device px of where the move puts it (a sub-pixel
      // slide of the same picture matches; a speckle that appeared or vanished does not)
      let pops = 0, popTotal = 0;
      for (let y = 40; y < height - 40; y += 3) for (let x = 40; x < width - 40; x += 3) {
        const a = (y * width + x) * 4;
        let found = false;
        for (let oy = -2; oy <= 2 && !found; oy++) for (let ox = -2; ox <= 2 && !found; ox++) {
          const px = x - best.shiftX + ox, py = y - best.shiftY + oy;
          if (px < 0 || py < 0 || px >= width || py >= height) { found = true; break; }
          const b = (py * width + px) * 4;
          if (Math.abs(pixels[a] - prev.pixels[b]) + Math.abs(pixels[a + 1] - prev.pixels[b + 1])
            + Math.abs(pixels[a + 2] - prev.pixels[b + 2]) <= 30) found = true;
        }
        popTotal++;
        if (!found) pops++;
      }
      best.strict = best.diff; best.diff = pops; best.total = popTotal;
      rows.push({ frame, strict: best.strict, diff: best.diff, total: best.total, kph: Math.hypot(game.car.vx, game.car.vy) * 3.6,
        shift: [best.shiftX, best.shiftY], x: game.car.x, y: game.car.y });
      if (keep && (!window.__worst || best.diff > window.__worst.diff)) {
        window.__worst = { diff: best.diff, frame, shiftX: best.shiftX, shiftY: best.shiftY,
          now: new Uint8ClampedArray(pixels), prev: new Uint8ClampedArray(prev.pixels), width, height };
      }
    }
    prev = now;
  }
  return rows;
}

/** Page side: the worst pair as three data URLs (frame, previous frame shifted, diff). */
function worstPair() {
  const worst = window.__worst;
  if (!worst) return null;
  const { width, height, shiftX, shiftY } = worst;
  const make = (fn) => {
    const canvas = document.createElement('canvas');
    canvas.width = width; canvas.height = height;
    const ctx = canvas.getContext('2d'), out = ctx.createImageData(width, height);
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) fn(out.data, (y * width + x) * 4, x, y);
    ctx.putImageData(out, 0, 0);
    return canvas.toDataURL('image/png');
  };
  const at = (x, y) => {
    const px = x - shiftX, py = y - shiftY;
    return px < 0 || py < 0 || px >= width || py >= height ? -1 : (py * width + px) * 4;
  };
  return {
    now: make((out, i) => { for (let c = 0; c < 4; c++) out[i + c] = worst.now[i + c]; }),
    prev: make((out, i, x, y) => {
      const b = at(x, y);
      for (let c = 0; c < 4; c++) out[i + c] = b < 0 ? 0 : worst.prev[b + c];
      out[i + 3] = 255;
    }),
    // (the same tolerant test as the count: red where nothing within 2 px of the move matches)
    diff: make((out, i, x, y) => {
      let found = false;
      for (let oy = -2; oy <= 2 && !found; oy++) for (let ox = -2; ox <= 2 && !found; ox++) {
        const px = x - shiftX + ox, py = y - shiftY + oy;
        if (px < 0 || py < 0 || px >= width || py >= height) { found = true; break; }
        const b = (py * width + px) * 4;
        if (Math.abs(worst.now[i] - worst.prev[b]) + Math.abs(worst.now[i + 1] - worst.prev[b + 1])
          + Math.abs(worst.now[i + 2] - worst.prev[b + 2]) <= 30) found = true;
      }
      out[i] = found ? 0 : 255; out[i + 1] = found ? worst.now[i + 1] >> 2 : 0;
      out[i + 2] = found ? worst.now[i + 2] >> 2 : 0; out[i + 3] = 255;
    }),
  };
}

const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--disable-accelerated-2d-canvas', '--disable-gpu-rasterization'] });
try {
  const dsf = +opt('--dsf', '3');
  const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: dsf,
    isMobile: true, hasTouch: true });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(String(err)));
  await page.addInitScript(installDeterminism);
  await gotoGame(page, `${server.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&level=${level}&skip=world,car,hud${query}`, 'window.__rt');
  await page.waitForTimeout(SETTLE_MS);
  await page.evaluate(() => { window.__game.input && 0; window.__rt.step(10); });
  await page.evaluate(launchLevel, [level, { ai: 0 }]);
  await page.waitForTimeout(SETTLE_MS);
  await page.evaluate(installDriver);
  const rows = await page.evaluate(measure, [+opt('--frames', '300'), true, +opt('--from', '200'), +opt('--speed', '20'), +opt('--warm', '30')]);
  const diffs = rows.map((row) => row.diff / row.total * 1e4).sort((a, b) => a - b);
  const pct = (q) => diffs[Math.floor(q * (diffs.length - 1))].toFixed(1);
  console.log(`${level} ${W}x${H} [${query}] frames ${rows.length}: changed px per 10k: median ${pct(0.5)} p95 ${pct(0.95)} max ${pct(1)}; speed ${rows[0]?.kph.toFixed(0)}-${rows.at(-1)?.kph.toFixed(0)} kph; errors ${errors.length}`);
  const worst = rows.reduce((a, b) => (b.diff / b.total > a.diff / a.total ? b : a));
  console.log('worst', JSON.stringify(worst));
  mkdirSync(OUT, { recursive: true });
  const pair = await page.evaluate(worstPair);
  if (pair) for (const [name, url] of Object.entries(pair)) {
    writeFileSync(`${OUT}/${level}-${W}x${H}-worst-${name}.png`, Buffer.from(url.split(',')[1], 'base64'));
  }
  writeFileSync(`${OUT}/${level}-${W}x${H}-rows.json`, JSON.stringify(rows));
  await context.close();
} finally {
  await browser.close();
  server.stop();
}
