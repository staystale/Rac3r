// _pitlongshots.mjs - ?pitsall: LONG VEHICLES IN THE PIT BOXES at the game's zoom. A race at the
// venue with PIT STOPS on, your car and 5 AI of the same model (a bus, a rig with its trailer),
// each given its box by the game's own pick (world/pitpick.ts pickBox, one after the other) and
// stood in it with its trailer lined up; the boxes given, the boxes each lies across, and the
// boxes left free printed; one picture a size, then your PIT STOP menu as the game opens it
// (the car still in its box).
//   CHECK_PORT=<port> RAC3R_QUERY="&pitsall=1" node tools/scratch/_pitlongshots.mjs <outdir> <tag> [car,car]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
import { openPage, launchLevel } from '../lib/determinism.mjs';

const [OUT = 'shots/pitlong', TAG = 'after', CARS = 'skool-bus,scanyah-r450'] = process.argv.slice(2);
const LEVEL_ID = process.env.LEVEL || 'brands-snatch';
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser();

/** Page side: every car given a box in turn, stood in it; the boxes each lies across. */
async function stage() {
  const game = window.__game, pits = game.level.pits;
  const { pickBox, boxSpan } = await import('/src/world/pitpick.ts');
  const { lineUpTrailer } = await import('/src/physics/trailer.ts');
  const cars = [game.car, ...game.ai.map((entry) => entry.car)];
  const rows = [];
  for (const car of cars) {
    const index = pickBox(pits, car, cars);
    car._pitPick = index;
    if (index < 0) { rows.push('none'); continue; }
    const box = pits.boxes[index], span = boxSpan(car, pits.boxes);
    Object.assign(car, { x: box.x, y: box.y, heading: box.heading, vx: 0, vy: 0, yawRate: 0 });
    car._p = null;
    if (car.trailer) lineUpTrailer(car, car.trailer);
    rows.push(`${car.spec.id}:${index}(-${span.behind}/+${span.ahead})`);
  }
  const used = new Set();
  cars.forEach((car) => {
    if (car._pitPick < 0) return;
    const span = boxSpan(car, pits.boxes);
    for (let index = car._pitPick - span.behind; index <= car._pitPick + span.ahead; index++) {
      used.add(index);
    }
  });
  game.renderer.snap(game.car);
  const free = pits.boxes.map((box, index) => index).filter((index) => !used.has(index));
  return { rows, free: free.join(',') };
}

try {
  for (const id of CARS.split(',')) {
    for (const [width, height] of [[844, 390], [390, 844]]) {
      const errors = [];
      const page = await openPage(browser, server.url, LEVEL_ID, errors, '&pitstops=1' + extraQuery(), 2);
      await page.setViewportSize({ width, height });
      await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
      await page.evaluate(launchLevel, [LEVEL_ID, { car: id, ai: 5, laps: 5, pits: true, aiCars: 'same' }]);
      await page.evaluate(() => window.__rt.step(60 * 6));
      const staged = await page.evaluate(stage);
      await page.evaluate(() => window.__rt.step(3));
      await page.screenshot({ path: `${OUT}/pitlong-${TAG}-${id}-${width}x${height}.png` });
      await page.evaluate(() => window.__rt.step(150));
      const menu = await page.evaluate(() => Boolean(document.querySelector('#menu .pane')));
      if (menu) await page.screenshot({ path: `${OUT}/pitlong-${TAG}-${id}-menu-${width}x${height}.png` });
      console.log(`${id} ${width}x${height}: boxes ${staged.rows.join(' ')}; boxes left free ${staged.free}; `
        + `menu opened ${menu}; page errors ${errors.slice(0, 2).join(' | ') || 'none'}`);
      await page.close();
    }
  }
} finally {
  await browser.close();
  server.stop();
}
process.exit(0);
