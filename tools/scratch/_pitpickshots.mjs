// _pitpickshots.mjs - ?pitpick: YOUR BOX, given as you enter the pit lane, photographed at the
// game's zoom (844x390 and 390x844): an F1 race VS AI with pit stops; your car put on the lap 40 m
// before the pit lane's entrance (no box marked yet), then on the lane past its mouth, rolling at
// 8 m/s (your box given: orange, its arrow, the minimap's dot), then 2 s on, then 25 m short of your box. Prints the box you
// were given and the boxes the AI hold. [LEVEL=sillystone] [CHECK_PORT] [RAC3R_QUERY]
// node tools/scratch/_pitpickshots.mjs
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
import { openPage, launchLevel } from '../lib/determinism.mjs';

const LEVEL_ID = process.env.LEVEL || 'sillystone';
const server = await startServer();
const browser = await launchBrowser();
try {
  for (const [width, height] of [[844, 390], [390, 844]]) {
    const errors = [];
    const page = await openPage(browser, server.url, LEVEL_ID, errors, '&pitstops=1' + extraQuery());
    await page.setViewportSize({ width, height });
    await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
    await page.evaluate((value) => window.__rt.seed(value), 1);
    await page.evaluate(launchLevel, [LEVEL_ID, { car: 'track-rwd', ai: 5, laps: 4, pits: true }]);
    await page.evaluate(() => window.__rt.step(60 * 8));
    const place = async (where) => page.evaluate(async (spot) => {
      const game = window.__game, pits = game.level.pits, sub = game.level.subtrack;
      const tyre = await import('/src/world/tyrewall.ts'), geo = await import('/src/world/venuegeo.ts');
      let pose;
      if (spot === 'before') {
        const at = tyre.onTrack(sub, ((pits.entryD - 40) % sub.totalDist + sub.totalDist) % sub.totalDist, 0, {});
        pose = { x: at.x, y: at.y, heading: at.rot };
      } else {
        const len = geo.lineLength(pits.pts), mid = geo.pointAlong(pits.pts, len * 0.12),
          ahead = geo.pointAlong(pits.pts, len * 0.12 + 1);
        pose = { x: mid.x, y: mid.y, heading: Math.atan2(ahead.y - mid.y, ahead.x - mid.x) };
      }
      Object.assign(game.car, { ...pose, vx: 8 * Math.cos(pose.heading), vy: 8 * Math.sin(pose.heading), yawRate: 0 });
      game.car._p = null;
      game.input.update = () => ({ steer: 0, throttle: 0.15, brake: 0, handbrake: 0, reverse: 0, shiftUp: false, shiftDown: false });
      game.renderer.snap(game.car);
      window.__rt.step(30);
      return { held: game.car._pitPick ?? null, marked: !!game.pitBox, ai: game.ai.map((entry) => entry.car._pitPick ?? -1) };
    }, where);
    const before = await place('before');
    await page.screenshot({ path: `tools/scratch/_pitpick-1-before-${width}x${height}.png` });
    const entered = await place('lane');
    await page.screenshot({ path: `tools/scratch/_pitpick-2-entered-${width}x${height}.png` });
    await page.evaluate(() => window.__rt.step(120));
    await page.screenshot({ path: `tools/scratch/_pitpick-3-on-${width}x${height}.png` });
    // (and 25 m before your box, on the fast lane: the box itself in view)
    await page.evaluate(() => {
      const game = window.__game, box = game.level.pits.boxes[game.car._pitPick];
      if (!box) return;
      const back = 25, cos = Math.cos(box.heading), sin = Math.sin(box.heading), side = game.level.pits.width / 4;
      Object.assign(game.car, { x: box.x - cos * back + sin * side * box.side, y: box.y - sin * back - cos * side * box.side,
        heading: box.heading, vx: 5 * cos, vy: 5 * sin, yawRate: 0 });
      game.car._p = null;
      game.renderer.snap(game.car);
      window.__rt.step(30);
    });
    await page.screenshot({ path: `tools/scratch/_pitpick-4-nearbox-${width}x${height}.png` });
    console.log(`${width}x${height}: before the lane - your box ${before.held}, marked ${before.marked}; on the lane - your box ${entered.held}, marked ${entered.marked}; the AI hold ${JSON.stringify(entered.ai)}; page errors ${errors.slice(0, 2).join(' | ') || 'none'}`);
    await page.close();
  }
} finally {
  await browser.close();
  server.stop();
}
