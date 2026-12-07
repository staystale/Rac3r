// _spilllook.mjs - an OIL, a FUEL and a MILK spill side by side at the same zoom (scratch): the
// liquids laid on the ground the way a leak lays them (world/oil.ts spillOil), the Lab, dry, 844x390
// OUT=<folder> node tools/scratch/_spilllook.mjs
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const OUT = process.env.OUT || 'shots/spilllook';
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser();
try {
  for (const kind of ['oil', 'fuel', 'milk']) {
    const page = await browser.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 });
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));
    await gotoGame(page, `${server.url}/?pc=1&guide=0&menu=0&rules=0&noaudio=1&cargo=1&cargospill=1`);
    await page.mouse.click(422, 195);
    await page.waitForTimeout(1200);
    await page.evaluate(async (which) => {
      const game = window.__game;
      game.launch('lab', 'hatch-rwd', { ai: 0, weather: { mode: 'dry', season: 2, seed: 4 } });
      await new Promise((done) => setTimeout(done, 1500));
      game.car.x += 60; game.car.y += 20;
      const oil = await import('/src/world/oil.ts');
      let seed = 7;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      // a pool: the wear cells (1.5 m) of a ragged disc, most of them
      for (let gx = -5; gx <= 5; gx++) for (let gy = -4; gy <= 4; gy++) {
        const edge = Math.hypot(gx / 5, gy / 4);
        if (edge < 0.8 + rnd() * 0.35 && rnd() < 0.9) oil.spillOil(game.car.x + 12 + gx * 1.5, game.car.y + gy * 1.5, 3, which);
      }
      await new Promise((done) => setTimeout(done, 900));
    }, kind);
    await page.screenshot({ path: `${OUT}/${kind}.png` });
    console.log(kind, errors.length ? 'ERRORS ' + errors.join('|') : 'no page errors');
    await page.close();
  }
} finally {
  await browser.close();
  server.stop();
}
