// _aitrailersevents.mjs - AN AI RIG'S RESET AND ITS ROLL (scratch, ?aitrailers). Five AI Scanyahs
// with a trailer (TRAILER, default flatbed-pallets) and ?cargoloose: after the green, (1) one rig has
// its trailer folded 70 deg and is reset (game/ai.ts aiReset): where its trailer stands against
// the cab, its load aboard, no overlap with a rig beside; (2) another has its trailer thrown into
// a roll (roll.ts startRoll, as _cargorollgame.mjs): the pieces it lost, the loose objects added.
// [LEVEL=thruston] [TRAILER=flatbed-pallets] [SEED=1] CHECK_PORT=8094 node tools/scratch/_aitrailersevents.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { openPage, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';

const LEVEL_ID = process.env.LEVEL || 'thruston', TRAILER = process.env.TRAILER || 'flatbed-pallets';
const server = await startServer();
const browser = await launchBrowser();
const errors = [];
try {
  const page = await openPage(browser, server.url, LEVEL_ID, errors,
    '&skip=world,ground,car&autopilot=1&cargomore=1&cargoloose=1&aitrailers=1');
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
  await page.evaluate((seed) => window.__rt.seed(seed), Number(process.env.SEED || 1));
  await page.evaluate(launchLevel, [LEVEL_ID, { car: 'scanyah-r450', ai: 5, diff: 2, aiCars: 'same',
    traffic: 0, trailer: TRAILER }]);
  await page.waitForTimeout(SETTLE_MS);
  const out = await page.evaluate(async () => {
    const game = window.__game, ai = await import('/src/game/ai.ts'),
      roll = await import('/src/roll.ts');
    const run = (frames) => window.__rt.step(frames);
    const hitch = (car) => +(Math.atan2(Math.sin(car.trailer.heading - car.heading),
      Math.cos(car.trailer.heading - car.heading)) * 57.3).toFixed(1);
    const behind = (car) => {
      const dx = car.trailer.x - car.x, dy = car.trailer.y - car.y;
      const cos = Math.cos(car.heading), sin = Math.sin(car.heading);
      return { backM: +(-(dx * cos + dy * sin)).toFixed(2), sideM: +(-dx * sin + dy * cos).toFixed(2) };
    };
    const pieces = (car) => car.trailer.load ? car.trailer.load.pieces.length - car.trailer.load.lost : -1;
    run(60 * 10);
    const report = { before: [] };
    const rigA = game.ai[1], carA = rigA.car;
    report.before.push({ hitch: hitch(carA), ...behind(carA), load: pieces(carA) });
    // (1) a folded trailer, a piece lost, then the reset
    carA.trailer.heading = carA.heading + 1.2;
    if (carA.trailer.load) carA.trailer.load.lost = 2;
    run(30);
    const oldTrailer = carA.trailer, x0 = carA.x, y0 = carA.y;
    ai.aiReset(rigA, true);
    run(3);
    report.reset = { moved: +Math.hypot(carA.x - x0, carA.y - y0).toFixed(1), newTrailer: carA.trailer !== oldTrailer,
      hitch: hitch(carA), ...behind(carA), loadAboard: pieces(carA), pieces: carA.trailer.load?.pieces.length,
      strap: carA.trailer.load?.strap, speed: +Math.hypot(carA.vx, carA.vy).toFixed(1) };
    run(60 * 6);
    report.resetLater = { hitch: hitch(carA), ...behind(carA), speed: +Math.hypot(carA.vx, carA.vy).toFixed(1) };
    // (2) a trailer thrown over alone (snapped off its pin, set clear of the cab), and (3) a cab
    // thrown over, its trailer dragged with it
    const roller = (rig, how) => {
      const car = rig.car, before = game.cones.list.length;
      if (how === 'trailer') {
        car.trailer.pinFree = true;
        car.trailer.x -= Math.cos(car.heading) * 3;
        car.trailer.y -= Math.sin(car.heading) * 3;
        car.trailer.vx = car.vx * 0.5; car.trailer.vy = car.vy * 0.5 + 8;
        roll.startRoll(car.trailer, 1, 7);
      } else roll.startRoll(car, 1, 1);
      run(60 * 3);
      const load = car.trailer.load;
      return { how, loadAtStart: 26, trailerPhase: car.trailer.roll?.phase || null,
        cabPhase: car.roll?.phase || null, lost: load?.lost, strap: +(load?.strap ?? 0).toFixed(2),
        looseAdded: game.cones.list.length - before };
    };
    report.rollTrailer = roller(game.ai[3], 'trailer');
    report.rollCab = roller(game.ai[2], 'cab');
    return report;
  });
  console.log(JSON.stringify(out, null, 1));
  console.log('errors ' + (errors.slice(0, 3).join(' | ') || 'none'));
} finally {
  await browser.close();
  server.stop?.();
}
