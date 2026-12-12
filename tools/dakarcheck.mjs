// dakarcheck.mjs - THE DAKAR STAGES, DRIVEN (?dakar): per stage, the game's own demo driver takes the
// player car down the route with 3 AI racers (deterministic, nothing drawn): the stage's time, the
// AI's progress, the gates passed and missed (game/gates.ts), the share of the run on sand, page
// errors.
//   STAGES=dakar-1,dakar-2 FRAMES=21000 node tools/dakarcheck.mjs (RAC3R_QUERY="&morestones=1" adds switches)
import { startServer, launchBrowser, extraQuery } from './lib/browser.mjs';
import { openPage, installDriver } from './lib/determinism.mjs';

const STAGES = (process.env.STAGES || 'dakar-1,dakar-2,dakar-3').split(',');
const FRAMES = Number(process.env.FRAMES || 24000), CHUNK = 600;
/** Page side: the skip test (a fresh page has the stage running under the driver). */
async function runSkipTest() {
  const game = window.__game, gates = await import('/src/game/gates.ts');
  const data = game.level.dakar;
  const put = (gate, along, off) => {
    const nx = -Math.sin(gate.heading), ny = Math.cos(gate.heading);
    game.car.x = gate.x + Math.cos(gate.heading) * along + nx * off;
    game.car.y = gate.y + Math.sin(gate.heading) * along + ny * off;
    game.car.vx = 0; game.car.vy = 0;
    window.__rt.step(2);
  };
  game.input.update = () => ({ steer: 0, throttle: 0, brake: 0, handbrake: 0, reverse: 0, shiftUp: false, shiftDown: false });
  const pass = (idx, off) => { for (const along of [-20, -10, 10, 20]) put(data.gates[idx], along, off); };
  const before = gates.gateBook();
  const stageState = game.stage.state;
  pass(0, 0); pass(1, 0); pass(2, 75); pass(3, 0);
  const afterThree = { ...gates.gateBook(), pen: game.stage.pen };
  return { stageState, before, missed: afterThree.missed, penAfterThree: afterThree.pen };
}

/**
 * The gate rule on a fresh page: the stage running under the driver, then the car put through
 * gates 0 and 1 (the middle), past gate 2 (75 m out of its line) and through gate 3: one gate
 * missed, 60 s on the stage.
 * @param stageId the stage
 * @returns 1 when the rule failed
 */
async function skipTest(stageId) {
  const errors = [];
  const page = await openPage(browser, srv.url, stageId, errors, '&dakar=1&noaudio=1&skip=world,ground,car' + extraQuery());
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
  await page.evaluate(([level]) => window.__game.launch(level, 'rally-4x4', { ai: 0 }), [stageId]);
  await page.waitForTimeout(400);
  await page.evaluate(installDriver);
  for (let tries = 0; tries < 20; tries++) {
    const state = await page.evaluate(() => { window.__rt.step(120); return window.__game.stage.state; });
    if (state === 'running') break;
  }
  const rule = await page.evaluate(runSkipTest);
  console.log(stageId, 'gate rule', JSON.stringify(rule));
  await page.context().close();
  return rule.stageState === 'running' && rule.missed === 1 && rule.penAfterThree === 60 ? 0 : 1;
}

const srv = await startServer();
let bad = 0, browser;
browser = await launchBrowser({ args: ['--disable-gpu'] });
try {
  for (const id of STAGES) {
    const errors = [];
    if (id === STAGES[0]) bad += await skipTest(id);
    const page = await openPage(browser, srv.url, id, errors, '&dakar=1&noaudio=1&skip=world,ground,car' + extraQuery());
    await page.evaluate(() => {
      dispatchEvent(new KeyboardEvent('keydown', { key: 'x' }));
      window.__rt.step(10);
    });
    await page.evaluate(([level]) => window.__game.launch(level, 'rally-4x4', { ai: 3 }), [id]);
    await page.waitForTimeout(400);
    await page.evaluate(installDriver);
    const log = [];
    let done = false;
    for (let frame = 0; frame < FRAMES && !done; frame += CHUNK) {
      const sample = await page.evaluate(async (chunk) => {
        window.__rt.step(chunk);
        const game = window.__game, gates = await import('/src/game/gates.ts');
        const sandNow = game.car.surface && game.car.surface.id === 'sand';
        return { state: game.stage.state, t: game.stage.t, pen: game.stage.pen, last: game.stage.last,
          book: gates.gateBook(), sand: sandNow,
          ai: game.ai.map((entry) => ({ prog: Math.round(entry.car._prog || 0),
            v: Math.round(Math.hypot(entry.car.vx, entry.car.vy)) })) };
      }, CHUNK);
      sample.at = frame + CHUNK;
      log.push(sample);
      if (sample.last != null) done = true;
    }
    const last = log[log.length - 1];
    const series = log.filter((item, idx) => idx % 6 === 5).map((item) =>
      `${Math.round(item.at / 60)}s:${item.ai.map((entry) => entry.prog).join('/')}`).join(' ');
    const sandShare = log.filter((item) => item.sand).length / log.length;
    console.log(id, JSON.stringify({ finished: done, stageS: +last.t.toFixed(1), pen: last.pen,
      stageTimeS: last.last, gates: last.book, sandShare: +sandShare.toFixed(2),
      aiProgress: series, frames: log.length * CHUNK }));
    if (errors.length) { bad++; console.log('PAGE ERRORS', errors.slice(0, 3).join(' | ')); }
    if (!done) bad++;
    await page.context().close();
  }
} finally { await browser.close(); srv.stop(); }
process.exit(bad ? 1 : 0);
