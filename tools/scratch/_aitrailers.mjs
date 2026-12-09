// _aitrailers.mjs - THE AI RIGS' TRAILERS, MEASURED (scratch, 12-08, ?aitrailers). A race of the player's
// Scanyah and its trailer (TRAILER) against AI of its class (the Scanyah and the Volvoh), the real game's
// sim stepped by hand, the demo driver on the player (?autopilot): per car after RUN_S s of sim - its
// trailer (the cargo id, or none), whether the pin is free, the biggest pin gap (m), its progress round
// the lap (m) and laps, the damage hits, rolls; the player's too.
// [LEVEL=thruston] [TRAILER=curtain] [AI=3] [RUN_S=90] [RAC3R_QUERY="&aitrailers=1&cargo=1&cargomore=1"]
//   CHECK_PORT=8099 node tools/scratch/_aitrailers.mjs
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
import { openPage, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';

const LEVEL_ID = process.env.LEVEL || 'thruston', RUN_S = Number(process.env.RUN_S || 90);
const SKIP = '&skip=world,ground,car&autopilot=1' + extraQuery();

const server = await startServer();
const browser = await launchBrowser();
try {
  const errors = [];
  const page = await openPage(browser, server.url, LEVEL_ID, errors, SKIP);
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
  await page.evaluate((seed) => window.__rt.seed(seed), 1);
  await page.evaluate(launchLevel, [LEVEL_ID, { car: 'scanyah-r450', ai: Number(process.env.AI || 3), diff: 2, aiCars: 'class',
    traffic: 0, ...(process.env.TRAILER && process.env.TRAILER !== 'curtain' ? { trailer: process.env.TRAILER } : {}) }]);
  await page.waitForTimeout(SETTLE_MS);
  await page.evaluate(() => { window.__ta = { gap: new Map() }; });
  const frames = RUN_S * 60;
  for (let done = 0; done < frames; done += 600) {
    await page.evaluate((count) => {
      const game = window.__game;
      for (let i = 0; i < count; i++) {
        window.__rt.step(1);
        for (const car of [game.car, ...game.ai.map((entry) => entry.car)]) {
          if (car.trailer) window.__ta.gap.set(car, Math.max(window.__ta.gap.get(car) ?? 0, car.trailer.pinGap || 0));
        }
      }
    }, Math.min(600, frames - done));
  }
  const rows = await page.evaluate(() => {
    const game = window.__game, total = game.level.subtrack ? game.level.subtrack.totalDist : 0;
    const describe = (car, who) => ({ who, id: String(car.spec.id).split('#')[0], trailer: car.trailer ? (car.trailer.spec.cargo || 'curtain') : null,
      pinFree: car.trailer ? !!car.trailer.pinFree : null, pinGapMax: +(window.__ta.gap.get(car) ?? 0).toFixed(3),
      progressM: Math.round(car._prog ?? 0), laps: total ? +((car._prog ?? 0) / total).toFixed(2) : 0, dmgHits: car.dmgHits || 0,
      rolled: !!(car.roll && car.roll.phase !== 'none'), speed: +Math.hypot(car.vx, car.vy).toFixed(1) });
    return [describe(game.car, 'player'), ...game.ai.map((entry, i) => describe(entry.car, 'ai' + i))];
  });
  for (const row of rows) console.log('CAR ' + JSON.stringify(row));
  console.log('errors ' + (errors.slice(0, 2).join(' | ') || 'none'));
} finally {
  await browser.close();
  server.stop();
}
