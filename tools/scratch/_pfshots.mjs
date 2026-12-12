// _pfshots.mjs: Spikes Peak and Turini road at phone size, ?pebblefix off vs on, standing 9 m
// before a stretch that had on-road pebbles (NOTES 'PEBBLE FIX').
// CHECK_PORT=8096 OUT=tools/scratch/out_pf node tools/scratch/_pfshots.mjs
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const OUT = process.env.OUT || 'tools/scratch/out_pf';
mkdirSync(OUT, { recursive: true });
const SPOTS = [['spikes-peak', '', 3160], ['spikes-peak', '', 1816], ['turini', '&turini=1', 1039]];
const srv = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
let bad = 0;
try {
  for (const [width, height] of [[844, 390], [390, 844]]) {
    for (const sw of ['', '&pebblefix=1']) {
      for (const [level, extra, dist] of SPOTS) {
        const ctx = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true });
        const page = await ctx.newPage();
        const errs = [];
        page.on('pageerror', (err) => errs.push(err.message));
        await gotoGame(page, `${srv.url}/?touch=1&guide=0&menu=0&noaudio=1&level=${level}&car=rally-4x4&ai=0${extra}${sw}`);
        await page.touchscreen.tap(width / 2, height / 2);
        await page.waitForTimeout(2500);
        const info = await page.evaluate((at) => {
          const game = window.__game, pts = game.level ? game.level.subtrack.pts : null;
          return { has: !!pts, keys: Object.keys(game).slice(0, 30).join(',') };
        }, dist);
        if (!info.has) console.log('no level on game', info.keys);
        await page.evaluate((at) => {
          const game = window.__game, pts = game.level.subtrack.pts;
          const pt = pts.find((p) => p.dist >= at - 9);
          game.car.x = pt.x; game.car.y = pt.y; game.car.vx = 0; game.car.vy = 0;
          game.car.heading = pt.heading;
        }, dist);
        await page.waitForTimeout(1500);
        const tag = `${level}-${dist}-${sw ? 'on' : 'off'}-${width}x${height}`;
        await page.screenshot({ path: `${OUT}/${tag}.png` });
        console.log(tag, errs.length ? 'PAGE ERRORS ' + errs.join('|') : 'ok');
        bad += errs.length;
        await ctx.close();
      }
    }
  }
} finally { await browser.close(); srv.stop(); }
process.exit(bad ? 1 : 0);
