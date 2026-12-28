// _n33trace.mjs - one frame of the night's light map, call by call: every fill / clip / draw on the
// light map's canvas is logged with its blend mode, alpha and fill, and the alpha of 5 pixels
// across the seam (the dip found by _n33lightmap.mjs) read after it.
import { startServer, launchBrowser } from '../lib/browser.mjs';
const E = process.env, LEVEL = E.LEVEL || 'dongington-national';
const W = 440, H = 746, DPR = 3;
if (E.MYPORT) process.env.CHECK_PORT = E.MYPORT;
const server = await startServer();
const browser = await launchBrowser({ args: ['--mute-audio', '--disable-gpu'] });
const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DPR, isMobile: true, hasTouch: true });
await ctx.addInitScript(() => {
  window.__log = []; window.__rec = false; window.__probe = 125;
  const P = CanvasRenderingContext2D.prototype;
  for (const name of ['fill', 'fillRect', 'clip', 'stroke', 'drawImage', 'clearRect']) {
    const orig = P[name];
    P[name] = function (...a) {
      const r = orig.apply(this, arguments);
      if (window.__rec && this.canvas.width === 334 && this.canvas.height === 564) {
        let px = null;
        try { const d = this.getImageData(window.__probe - 2, 282, 5, 1).data; px = [0, 1, 2, 3, 4].map((i) => d[i * 4 + 3]).join(','); } catch (e) { px = 'ERR'; }
        window.__log.push(`${name} op=${this.globalCompositeOperation} a=${this.globalAlpha} fs=${String(this.fillStyle).slice(0, 24)} -> ${px}`);
      }
      return r;
    };
  }
});
const page = await ctx.newPage();
await page.goto(`${server.url}/?touch=1&guide=0&rules=0&menu=1&noaudio=1&night=1`);
await page.waitForFunction(() => window.__game && window.__game.launch, null, { timeout: 120000 });
await page.waitForTimeout(1200);
await page.evaluate((lv) => { window.__game.menu.hide(); window.__game.launch(lv, 'track-rwd', { ai: 0, laps: 5 }); }, LEVEL);
await page.waitForFunction(() => window.__game.car && !window.__game.raceHeld, null, { timeout: 120000 }).catch(() => {});
await page.waitForTimeout(3000);
await page.evaluate(async () => {
  const game = window.__game, lv = game.level, lab = await import('/src/lab.ts');
  const c = lv.crossings.find((x) => x.kind === 'tunnel');
  const nr = lab.findNearestSubtrackPoint(lv.subtrack, c.ax + c.dirX * c.length / 2, c.ay + c.dirY * c.length / 2);
  Object.assign(game.car, { x: nr.x, y: nr.y, heading: nr.heading ?? 0, vx: 0, vy: 0, yawRate: 0 });
  game.car._p = null;
  game.input.update = () => ({ steer: 0, throttle: 0, brake: 1, handbrake: 1, reverse: 0, shiftUp: false, shiftDown: false });
});
await page.waitForTimeout(1500);
const log = await page.evaluate(async () => {
  window.__log = []; window.__rec = true;
  await new Promise((r) => setTimeout(r, 120));
  window.__rec = false; return window.__log.slice(0, 120);
});
console.log(log.join('\n'));
await browser.close(); server.stop();
