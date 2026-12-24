// _gstreetdials.mjs - HOW MUCH ONE AI DIAL CHANGES A RACE (docs/specs/story-street-races.md, the
// career ramp): the game's sim on the fake clock (tools/lib/determinism.mjs), the same seed and
// field every seed, the highway autopilot as the player, GD_RIVALS rivals of the player's class on
// a motorway with traffic 0.4; ONE dial of the field's AiTune (ai/tune.ts) moved at a time off the
// GAME preset. Per run, at GD_SECONDS sim seconds: how far the leader, the median and the last
// rival have got from where they started (the mean over GD_SEEDS seeds), the spread between first and last, the rivals that were
// hit (and the hits), and the rivals slower than half the leader's distance (broken or stuck).
// GD_RUNS="skill:0.2,skill:0.4,pace:0.2" GD_SECONDS=70 node tools/scratch/_gstreetdials.mjs
// (GD_LEVEL=a circuit track measures lap progress; GD_CEIL=difficulty row; dial ramp:REP = the career ramp)
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { openPage, SETTLE_MS } from '../lib/determinism.mjs';

const runs = (process.env.GD_RUNS || 'skill:0.5').split(',').map((each) => each.split(':'));
const rivals = Number(process.env.GD_RIVALS || 8), seconds = Number(process.env.GD_SECONDS || 70);
const STEP = 60, SEEDS = [0x5eed, 0x1111, 0x2222, 0x3333].slice(0, Number(process.env.GD_SEEDS || 3));
const level = process.env.GD_LEVEL || 'highway', ceil = Number(process.env.GD_CEIL ?? 1);
const onRoad = level === 'highway';
const traffic = Number(process.env.GD_TRAFFIC ?? 0.4);

/** Page side: every rival's road distance now. */
function distances() {
  const game = window.__game;
  return { t: game.flow ? game.flow.t : 0, s: game.ai.map((entry) => entry.car._hwf?.s ?? entry.car._prog ?? 0), hits: game.ai.map((entry) => entry.car.dmgHits || 0) };
}

setTimeout(() => { console.log('TIMEOUT'); process.exit(1); }, 840000);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
try {
  for (const [dial, value] of runs) {
    const totals = { leader: 0, median: 0, last: 0, hurt: 0, hits: 0 };
    for (const SEED of SEEDS) {
    const page = await openPage(browser, server.url, level, errors,
      (onRoad ? '&skip=world,ground,car&autopilot=1' : '&skip=world,ground,car')
      + (process.env.GD_NOCAP ? '' : '&careerramp=1'));
    await page.evaluate(() => {
      dispatchEvent(new KeyboardEvent('keydown', { key: 'x' }));
      window.__rt.step(10);
    });
    await page.evaluate((seed) => window.__rt.seed(seed), SEED);
    await page.evaluate(async (arg) => {
      const tune = await import('/src/ai/tune.ts');
      // (dial 'diff': the DIFFICULTY row itself - pace, line, wander, mistakes - with its preset)
      const row = arg.dial === 'diff' ? arg.value : arg.ceil;
      const dials = { ...tune.tuneOf(row), custom: true };
      if (arg.dial === 'ramp') {
        // (dial 'ramp': the career ramp at rep = value, from the FLOOR row to the ceiling row at 1000)
        const traits = await import('/src/ai/traits.ts');
        const share = Math.min(1, arg.value / 1000), top = { ...traits.DIFFICULTIES[row] };
        const floor = { pace: 0.70, lineQ: 0.40, wander: 2.6, mistake: 0.30, slip: 0.20 };
        for (const key of Object.keys(floor)) {
          traits.DIFFICULTIES[row][key] = floor[key] + (top[key] - floor[key]) * share;
        }
        const low = { skill: 0.12 + 0.06 * row, pace: 0.3, mistakes: 0.85, aggression: 0.25, risk: 0.3 };
        dials.ceilPace = top.pace;
        for (const key of Object.keys(low)) dials[key] = low[key] + (dials[key] - low[key]) * share;
      } else if (arg.dial !== 'none' && arg.dial !== 'diff') dials[arg.dial] = arg.value;
      const opts = { ai: arg.rivals, diff: row, aiCars: 'class', aiTune: dials };
      if (arg.onRoad) {
        Object.assign(opts, { road: 'motorway', scenery: 'countryside', traffic: arg.traffic,
          litter: 0.3, finish: 'km20' });
      } else Object.assign(opts, { laps: 9 });
      window.__game.launch(arg.level, 'hatch-fwd', opts);
    }, { dial, value: Number(value), rivals, traffic, ceil, level, onRoad });
    await page.waitForTimeout(SETTLE_MS);
    if (SEED === SEEDS[0]) {
      console.log(dial + '=' + value + ' rival 0 traits: ' + await page.evaluate(() => {
        const first = window.__game.ai[0], got = first.drv?.traits ?? first.traits ?? first.car._traits;
        return got ? ['pace', 'wander', 'lineQ', 'mistake', 'skill'].map((key) => key + ' '
          + got[key].toFixed(2)).join(', ') : 'keys ' + Object.keys(first).join('/');
      }));
    }
    if (onRoad) await page.evaluate(() => window.__game.setAutopilot(true));
    let base = null, now = null;
    for (let at = 0; at < seconds + 5; at++) {
      await page.evaluate((count) => window.__rt.step(count), STEP);
      now = await page.evaluate(distances);
      // (a circuit has no flow clock: one step is one sim second)
      if (!onRoad) now.t = at + 1;
      if (!base && now.t >= 1) base = now;
      if (base && now.t >= seconds) break;
    }
    if (process.env.GD_CAPS && SEED === SEEDS[0]) {
      // (what holds each rival's speed: plan x pace, the cap it is held to, the speed it has)
      console.log(dial + '=' + value + ' caps ' + (await page.evaluate(() => window.__game.ai
        .map((entry) => { const st = entry.drv.state, car = entry.car; return [car._hwf?.v, st.vPlan, st.vT,
          st.capBinds ? 'held' : 'free'].map((x) => (typeof x === 'number' ? x.toFixed(1) : x)).join('/'); })
        .join(' '))) + ' (speed/plan/target/held)');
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
