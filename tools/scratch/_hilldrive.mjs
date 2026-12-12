// _hilldrive.mjs: the car driven over one new hill and into one new pit of a Dakar stage: the
// ground height under the car and the body height (car.z, front zF, rear zR), pitch, speed, 20 Hz.
// STAGE=dakar-1 CHECK_PORT=8096 node tools/scratch/_hilldrive.mjs > out
import { readFileSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const STAGE = process.env.STAGE || 'dakar-1';
const nb = JSON.parse(readFileSync('tools/scratch/out_i/newbumps.json', 'utf8'))[STAGE];
const hill = nb.filter((b) => b.kind === 'hump').sort((a, b) => b.h - a.h)[0];
const pit = nb.filter((b) => b.kind === 'dip').sort((a, b) => b.d - a.d)[0];
const srv = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const result = {};
try {
  const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (err) => errs.push(err.message));
  await gotoGame(page, `${srv.url}/?touch=1&guide=0&menu=0&dakar=1&morestones=1&dakarhills=1&noaudio=1&level=${STAGE}&car=rally-4x4&ai=0`);
  await page.touchscreen.tap(422, 195);
  await page.waitForTimeout(3000);
  for (const [name, b, speed] of [['hill', hill, 14], ['pit', pit, 12]]) {
    result[name] = await page.evaluate(async ([bump, startSpeed]) => {
      const game = window.__game, terrain = await import('/src/world/terrain.ts');
      const car = game.car, ang = 0.6, back = bump.r + 40;
      car.x = bump.x - Math.cos(ang) * back; car.y = bump.y - Math.sin(ang) * back;
      car.heading = ang; car.vx = Math.cos(ang) * startSpeed; car.vy = Math.sin(ang) * startSpeed;
      game.input.update = () => ({ steer: 0, throttle: 0.55, brake: 0, handbrake: 0, reverse: 0, shiftUp: false, shiftDown: false });
      const rows = [], wheelbase = (car.spec.lf || 1.2) + (car.spec.lr || 1.3);
      const start = performance.now();
      await new Promise((resolve) => {
        const timer = setInterval(() => {
          const speed = Math.hypot(car.vx, car.vy), offset = (car.x - bump.x) * Math.cos(ang) + (car.y - bump.y) * Math.sin(ang);
          rows.push({ t: +((performance.now() - start) / 1000).toFixed(2), alongM: +offset.toFixed(1), ground: +terrain.heightAt(car.x, car.y).toFixed(2),
            z: +(car.z || 0).toFixed(2), zF: +(car.zF || 0).toFixed(2), zR: +(car.zR || 0).toFixed(2),
            pitchDeg: +(Math.atan2((car.zF || 0) - (car.zR || 0), wheelbase) * 180 / Math.PI).toFixed(1), speedMS: +speed.toFixed(1), air: +(car.air || 0).toFixed(2) });
          if (performance.now() - start > 14000 || offset > bump.r + 25) { clearInterval(timer); resolve(); }
        }, 50);
      });
      return rows;
    }, [b, speed]);
  }
  if (errs.length) console.log('PAGE ERRORS', errs.join(' | '));
  await ctx.close();
} finally { await browser.close(); srv.stop(); }
writeFileSync(`tools/scratch/out_i/drive-${STAGE}.json`, JSON.stringify({ hill, pit, result }));
for (const name of ['hill', 'pit']) {
  const rows = result[name];
  console.log(name, 'samples', rows.length, 'max ground', Math.max(...rows.map((r) => r.ground)), 'min ground', Math.min(...rows.map((r) => r.ground)),
    'max z', Math.max(...rows.map((r) => r.z)), 'min z', Math.min(...rows.map((r) => r.z)),
    'max |pitch|', Math.max(...rows.map((r) => Math.abs(r.pitchDeg))), 'min speed', Math.min(...rows.map((r) => r.speedMS)), 'last along', rows[rows.length - 1].alongM);
}
