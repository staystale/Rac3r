// _dakarshots.mjs: the Dakar stage in the real game: screenshots at both phone sizes (start, a gate,
// a dune field, a village, the pause map), a gate test by teleport (passed / missed), page errors.
// STAGE=dakar-1 OUT=tools/scratch/dakar node tools/scratch/_dakarshots.mjs
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const MAP = process.env.MAP === '1';   // MAP=1: the menu on, only the pause menu's MAP page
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
    await gotoGame(page, MAP ? `${srv.url}/?touch=1&guide=0&menu=1&dakar=1&noaudio=1`
      : `${srv.url}/?touch=1&guide=0&menu=0&dakar=1&noaudio=1&level=${STAGE}&car=rally-4x4&ai=2`);
    if (MAP) {
      await page.waitForTimeout(1500);
      await page.evaluate((stage) => window.__game.launch(stage, 'rally-4x4', { ai: 2 }), STAGE);
      await page.waitForTimeout(2500);
    }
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
      return { gate: { x: gate.x - Math.cos(gate.heading) * 2, y: gate.y - Math.sin(gate.heading) * 2, h: gate.heading },
        dunes: find('dunes'), village: find('village'), butte: find('butte') };
    });
    if (!MAP) for (const [name, spot] of [['gate', spots.gate], ['dunes', spots.dunes], ['village', spots.village], ['butte', spots.butte]]) {
      if (!spot) continue;
      await page.evaluate((target) => {
        const car = window.__game.car;
        car.x = target.x - (target.size ? 30 : 0); car.y = target.y; car.vx = 0; car.vy = 0;
        car.heading = target.h ?? 0;
      }, spot);
      await page.waitForTimeout(1200);
      await page.screenshot({ path: `${OUT}/${STAGE}-${name}-${width}x${height}.png` });
    }
    // the pause menu's MAP page, and the whole stage from above (the route, gates and landmarks
    // drawn by the tool, for the eye: the game shows none of it)
    if (!MAP) { if (errs.length) console.log('PAGE ERRORS', errs.slice(0, 5).join(' | ')); await ctx.close(); continue; }
    await page.keyboard.press('p');
    await page.waitForTimeout(600);
    const mapButton = page.locator('button', { hasText: 'MAP' });
    console.log(width + 'x' + height, 'MAP button', await mapButton.count());
    if (await mapButton.count()) {
      await mapButton.first().click();
      await page.waitForTimeout(500);
      await page.screenshot({ path: `${OUT}/${STAGE}-map-${width}x${height}.png` });
    }
    if (width === 844) {
      const url = await page.evaluate(() => {
        const level = window.__game.level, data = level.dakar, sub = level.subtrack;
        const canvas = document.createElement('canvas');
        canvas.width = 900; canvas.height = 700;
        const ctx = canvas.getContext('2d'), b = data.bounds;
        const scale = Math.min(880 / (b.x1 - b.x0), 680 / (b.y1 - b.y0));
        const px = (x) => 10 + (x - b.x0) * scale, py = (y) => 10 + (y - b.y0) * scale;
        ctx.fillStyle = '#9a7a52'; ctx.fillRect(0, 0, 900, 700);
        for (const zone of level.zones) { ctx.fillStyle = '#e7d3a0'; ctx.fillRect(px(zone.x - zone.w / 2), py(zone.y - zone.h / 2), zone.w * scale, zone.h * scale); }
        ctx.strokeStyle = '#222'; ctx.lineWidth = 1; ctx.beginPath();
        sub.pts.forEach((pt, i) => { if (i < sub.pts.length - 12) (i ? ctx.lineTo : ctx.moveTo).call(ctx, px(pt.x), py(pt.y)); });
        ctx.stroke();
        for (const gate of data.gates) { ctx.strokeStyle = '#e0701c'; ctx.lineWidth = 2; ctx.beginPath();
          ctx.moveTo(px(gate.x + Math.sin(gate.heading) * gate.half), py(gate.y - Math.cos(gate.heading) * gate.half));
          ctx.lineTo(px(gate.x - Math.sin(gate.heading) * gate.half), py(gate.y + Math.cos(gate.heading) * gate.half)); ctx.stroke(); }
        for (const mark of data.landmarks) { ctx.fillStyle = { village: '#a33', well: '#33a', camp: '#0a0', finish: '#000', rocks: '#555' }[mark.kind] || '#664'; ctx.fillRect(px(mark.x) - 3, py(mark.y) - 3, 6, 6); }
        for (const prop of level.props) if (prop.kind === 'rock') { ctx.fillStyle = '#633'; ctx.fillRect(px(prop.x), py(prop.y), 2, 2); }
        return canvas.toDataURL('image/png');
      });
      const { writeFileSync } = await import('node:fs');
      writeFileSync(`${OUT}/${STAGE}-overview.png`, Buffer.from(url.split(',')[1], 'base64'));
    }
    if (errs.length) console.log('PAGE ERRORS', errs.slice(0, 5).join(' | '));
    await ctx.close();
  }
} finally { await browser.close(); srv.stop(); }
