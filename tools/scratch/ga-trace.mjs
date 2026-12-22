// ga-trace.mjs - a staggered stage's AI cars watched where they stop: the same launch as
// ga-fair.mjs; whenever a started car has been slower than 0.5 m/s for 3 s, one line of what is
// under and round it (surface and its grip, the layers on it, the road's slope, the throttle it
// is asking for, the wheels' spin, the objects within 4 m). At most MAXLINES lines.
//   node tools/scratch/ga-trace.mjs <level> <slot> [car] [diff] [ai]
//   env: WX SEASON HOUR WANTC BURN MAXT MAXLINES (as ga-fair)
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { openPage, installDriver, SETTLE_MS } from '../lib/determinism.mjs';
const [level = 'stage-ikeaflatpack', slot = '9', car = 'pugoat-206', diff = '2', ai = '20'] = process.argv.slice(2);
const srv = await startServer();
let browser;
try {
  browser = await launchBrowser();
  const errors = [];
  const page = await openPage(browser, srv.url, level, errors, '&skip=world,ground,car');
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
  const opts = { ai: Number(ai), diff: Number(diff), car, aiCars: 'class',
    time: process.env.HOUR ? Number(process.env.HOUR) : undefined,
    weather: { mode: process.env.WX || 'season', season: Number(process.env.SEASON || 0) } };
  let tries = 0, cold = 99;
  for (; tries < 40 && cold > Number(process.env.WANTC || 99); tries++) {
    cold = await page.evaluate(async ([want, burn, launchOpts, id, carId]) => {
      const orig = Math.random;
      for (let i = 0; i < burn; i++) orig();
      let armed = true;
      Math.random = () => {
        if (armed && new Error().stack.includes('drawGridSlot')) { armed = false; return (want + 0.5) / 21; }
        return orig();
      };
      window.__game.launch(id, carId, launchOpts);
      Math.random = orig;
      return (await import('/src/world/weather.ts')).WEATHER.trackC;
    }, [Number(slot), Number(process.env.BURN || 0) + tries, opts, level, car]);
    await page.waitForTimeout(SETTLE_MS);
  }
  console.log('launches', tries, 'track C', cold.toFixed(1));
  await page.evaluate(installDriver);
  await page.evaluate(() => { for (const e of window.__game.flow.entries) e.player = false; });
  const lines = await page.evaluate(async ([maxT, maxLines]) => {
    const g = window.__game, f = g.flow, sub = g.level.subtrack;
    const wear = await import('/src/world/wear.ts'), tw = await import('/src/world/tyrewall.ts');
    const terrain = await import('/src/world/terrain.ts');
    const out = [], slow = new Map();
    for (let frame = 0; frame < maxT * 60 && out.length < maxLines; frame++) {
      window.__rt.step(1);
      for (const e of f.entries) {
        const c = e.car;
        if (e.finish != null || c._stageTime != null || e.start == null || e.start > f.t) continue;
        const speed = Math.hypot(c.vx, c.vy);
        const s = slow.get(c) || { t: 0, said: 0 };
        s.t = speed < 0.5 ? s.t + 1 / 60 : 0;
        slow.set(c, s);
        if (s.t > 3 && f.t - s.said > 60 && out.length < maxLines) {
          s.said = f.t;
          const gr = wear.groundAt(c.x, c.y), q = tw.querySubtrack(sub, c.x, c.y);
          const ahead = [2, 6].map((m) => terrain.heightAt(c.x + Math.cos(c.heading) * m, c.y + Math.sin(c.heading) * m));
          const here = terrain.heightAt(c.x, c.y);
          const near = [];
          for (const o of [...(g.level.solids || []), ...(g.cones || [])]) {
            const d = Math.hypot(o.x - c.x, o.y - c.y);
            if (d < 4) near.push(`${o.kind}@${d.toFixed(1)}`);
          }
          for (const o of g.ai) if (o.car !== c && Math.hypot(o.car.x - c.x, o.car.y - c.y) < 8) near.push(`car@${Math.hypot(o.car.x - c.x, o.car.y - c.y).toFixed(1)}`);
          out.push({ t: +f.t.toFixed(0), id: c.spec.id, prog: Math.round(c._prog ?? -999), dist: +q.dist.toFixed(1),
            surf: gr.surface && gr.surface.id, mu: gr.surface && +gr.surface.mu.toFixed(2), carMu: +c.surface.mu.toFixed(2),
            layers: gr.layers ? Object.keys(gr.layers).join('+') : undefined, slopeAhead: +((ahead[1] - here) / 6 * 100).toFixed(1),
            heading: +c.heading.toFixed(2), tyreT: (c.tyreT || []).map((x) => Math.round(x)).join(','), near: near.join(' '),
            gear: c.gear, rpm: Math.round(c.rpm || 0), dmg: +Math.max(...(c.dmg || [0])).toFixed(2) });
        }
      }
    }
    return out;
  }, [Number(process.env.MAXT || 700), Number(process.env.MAXLINES || 40)]);
  for (const l of lines) console.log(JSON.stringify(l));
  await page.context().close();
} finally { await browser?.close(); srv.stop(); }
process.exit(0);
