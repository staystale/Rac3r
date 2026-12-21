// ge-wrcfield.mjs - AN ALL-WRC FIELD on a rally stage: the player's WRC car (its build picked, at
// its race levels) and 11 AI dealt from its class (VS AI: the class), the demo driver on the
// player, the fake clock stepped until every AI is home or the cap; prints each AI's car and
// build, how many are home (the race flow's finish times), page errors. Pictures none (nothing is drawn: &skip).
// STAGE=sweaty-lamb FRAMES=24000 node tools/scratch/ge-wrcfield.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { openPage, installDriver, SETTLE_MS } from '../lib/determinism.mjs';

const STAGE = process.env.STAGE || 'sweaty-lamb', CAP = +(process.env.FRAMES || 24000);
const STEP = 300;
const server = await startServer();
const browser = await launchBrowser();
const errors = [];
try {
  const page = await openPage(browser, server.url, STAGE, errors, '&skip=world,ground,car');
  await page.evaluate(() => {
    dispatchEvent(new KeyboardEvent('keydown', { key: 'x' }));
    window.__rt.step(10);
  });
  await page.evaluate(([stage]) => {
    const race = { engine: 8, body: 8, suspension: 8, drivetrain: 8, quality: 8 };
    window.__game.launch(stage, 'wrz-awd', { ai: 11, aiCars: 'class', diff: 2, laps: 1,
      build: 'wrz-awd:wrc', levels: race });
  }, [STAGE]);
  await page.waitForTimeout(SETTLE_MS);
  await page.evaluate(installDriver);
  const field = await page.evaluate(() => window.__game.ai.map((entry) => ({
    id: entry.car.spec.id, build: entry.car.build, name: entry.car.spec.name })));
  console.log('field:', field.map((car) => `${car.id} [${car.build}]`).join(', '));
  const status = () => page.evaluate(() => {
    const game = window.__game;
    const entries = game.flow ? game.flow.entries.filter((entry) => !entry.player) : [];
    return { done: entries.filter((entry) => entry.finish != null).length,
      state: game.flow ? game.flow.state : 'no flow', raceT: Math.round(game.race.t) };
  });
  let frames = 0, now = await status();
  while (frames < CAP && now.done < field.length && now.state !== 'done') {
    await page.evaluate((count) => window.__rt.step(count), STEP);
    frames += STEP;
    now = await status();
  }
  console.log(`after ${frames} frames (race time ${now.raceT} s, flow ${now.state}): `
    + `${now.done} of ${field.length} AI home`);
  const prog = await page.evaluate(() => window.__game.ai.map((entry) =>
    Math.round(entry.car._prog || 0)));
  console.log('progress m:', prog.join(' '));
} finally {
  await browser.close();
  server.stop();
}
console.log('page errors:', errors.length, errors.slice(0, 3).join(' | '));
process.exit(errors.length ? 1 : 0);
