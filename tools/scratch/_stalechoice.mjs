// _stalechoice.mjs - IS THE LAST TRAILER PICK THE ONE RACED? (scratch): launches in one page, as the
// menu does (game.launch = menuflow launch), each with its own trailer choice; after each the hitched
// trailer's cargo, its load pieces by kind, litres. node tools/scratch/_stalechoice.mjs
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const SEQ = (process.env.SEQ || 'lab:box,lab:tanker-fuel,stage-sahara-sandpants:box,stage-sahara-sandpants:tanker-fuel,lab:haulage-logs,lab:none,lab:tanker-milk').split(',');
const server = await startServer();
const browser = await launchBrowser();
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await gotoGame(page, `${server.url}/?pc=1&touch=1&guide=0&menu=0&rules=0&noaudio=1&trailer=1`
    + '&cargo=1&cargomore=1&cargospill=1&cargoloose=1&cargoroll=1&truckdebris=1' + (process.env.Q || ''));
  await page.waitForTimeout(1200);
  await page.mouse.click(195, 422);
  await page.waitForTimeout(800);
  for (const step of SEQ) {
    const [level, trailer] = step.split(':');
    const out = await page.evaluate(async ([levelId, choice]) => {
      const game = window.__game;
      game.launch(levelId, 'scanyah-r450', { ai: 0, trailer: choice, weather: { mode: 'dry', season: 2, seed: 4 } });
      await new Promise((done) => setTimeout(done, 7000));
      const tr = game.car.trailer, kinds = {};
      if (tr && tr.load) for (const p of tr.load.pieces) kinds[p.kind] = (kinds[p.kind] || 0) + 1;
      return { choice: game.car.trailerChoice, cargo: tr ? tr.spec.cargo : tr, kinds, litres: tr && tr.litres };
    }, [level, trailer]);
    console.log(step, JSON.stringify(out));
  }
  console.log(errors.length ? 'ERRORS ' + errors.join('|') : 'no page errors');
} finally { await browser.close(); server.stop(); }
