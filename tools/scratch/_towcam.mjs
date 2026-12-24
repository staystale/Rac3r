// _towcam.mjs - THE CAMERA ON A RIG THROUGH A BEND: a hatch towing a body, and a lorry with its
// trailer, driven round the same steady bend on the test track (hands-off, constant steer and
// pace). Per frame the corners of the whole rig (cab + trailer, render/longcam.ts longRig) are put
// on the screen; the least margin any corner has to the edge, as a share of the screen's height
// (negative: a corner is off screen), and where the rig's box sits against the screen's middle.
// node tools/scratch/_towcam.mjs [tow ids ...]   (default caravan-single and car-flatbed, + a lorry)
// -> tools/scratch/towcam-shots/
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = new URL('./towcam-shots/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const BODIES = process.argv.length > 2 ? process.argv.slice(2) : ['caravan-single', 'lorry'];
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
for (const body of BODIES) {
  const lorry = body === 'lorry';
  const context = await browser.newContext({ viewport: { width: 844, height: 390 },
    deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  page.on('pageerror', (err) => errors.push(`${body}: ${err}`));
  await page.goto(`${server.url}/?touch=1&guide=0&towing=1&level=test-track`);
  await page.waitForFunction('window.__game', null, { timeout: 240000 });
  await page.touchscreen.tap(400, 200);
  await page.waitForTimeout(1500);
  await page.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })));
  await page.evaluate(async ([id, isLorry]) => {
    const game = window.__game, longcam = await import('/src/render/longcam.ts');
    game.launch('test-track', isLorry ? 'scanyah-r450' : 'hatch-fwd',
      isLorry ? { ai: 0, laps: 0 } : { ai: 0, laps: 0, tow: id });
    // a steady bend: constant steer, pace held about 12 m/s
    game.input.update = () => {
      const speed = game.car.t ? game.car.t.vLong : 0;
      return { steer: 0.3, throttle: speed < 12 ? 0.6 : 0.05, brake: 0, handbrake: 0,
        reverse: 0, shiftUp: false, shiftDown: false };
    };
    const stats = { seen: 0, rigs: 0, fastest: 0, frames: 0, minMargin: 9, sumMargin: 0, worst: null, offsets: [] };
    window.__camstats = stats;
    const sample = () => {
      const rig = longcam.longRig(game.car), view = game.renderer, W = innerWidth, H = innerHeight;
      stats.seen++;
      if (rig) stats.rigs++;
      stats.fastest = Math.max(stats.fastest, game.car.t ? game.car.t.vLong : 0);
      if (rig && game.car.t && game.car.t.vLong > 3) {
        let margin = 9, minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
        for (const [x, y] of rig) {
          const sx = view.toScreenX(x), sy = view.toScreenY(y);
          margin = Math.min(margin, Math.min(sx, W - sx, sy, H - sy) / H);
          minX = Math.min(minX, sx); maxX = Math.max(maxX, sx);
          minY = Math.min(minY, sy); maxY = Math.max(maxY, sy);
        }
        stats.frames++;
        stats.sumMargin += margin;
        if (margin < stats.minMargin) stats.minMargin = margin;
        stats.offsets.push([((minX + maxX) / 2 - W / 2) / W, ((minY + maxY) / 2 - H / 2) / H]);
      }
      requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  }, [body, lorry]);
  await page.waitForTimeout(45000);
  const out = await page.evaluate(() => {
    const stats = window.__camstats, off = stats.offsets;
    const mean = (index) => off.reduce((sum, row) => sum + row[index], 0) / Math.max(1, off.length);
    const worstX = off.reduce((big, row) => Math.max(big, Math.abs(row[0])), 0);
    const worstY = off.reduce((big, row) => Math.max(big, Math.abs(row[1])), 0);
    return { seen: stats.seen, rigs: stats.rigs, fastest: stats.fastest, frames: stats.frames, minMargin: stats.minMargin, meanMargin: stats.sumMargin
      / Math.max(1, stats.frames), meanOffX: mean(0), meanOffY: mean(1), worstX, worstY,
    zoom: window.__game.renderer.zoom };
  });
  console.log(body, JSON.stringify(out, (key, value) => (typeof value === 'number'
    ? Math.round(value * 1000) / 1000 : value)));
  await page.screenshot({ path: `${OUT}${body}-bend.png` });
  await context.close();
}
console.log('page errors:', errors.length ? errors.join(' | ') : 'none');
await browser.close();
server.stop();
process.exit(errors.length ? 1 : 0);
