// _gstreetdials.mjs - HOW MUCH ONE AI DIAL CHANGES A RACE (docs/specs/story-street-races.md, the
// career ramp): the game's sim on the fake clock (tools/lib/determinism.mjs), the same seed and
// field every time, the highway autopilot as the player, GD_RIVALS rivals of the player's class on
// a motorway with traffic 0.4; ONE dial of the field's AiTune (ai/tune.ts) moved at a time off the
// GAME preset. Per run, at GD_SECONDS sim seconds: how far the leader, the median and the last
// rival have got from where they started, the spread between first and last, the rivals that were
// hit (and the hits), and the rivals slower than half the leader's distance (broken or stuck).
// GD_RUNS="skill:0.2,skill:0.4,pace:0.2" GD_SECONDS=70 node tools/scratch/_gstreetdials.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { openPage, SETTLE_MS } from '../lib/determinism.mjs';

const runs = (process.env.GD_RUNS || 'skill:0.5').split(',').map((each) => each.split(':'));
const rivals = Number(process.env.GD_RIVALS || 8), seconds = Number(process.env.GD_SECONDS || 70);
const STEP = 60, SEED = 0x5eed;

/** Page side: every rival's road distance now. */
function distances() {
  const game = window.__game;
  return { t: game.flow ? game.flow.t : 0, s: game.ai.map((entry) => (entry.car._hwf
    ? entry.car._hwf.s : 0)), hits: game.ai.map((entry) => entry.car.dmgHits || 0) };
}

const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
try {
  for (const [dial, value] of runs) {
    const page = await openPage(browser, server.url, 'highway', errors,
      '&skip=world,ground,car&autopilot=1');
    await page.evaluate(() => {
      dispatchEvent(new KeyboardEvent('keydown', { key: 'x' }));
      window.__rt.step(10);
    });
    await page.evaluate((seed) => window.__rt.seed(seed), SEED);
    await page.evaluate(async (arg) => {
      const tune = await import('/src/ai/tune.ts');
      const dials = { ...tune.tuneOf(1), custom: true };
      if (arg.dial !== 'none') dials[arg.dial] = arg.value;
      window.__game.launch('highway', 'hatch-fwd', { ai: arg.rivals, diff: 1, aiCars: 'class',
        aiTune: dials, road: 'motorway', scenery: 'countryside', traffic: 0.4, litter: 0.3,
        finish: 'km20' });
    }, { dial, value: Number(value), rivals });
    await page.waitForTimeout(SETTLE_MS);
    await page.evaluate(() => window.__game.setAutopilot(true));
    let base = null, now = null;
    for (let at = 0; at < seconds + 5; at++) {
      await page.evaluate((count) => window.__rt.step(count), STEP);
      now = await page.evaluate(distances);
      if (!base && now.t >= 1) base = now;
      if (base && now.t >= seconds) break;
    }
    const gone = now.s.map((value, i) => value - base.s[i]).sort((first, second) => second - first);
    const median = gone[Math.floor(gone.length / 2)];
    const hurt = now.hits.filter((count) => count > 0).length;
    console.log(`${dial}=${value}: leader ${Math.round(gone[0])} m, median ${Math.round(median)} m,`
      + ` last ${Math.round(gone[gone.length - 1])} m, spread ${Math.round(gone[0] - gone[gone.length - 1])}`
      + ` m, hit ${hurt}/${rivals} (${now.hits.reduce((sum, count) => sum + count, 0)} hits), slow`
      + ` ${gone.filter((value) => value < gone[0] / 2).length} at t ${now.t.toFixed(0)} s`);
    await page.context().close();
  }
} catch (err) {
  console.log('FAIL script error: ' + err);
}
console.log('page errors: ' + (errors.length ? [...new Set(errors)].slice(0, 3).join(' | ') : 'none'));
await browser.close();
server.stop?.();
process.exit(0);
