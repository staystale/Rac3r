// _gstreetmeasure.mjs - STREET RACE AI MEASURE (?streetraces; docs/specs/story-street-races.md S4):
// the field of a street race (streetTune at a difficulty and rep, 8 rivals of the player's class,
// traffic and litter on, 5 km) against the highway autopilot: how it ends (finish / got away /
// away), the player's place, how many rivals finished, the gap first to last, the sim time.
// GM_COMBOS="diff:rep,diff:rep" GM_RIVALS=8 node tools/scratch/_gstreetmeasure.mjs
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const combos = (process.env.GM_COMBOS || '1:0,1:1000,3:1000').split(',').map((each) =>
  each.split(':').map(Number));
const rivals = Number(process.env.GM_RIVALS || 8);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
try {
  for (const [diff, rep] of combos) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    page.on('pageerror', (err) => errors.push(String(err).slice(0, 120)));
    await gotoGame(page, `${server.url}/?pc=1&guide=0&menu=0&rules=0&noaudio=1&autopilot=1`);
    await page.mouse.click(195, 420);
    await page.waitForTimeout(800);
    await page.evaluate(async (arg) => {
      const street = await import('/src/story/streetrace.ts');
      window.__game.launch('highway', 'hatch-fwd', { ai: arg.rivals, diff: arg.diff,
        aiCars: 'class', aiTune: street.streetTune(arg.diff, arg.rep), road: 'motorway',
        scenery: 'countryside', traffic: 0.4, litter: 0.3, finish: 'km5' });
    }, { rivals, diff, rep });
    const started = Date.now();
    let state = '';
    while (Date.now() - started < 270000) {
      await page.waitForTimeout(5000);
      state = await page.evaluate(() => window.__game.flow && window.__game.flow.state);
      if (state === 'done') break;
    }
    const out = await page.evaluate(() => {
      const flow = window.__game.flow;
      const rows = flow.results || [];
      return { why: flow.endWhy, place: flow.myPlace, field: rows.length, t: Math.round(flow.endT || flow.t),
        finished: rows.filter((row) => row.done != null).length,
        gapM: rows.length ? Math.round(rows[0].s - rows[rows.length - 1].s) : null,
        fps: window.__game.fps };
    });
    console.log(`diff ${diff} rep ${rep} rivals ${rivals}: state ${state} ${JSON.stringify(out)}`
      + ` wall ${Math.round((Date.now() - started) / 1000)}s`);
    await page.close();
  }
} catch (err) {
  console.log('FAIL script error: ' + err);
}
console.log('page errors: ' + (errors.length ? [...new Set(errors)].join(' | ') : 'none'));
await browser.close();
process.exit(0);
