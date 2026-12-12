// _logrelease.mjs - WHEN EACH LOG / PIPE / PALLET STACK LEAVES A ROLLING FLATBED (scratch): the
// loaded flatbed at 28 m/s on the highway, thrown into a roll at step 60; per piece the step it
// leaves (1/120 s steps from the roll's start), how (rear / side), its row and place, the
// trailer's roll rate and angle then. TRAILER=haulage-logs SIGN=-1 VLAT=12 node tools/scratch/_logrelease.mjs
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const TRAILER = process.env.TRAILER || 'haulage-logs';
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
  const out = await page.evaluate(async ([which, sign, vlat]) => {
    const game = window.__game;
    game.launch('highway', 'scanyah-r450', { ai: 0, trailer: which, traffic: 0,
      weather: { mode: 'dry', season: 2, seed: 4 } });
    await new Promise((done) => setTimeout(done, 6000));
    const roll = await import('/src/roll.ts');
    const car = game.car, trailer = car.trailer, load = trailer.load;
    car.vx = 28 * Math.cos(car.heading); car.vy = 28 * Math.sin(car.heading);
    trailer.vx = car.vx; trailer.vy = car.vy;
    game.input.update = () => ({ steer: 0, throttle: 1, brake: 0, handbrake: false, reverse: 0,
      shiftUp: false, shiftDown: false });
    const was = load.pieces.map((piece) => piece.aboard), rows = [];
    let step = 0, zValue = trailer.zF;
    Object.defineProperty(trailer, 'zF', { get: () => zValue, set: (value) => {
      zValue = value; step++;
      if (step > 60 && trailer.towedBy) { trailer.towedBy.x = car.x; trailer.towedBy.y = car.y; }
      load.pieces.forEach((piece, index) => {
        if (was[index] && !piece.aboard) rows.push({ rel: step - 60, index, kind: piece.kind,
          exit: piece.exit, along: +piece.along.toFixed(1), across: +piece.across.toFixed(2),
          w: +(trailer.roll ? trailer.roll.w : 0).toFixed(2),
          phi: +(trailer.roll ? trailer.roll.phi : 0).toFixed(2) });
        was[index] = piece.aboard;
      });
      if (step === 60) {
        trailer.pinFree = true;
        trailer.vx += -Math.sin(trailer.heading) * vlat * sign;
        trailer.vy += Math.cos(trailer.heading) * vlat * sign;
        roll.startRoll(trailer, sign, vlat);
      }
    }, configurable: true });
    await new Promise((done) => setTimeout(done, 9000));
    return { rows, aboard: load.pieces.filter((piece) => piece.aboard).length, total: load.pieces.length };
  }, [TRAILER, Number(process.env.SIGN || -1), Number(process.env.VLAT || 12)]);
  console.log(TRAILER, 'left', out.rows.length, 'of', out.total, 'aboard at 9 s', out.aboard);
  for (const row of out.rows) console.log(JSON.stringify(row));
  console.log(errors.length ? 'ERRORS ' + errors.join('|') : 'no page errors');
} finally { await browser.close(); server.stop(); }
