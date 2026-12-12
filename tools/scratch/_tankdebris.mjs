// _tankdebris.mjs - A TANKER ROLLED WITH THE OWNER'S SWITCHES (scratch): the tanker chosen, thrown
// into a roll; counts what lies round it (loose objects by kind), its spec.cargo, load, litres, pools.
// TRAILER=tanker-fuel node tools/scratch/_tankdebris.mjs   Q=<extra query>  SHOT=<png>
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const TRAILER = process.env.TRAILER || 'tanker-fuel';
const server = await startServer();
const browser = await launchBrowser();
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await gotoGame(page, `${server.url}/?pc=1&touch=1&guide=0&menu=0&rules=0&noaudio=1&trailer=1`
    + '&cargo=1&cargomore=1&cargospill=1&cargoloose=1&cargoroll=1&truckdebris=1&rollsound=1&longcam=1'
    + (process.env.Q || ''));
  await page.waitForTimeout(1200);
  await page.mouse.click(195, 422);
  await page.waitForTimeout(800);
  await page.addScriptTag({ content: 'window.__LEVEL = ' + JSON.stringify(process.env.LEVEL || '') });
  const out = await page.evaluate(async (which) => {
    const game = window.__game;
    game.launch(window.__LEVEL || 'lab', 'scanyah-r450', { ai: 0, trailer: which, weather: { mode: 'dry', season: 2, seed: 4 } });
    await new Promise((done) => setTimeout(done, 5000));
    const roll = await import('/src/roll.ts');
    const car = game.car, trailer = car.trailer;
    const info = { cargo: trailer.spec.cargo, hasLoad: !!trailer.load, litres: trailer.litres };
    trailer.pinFree = true; trailer.vx = 0; trailer.vy = 8;
    roll.startRoll(trailer, 1, 7);
    await new Promise((done) => setTimeout(done, 9000));
    const kinds = {};
    for (const obj of game.cones.list) kinds[(obj.fromLoad ? 'load:' : '') + obj.kind] = (kinds[(obj.fromLoad ? 'load:' : '') + obj.kind] || 0) + 1;
    return { ...info, after: { litres: trailer.litres, roll: trailer.roll && trailer.roll.phase, load: trailer.load && trailer.load.pieces.length }, kinds,
      total: game.cones.list.length };
  }, TRAILER);
  console.log(JSON.stringify(out));
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
  console.log(errors.length ? 'ERRORS ' + errors.join('|') : 'no page errors');
} finally { await browser.close(); server.stop(); }
