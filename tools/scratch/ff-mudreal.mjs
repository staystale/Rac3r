// ff-mudreal.mjs - a zoom sweep on Dakar's mud with the REAL clock (the tile budget is wall-clock) and
// the CPU throttled (CPU=4): the camera still on a mud spot, a reference dark-pixel share per zoom
// (200 frames held), then the sweep 1 -> 0.3 -> 1 one zoom step a real frame; a frame whose share is
// under 0.7 of the reference at its zoom has its patches gone. Also standInFrame and the frame time.
// node tools/scratch/ff-mudreal.mjs [level] [--per 0.01] OUT=dir; RAC3R_QUERY="&mudzoom=1"
import { writeFileSync, mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame, extraQuery } from '../lib/browser.mjs';
const opt = (name, fallback) => { const at = process.argv.indexOf(name); return at > 0 ? process.argv[at + 1] : fallback; };
const level = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'dakar-1';
const W = +opt('--w', '844'), H = +opt('--h', '390'), per = +opt('--per', '0.01');
const OUT = process.env.OUT || 'ff-out';
function run([per, holdFrames]) {
  const game = window.__game, renderer = game.renderer, car = game.car, raf = window.__rawRaf;
  const field = game.level.groundField, sub = game.level.subtrack;
  let spot = null;
  for (let i = 0; i < sub.pts.length; i += 2) {
    const pt = sub.pts[i]; let count = 0, others = 0;
    for (let ox = -14; ox <= 14; ox++) for (let oy = -7; oy <= 7; oy++) {
      if (field.idAt(pt.x + ox, pt.y + oy) === 'mud') count++; else others++; }
    if (!spot || count * others > spot.score) spot = { x: pt.x, y: pt.y, heading: pt.heading, score: count * others };
  }
  const screen = document.getElementById('c'), ground = document.getElementById('glground');
  const picture = document.createElement('canvas');
  picture.width = screen.width; picture.height = screen.height;
  const gfx = picture.getContext('2d', { willReadFrequently: true });
  const darkShare = () => {
    gfx.clearRect(0, 0, picture.width, picture.height);
    if (ground) gfx.drawImage(ground, 0, 0);
    gfx.drawImage(screen, 0, 0);
    const data = gfx.getImageData(Math.round(picture.width * 0.5), Math.round(picture.height * 0.05),
      Math.round(picture.width * 0.45), Math.round(picture.height * 0.9)).data;
    let dark = 0;
    for (let i = 0; i < data.length; i += 4) if ((data[i] + data[i + 1] + data[i + 2]) / 3 < 95) dark++;
    return dark / (data.length / 4) * 100;
  };
  const pin = (zoom) => { renderer.debugZoom(zoom); car.x = spot.x; car.y = spot.y; car.vx = car.vy = 0; car.heading = spot.heading; };
  const sweepList = [];
  for (let z = 1; z >= 0.3 - 1e-9; z -= per) sweepList.push(+z.toFixed(4));
  for (let z = 0.3 + per; z <= 1 + 1e-9; z += per) sweepList.push(+z.toFixed(4));
  const reference = new Map();
  return new Promise((resolve) => {
    const uniq = [...new Set(sweepList)];
    let ui = 0, held = 0;
    const refTick = () => {
      pin(uniq[ui]);
      if (++held >= holdFrames) { reference.set(uniq[ui], darkShare()); ui++; held = 0; }
      if (ui < uniq.length) raf(refTick); else startSweep();
    };
    const startSweep = () => {
      const rows = []; let n = 0, last = performance.now(), stands = 0;
      const tick = () => {
        pin(sweepList[n]);
        const now = performance.now(), ms = now - last; last = now;
        const share = darkShare(), ref = reference.get(sweepList[n]);
        const stand = !!renderer.standInFrame; if (stand) stands++;
        rows.push({ n, zoom: sweepList[n], share, ref, ratio: share / ref, ms, stand, step: renderer.tileStats.lastStep });
        if (++n < sweepList.length) raf(tick); else resolve({ rows, stands });
      };
      raf(tick);
    };
    raf(refTick);
  });
}
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-accelerated-2d-canvas', '--disable-gpu-rasterization'] });
try {
  const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(String(err)));
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: +(process.env.CPU || 4) });
  await page.addInitScript(() => { window.__rawRaf = window.requestAnimationFrame.bind(window); });
  await gotoGame(page, `${server.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&level=${level}&skip=world,car,hud&dakar=1&dakar456=1${extraQuery()}`);
  await page.waitForTimeout(1500);
  await page.evaluate((id) => window.__game.launch(id, 'hatch-rwd', { ai: 0 }), level);
  await page.waitForTimeout(4000);
  const { rows, stands } = await page.evaluate(run, [per, 90]);
  const blank = rows.filter((r) => r.ratio < 0.7);
  const times = rows.map((r) => r.ms).sort((a, b) => a - b);
  console.log(`${level} ${W}x${H} CPU x${process.env.CPU || 4} query "${process.env.RAC3R_QUERY || ''}" frames ${rows.length} blank(<0.7 of ref) ${blank.length} stand-in ${stands} worst ratio ${Math.min(...rows.map((r) => r.ratio)).toFixed(2)} frame ms median ${times[times.length >> 1].toFixed(1)} p95 ${times[Math.floor(times.length * 0.95)].toFixed(1)}`);
  console.log('blank at', blank.map((r) => `${r.n}(z${r.zoom} s${r.step} r${r.ratio.toFixed(2)})`).join(' '));
  console.log('ratios', rows.map((r) => r.ratio.toFixed(2)).join(' '));
  console.log('errors', errors.length, errors.slice(0, 2).join(' | '));
  await context.close();
} finally { await browser.close(); server.stop(); }
process.exit(0);
