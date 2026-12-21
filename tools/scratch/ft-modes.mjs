// ft-modes.mjs = fd-modes.mjs with FDX_name=value dials (window.__name) set before the launch. Round 5.
// fd-modes.mjs - round 4: every start / road / mode type, ?wideline off and on (browser; PC only).
// Per run: the AI cars' mean speed over the run (distance / time, put-back jumps left out), put-backs
// (a jump over 12 m), spins (slide over 70 deg above 5 m/s, one a 3 s), hits (new touch of two cars
// closing over 6 m/s), seconds off the road's width (levels with a subtrack), all and in the first 30 s.
// MODES='[{"name":"..","level":"sillystone","car":"hatch-rwd","ai":15,"diff":4,"q":"&rain=1","frames":7200}]'
// SEEDS=1,2  ONLY=name,name  WL=0,1  node tools/scratch/fd-modes.mjs   (prints FDMODE <json> lines)
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { openPage as openOnce, installDriver } from '../lib/determinism.mjs';
// (the PC is shared: a page that is slow to load is tried again)
const openPage = async (...args) => { for (let tryN = 0; ; tryN++) { try { return await openOnce(...args); } catch (error) { console.log('LOADFAIL', tryN, String(error).slice(0, 80)); if (tryN >= 5) throw error; await new Promise((done) => setTimeout(done, 10000)); } } };

const MODES = JSON.parse(process.env.MODES || JSON.stringify([
  { name: 'circuit-dry-grid', level: 'sillystone', ai: 15, diff: 4, frames: 7200 },
  { name: 'circuit-wet-grid', level: 'sillystone', ai: 15, diff: 4, q: '&rain=1', frames: 7200 },
  { name: 'circuit-rolling', level: 'naffcar', ai: 15, diff: 4, frames: 7200 },
  { name: 'stage-rally', level: 'sweaty-lamb', car: 'rally-4x4', ai: 8, diff: 4, frames: 7200 },
  { name: 'stage-rally-sahara', level: 'stage-sahara-sandpants', car: 'rally-4x4', ai: 8, diff: 4, frames: 7200 },
  { name: 'hill-climb', level: 'shelsley-squalls', car: 'rally-4x4', ai: 8, diff: 4, frames: 7200 },
  { name: 'dakar', level: 'dakar-1', car: 'rally-4x4', ai: 15, diff: 4, q: '&dakar=1', frames: 9000 },
  { name: 'dakar-gateblind', level: 'dakar-1', car: 'rally-4x4', ai: 15, diff: 4, q: '&dakar=1&gateblind=1', frames: 9000 },
  { name: 'highway', level: 'highway', ai: 5, traffic: 0, frames: 7200 },
  { name: 'highway-traffic', level: 'highway', ai: 3, traffic: 1, litter: 1.5, frames: 7200 },
]));
const SEEDS = (process.env.SEEDS || '1,2').split(',').map(Number), WLS = (process.env.WL || '0,1').split(',');
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
const dials = Object.fromEntries(Object.entries(process.env).filter(([key]) => key.startsWith('FDX_')).map(([key, value]) => [key.slice(4), +value]));
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
for (const mode of MODES.filter((m) => !ONLY || ONLY.includes(m.name))) for (const seed of SEEDS) for (const wl of WLS) {
  const errors = [];
  try {
    const page = await openPage(browser, server.url, mode.level, errors,
      `${mode.q || ''}${wl === '1' ? '&wideline=1' : ''}&noaudio=1&skip=world,ground,car`);
    await page.evaluate(([value, extra]) => { for (const [name, v] of Object.entries(extra)) window['__' + name] = v; dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.seed(value); window.__rt.step(10); }, [seed, dials]);
    const { name, level, car = 'hatch-rwd', frames, q, ...opts } = mode;
    await page.evaluate(([id, carId, launch]) => window.__game.launch(id, carId, launch), [level, car, opts]);
    await page.waitForTimeout(400);
    await page.evaluate(installDriver);
    await page.evaluate(async () => {
      const { querySubtrack } = await import('/src/world/tyrewall.ts');
      const game = window.__game, sub = game.level.subtrack;
      window.__fm = { query: querySubtrack, sub, recs: new Map(), t: 0, touch: new Set(), hits: 0, hits30: 0, spins: 0, spins30: 0, backs: 0, backs30: 0, offS: 0, off30: 0 };
    });
    for (let done = 0; done < frames; done += 6) {
      await page.evaluate(() => {
        window.__rt.step(6);
        const fm = window.__fm, game = window.__game, early = fm.t < 30; fm.t += 0.1;
        const cars = game.ai.map((entry) => entry.car);
        for (const car of cars) {
          const speed = Math.hypot(car.vx, car.vy);
          let rec = fm.recs.get(car);
          if (!rec) fm.recs.set(car, rec = { x: car.x, y: car.y, dist: 0, spinT: -9, started: false });
          const jump = Math.hypot(car.x - rec.x, car.y - rec.y);
          if (jump > 12) { fm.backs++; if (early) fm.backs30++; } else rec.dist += jump;
          rec.x = car.x; rec.y = car.y;
          if (speed > 5 && fm.t > 2) {
            let slide = Math.atan2(car.vy, car.vx) - car.heading; slide = Math.abs(Math.atan2(Math.sin(slide), Math.cos(slide)));
            if (slide > 1.22 && fm.t - rec.spinT > 3) { rec.spinT = fm.t; fm.spins++; if (early) fm.spins30++; }
          }
          if (fm.sub) { const q = fm.query(fm.sub, car.x, car.y); if (Number.isFinite(q.dist) && q.dist > fm.sub.width / 2 + 0.5) { fm.offS += 0.1; if (early) fm.off30 += 0.1; } }
        }
        const now = new Set();
        for (let a = 0; a < cars.length; a++) for (let b = a + 1; b < cars.length; b++) {
          const A = cars[a], B = cars[b];
          if (Math.hypot(A.x - B.x, A.y - B.y) > 2.6) continue;
          const key = a + ':' + b; now.add(key);
          if (!fm.touch.has(key) && Math.hypot(A.vx - B.vx, A.vy - B.vy) > 6) { fm.hits++; if (early) fm.hits30++; }
        }
        fm.touch = now;
      });
    }
    const out = await page.evaluate(() => {
      const fm = window.__fm; let dist = 0; for (const rec of fm.recs.values()) dist += rec.dist;
      return { cars: fm.recs.size, speed: +(dist / Math.max(1, fm.recs.size) / fm.t).toFixed(2), backs: fm.backs, spins: fm.spins, hits: fm.hits, offS: +fm.offS.toFixed(1),
        first30: { backs: fm.backs30, spins: fm.spins30, hits: fm.hits30, offS: +fm.off30.toFixed(1) } };
    });
    console.log('FDMODE ' + JSON.stringify({ dials, mode: mode.name, wideline: +wl, seed, ...out, errors: errors.length ? errors[0].slice(0, 120) : 0 }));
    await page.context().close();
  } catch (error) {
    console.log('FDMODE ' + JSON.stringify({ dials, mode: mode.name, wideline: +wl, seed, failed: String(error).slice(0, 200) }));
  }
}
await browser.close(); server.stop(); process.exit(0);
