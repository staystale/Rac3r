// n61-onepaint.mjs - THE FLY'S STRIPS PAINTED BY THE LEVEL'S OWN PAINTER: what a strip of a level's
// land costs when the live game's tiles, hedges, trees and hill shading paint it (no fly sheet),
// how big it is kept (art px, PNG and WebP) and how fast it is read back; and the three-way crops:
// the fly today, the kept strip, the level. The night of a strip is made two ways: painted at
// night, and the day's picture darkened as it is shown.
// node tools/scratch/n61-onepaint.mjs   env: LEVEL=thruston KIND=snow OUTDIR=dir CPU=4 STRIPS=4
import { mkdirSync, writeFileSync } from 'node:fs';
import { encodePng } from '../lib/png.mjs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const { env } = process, OUT = env.OUTDIR || 'shots/n61p', WIDE = 440, GAP = 8;
const level = env.LEVEL || 'thruston', CPU = Number(env.CPU || 1);
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser();
const context = await browser.newContext({ viewport: { width: 440, height: 746 }, isMobile: true,
  hasTouch: true, deviceScaleFactor: 3 });
const page = await context.newPage();
page.on('pageerror', (err) => console.log('page error', String(err.stack || err)));
await page.goto(`${server.url}/?touch=1&loadscreen=0&tapgate=0&level=${level}&flyhand=1&flylook=1`);
await page.waitForFunction('window.__game && window.__game.level', null, { timeout: 180000 });
if (env.KIND === 'snow') {
  await page.evaluate(() => Object.assign(window.__game.level, { snowy: true, venue: 'turini-1' }));
}
await page.waitForTimeout(6000);
const cdp = await context.newCDPSession(page);
if (CPU > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });

const costs = await page.evaluate(async (count) => {
  const game = window.__game, { renderer, daylight } = game, { flyView } = renderer;
  const { floor } = game.level, half = typeof floor === 'number' ? floor : 260;
  const [x0, x1, y0] = floor?.x1 !== undefined ? [floor.x0, floor.x1, floor.y0] : [-half, half, -half];
  const zoom = 0.15, size = flyView.size(zoom), out = [];
  const pause = () => new Promise((done) => setTimeout(done, 30));
  const read = (canvas) => canvas.getContext('2d').getImageData(0, 0, 1, 1);
  const block = Math.round(1 / (size.artPerM * size.wideM / size.widthPx));
  window.__strips = [];
  daylight.darkness = 0;
  for (let index = 0; index < count; index++) {
    const place = { x: (x0 + x1) / 2, y: y0 - 60 - size.stepM * (index + 0.5), zoom };
    const row = { place, today: 0, first: 0, all: 0, longest: 0, rounds: 0, tiles: 0 };
    let canvas = flyView.newStrip(size), began = performance.now();
    const job = flyView.startSheet(place, size.wideM * 1.2, size.highM + 8, size.artPerM);
    while (!flyView.paintSheet(job));
    flyView.paintStrip(game, place, job.pictures[0].overview, canvas);
    read(canvas);
    row.today = performance.now() - began;
    await pause();
    const tilesFrom = renderer.groundRenders;
    let still = 0, last = tilesFrom;
    for (; still < 3 && row.rounds < 400; row.rounds++) {
      daylight.darkness = 0;
      began = performance.now();
      flyView.paintStrip(game, place, null, canvas);
      read(canvas);
      const took = performance.now() - began;
      still = renderer.groundRenders === last ? still + 1 : 0;
      last = renderer.groundRenders;
      if (still) row.idle = took;
      else {
        row.all += took;
        row.longest = Math.max(row.longest, took);
      }
      if (!row.rounds) row.first = took;
      if (row.rounds % 5 === 4) await pause();
    }
    row.tiles = last - tilesFrom;
    // (kept a pixel an art pixel)
    const small = new OffscreenCanvas(canvas.width / block, canvas.height / block);
    const gfx = small.getContext('2d');
    gfx.imageSmoothingEnabled = false;
    gfx.drawImage(canvas, 0, 0, small.width, small.height);
    row.art = [small.width, small.height, block];
    for (const [name, type, quality] of [['png', 'image/png'], ['webp90', 'image/webp', 0.9],
      ['webp100', 'image/webp', 1]]) {
      began = performance.now();
      const blob = await small.convertToBlob({ type, quality });
      const made = performance.now() - began;
      began = performance.now();
      const picture = await createImageBitmap(blob);
      row[name] = { kb: Math.round(blob.size / 1024), encodeMs: Math.round(made),
        decodeMs: Math.round(performance.now() - began) };
      picture.close();
    }
    out.push(row);
    canvas = null;
    await pause();
  }
  return { out, stepM: size.stepM, highM: size.highM };
}, Number(env.STRIPS || 4));
console.log(`a strip is ${costs.stepM.toFixed(0)} m; CPU x${CPU}`);
for (const row of costs.out) console.log(JSON.stringify(row, (key, value) =>
  (typeof value === 'number' ? Math.round(value * 10) / 10 : value)));

