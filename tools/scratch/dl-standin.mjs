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
function drive([frames, from, speed, shots]) {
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
  return new Promise((resolve) => {
    let frame = 0, standFrames = 0, runs = 0, wasStand = false, painted0 = null, ms0 = 0;
    const pictures = [], zooms = new Set(), steps = new Set();
    const times = [];
    let last = performance.now();
    const tick = () => {
      place(from + speed * frame / 60);
      const stats = renderer.tileStats, stand = renderer.standInFrame;
      if (frame === 60) { painted0 = stats.tilesPainted; ms0 = stats.tileMs; }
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
          pictures });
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
    + `&skip=car,hud${query}`);
  await page.waitForTimeout(1500);
  await page.evaluate((id) => window.__game.launch(id, 'hatch-rwd', { ai: 0 }), level);
  await page.waitForTimeout(4000);
  const out = await page.evaluate(drive, [+opt('--frames', '600'), +opt('--from', '200'),
    +opt('--speed', '40'), +opt('--shots', '0')]);
  const { pictures, ...numbers } = out;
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
