// _gstreetsim.mjs - STREET RACE FIELDS, HEADLESS (?streetraces; docs/specs/story-street-races.md S4):
// the game's own sim, stepped on the fake clock (tools/lib/determinism.mjs, as simhash does: no
// real time, so a slow machine only makes it take longer): a street race of GS_RIVALS rivals of
// the player's class at a difficulty (the rivals' dials from streetTune at GS_REP rep), traffic and
// litter on, GS_KM km, the demo driver on the player car. Per run: how it ended (finish / away /
// getaway), the player's place, the rivals home, the gap first to last, the AI cars that were hit,
// and whether it stalled (nobody moved for 30 s).
// GS_PLAYER=autopilot (the game's highway autopilot, default) or demo (the circuit demo driver).
// GS_COMBOS="rivals:diff,rivals:diff" GS_REP=300 GS_KM=3 GS_CAP=240 node tools/scratch/_gstreetsim.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { openPage, SETTLE_MS, installDriver } from '../lib/determinism.mjs';

const combos = (process.env.GS_COMBOS || '3:1,10:1,20:1').split(',').map((each) =>
  each.split(':').map(Number));
const rep = Number(process.env.GS_REP || 300), km = Number(process.env.GS_KM || 3);
const capSeconds = Number(process.env.GS_CAP || 240), STEP = 60, SEED = 0x5eed;

/** Page side: what the race looks like now. */
function snapshot() {
  const game = window.__game, flow = game.flow;
  const rows = flow.results || [];
  return { state: flow.state, why: flow.endWhy || null, t: flow.t, dist: Math.round(game.hwDist),
    place: flow.order ? flow.order() : null, field: flow.entries.length,
    hit: game.ai.filter((entry) => (entry.car.dmgHits || 0) > 0).length,
    hits: game.ai.reduce((sum, entry) => sum + (entry.car.dmgHits || 0), 0),
    finished: rows.filter((row) => row.done != null).length, myPlace: flow.myPlace,
    gapM: rows.length ? Math.round(rows[0].s - rows[rows.length - 1].s) : null,
    aiS: game.ai.map((entry) => Math.round(entry.car._hwf ? entry.car._hwf.s : 0)) };
}

const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
try {
  for (const [rivals, diff] of combos) {
    const page = await openPage(browser, server.url, 'highway', errors,
      '&skip=world,ground,car&autopilot=1');
    await page.evaluate(() => {
      dispatchEvent(new KeyboardEvent('keydown', { key: 'x' }));
      window.__rt.step(10);
    });
    await page.evaluate((seed) => window.__rt.seed(seed), SEED);
    await page.evaluate(async (arg) => {
      const street = await import('/src/story/streetrace.ts');
      window.__game.launch('highway', 'hatch-fwd', { ai: arg.rivals, diff: arg.diff,
        aiCars: 'class', aiTune: street.streetTune(arg.diff, arg.rep), road: 'motorway',
        scenery: 'countryside', traffic: 0.4, litter: 0.3, finish: 'km' + arg.km });
    }, { rivals, diff, rep, km });
    await page.waitForTimeout(SETTLE_MS);
    if (process.env.GS_PLAYER === 'demo') await page.evaluate(installDriver);
    else await page.evaluate(() => window.__game.setAutopilot(true));
    const began = Date.now();
    let last = null, still = 0, lastDist = -1, verdict = 'timeout';
    for (let seconds = 0; seconds < capSeconds; seconds += 1) {
      await page.evaluate((count) => window.__rt.step(count), STEP);
      last = await page.evaluate(snapshot);
      if (last.state === 'done') {
        verdict = last.why;
        break;
      }
      still = last.dist === lastDist ? still + 1 : 0;
      lastDist = last.dist;
      if (still >= 30) {
        verdict = 'STALLED';
        break;
      }
    }
    console.log(`rivals ${rivals} diff ${diff} rep ${rep} ${km} km: ${verdict} at ${last.t.toFixed(0)}`
      + ` s sim, place ${last.myPlace ?? last.place}/${last.field}, rivals home ${last.finished}`
      + `, gap first-last ${last.gapM} m, AI hit ${last.hit}/${rivals} (${last.hits} hits), the`
      + ` player ${last.dist} m, rivals at ${last.aiS.slice(0, 6).join(',')} m, wall`
      + ` ${Math.round((Date.now() - began) / 1000)} s`);
    await page.context().close();
  }
} catch (err) {
  console.log('FAIL script error: ' + err);
}
console.log('page errors: ' + (errors.length ? [...new Set(errors)].slice(0, 3).join(' | ') : 'none'));
await browser.close();
server.stop?.();
process.exit(0);
