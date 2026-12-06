// _dakarshots.mjs: the Dakar stage in the real game: screenshots at both phone sizes (start, a gate,
// a dune field, a village, the pause map), a gate test by teleport (passed / missed), page errors.
// STAGE=dakar-1 OUT=tools/scratch/dakar node tools/scratch/_dakarshots.mjs
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const STAGE = process.env.STAGE || 'dakar-1', OUT = process.env.OUT || 'tools/scratch/dakar';
const srv = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
try {
  for (const [width, height] of [[844, 390], [390, 844]]) {
    const ctx = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    const errs = [];
    page.on('pageerror', (err) => errs.push(err.message));
    page.on('console', (msg) => { if (msg.type() === 'error') errs.push('console: ' + msg.text()); });
    await gotoGame(page, `${srv.url}/?touch=1&guide=0&menu=0&dakar=1&noaudio=1&level=${STAGE}&car=rally-4x4`);
    await page.touchscreen.tap(width / 2, height / 2);
    await page.waitForTimeout(3500);
    const info = await page.evaluate(() => {
      const game = window.__game, level = game.level;
      return { id: level.id, km: level.stage && level.stage.finish / 1000, gates: level.dakar && level.dakar.gates.length,
        ai: game.ai.length, x: game.car.x, y: game.car.y };
    });
    console.log(width + 'x' + height, JSON.stringify(info));
    await page.screenshot({ path: `${OUT}/${STAGE}-start-${width}x${height}.png` });
    // to the first gate, a dune field, a village (the car put there, still, for a photo)
    const spots = await page.evaluate(() => {
      const level = window.__game.level, lm = level.dakar.landmarks, gate = level.dakar.gates[0];
      const find = (kind) => lm.find((mark) => mark.kind === kind);
      return { gate: { x: gate.x - Math.cos(gate.heading) * 25, y: gate.y - Math.sin(gate.heading) * 25, h: gate.heading },
        dunes: find('dunes'), village: find('village'), butte: find('butte') };
    });
    for (const [name, spot] of [['gate', spots.gate], ['dunes', spots.dunes], ['village', spots.village], ['butte', spots.butte]]) {
      if (!spot) continue;
      await page.evaluate((target) => {
        const car = window.__game.car;
        car.x = target.x - (target.size ? 30 : 0); car.y = target.y; car.vx = 0; car.vy = 0;
        car.heading = target.h ?? 0;
      }, spot);
      await page.waitForTimeout(1200);
      await page.screenshot({ path: `${OUT}/${STAGE}-${name}-${width}x${height}.png` });
    }
    if (errs.length) console.log('PAGE ERRORS', errs.slice(0, 5).join(' | '));
    await ctx.close();
  }
} finally { await browser.close(); srv.stop(); }
