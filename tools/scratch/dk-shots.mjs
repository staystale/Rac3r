// dk-shots.mjs - the crest / dip boards approached at speed, at both phone sizes, and a close-up.
// node tools/scratch/dk-shots.mjs <levelId> <extra query, e.g. estonia=1> <sign index> <tag>
// Prints each picture as a line "PNG <name> <base64>" (the second PC returns stdout only).
import { startServer, launchBrowser } from '../lib/browser.mjs';
const [levelId, extra = '', indexArg = '0', tag = levelId] = process.argv.slice(2);
const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
const emit = (name, buffer) => console.log(`PNG ${name} ${buffer.toString('base64')}`);
const WANT = [75, 45, 30, 20, 12, 6];
try {
  for (const [W, H] of [[844, 390], [390, 844]]) {
    const ctx = await browser.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    page.on('pageerror', (error) => console.log('ERR', error.message));
    await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&noaudio=1&crestsign=1&${extra}`);
    await page.waitForFunction(() => window.__game && window.__game.launch, null, { timeout: 60000 });
    await page.evaluate(([lv]) => window.__game.launch(lv, 'rally-4x4', { ai: 0, laps: 1 }), [levelId]);
    await page.waitForTimeout(1500);
    await page.mouse.click(W / 2, H / 2);
    await page.waitForTimeout(800);
    const info = await page.evaluate(async (index) => {
      const game = window.__game, level = game.level, tw = await import('/src/world/tyrewall.ts');
      const signs = (level.cones || []).filter((cone) => cone.face).map((cone) => ({
        face: cone.face, dist: tw.querySubtrack(level.subtrack, cone.x, cone.y).trackDist }))
        .sort((one, two) => one.dist - two.dist);
      return { signs, pick: signs[Number(index)] };
    }, indexArg);
    console.log(W, H, JSON.stringify(info));
    if (!info.pick) { await ctx.close(); continue; }
    await page.evaluate(async ([dist, vel]) => {
      const game = window.__game, auto = await import('/src/ai/autodrive.ts');
      const tw = await import('/src/world/tyrewall.ts');
      const driver = auto.createAutoDriver(game.level.subtrack);
      game.input.update = () => {
        const drive = driver.drive(game.car), speed = Math.hypot(game.car.vx, game.car.vy);
        // (held at 100 km/h: the pace the boards are placed for)
        return { ...drive, throttle: speed < vel ? 1 : 0.35, brake: 0, reverse: 0, shiftUp: false, shiftDown: false };
      };
      const pose = tw.onTrack(game.level.subtrack, dist, 0, {});
      Object.assign(game.car, { x: pose.x, y: pose.y, heading: pose.rot, vx: vel * Math.cos(pose.rot),
        vy: vel * Math.sin(pose.rot), yawRate: 0 });
    }, [info.pick.dist - 170, 27]);
    const gapNow = () => page.evaluate(async (signDist) => {
      const tw = await import('/src/world/tyrewall.ts'), game = window.__game;
      const hit = tw.querySubtrack(game.level.subtrack, game.car.x, game.car.y);
      const sign = game.level.cones.filter((cone) => cone.face).sort((one, two) => Math.hypot(one.x - game.car.x, one.y - game.car.y) - Math.hypot(two.x - game.car.x, two.y - game.car.y))[0];
      const sx = game.renderer.toScreenX(sign.x), sy = game.renderer.toScreenY(sign.y);
      return { gap: signDist - hit.trackDist, speed: Math.hypot(game.car.vx, game.car.vy) * 3.6,
        seen: sx > 0 && sx < window.innerWidth && sy > 0 && sy < window.innerHeight, sx, sy,
        ppm: game.renderer.PPMz ? game.renderer.PPMz() : 0 };
    }, info.pick.dist);
    const done = new Set();
    let zoomed = false, firstSeen = null;
    for (let tries = 0; tries < 400; tries++) {
      const state = await gapNow();
      if (state.gap < -30) break;
      if (state.seen && firstSeen === null) {
        firstSeen = state.gap;
        console.log('sign first on screen at gap', state.gap.toFixed(1), 'm,', state.speed.toFixed(0), 'km/h, px per m', state.ppm);
      }
      const want = WANT.find((gap) => !done.has(gap) && Math.abs(state.gap - gap) < 4);
      if (want === undefined) { await page.waitForTimeout(40); continue; }
      done.add(want);
      const shot = await page.screenshot();
      emit(`${tag}-${info.pick.face}-gap${String(want).padStart(2, '0')}-${W}x${H}.png`, shot);
      console.log('shot at gap', state.gap.toFixed(1), 'm,', state.speed.toFixed(0), 'km/h');
      if (zoomed || want > 40) continue;
      const zoom = await page.evaluate(async (b64) => {
        const image = new Image();
        await new Promise((ready) => { image.onload = ready; image.src = 'data:image/png;base64,' + b64; });
        const canvas = document.createElement('canvas'); canvas.width = image.width; canvas.height = image.height;
        const dc = canvas.getContext('2d'); dc.drawImage(image, 0, 0);
        const data = dc.getImageData(0, 0, canvas.width, canvas.height).data;
        let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
        for (let y = 0; y < canvas.height; y++) for (let x = 0; x < canvas.width; x++) {
          const i = (y * canvas.width + x) * 4;
          if (Math.abs(data[i] - 242) < 12 && Math.abs(data[i + 1] - 194) < 12 && data[i + 2] < 60) {
            x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
          }
        }
        if (x1 < 0) return null;
        const pad = 14, sx = Math.max(0, x0 - pad), sy = Math.max(0, y0 - pad);
        const sw = Math.min(canvas.width - sx, x1 - x0 + 2 * pad), sh = Math.min(canvas.height - sy, y1 - y0 + 2 * pad);
        const out = document.createElement('canvas'), k = 8;
        out.width = sw * k; out.height = sh * k;
        const oc = out.getContext('2d'); oc.imageSmoothingEnabled = false;
        oc.drawImage(canvas, sx, sy, sw, sh, 0, 0, sw * k, sh * k);
        return { box: [x0, y0, x1, y1], url: out.toDataURL('image/png') };
      }, shot.toString('base64'));
      if (zoom) {
        zoomed = true;
        console.log('yellow box', JSON.stringify(zoom.box));
        emit(`${tag}-${info.pick.face}-closeup-${W}x${H}.png`, Buffer.from(zoom.url.split(',')[1], 'base64'));
      }
    }
    await ctx.close();
  }
} finally { await browser.close(); server.stop?.(); }
