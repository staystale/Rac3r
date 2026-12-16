// dk-shots.mjs - the crest / dip boards approached at ~100 km/h, at both phone sizes, and a close-up.
// node tools/scratch/dk-shots.mjs <levelId> <extra query, e.g. estonia=1> <sign index> <tag>
// Prints each picture as a line "PNG <name> <base64>" (the second PC returns stdout only).
import { startServer, launchBrowser } from '../lib/browser.mjs';
const [levelId, extra = '', indexArg = '0', tag = levelId] = process.argv.slice(2);
const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
const emit = (name, buffer) => console.log(`PNG ${name} ${buffer.toString('base64')}`);
// the gaps (m) to the board at which a picture is wanted
const GAPS = [40, 28, 15];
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
        face: cone.face, x: cone.x, y: cone.y,
        dist: tw.querySubtrack(level.subtrack, cone.x, cone.y).trackDist }))
        .sort((one, two) => one.dist - two.dist);
      return { signs: signs.map((sign) => [sign.face, Math.round(sign.dist)]), pick: signs[Number(index)] };
    }, indexArg);
    console.log(W, H, JSON.stringify(info.signs));
    if (!info.pick) { await ctx.close(); continue; }
    const hold = 27;
    await page.evaluate(async (vel) => {
      const game = window.__game, auto = await import('/src/ai/autodrive.ts');
      const driver = auto.createAutoDriver(game.level.subtrack);
      game.input.update = () => {
        const drive = driver.drive(game.car), speed = Math.hypot(game.car.vx, game.car.vy);
        // (held near 100 km/h: the pace the boards are placed for)
        return { ...drive, throttle: speed < vel ? 1 : 0, brake: speed > vel + 1.5 ? 0.3 : 0, reverse: 0,
          shiftUp: false, shiftDown: false };
      };
    }, hold);
    for (const gap of GAPS) {
      // placed ahead of the wanted gap by what the car covers while the camera settles
      const settleMs = 1300, lead = gap + hold * settleMs / 1000;
      await page.evaluate(async ([dist, vel]) => {
        const game = window.__game, tw = await import('/src/world/tyrewall.ts');
        const pose = tw.onTrack(game.level.subtrack, dist, 0, {});
        Object.assign(game.car, { x: pose.x, y: pose.y, heading: pose.rot, vx: vel * Math.cos(pose.rot),
          vy: vel * Math.sin(pose.rot), yawRate: 0 });
      }, [info.pick.dist - lead, hold]);
      await page.waitForTimeout(settleMs);
      const state = await page.evaluate(async (sign) => {
        const game = window.__game, tw = await import('/src/world/tyrewall.ts'), rd = game.renderer;
        const hit = tw.querySubtrack(game.level.subtrack, game.car.x, game.car.y);
        const sx = rd.toScreenX(sign.x), sy = rd.toScreenY(sign.y);
        return { gap: sign.dist - hit.trackDist, speed: Math.hypot(game.car.vx, game.car.vy) * 3.6, sx, sy,
          ppm: rd.toScreenX(sign.x + 1) - sx, w: window.innerWidth, h: window.innerHeight };
      }, info.pick);
      const shot = await page.screenshot();
      const seen = state.sx > 0 && state.sx < state.w && state.sy > 0 && state.sy < state.h;
      console.log(`shot wanted ${gap} m, actual gap ${state.gap.toFixed(1)} m, ${state.speed.toFixed(0)} km/h, board on screen: ${seen} at ${state.sx.toFixed(0)},${state.sy.toFixed(0)}, ${state.ppm.toFixed(1)} px/m`);
      emit(`${tag}-${info.pick.face}-gap${String(gap).padStart(2, '0')}-${W}x${H}.png`, shot);
      if (gap !== 15) continue;
      const zoom = await page.evaluate(async (b64) => {
        const image = new Image();
        await new Promise((ready) => { image.onload = ready; image.src = 'data:image/png;base64,' + b64; });
        const canvas = document.createElement('canvas'); canvas.width = image.width; canvas.height = image.height;
        const dc = canvas.getContext('2d'); dc.drawImage(image, 0, 0);
        const data = dc.getImageData(0, 0, canvas.width, canvas.height).data;
        let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
        for (let y = 0; y < canvas.height; y++) for (let x = 0; x < canvas.width; x++) {
          const i = (y * canvas.width + x) * 4;
          if (Math.abs(data[i] - 242) < 14 && Math.abs(data[i + 1] - 194) < 14 && data[i + 2] < 70) {
            x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
          }
        }
        if (x1 < 0) return null;
        const pad = 12, sx = Math.max(0, x0 - pad), sy = Math.max(0, y0 - pad);
        const sw = Math.min(canvas.width - sx, x1 - x0 + 2 * pad), sh = Math.min(canvas.height - sy, y1 - y0 + 2 * pad);
        const out = document.createElement('canvas'), k = 8;
        out.width = sw * k; out.height = sh * k;
        const oc = out.getContext('2d'); oc.imageSmoothingEnabled = false;
        oc.drawImage(canvas, sx, sy, sw, sh, 0, 0, sw * k, sh * k);
        return out.toDataURL('image/png');
      }, shot.toString('base64'));
      if (!zoom) { console.log('no yellow found'); continue; }
      emit(`${tag}-${info.pick.face}-closeup-${W}x${H}.png`, Buffer.from(zoom.split(',')[1], 'base64'));
    }
    await ctx.close();
  }
} finally { await browser.close(); server.stop?.(); }
