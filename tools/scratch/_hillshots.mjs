// _hillshots.mjs: 3 new hills and 3 new pits of a Dakar stage in the real game at both phone sizes
// (the car stood on the wall, 0.6 radius from the middle, facing it; the stepped shading shows the shape), page errors.
// STAGE=dakar-1 OUT=tools/scratch/out_i/hills CHECK_PORT=8096 node tools/scratch/_hillshots.mjs
import { readFileSync, mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const STAGE = process.env.STAGE || 'dakar-1', OUT = process.env.OUT || 'tools/scratch/out_i/hills';
mkdirSync(OUT, { recursive: true });
const nb = JSON.parse(readFileSync('tools/scratch/out_i/newbumps.json', 'utf8'))[STAGE];
const hills = nb.filter((b) => b.kind === 'hump').sort((a, b) => b.h - a.h);
const pits = nb.filter((b) => b.kind === 'dip').sort((a, b) => b.d - a.d);
const picks = [...hills.slice(0, 3).map((b, i) => ['hill' + (i + 1), b]), ...pits.slice(0, 3).map((b, i) => ['pit' + (i + 1), b])];
const srv = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
let bad = 0;
try {
  for (const [width, height] of [[844, 390], [390, 844]]) {
    const ctx = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    const errs = [];
    page.on('pageerror', (err) => errs.push(err.message));
    await gotoGame(page, `${srv.url}/?touch=1&guide=0&menu=0&dakar=1&morestones=1&dakarhills=1&noaudio=1&level=${STAGE}&car=rally-4x4&ai=0`);
    await page.touchscreen.tap(width / 2, height / 2);
    await page.waitForTimeout(3000);
    for (const [name, b] of picks) {
      await page.evaluate(([bump]) => {
        const car = window.__game.car, back = bump.r * 0.6, ang = bump.ang;
        car.x = bump.x - Math.cos(ang) * back; car.y = bump.y - Math.sin(ang) * back;
        car.vx = 0; car.vy = 0; car.heading = ang;
      }, [{ ...b, ang: 0.6 }]);
      await page.waitForTimeout(1500);
      await page.screenshot({ path: `${OUT}/${STAGE}-${name}-${width}x${height}.png` });
      console.log(width + 'x' + height, name, b.kind, 'r', b.r, b.h ? 'h ' + b.h.toFixed(1) : 'd ' + b.d.toFixed(1), 'at', b.x.toFixed(0), b.y.toFixed(0));
    }
    if (errs.length) { console.log('PAGE ERRORS', errs.slice(0, 5).join(' | ')); bad++; }
    await ctx.close();
  }
} finally { await browser.close(); srv.stop(); }
process.exit(bad ? 1 : 0);
