// _cargospill.mjs - A TANKER'S SPILL in the game (?cargo=1&cargospill=1, the Lab, dry): the Scanyah
// with a fuel or a milk tanker drives on at ~25 km/h, its tank opened (a hard hit, or a roll's rate),
// and the ground behind it photographed at 844x390 as it empties; prints the litres, the trailer's
// weight and the surface under the tractor's trailer as it goes. HIT=0.6 (the hit's damage) or
// ROLL=1. node tools/scratch/_cargospill.mjs [tanker-fuel,tanker-milk]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const OUT = process.env.OUT || 'shots/cargo';
const IDS = (process.argv[2] ? process.argv[2].split(',') : ['tanker-fuel', 'tanker-milk']);
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser();
try {
  for (const choice of IDS) {
    const page = await browser.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 });
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));
    await gotoGame(page, `${server.url}/?pc=1&guide=0&menu=0&rules=0&noaudio=1&trailer=1&cargo=1&cargomore=1`
      + '&cargospill=1');
    await page.mouse.click(422, 195);
    await page.waitForTimeout(1200);
    await page.evaluate(async (which) => {
      const game = window.__game;
      game.launch('lab', 'scanyah-r450', { ai: 0, trailer: which,
        weather: { mode: 'dry', season: 2, seed: 4 } });
      await new Promise((done) => setTimeout(done, 1500));
      game.car.x += 60; game.car.y += 20;
      game.input.update = () => ({ steer: -0.5, throttle: Math.hypot(game.car.vx, game.car.vy) < 5 ? 0.8 : 0.15,
        brake: 0, handbrake: 0, reverse: 0, shiftUp: false, shiftDown: false });
      await new Promise((done) => setTimeout(done, 3000));
      const tank = await import('/src/world/tankspill.ts');
      if (window.__roll) tank.tankerRoll(game.car.trailer); else tank.tankerHit(game.car.trailer, 0.6, () => 0);
    }, choice);
    for (const wait of [6000, 9000, 9000]) {
      await page.waitForTimeout(wait);
      const state = await page.evaluate(() => {
        const trailer = window.__game.car.trailer;
        return { litres: Math.round(trailer.litres), leak: Math.round(trailer.leakLps || 0), kg: Math.round(trailer.spec.mass),
          kph: Math.round(Math.hypot(trailer.vx, trailer.vy) * 3.6), under: trailer.surface && trailer.surface.id };
      });
      await page.screenshot({ path: `${OUT}/spill-${choice}-${wait}.png` });
      console.log(choice, wait, JSON.stringify(state));
    }
    console.log(choice, errors.length ? 'ERRORS ' + errors.join('|') : 'no page errors');
    await page.close();
  }
} finally {
  await browser.close();
  server.stop();
}
