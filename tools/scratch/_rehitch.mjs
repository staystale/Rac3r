// _rehitch.mjs - A ROLLING PIN-FREE TRAILER IS NOT PUT BACK BEHIND THE TRACTOR, A RESET STILL DOES
// (scratch; ?cargo ?cargoroll): the loaded transporter rolls pin-free while the tractor drives on;
// the trailer's distance from the tractor is read every half second (it must grow), then RESET
// (game.reset) and RESTART (game.restart): the trailer back behind the pin, upright, roll gone.
// node tools/scratch/_rehitch.mjs
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const server = await startServer();
const browser = await launchBrowser();
try {
  const page = await browser.newPage({ viewport: { width: 844, height: 390 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await gotoGame(page, `${server.url}/?touch=1&pc=1&guide=0&menu=0&rules=0&noaudio=1&trailer=1`
    + '&cargo=1&cargomore=1&cargoloose=1&cargoroll=1');
  await page.waitForTimeout(1500);
  await page.mouse.click(422, 195);
  const out = await page.evaluate(async () => {
    const game = window.__game;
    game.launch('highway', 'scanyah-r450', { ai: 0, trailer: 'transporter-loaded', traffic: 0,
      weather: { mode: 'dry', season: 2, seed: 4 } });
    await new Promise((done) => setTimeout(done, 6000));
    const roll = await import('/src/roll.ts');
    const car = game.car, trailer = car.trailer;
    const gap = () => +Math.hypot(game.car.trailer.x - car.x, game.car.trailer.y - car.y).toFixed(1);
    const rows = [{ phase: 'before', gap: gap() }];
    car.vx = 30 * Math.cos(car.heading); car.vy = 30 * Math.sin(car.heading);
    trailer.vx = car.vx; trailer.vy = car.vy;
    game.input.update = () => ({ steer: 0, throttle: 1, brake: 0, handbrake: false, reverse: 0,
      shiftUp: false, shiftDown: false });
    await new Promise((done) => setTimeout(done, 800));
    trailer.pinFree = true;
    trailer.vx += -Math.sin(trailer.heading) * 12; trailer.vy += Math.cos(trailer.heading) * 12;
    roll.startRoll(trailer, -1, 12);
    for (let i = 0; i < 8; i++) {
      await new Promise((done) => setTimeout(done, 500));
      rows.push({ phase: 'rolling ' + i, gap: gap(), roll: trailer.roll && trailer.roll.phase });
    }
    game.reset();
    await new Promise((done) => setTimeout(done, 1500));
    rows.push({ phase: 'after RESET', gap: gap(), roll: game.car.trailer.roll && game.car.trailer.roll.phase, pin: !!game.car.trailer.pinFree });
    game.restart();
    await new Promise((done) => setTimeout(done, 1500));
    rows.push({ phase: 'after RESTART', gap: gap(), roll: game.car.trailer.roll && game.car.trailer.roll.phase });
    return rows;
  });
  for (const row of out) console.log(JSON.stringify(row));
  console.log(errors.length ? 'ERRORS ' + errors.join('|') : 'no page errors');
} finally { await browser.close(); server.stop(); }
