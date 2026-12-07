// _sstshots.mjs - screenshots of the SST level: the grid, each ramp's approach and take-off, the overview, at both phone sizes.
//   CHECK_PORT=8095 node tools/scratch/_sstshots.mjs [level]
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { mkdirSync } from 'node:fs';
const level = process.argv[2] || 'sst-lalively', OUT = 'tools/scratch/out/sst/';
mkdirSync(OUT, { recursive: true });
const srv = await startServer(); const browser = await launchBrowser({ args: ['--autoplay-policy=no-user-gesture-required'] });
try {
  for (const [name, W, H] of [['land', 844, 390], ['port', 390, 844]]) {
    const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    const errs = []; page.on('pageerror', (e) => errs.push(e.message));
    await page.goto(srv.url + '/?touch=1&guide=0&menu=0&sst=1&seed=1&level=' + level + '&car=effing-tt');
    await page.waitForFunction(() => window.__game && window.__game.car, null, { timeout: 60000 });
    await page.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })));
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `${OUT}${level}-grid-${name}.png` });
    const lips = await page.evaluate(async () => {
      const file = { 'sst-lalively': 'lalively', 'sst-nitrousnook': 'nitrous', 'sst-wobbly': 'wobbly', 'sst-birdsmess': 'birdsmess', 'sst-brands-indy': 'brandsindy' }[window.__game.level.id];
      const mod = await import('/src/world/levels/venues/sst-' + file + '.ts');
      return mod['SST_' + (file === 'brandsindy' ? 'BRANDS' : file.toUpperCase()) + '_LIPS'];
    });
    for (const [idx, lip] of lips.entries()) {
      await page.evaluate(async ([dist, speed]) => {
        const g = window.__game, { smoothOnTrack } = await import('/src/world/trackalong.ts');
        const sub = g.level.subtrack, a = smoothOnTrack(sub, dist - 30, 0), b = smoothOnTrack(sub, dist - 29, 0);
        const car = g.car; car.x = a.x; car.y = a.y; car.heading = Math.atan2(b.y - a.y, b.x - a.x);
        car.vx = Math.cos(car.heading) * speed; car.vy = Math.sin(car.heading) * speed;
      }, [lip, Number(process.env.SPEED || 22)]);
      await page.waitForTimeout(300);
      await page.screenshot({ path: `${OUT}${level}-ramp${idx}-approach-${name}.png` });
      await page.waitForTimeout(1050);
      await page.screenshot({ path: `${OUT}${level}-ramp${idx}-air-${name}.png` });
    }
    console.log(name, 'errors', errs.length, errs.slice(0, 2).join(' | '));
    if (name === 'land') {
      const url = await page.evaluate(() => window.__game.renderer.thumbnail(960).toDataURL());
      const fs = await import('node:fs');
      fs.writeFileSync(`${OUT}${level}-overview.png`, Buffer.from(url.split(',')[1], 'base64'));
    }
    await ctx.close();
  }
} finally { await browser.close(); srv.stop(); }
