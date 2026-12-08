// _rigtime.mjs - THE SIM STEP COST WITH RIGS ABOUT (scratch, 12-08, ?hwlorries). The highway run of _trafficrigs
// (autopilot, hand-stepped): per sim step the wall ms of window.__rt.step(1), split by whether a rig is live; a
// frame at x1 is 1 step, at x4 is 4 steps (the max of 4 consecutive steps is the x4 frame). Run it for the base
// and with &hwlorries=1 on the same seed. [ROAD=motorway] [RUN_S=120] [RAC3R_QUERY=...] CHECK_PORT=8099
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
import { openPage, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';

const ROAD = process.env.ROAD || 'motorway', RUN_S = Number(process.env.RUN_S || 120);
const SKIP = '&skip=world,ground,car&autopilot=1' + extraQuery();
const server = await startServer();
const browser = await launchBrowser();
try {
  const errors = [];
  const page = await openPage(browser, server.url, 'highway', errors, SKIP);
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
  await page.evaluate((seed) => window.__rt.seed(seed), 3);
  await page.evaluate(launchLevel, ['highway', { car: 'hatch-rwd', ai: 0, traffic: 1, road: ROAD, aiCars: 'class' }]);
  await page.waitForTimeout(SETTLE_MS);
  const out = await page.evaluate((frames) => {
    const game = window.__game, all = [], withRig = [], none = [];
    for (let i = 0; i < frames; i++) {
      const rigs = game.traffic.list.some((slot) => !slot.parked && slot.rig);
      const t0 = performance.now(); window.__rt.step(1); const ms = performance.now() - t0;
      all.push(ms); (rigs ? withRig : none).push(ms);
    }
    const st = (a) => { const b = [...a].sort((x, y) => x - y); const n = b.length; return n ? { n, mean: +(a.reduce((x, y) => x + y, 0) / n).toFixed(3), p50: +b[Math.floor(n / 2)].toFixed(3), p95: +b[Math.floor(n * 0.95)].toFixed(3), p99: +b[Math.floor(n * 0.99)].toFixed(3), max: +b[n - 1].toFixed(2) } : null; };
    const x4 = []; for (let i = 0; i + 4 <= all.length; i += 4) x4.push(all[i] + all[i + 1] + all[i + 2] + all[i + 3]);
    return { x1: st(all), x1WithRig: st(withRig), x1NoRig: st(none), x4: st(x4), rigsMade: game.traffic.stats().rigsMade };
  }, RUN_S * 60);
  console.log('TIME ' + JSON.stringify({ road: ROAD, runS: RUN_S, ...out }));
  console.log('errors ' + (errors.slice(0, 2).join(' | ') || 'none'));
} finally { await browser.close(); server.stop(); }
