// _roadfieldcheck.mjs (scratch) - ?roadversions steps e and f in the real game: the Skode Flabia
// at its stock (a road hatch field) and at its rally levels (the 4WD turbo class: its rally mates
// at their rally builds, spec-tagged), VS 5 AI at Thruston; prints each AI car's id, name, power
// and looks, and photographs the grid at 844x390 and 390x844.
//   CHECK_PORT=<port> node tools/scratch/_roadfieldcheck.mjs <outdir>
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const [OUT = 'shots/roadfield'] = process.argv.slice(2);
const CAR = 'flabia-r5', LEVEL = 'thruston', SETTLE_MS = 2500;
const SWITCHES = '&roadversions=1&upgradelooks=1&flabia=1&delta=1&sixcento=1&adumb=1&pugoat208=1';
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser();

/**
 * Launches the car at a set of levels and reports the AI field.
 * @param {object} page the page
 * @param {string} label the run's name
 * @param {object|null} levels the car's levels (null: its stock)
 * @param {string} shotPath where to photograph the grid
 */
async function runField(page, label, levels, shotPath) {
  const field = await page.evaluate(async ([carId, levelId, set]) => {
    const game = window.__game;
    game.launch(levelId, carId, { ai: 5, laps: 1, aiCars: 'class', levels: set || undefined });
    await new Promise((done) => setTimeout(done, 1500));
    return game.ai.map(({ car }) => [car.spec.id, JSON.stringify(car.spec.name),
      'power x' + car.mods.power.toFixed(2), 'drive ' + car.spec.drive,
      'looks ' + (car.spec.looks || '-')].join(' '));
  }, [CAR, LEVEL, levels]);
  console.log(label + ':\n  ' + field.join('\n  '));
  await page.waitForTimeout(SETTLE_MS);
  await page.screenshot({ path: shotPath });
}

try {
  for (const [width, height] of [[844, 390], [390, 844]]) {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2 });
    const page = await context.newPage(), errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await gotoGame(page, server.url + '/?touch=1&menu=0&guide=0&rules=0&loadscreen=0&noaudio=1'
      + SWITCHES);
    await page.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })));
    const rally = await page.evaluate(async (carId) => {
      const { rallyLevels } = await import('/src/carlevels.ts');
      return rallyLevels(carId);
    }, CAR);
    const size = width + 'x' + height;
    await runField(page, size + ' stock', null, `${OUT}/1-stock-${size}.png`);
    await runField(page, size + ' rally levels ' + JSON.stringify(rally), rally,
      `${OUT}/2-rally-${size}.png`);
    console.log(size + ' page errors: ' + (errors.length ? errors.join(' | ') : 'none'));
    await context.close();
  }
} finally {
  await browser.close();
  if (server.stop) server.stop();
  else server.child?.kill();
}
