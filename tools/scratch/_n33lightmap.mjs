// _n33lightmap.mjs - reads the night's light map itself (every 2D canvas is recorded as it is made;
// the light map is the one that is mostly dark-alpha) in the picture-tool's place, and prints its
// alpha along rows, so a seam along a tunnel wall can be read as numbers.
// LEVEL=dongington-national W=440 H=746 DPR=3 NOGL=1 GPU=1 MYPORT=8233 node tools/scratch/_n33lightmap.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';
const E = process.env, LEVEL = E.LEVEL || 'dongington-national';
const W = +(E.W || 440), H = +(E.H || 746), DPR = +(E.DPR || 3);
if (E.MYPORT) process.env.CHECK_PORT = E.MYPORT;
const server = await startServer();
const browser = await launchBrowser({ args: ['--mute-audio', '--disable-gpu'] });
const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DPR, isMobile: true, hasTouch: true });
await ctx.addInitScript(() => {
  window.__cvs = [];
  const orig = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (kind, ...rest) {
    const c = orig.call(this, kind, ...rest);
    if (kind === '2d' && c && !window.__cvs.includes(this)) window.__cvs.push(this);
    return c; };
});
const page = await ctx.newPage();
await page.goto(`${server.url}/?touch=1&guide=0&rules=0&menu=1&noaudio=1&night=1`);
await page.waitForFunction(() => window.__game && window.__game.launch, null, { timeout: 120000 });
await page.waitForTimeout(1200);
await page.evaluate((lv) => { window.__game.menu.hide(); window.__game.launch(lv, 'track-rwd', { ai: 0, laps: 5 }); }, LEVEL);
await page.waitForFunction(() => window.__game.car && !window.__game.raceHeld, null, { timeout: 120000 }).catch(() => {});
await page.waitForTimeout(3000);
const pose = await page.evaluate(async () => {
  const game = window.__game, lv = game.level, lab = await import('/src/lab.ts');
  const c = lv.crossings.find((x) => x.kind === 'tunnel');
  const nr = lab.findNearestSubtrackPoint(lv.subtrack, c.ax + c.dirX * c.length / 2, c.ay + c.dirY * c.length / 2);
  Object.assign(game.car, { x: nr.x, y: nr.y, heading: nr.heading ?? 0, vx: 0, vy: 0, yawRate: 0 });
  game.car._p = null;
  game.input.update = () => ({ steer: 0, throttle: 0, brake: 1, handbrake: 1, reverse: 0, shiftUp: false, shiftDown: false });
  return nr;
});
await page.waitForTimeout(1500);
const out = await page.evaluate(() => window.__cvs.map((cv) => {
  if (!cv.width || !cv.height) return null;
  const x = cv.getContext('2d');
  let d; try { d = x.getImageData(0, Math.floor(cv.height / 2), cv.width, 1).data; } catch (e) { return { w: cv.width, h: cv.height, err: String(e) }; }
  let dark = 0; const a = [];
  for (let i = 0; i < cv.width; i++) { a.push(d[i * 4 + 3]); if (d[i * 4 + 3] > 80) dark++; }
  return { w: cv.width, h: cv.height, darkShare: +(dark / cv.width).toFixed(2), row: a };
}));
for (const o of out.filter(Boolean)) {
  console.log('canvas', o.w, 'x', o.h, 'darkShare', o.darkShare, o.err || '');
  if (o.row && o.darkShare > 0.6) {
    const r = o.row, odd = [];
    r.forEach((v, i) => { if (i && i < r.length - 1 && Math.abs(v - r[i - 1]) > 2 && Math.abs(v - r[i + 1]) > 2) odd.push(i + ':' + r[i - 1] + '>' + v + '>' + r[i + 1]); });
    console.log('  row alpha min', Math.min(...r), 'max', Math.max(...r), 'odd pixels', odd.slice(0, 40).join(' '));
    console.log('  row', r.join(' '));
  }
}
await browser.close(); server.stop();
