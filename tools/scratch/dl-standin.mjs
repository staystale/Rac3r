// dl-standin.mjs - how often does the ground show a stand-in (tiles not painted yet: the flat level
// overview, or bare base ground) while driving fast, and what pops when the real tile arrives?
// Real clock, CPU throttled (CPU=4 default), the car moved along the route at SPEED m/s by the
// tool each frame. Per run: frames, frames with a stand-in, tiles painted, ms a tile.
// node tools/scratch/dl-standin.mjs <level> [--speed 40] [--from 200] [--frames 600] [--w 844 --h 390]
//   [--q "&softedge=1..."] [--shots 3]  (--shots: pictures of the first stand-in frames and the
//   frame after the stand-in ended, to OUT)
import { writeFileSync, mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const opt = (name, fallback) => {
  const at = process.argv.indexOf(name);
  return at > 0 ? process.argv[at + 1] : fallback;
};
const level = process.argv[2] || 'dakar-1';
const W = +opt('--w', '844'), H = +opt('--h', '390');
const query = opt('--q', '&softedge=1&dakar=1&dakar456=1&saltwear=1');
const OUT = process.env.OUT || 'dl-out';

/** Page side: drives along the route for `frames` frames, counting stand-ins. */
function drive([frames, from, speed, shots, blocks]) {
  const game = window.__game, renderer = game.renderer, car = game.car, sub = game.level.subtrack;
  const raf = window.__rawRaf;
  const place = (dist) => {
    const pts = sub.pts;
    let i = 0;
    while (i < pts.length - 2 && pts[i + 1].dist <= dist) i++;
    const a = pts[i], b = pts[i + 1];
    const t = Math.max(0, Math.min(1, (dist - a.dist) / ((b.dist - a.dist) || 1)));
    car.x = a.x + (b.x - a.x) * t; car.y = a.y + (b.y - a.y) * t;
    car.heading = Math.atan2(b.y - a.y, b.x - a.x);
    car.vx = Math.cos(car.heading) * speed; car.vy = Math.sin(car.heading) * speed;
  };
  const grab = () => {
    const screen = document.getElementById('c'), ground = document.getElementById('glground');
    const picture = document.createElement('canvas');
    picture.width = screen.width; picture.height = screen.height;
    const gfx = picture.getContext('2d');
    if (ground) gfx.drawImage(ground, 0, 0);
    gfx.drawImage(screen, 0, 0);
    return picture.toDataURL('image/png');
  };
  // BLOCKS: each frame reduced to the mean colour of 16 px blocks; against the last frame (the camera's
  // move rounded to whole blocks, the best of +-1 block) a block that changed is an AREA that
  // appeared, vanished or changed colour (a speckle's shimmer averages out)
  const BLOCK = 16;
  const blocksOf = () => {
    const screen = document.getElementById('c'), ground = document.getElementById('glground');
    const picture = document.createElement('canvas');
    picture.width = screen.width; picture.height = screen.height;
    const gfx = picture.getContext('2d', { willReadFrequently: true });
    if (ground) gfx.drawImage(ground, 0, 0);
    gfx.drawImage(screen, 0, 0);
    const small = document.createElement('canvas');
    small.width = Math.floor(picture.width / BLOCK); small.height = Math.floor(picture.height / BLOCK);
    const sgfx = small.getContext('2d', { willReadFrequently: true });
    sgfx.imageSmoothingEnabled = true; sgfx.imageSmoothingQuality = 'high';
    sgfx.drawImage(picture, 0, 0, small.width, small.height);
    return { data: sgfx.getImageData(0, 0, small.width, small.height).data, w: small.width, h: small.height,
      scale: picture.width / renderer.W, picture };
  };
  let lastBlocks = null, lastCam = null, worstPics = null;
  const popped = [];
  const comparePops = (frame) => {
    const now = blocksOf(), cam = [renderer.cam.x, renderer.cam.y, renderer.PPM];
    if (lastBlocks && lastCam[2] === cam[2]) {
      const moveX = -(cam[0] - lastCam[0]) * cam[2] * now.scale / BLOCK, moveY = -(cam[1] - lastCam[1]) * cam[2] * now.scale / BLOCK;
      let best = null;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const shiftX = Math.round(moveX) + dx, shiftY = Math.round(moveY) + dy;
        let changed = 0, total = 0;
        for (let by = 2; by < now.h - 2; by++) for (let bx = 2; bx < now.w - 2; bx++) {
          const px = bx - shiftX, py = by - shiftY;
          if (px < 0 || py < 0 || px >= now.w || py >= now.h) continue;
          const a = (by * now.w + bx) * 4, b = (py * now.w + px) * 4;
          total++;
          if (Math.abs(now.data[a] - lastBlocks.data[b]) + Math.abs(now.data[a + 1] - lastBlocks.data[b + 1]) + Math.abs(now.data[a + 2] - lastBlocks.data[b + 2]) > 24) changed++;
        }
        if (!best || changed < best.changed) best = { changed, total };
      }
      if (best.changed > 0) popped.push({ frame, changed: best.changed, total: best.total });
      if (shots && best.changed > 8 && (!worstPics || best.changed > worstPics.changed)) {
        worstPics = { changed: best.changed, frame, prev: lastBlocks.picture.toDataURL('image/png'), now: now.picture.toDataURL('image/png') };
      }
    }
    lastBlocks = now; lastCam = cam;
  };
  return new Promise((resolve) => {
    let frame = 0, standFrames = 0, runs = 0, wasStand = false, painted0 = null, ms0 = 0;
    const pictures = [], zooms = new Set(), steps = new Set();
    const times = [];
    let last = performance.now();
    const tick = () => {
      place(from + speed * frame / 60);
      const stats = renderer.tileStats, stand = renderer.standInFrame;
      if (frame === 60) { painted0 = stats.tilesPainted; ms0 = stats.tileMs; }
      if (frame > 60 && blocks) comparePops(frame);
      if (frame > 60) {
        times.push(performance.now() - last);
        if (stand) standFrames++;
        if (stand && !wasStand) runs++;
        zooms.add(renderer.PPM.toFixed(0));
        steps.add(stats.lastStep);
        if (shots && pictures.length < shots * 2) {
          if (stand && !wasStand) pictures.push({ kind: 'stand', frame, png: grab(), cam: [renderer.cam.x, renderer.cam.y] });
          else if (!stand && wasStand) pictures.push({ kind: 'after', frame, png: grab(), cam: [renderer.cam.x, renderer.cam.y] });
        }
      }
      last = performance.now();
      wasStand = stand;
      if (++frame < frames + 60) raf(tick);
      else {
        const end = renderer.tileStats;
        times.sort((first, second) => first - second);
        resolve({ frames, standFrames, runs, tiles: end.tilesPainted - painted0,
          tileMs: end.tileMs - ms0, zooms: [...zooms], steps: [...steps],
          median: times[Math.floor(times.length / 2)], p95: times[Math.floor(times.length * 0.95)],
          pictures, popped, worstPics });
      }
    };
    raf(tick);
  });
}

