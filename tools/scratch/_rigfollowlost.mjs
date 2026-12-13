// _rigfollowlost.mjs - AN AI RIG THAT LOSES ITS TRAILER (scratch, ?rigfollow). Towing AI Scanyahs (you a
// towing Scanyah, 4 AI; MIX=1: a mixed field, cars and rigs), per level:
//  natural  40 s from the launch, nothing forced: per rig when its pin first let go, when it was put
//           back (its trailer object replaced), how many times
//  forced   at 16 s: rig 1 pin let go, rig 2 trailer thrown into a roll alone, rig 3 cab rolled, and
//           YOUR trailer's pin let go (yours must never be put back); 25 s on
// Each: the field's trailer bodies before and after, whether the old one is out of the field's list,
// put back y/n and after how many seconds. LEVEL=highway|thruston|oldwobbly|<stage id>
// CHECK_PORT=8179 [RAC3R_QUERY=rigfollow=1[&rigstart=1]] node tools/scratch/_rigfollowlost.mjs
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
import { openPage, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';

const LEVEL_ID = process.env.LEVEL || 'highway';
const server = await startServer();
const browser = await launchBrowser();
const errors = [];
/** Page side: the observation of one case. */
async function observe(how) {
  const game = window.__game, rigstep = await import('/src/game/rigstep.ts'),
    roll = await import('/src/roll.ts');
  const run = (frames) => window.__rt.step(frames);
  const rigs = game.ai.filter((entry) => entry.car.trailer);
  const state = () => ({ rigs: game.ai.filter((entry) => entry.car.trailer).length,
    bodies: rigstep.aiTrailers().length, free: rigstep.aiTrailers().filter((t) => t.pinFree).length });
  const report = { rigsAtStart: rigs.length, before: state() };
  if (!rigs.length) return report;
  const watch = rigs.map((entry) => ({ entry, first: entry.car.trailer, free: null, back: null, count: 0,
    olds: [] }));
  const mine = game.car.trailer;
  const tick = (seconds) => {
    for (const w of watch) {
      const trailer = w.entry.car.trailer;
      if (trailer !== w.first && trailer !== w.last) {
        w.count++; w.back ??= +seconds.toFixed(1); w.olds.push(w.last ?? w.first);
      }
      w.last = trailer;
      if (w.free === null && trailer.pinFree) w.free = +seconds.toFixed(1);
    }
  };
  let seconds = 0;
  const forced = how === 'forced';
  if (forced) {
    run(60 * 16);
    const [, one, two, three] = watch;
    if (one) one.entry.car.trailer.pinFree = true;
    if (two) roll.startRoll(two.entry.car.trailer, 1, 7);
    if (three) roll.startRoll(three.entry.car, 1, 1);
    if (mine) mine.pinFree = true;
    report.forcedAt = 16;
    for (const w of watch) { w.first = w.entry.car.trailer; w.last = w.first; w.free = null; w.back = null; w.count = 0; }
    seconds = 0;
  }
  const total = forced ? 25 : 40;
  for (let half = 0; half < total * 2; half++) { run(30); seconds += 0.5; tick(seconds); }
  report.after = state();
  report.rows = watch.map((w, index) => ({ rig: index, pinFreeAt: w.free, putBackAt: w.back, putBacks: w.count,
    oldStillInField: w.olds.some((old) => rigstep.aiTrailers().includes(old)),
    endsFree: !!w.entry.car.trailer.pinFree }));
  if (forced) report.yours = { sameTrailer: game.car.trailer === mine, pinFree: !!game.car.trailer?.pinFree };
  return report;
}
try {
  for (const how of ['natural', 'forced']) {
    const page = await openPage(browser, server.url, LEVEL_ID, errors, '&cargoloose=1' + extraQuery());
    await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
    await page.evaluate(() => window.__rt.seed(1));
    await page.evaluate(launchLevel, [LEVEL_ID, { car: 'scanyah-r450', ai: 4, diff: 2,
      ...(process.env.MIX === '1' ? {} : { aiCars: 'same' }), traffic: 0, trailer: 'flatbed-pallets' }]);
    await page.waitForTimeout(SETTLE_MS);
    const report = await page.evaluate(observe, how);
    console.log(how + ' ' + JSON.stringify(report));
    await page.context().close();
  }
  console.log('errors ' + (errors.slice(0, 3).join(' | ') || 'none'));
} finally {
  await browser.close();
  server.stop?.();
}
