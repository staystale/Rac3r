// _palletframe.mjs - FRAME TIME OF A FULL PALLET SPILL (scratch; ?cargo ?cargomore ?cargoloose
// ?cargoroll): the flatbed with 26 stacks rolled in the Lab at 390x844, the frame times read for
// WINDOW s after the roll (rAF intervals), with the loose objects counted. Run it with
// debris.ts's LOAD_PART_CAP at each value to compare (tools/scratch/_palletframe.sh).
// node tools/scratch/_palletframe.mjs <label>
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const server = await startServer();
const browser = await launchBrowser();
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await gotoGame(page, `${server.url}/?pc=1&touch=1&guide=0&menu=0&rules=0&noaudio=1&trailer=1`
    + '&cargo=1&cargomore=1&cargospill=1&cargoloose=1&cargoroll=1');
  await page.waitForTimeout(1200);
  await page.mouse.click(195, 422);
  const out = await page.evaluate(async () => {
    const game = window.__game;
    game.launch('lab', 'scanyah-r450', { ai: 0, trailer: 'flatbed-pallets',
      weather: { mode: 'dry', season: 2, seed: 4 } });
    await new Promise((done) => setTimeout(done, 5000));
    const roll = await import('/src/roll.ts');
    const trailer = game.car.trailer;
    trailer.pinFree = true; trailer.vx = 0; trailer.vy = 8;
    roll.startRoll(trailer, 1, 7);
    const times = [];
    let last = performance.now();
    const begin = last;
    await new Promise((done) => {
      const tick = (now) => {
        times.push(now - last); last = now;
        if (now - begin < 9000) requestAnimationFrame(tick); else done();
      };
      requestAnimationFrame(tick);
    });
    times.sort((first, second) => first - second);
    const mean = times.reduce((sum, value) => sum + value, 0) / times.length;
    const loadObjects = game.cones.list.filter((obj) => obj.fromLoad).length;
    return { frames: times.length, meanMs: +mean.toFixed(2), medianMs: +times[Math.floor(times.length / 2)].toFixed(2),
      p95Ms: +times[Math.floor(times.length * 0.95)].toFixed(2), loadObjects,
      fading: game.cones.list.filter((obj) => obj.fromLoad && obj.fading).length };
  });
  console.log(process.argv[2] || '', JSON.stringify(out), errors.length ? 'ERRORS' : 'no page errors');
} finally { await browser.close(); server.stop(); }
