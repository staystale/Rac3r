// _feltdiag.mjs - per AI racer in the real game, ?feltgrip off vs on: mean / min speed after the
// green, seconds under 10 km/h, the felt grip (min, mean), the surfaces under the AI, the weather,
// and along its path: the share of points the plan reads as a patch (grip under 95 % of the road's
// own, ai/patchPlan.ts bareMu), the mean grip and the mean planned grip.
// node tools/scratch/_feltdiag.mjs [modes] [seeds] [seconds] [ai]   (modes: dakar, stage, snow)
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const [modeArg = 'dakar,stage,snow', seedArg = '1,2,3', secArg = '120', aiArg = '5'] =
  process.argv.slice(2);
const MODES = {
  dakar: { level: 'dakar-1', opts: {}, query: '&dakar=1' },
  stage: { level: 'sardinia', opts: {}, query: '&sardinia=1' },
  snow: { level: 'thruston', opts: { weather: { mode: 'snow', season: 0 } } },
};
const srv = await startServer();
const browser = await launchBrowser();
try {
  for (const mode of modeArg.split(',')) for (const seed of seedArg.split(',')) {
    for (const felt of [0, 1]) {
      const spec = MODES[mode];
      const context = await browser.newContext({ viewport: { width: 844, height: 390 } });
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await gotoGame(page, srv.url + '/?pc=1&guide=0&menu=0&noaudio=1&autopilot=1&seed=' + seed
        + (felt ? '&feltgrip=1' : '') + (spec.query || ''));
      await page.mouse.click(400, 200);
      await page.waitForTimeout(2500);
      const res = await page.evaluate(async ([spec, secs, ai]) => {
        const game = window.__game, lab = await import('/src/lab.js');
        const plan = await import('/src/ai/patchPlan.ts');
        const wx = await import('/src/world/weather.ts');
        game.launch(spec.level, game.car.spec.id, { ai, diff: 2, ...spec.opts });
        await new Promise((done) => setTimeout(done, 400));
        const stats = [];
        const fresh = () => ({ n: 0, vSum: 0, vMin: 1e9, slow: 0, fMin: 1, fSum: 0 });
        const surf = {};
        for (let tick = 0; tick < secs * 5; tick++) {
          await new Promise((done) => setTimeout(done, 200));
          if (!game.start.green) { tick = 0; continue; }
          game.ai.forEach((entry, k) => {
            const car = entry.car, speed = Math.hypot(car.vx, car.vy) * 3.6, s = stats[k] ??= fresh();
            const felt = entry.drv.state.feltGrip ?? 1;
            s.n++; s.vSum += speed; s.vMin = Math.min(s.vMin, speed); if (speed < 10) s.slow += 0.2;
            s.fMin = Math.min(s.fMin, felt); s.fSum += felt;
            const id = car.surface && (car.surface.id || '?');
            surf[id] = (surf[id] || 0) + 1;
          });
        }
        const path = game.ai[0].drv.state.path, pts = path.pts;
        let patch = 0, muSum = 0, planSum = 0;
        for (let i = 0; i < pts.length; i++) {
          const bare = plan.bareMu(pts[i].x, pts[i].y) * (pts[i].edge ?? 1);
          if (pts[i].mu < bare * 0.95) patch++;
          muSum += pts[i].mu; planSum += path.muPlan ? path.muPlan[i] : pts[i].mu;
        }
        const W = wx.WEATHER;
        return { id: lab.LEVEL.id, weather: { mode: W.mode, snow: W.snow, rain: W.rain, wet: W.wetness,
          trackC: W.trackC }, surf,
          path: { n: pts.length, patchShare: +(patch / pts.length).toFixed(3),
            muMean: +(muSum / pts.length).toFixed(3), planMean: +(planSum / pts.length).toFixed(3) },
          ai: stats.map((s) => ({ vMean: +(s.vSum / Math.max(1, s.n)).toFixed(1),
            vMin: +s.vMin.toFixed(1), slowS: +s.slow.toFixed(1), fMin: +s.fMin.toFixed(2),
            fMean: +(s.fSum / Math.max(1, s.n)).toFixed(3) })) };
      }, [spec, +secArg, +aiArg]).catch((error) => ({ error: String(error) }));
      console.log(JSON.stringify({ mode, seed, felt, errors: errors.slice(0, 2), ...res }));
      await context.close();
    }
  }
} finally {
  await browser.close();
  srv.stop();
}