const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-accelerated-2d-canvas', '--disable-gpu-rasterization'] });
try {
  const context = await browser.newContext({ viewport: { width: W, height: H },
    deviceScaleFactor: +opt('--dsf', '3'), isMobile: true, hasTouch: true });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(String(err)));
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: +(process.env.CPU || 4) });
  await page.addInitScript(() => { window.__rawRaf = window.requestAnimationFrame.bind(window); });
  await gotoGame(page, `${server.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&level=${level}`
    + `&skip=${opt('--skip', 'world,car,hud')}${query}`);
  await page.waitForTimeout(1500);
  await page.evaluate((id) => window.__game.launch(id, 'hatch-rwd', { ai: 0 }), level);
  await page.waitForTimeout(4000);
  const out = await page.evaluate(drive, [+opt('--frames', '600'), +opt('--from', '200'),
    +opt('--speed', '40'), +opt('--shots', '0'), process.argv.includes('--blocks')]);
  const { pictures, popped, worstPics, ...numbers } = out;
  mkdirSync(OUT, { recursive: true });
  if (worstPics) for (const kind of ['prev', 'now']) writeFileSync(`${OUT}/${level}-${W}x${H}-${opt('--tag', 'run')}-blockpop-${kind}-f${worstPics.frame}.png`, Buffer.from(worstPics[kind].split(',')[1], 'base64'));
  if (popped.length) console.log(`block pops: ${popped.length} frames of ${out.frames}; worst ${JSON.stringify(popped.reduce((a, b) => (b.changed > a.changed ? b : a)))}; first ${JSON.stringify(popped.slice(0, 8))}`);
  console.log(`${level} ${W}x${H} [${query}] speed ${opt('--speed', '40')} m/s CPU x${process.env.CPU || 4}:`,
    JSON.stringify(numbers), 'errors', errors.length);
  mkdirSync(OUT, { recursive: true });
  pictures.forEach((pic, index) => {
    writeFileSync(`${OUT}/${level}-${W}x${H}-${opt('--tag', 'run')}-${index}-${pic.kind}-f${pic.frame}.png`,
      Buffer.from(pic.png.split(',')[1], 'base64'));
  });
  await context.close();
} finally {
  await browser.close();
  server.stop();
}
