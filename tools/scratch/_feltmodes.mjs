// _feltmodes.mjs - the AI in the real game on every start / road / mode type, ?feltgrip off vs on,
// per seed: the player on autopilot, N AI (diff 2), SECS seconds after the green sampled every
// 0.2 s: the AI's mean speed, car-time off the road (past the edge + 0.5 m), car-time off and above
// 10 m/s, spins (sliding > 70 deg above 4 m/s), the laps / progress the AI made.
// node tools/scratch/_feltmodes.mjs [modes comma list] [seeds comma list] [seconds] [ai]
// modes: circuit, snow, wet, rx, stage, highway, dakar. One JSON line per run.
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const [modeArg = 'circuit,snow,wet,rx,stage,highway,dakar', seedArg = '1,2', secArg = '60',
  aiArg = '5'] = process.argv.slice(2);
const MODES = {
  circuit: { level: 'thruston', opts: {} },
  snow: { level: 'thruston', opts: { weather: { mode: 'snow', season: 0 } } },
  wet: { level: 'thruston', opts: { weather: { mode: 'rain', season: 3 } } },
  rx: { level: 'knobhill', opts: { rx: true } },
  stage: { level: 'sardinia', opts: {}, query: '&sardinia=1' },
  highway: { level: 'highway', opts: { road: null } },
  dakar: { level: 'dakar-1', opts: {}, query: '&dakar=1' },
};
const srv = await startServer();
const browser = await launchBrowser();
try {
  for (const mode of modeArg.split(',')) {
    for (const seed of seedArg.split(',')) {
      for (const felt of [0, 1]) {
        const spec = MODES[mode];
        const context = await browser.newContext({ viewport: { width: 844, height: 390 } });
        const page = await context.newPage();
        const errors = [];
        page.on('pageerror', (error) => errors.push(error.message));
        const query = `&seed=${seed}${felt ? '&feltgrip=1' : ''}${spec.query || ''}`;
        await gotoGame(page, srv.url + '/?pc=1&guide=0&menu=0&noaudio=1&autopilot=1' + query);
        await page.mouse.click(400, 200);
        await page.waitForTimeout(2500);
        const res = await page.evaluate(async ([spec, secs, ai]) => {
          const game = window.__game, lab = await import('/src/lab.js');
          game.launch(spec.level, game.car.spec.id, { ai, diff: 2, ...spec.opts });
          await new Promise((done) => setTimeout(done, 400));
          const sub = lab.LEVEL.subtrack, half = sub ? sub.width / 2 : 1e9;
          const tally = { n: 0, off: 0, fast: 0, spins: 0, vSum: 0, vN: 0, greenAt: null, id: lab.LEVEL.id };
          const spinT = new Map();
          for (let tick = 0; tick < secs * 5; tick++) {
            await new Promise((done) => setTimeout(done, 200));
            if (tally.greenAt === null && game.start.green) tally.greenAt = game.start.t;
            if (!game.start.green) { tick--; if (tick < -300) break; continue; }
            for (const entry of game.ai) {
              const car = entry.car, speed = Math.hypot(car.vx, car.vy);
              const past = sub ? lab.querySubtrack(sub, car.x, car.y).dist - half : -1;
              tally.n++; tally.vSum += speed; tally.vN++;
              if (past > 0.5) { tally.off++; if (speed > 10) tally.fast++; }
              let slip = Math.atan2(car.vy, car.vx) - car.heading;
              slip = Math.abs(Math.atan2(Math.sin(slip), Math.cos(slip)));
              if (speed > 4 && slip > 1.22 && game.start.t - (spinT.get(car) ?? -99) > 3) {
                spinT.set(car, game.start.t); tally.spins++;
              }
            }
          }
          tally.laps = game.ai.map((entry) => entry.drv.state.lap ?? 0);
          tally.prog = game.ai.map((entry) => Math.round(entry.progress ?? entry.drv.state.dist ?? 0));
          tally.resets = game.ai.reduce((sum, entry) => sum + (entry.resets || 0), 0);
          return tally;
        }, [{ level: spec.level, opts: spec.opts }, +secArg, +aiArg])
          .catch((error) => ({ error: String(error) }));
        console.log(JSON.stringify({ mode, seed, felt, errors: errors.slice(0, 2), ...res,
          vMean: res.vN ? +(res.vSum / res.vN * 3.6).toFixed(1) : null,
          offPct: res.n ? +(100 * res.off / res.n).toFixed(2) : null,
          fastPct: res.n ? +(100 * res.fast / res.n).toFixed(2) : null }));
        await context.close();
      }
    }
  }
} finally {
  await browser.close();
  srv.stop();
}
