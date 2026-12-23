// _gstreetdials.mjs - HOW MUCH ONE AI DIAL CHANGES A RACE (docs/specs/story-street-races.md, the
// career ramp): the game's sim on the fake clock (tools/lib/determinism.mjs), the same seed and
// field every seed, the highway autopilot as the player, GD_RIVALS rivals of the player's class on
// a motorway with traffic 0.4; ONE dial of the field's AiTune (ai/tune.ts) moved at a time off the
// GAME preset. Per run, at GD_SECONDS sim seconds: how far the leader, the median and the last
// rival have got from where they started (the mean over GD_SEEDS seeds), the spread between first and last, the rivals that were
// hit (and the hits), and the rivals slower than half the leader's distance (broken or stuck).
// GD_RUNS="skill:0.2,skill:0.4,pace:0.2" GD_SECONDS=70 node tools/scratch/_gstreetdials.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { openPage, SETTLE_MS } from '../lib/determinism.mjs';

const runs = (process.env.GD_RUNS || 'skill:0.5').split(',').map((each) => each.split(':'));
const rivals = Number(process.env.GD_RIVALS || 8), seconds = Number(process.env.GD_SECONDS || 70);
const STEP = 60, SEEDS = [0x5eed, 0x1111, 0x2222, 0x3333].slice(0, Number(process.env.GD_SEEDS || 3));
const traffic = Number(process.env.GD_TRAFFIC ?? 0.4);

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
    const totals = { leader: 0, median: 0, last: 0, hurt: 0, hits: 0 };
    for (const SEED of SEEDS) {
    const page = await openPage(browser, server.url, 'highway', errors,
      '&skip=world,ground,car&autopilot=1');
    await page.evaluate(() => {
      dispatchEvent(new KeyboardEvent('keydown', { key: 'x' }));
      window.__rt.step(10);
    });
    await page.evaluate((seed) => window.__rt.seed(seed), SEED);
    await page.evaluate(async (arg) => {
      const tune = await import('/src/ai/tune.ts');
      // (dial 'diff': the DIFFICULTY row itself - pace, line, wander, mistakes - with its preset)
      const row = arg.dial === 'diff' ? arg.value : 1;
      const dials = { ...tune.tuneOf(row), custom: true };
      if (arg.dial !== 'none' && arg.dial !== 'diff') dials[arg.dial] = arg.value;
      window.__game.launch('highway', 'hatch-fwd', { ai: arg.rivals, diff: row, aiCars: 'class',
        aiTune: dials, road: 'motorway', scenery: 'countryside', traffic: arg.traffic, litter: 0.3,
        finish: 'km20' });
    }, { dial, value: Number(value), rivals, traffic });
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
    totals.leader += gone[0];
    totals.median += median;
    totals.last += gone[gone.length - 1];
    totals.hurt += hurt;
    totals.hits += now.hits.reduce((sum, count) => sum + count, 0);
    await page.context().close();
    }
    const mean = (sum) => Math.round(sum / SEEDS.length);
    console.log(`${dial}=${value}: leader ${mean(totals.leader)} m, median ${mean(totals.median)} m,`
      + ` last ${mean(totals.last)} m, spread ${mean(totals.leader - totals.last)} m, rivals hit`
      + ` ${(totals.hurt / SEEDS.length).toFixed(1)}/${rivals} (${(totals.hits / SEEDS.length).toFixed(1)}`
      + ` hits), ${SEEDS.length} seeds, t ${seconds} s, traffic ${traffic}`);
  }
} catch (err) {
  console.log('FAIL script error: ' + err);
}
console.log('page errors: ' + (errors.length ? [...new Set(errors)].slice(0, 3).join(' | ') : 'none'));
await browser.close();
server.stop?.();
process.exit(0);
