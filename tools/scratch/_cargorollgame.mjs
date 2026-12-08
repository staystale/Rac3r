// _cargorollgame.mjs - A TRAILER ROLLING IN THE GAME, one per cargo (scratch; ?cargo ?cargomore ?cargospill
// ?cargoroll): the Lab, the rig stopped, the trailer thrown into a roll by roll.ts and photographed at
// 390x844 mid-roll and lying on its side. OUT=<dir> node tools/scratch/_cargorollgame.mjs [cargo,...]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const OUT = process.env.OUT || 'shots/cargoroll';
const IDS = process.argv[2] ? process.argv[2].split(',') : ['flatbed-pipes', 'flatbed-pallets',
  'flatbed-container', 'box', 'tanker-fuel', 'tanker-milk', 'haulage-logs', 'military-tarp',
  'transporter-loaded', 'transporter-empty'];
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser();
try {
  for (const id of IDS) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await gotoGame(page, `${server.url}/?pc=1&touch=1&guide=0&menu=0&rules=0&noaudio=1&trailer=1`
      + '&cargo=1&cargomore=1&cargospill=1&cargoroll=1&watersplash=1');
    await page.waitForTimeout(1200);
    await page.mouse.click(195, 422);
    await page.waitForTimeout(800);
    await page.evaluate(async (which) => {
      const game = window.__game;
      game.launch('lab', 'scanyah-r450', { ai: 0, trailer: which,
        weather: { mode: 'dry', season: 2, seed: 4 } });
      await new Promise((done) => setTimeout(done, 6000));
      const car = game.car, trailer = car.trailer, roll = await import('/src/roll.ts');
      car.x += 80; car.y += 20;
      await new Promise((done) => setTimeout(done, 2500));
      // (the trailer thrown over, the way a hard corner does it)
      trailer.pinFree = true;
      trailer.vx = 0; trailer.vy = 8;
      roll.startRoll(trailer, 1, 7);
    }, id);
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${OUT}/game-${id}-rolling.png` });
    await page.waitForTimeout(5500);
    await page.screenshot({ path: `${OUT}/game-${id}-rest.png` });
    const info = await page.evaluate(() => {
      const trailer = window.__game.car.trailer;
      return { phase: trailer.roll?.phase || null, litres: trailer.litres, lps: trailer.leakLps };
    });
    console.log(id, JSON.stringify(info), errors.length ? 'ERRORS ' + errors.join('|') : 'no page errors');
    await page.close();
  }
} finally {
  await browser.close();
  server.stop();
}
