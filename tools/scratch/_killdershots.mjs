// _killdershots.mjs - PHOTOS of Killder's three tyre-walled corners and a Safari bend's tape, the car held.
// -> tools/scratch/playtest/kd-<name>.png
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const server = await startServer(), browser = await launchBrowser();
mkdirSync('tools/scratch/playtest', { recursive: true });
const page = await browser.newPage({ viewport: { width: 860, height: 860 } });
page.on('pageerror', (err) => console.log('ERROR', err.message));
try {
  await gotoGame(page, `${server.url}/?pc=1&guide=0&menu=0&rules=0&noaudio=1`);
  await page.waitForTimeout(800); await page.mouse.click(430, 430); await page.waitForTimeout(800);
  for (const [level, spots] of [['killder', { hp1: [40, -14], hp2: [222, -236], square: [98, -80] }], ['safari', { bend: null }]]) {
    await page.evaluate((id) => window.__game.launch(id, 'hatch-rwd', { ai: 0 }), level);
    await page.waitForTimeout(9000);
    for (const [name, spot] of Object.entries(spots)) {
      console.log(name, await page.evaluate(async (at) => {
        const game = window.__game, { shared } = await import('/src/game/state.ts');
        const pts = game.level.subtrack.pts, board = game.level.cones.filter((cone) => cone.kind === 'chevron')[4];
        const [x, y] = at ?? [board.x, board.y];
        const near = pts.reduce((best, pt) => (Math.hypot(pt.x - x, pt.y - y) < Math.hypot(best.x - x, best.y - y) ? pt : best));
        clearInterval(window.__hold);
        window.__hold = setInterval(() => Object.assign(game.car, { x: near.x, y: near.y, vx: 0, vy: 0, yawRate: 0 }), 4);
        (shared.renderer ?? game.renderer).debugZoom(0.6);
        return `${near.x | 0},${near.y | 0}`;
      }, spot));
      await page.waitForTimeout(3500);
      await page.screenshot({ path: `tools/scratch/playtest/kd-${name}.png` });
    }
    await page.evaluate(() => clearInterval(window.__hold));
  }
} finally { await browser.close(); server.stop(); }
console.log('DONE');
