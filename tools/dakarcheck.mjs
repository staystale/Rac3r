// dakarcheck.mjs - THE DAKAR STAGES, DRIVEN (?dakar): per stage, the game's own demo driver takes the
// player car down the route with 3 AI racers (deterministic, nothing drawn): the stage's time, the
// AI's progress, the gates passed and missed (game/gates.ts), the share of the run on sand, page
// errors.
//   STAGES=dakar-1,dakar-2 FRAMES=21000 node tools/dakarcheck.mjs
import { startServer, launchBrowser } from './lib/browser.mjs';
import { openPage, installDriver } from './lib/determinism.mjs';

const STAGES = (process.env.STAGES || 'dakar-1,dakar-2,dakar-3').split(',');
const FRAMES = Number(process.env.FRAMES || 24000), CHUNK = 600;
const srv = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
let bad = 0;
try {
  for (const id of STAGES) {
    const errors = [];
    const page = await openPage(browser, srv.url, id, errors, '&dakar=1&noaudio=1&skip=world,ground,car');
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
      log.push(sample);
      if (sample.state === 'done') done = true;
    }
    const last = log[log.length - 1];
    const sandShare = log.filter((item) => item.sand).length / log.length;
    console.log(id, JSON.stringify({ finished: done, stageS: +last.t.toFixed(1), pen: last.pen,
      last: last.last, gates: last.book, sandShare: +sandShare.toFixed(2),
      minutes: +(last.t / 60).toFixed(2), ai: last.ai, frames: log.length * CHUNK }));
    if (errors.length) { bad++; console.log('PAGE ERRORS', errors.slice(0, 3).join(' | ')); }
    if (!done) bad++;
    await page.context().close();
  }
} finally { await browser.close(); srv.stop(); }
process.exit(bad ? 1 : 0);
