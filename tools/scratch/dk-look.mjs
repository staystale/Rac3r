// dk-look.mjs - how far ahead of the car is on screen at 100 km/h, heading each of the four ways
// (the camera is north-up: the screen's short side limits it). node tools/scratch/dk-look.mjs <level> <query>
import { startServer, launchBrowser } from '../lib/browser.mjs';
const [levelId = 'estonia', extra = 'estonia=1'] = process.argv.slice(2);
const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
try {
  for (const [W, H] of [[844, 390], [390, 844]]) {
    const ctx = await browser.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&noaudio=1&${extra}`);
    await page.waitForFunction(() => window.__game && window.__game.launch, null, { timeout: 60000 });
    await page.evaluate(([lv]) => window.__game.launch(lv, 'rally-4x4', { ai: 0, laps: 1 }), [levelId]);
    await page.waitForTimeout(1500);
    await page.mouse.click(W / 2, H / 2);
    const out = [];
    for (const deg of [0, 90, 180, 270]) {
      await page.evaluate((angle) => {
        const game = window.__game, rad = angle * Math.PI / 180, vel = 100 / 3.6;
        game.input.update = () => ({ steer: 0, throttle: 0, brake: 0, handbrake: 0, reverse: 0, shiftUp: false, shiftDown: false });
        game.car.vx = vel * Math.cos(rad); game.car.vy = vel * Math.sin(rad); game.car.heading = rad;
        window.__hold = setInterval(() => { game.car.vx = vel * Math.cos(rad); game.car.vy = vel * Math.sin(rad); game.car.heading = rad; }, 10);
      }, deg);
      await page.waitForTimeout(2500);
      out.push(await page.evaluate((angle) => {
        const game = window.__game, rd = game.renderer, rad = angle * Math.PI / 180;
        let far = 0, near = 0;
        for (let d = 0; d <= 150; d += 0.5) {
          const sx = rd.toScreenX(game.car.x + Math.cos(rad) * d), sy = rd.toScreenY(game.car.y + Math.sin(rad) * d);
          if (sx >= 0 && sx <= window.innerWidth && sy >= 0 && sy <= window.innerHeight) far = d;
        }
        const ppm = rd.toScreenX(game.car.x + 1) - rd.toScreenX(game.car.x);
        clearInterval(window.__hold);
        return `heading ${angle}: ${far.toFixed(0)} m of road ahead on screen (${ppm.toFixed(1)} px/m, car at ${rd.toScreenX(game.car.x).toFixed(0)},${rd.toScreenY(game.car.y).toFixed(0)})`;
      }, deg));
    }
    console.log(`${W}x${H}`, out.join(' | '));
    await ctx.close();
  }
} finally { await browser.close(); server.stop?.(); }
