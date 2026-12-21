// ft-climb.mjs - round 5: the hill climb's AI car(s) every 10 frames until it is gone: line index, speed, plan target, off the road. One seed per process.
// SEED=1 RAC3R_QUERY="&wideline=1" FDX_WR0=1 node tools/scratch/ft-climb.mjs
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
import { openPage, installDriver } from '../lib/determinism.mjs';
const LEVEL = process.env.LEVEL || 'shelsley-squalls', CAR = process.env.CAR || 'rally-4x4', seed = +(process.env.SEED || 1);
const dials = Object.fromEntries(Object.entries(process.env).filter(([key]) => key.startsWith('FDX_')).map(([key, value]) => [key.slice(4), +value]));
const srv = await startServer(), errors = [], browser = await launchBrowser({ args: ['--disable-gpu'] });
const page = await openPage(browser, srv.url, LEVEL, errors, '&noaudio=1&skip=world,ground,car' + extraQuery());
await page.evaluate(([s, extra]) => { for (const [name, v] of Object.entries(extra)) window['__' + name] = v; dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.seed(s); window.__rt.step(10); }, [seed, dials]);
await page.evaluate(([id, carId]) => window.__game.launch(id, carId, { ai: 8, diff: 4 }), [LEVEL, CAR]);
await page.waitForTimeout(400);
await page.evaluate(installDriver);
const rows = [];
for (let t = 0; t < 160; t++) {
  const r = await page.evaluate(() => { window.__rt.step(10); const g = window.__game; return g.ai.map((e) => ({ x: +e.car.x.toFixed(0), y: +e.car.y.toFixed(0), v: +Math.hypot(e.car.vx, e.car.vy).toFixed(1), vT: +((e.drv.state.vT) || 0).toFixed(1), i: e.drv.state.i, lap: e.drv.state.lap, fin: !!(e.finished || e.done) })); });
  rows.push(r);
  if (!r.length) break;
}
console.log('CLIMB ' + JSON.stringify({ q: process.env.RAC3R_QUERY || '', dials, seed, rows }));
if (errors.length) console.log('ERR', errors[0]);
await browser.close(); srv.stop(); process.exit(0);