/** In the page: today's strip, the level's own, and the level's day picture darkened, cropped. */
async function shoot({ place, dark, wide }) {
  const game = window.__game, { renderer, daylight } = game, { flyView } = renderer;
  const size = flyView.size(place.zoom);
  const crop = (canvas) => {
    const left = Math.round((canvas.width - wide) / 2), top = Math.round((canvas.height - wide) / 2);
    const { data } = canvas.getContext('2d').getImageData(left, top, wide, wide);
    let text = '';
    for (let at = 0; at < data.length; at += 8192) text += String.fromCharCode(...data.subarray(at,
      at + 8192));
    return btoa(text);
  };
  const real = async (level) => {
    const canvas = flyView.newStrip(size);
    for (let round = 0; round < 60; round++) {
      daylight.darkness = level;
      flyView.paintStrip(game, place, null, canvas);
      if (round % 10 === 9) await new Promise((done) => setTimeout(done, 0));
    }
    return canvas;
  };
  const job = flyView.startSheet(place, size.wideM * 1.2, size.highM + 8, size.artPerM);
  while (!flyView.paintSheet(job));
  const today = flyView.newStrip(size);
  daylight.darkness = dark;
  flyView.paintStrip(game, place, job.pictures[0].overview, today);
  const kept = await real(0), level = await real(dark);
  if (dark) {
    const gfx = kept.getContext('2d');
    gfx.fillStyle = `rgba(${daylight.rgb},${dark})`;
    gfx.fillRect(0, 0, kept.width, kept.height);
  }
  const out = [today, kept, level].map(crop);
  daylight.darkness = 0;
  return out;
}
for (const [light, dark] of [['day', 0], ['night', 0.85]]) {
  for (const index of [0, 2]) {
    const row = costs.out[Math.min(index, costs.out.length - 1)];
    const got = await page.evaluate(shoot, { place: row.place, dark, wide: WIDE });
    const across = WIDE * 3 + GAP * 2, all = Buffer.alloc(across * WIDE * 4, 255);
    const parts = got.map((text) => Buffer.from(text, 'base64'));
    parts.forEach((bytes, at) => {
      for (let line = 0; line < WIDE; line++) bytes.copy(all, (line * across + at * (WIDE + GAP)) * 4,
        line * WIDE * 4, (line + 1) * WIDE * 4);
    });
    let other = 0;
    for (let at = 0; at < parts[1].length; at += 4) {
      const far = Math.max(...[0, 1, 2].map((way) => Math.abs(parts[1][at + way]
        - parts[2][at + way])));
      if (far > 8) other++;
    }
    const name = `${OUT}/${level}-${index}-${light}.png`;
    writeFileSync(name, encodePng(across, WIDE, all));
    console.log(`${name}: kept strip against the level: ${(other / WIDE / WIDE * 100).toFixed(1)
    } % of the pixels over 8 of 255 apart`);
  }
}
await browser.close();
server.stop();
