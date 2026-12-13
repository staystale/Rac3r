// _rigfollowleft.mjs - WHAT HOLDS THE OLD TRAILER after an AI put-back (scratch, ?rigfollow). A field of
// towing AI Scanyahs; after the green one rig's trailer is let go (pin free) and left to lie, then the
// rig is put back (game/ai.ts aiReset). Before and after: every trailer body in the world (the AI rigs'
// trailers, trailers in the traffic's cars, loose things off a load) and a walk over the game's
// objects for every path that still reaches the OLD trailer object.
// [LEVEL=highway] [LOSE=free|crash|roll] CHECK_PORT=8179 RAC3R_QUERY=rigfollow=1 node tools/scratch/_rigfollowleft.mjs
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
import { openPage, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';

const LEVEL_ID = process.env.LEVEL || 'highway', LOSE = process.env.LOSE || 'free';
const server = await startServer();
const browser = await launchBrowser();
const errors = [];
try {
  const page = await openPage(browser, server.url, LEVEL_ID, errors, '&cargoloose=1' + extraQuery());
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
  await page.evaluate(() => window.__rt.seed(1));
  await page.evaluate(launchLevel, [LEVEL_ID, { car: 'scanyah-r450', ai: 4, diff: 2, aiCars: 'same',
    traffic: 0, trailer: 'flatbed-pallets' }]);
  await page.waitForTimeout(SETTLE_MS);
  const out = await page.evaluate(async (how) => {
    const game = window.__game, ai = await import('/src/game/ai.ts'),
      state = await import('/src/game/state.ts'), rigstep = await import('/src/game/rigstep.ts'),
      roll = await import('/src/roll.ts');
    const run = (frames) => window.__rt.step(frames);
    // (every path from the game's objects to a target: a breadth walk, plain data only)
    const pathsTo = (target) => {
      const seen = new WeakSet(), found = [], queue = [['game', game], ['shared', state.shared]];
      let visited = 0;
      while (queue.length && visited < 600000) {
        const [path, node] = queue.shift();
        if (!node || typeof node !== 'object' || seen.has(node)) continue;
        if (node instanceof Node || node === window) continue;
        seen.add(node); visited++;
        if (node === target) { found.push(path); continue; }
        for (const key of Object.keys(node)) {
          let value; try { value = node[key]; } catch { continue; }
          if (value && typeof value === 'object') queue.push([path + '.' + key, value]);
        }
      }
      return found.slice(0, 8);
    };
    const bodies = () => {
      const trailers = rigstep.aiTrailers().map((trailer) => trailer.spec.id + '@' + trailer.x.toFixed(0)
        + ',' + trailer.y.toFixed(0) + (trailer.pinFree ? ' FREE' : ''));
      const traffic = game.traffic.cars.filter((car) => car.spec.id.startsWith('scanyah-trailer')).length;
      const loose = game.cones.list.filter((obj) => obj.fromLoad).length;
      return { aiTrailers: trailers, rigs: game.ai.filter((entry) => entry.car.trailer).length,
        trafficTrailers: traffic, looseFromLoad: loose, cones: game.cones.list.length };
    };
    run(60 * 16);
    const entry = game.ai[1], car = entry.car, old = car.trailer;
    if (how === 'free') old.pinFree = true;
    else if (how === 'roll') roll.startRoll(old, 1, 7);
    else { old.pinFree = true; old.load && (old.load.lost = 4); }
    run(60 * 3);
    const report = { lose: how, beforeBodies: bodies(), oldAt: [+old.x.toFixed(0), +old.y.toFixed(0)],
      cabAt: [+car.x.toFixed(0), +car.y.toFixed(0)], oldPinFree: old.pinFree, refsBefore: pathsTo(old) };
    ai.aiReset(entry, true);
    report.sameObject = car.trailer === old;
    report.afterNow = bodies();
    report.refsNow = pathsTo(old);
    run(60 * 3);
    report.afterLater = bodies();
    report.refsLater = pathsTo(old);
    return report;
  }, LOSE);
  console.log(JSON.stringify(out, null, 1));
  console.log('errors ' + (errors.slice(0, 3).join(' | ') || 'none'));
} finally {
  await browser.close();
  server.stop?.();
}
