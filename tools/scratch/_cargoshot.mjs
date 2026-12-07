// _cargoshot.mjs - THE SCANYAH WITH EACH CARGO in the game (?cargo=1, the Lab, dry), at 844x390: the rig
// in line at rest, one picture per choice. node tools/scratch/_cargoshot.mjs [choice,...]
// OUT=<folder> (default shots/cargo); SCENE=spill: a fuel or milk tanker rolled onto its side in the
// open and photographed as it empties (?cargospill=1), the choice's liquid on the ground.
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const OUT = process.env.OUT || 'shots/cargo';
const IDS = (process.argv[2] ? process.argv[2].split(',') : ['curtain', 'flatbed-pipes',
  'flatbed-pallets', 'flatbed-container', 'box', 'tanker-fuel', 'tanker-milk']);
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser();
try {
  for (const choice of IDS) {
    const page = await browser.newPage({ viewport: { width: 844, height: 390 },
      deviceScaleFactor: 4 });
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
      const car = game.car;
      car.x += 80; car.y += 20;
      await new Promise((done) => setTimeout(done, 400));
    }, choice);
    await page.screenshot({ path: `${OUT}/${choice}.png`, clip: { x: 160, y: 185, width: 360, height: 100 } });
    const info = await page.evaluate(() => {
      const trailer = window.__game.car.trailer;
      return trailer ? { kg: trailer.spec.mass, cg: trailer.spec.cg, cargo: trailer.spec.cargo } : null;
    });
    console.log(choice, JSON.stringify(info), errors.length ? 'ERRORS ' + errors.join('|') : 'no page errors');
    await page.close();
  }
} finally {
  await browser.close();
  server.stop();
}
