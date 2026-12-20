// es-where.mjs - WHERE THE TIME GOES (?linevary, worker ES): one stage, AI at a difficulty, the player drawn first (every AI
// starts at the line behind, all simulated). Per car per 250 m segment of the racing line: the time to cover it (interpolated
// from 0.1 s samples), mean lateral off the line and |lat|, mean speed, mean speed plan (drv.state.vPlan), share of samples
// held by a car ahead (capBinds), the grip under the car (car.surface.mu) and under the line (the line's grip map), slip
// speed, samples beyond the 12 m route and samples with another car within 6 m. Prints one 'ESW <json>' line a seed.
//   LEVEL=dakar-1 AI=15 DIFF=4 SEEDS=3 QUERY="&dakar=1&linevary=1" node tools/scratch/es-where.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { openPage, installDriver } from '../lib/determinism.mjs';

const LEVEL = process.env.LEVEL || 'dakar-1', AI = +(process.env.AI || 15), DIFF = +(process.env.DIFF || 4);
const SEEDS = (process.env.SEEDS || '1').split(',').map(Number), QUERY = process.env.QUERY || '', SEG = 250;
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
let code = 0;
try {
  for (const seed of SEEDS) {
    const errors = [];
    const page = await openPage(browser, server.url, LEVEL, errors, `${QUERY}&noaudio=1&skip=world,ground,car`);
    await page.evaluate((value) => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.seed(value); window.__rt.step(10); }, seed);
    await page.evaluate(() => {
      const draw = Math.random;
      Math.random = () => ((new Error().stack || '').includes('drawGridSlot') ? 0 : draw());
    });
    await page.evaluate(([id, ai, diff]) => window.__game.launch(id, 'rally-4x4', { ai, diff }), [LEVEL, AI, DIFF]);
    await page.waitForTimeout(400);
    await page.evaluate(installDriver);
    await page.evaluate(async (seg) => {
      const { racingLine } = await import('/src/ai/line.ts');
      const game = window.__game, line = racingLine(game.level), finish = game.level.stage.finish;
      let last = line.n - 1;
      while (last > 0 && line.pts[last].dist > finish + 30) last--;
      window.__w = { line, last, seg, half: game.level.subtrack.width / 2, frames: 0, cars: [], touch: 0 };
    }, SEG);
    let frames = 0, done = false;
    while (frames < 40000 && !done) {
      done = await page.evaluate(() => {
        window.__rt.step(6);
        const state = window.__w, game = window.__game, line = state.line, pts = line.pts, count = line.n;
        state.frames += 6;
        const time = state.frames / 60, list = game.ai;
        let over = 0;
        list.forEach((entry, k) => {
          const car = entry.car;
          const rec = state.cars[k] || (state.cars[k] = { idx: -1, cum: 0, prevCum: 0, prevT: 0, enter: {}, segs: {}, start: null });
          let best = -1, bestD = 1e18;
          const lo = rec.idx < 0 ? 0 : rec.idx - 60, hi = rec.idx < 0 ? state.last : rec.idx + 60;
          for (let j = lo; j <= hi; j++) {
            const i = ((j % count) + count) % count, dx = car.x - pts[i].x, dy = car.y - pts[i].y, d2 = dx * dx + dy * dy;
            if (d2 < bestD) { bestD = d2; best = i; }
          }
          const p = pts[best], lat = (car.x - p.x) * p.nx + (car.y - p.y) * p.ny;
          const speed = Math.hypot(car.vx, car.vy);
          if (rec.idx < 0) { rec.cum = p.dist; rec.prevCum = p.dist; } else {
            let step = p.dist - (rec.lastDist ?? p.dist);
            if (step < -line.total / 2) step += line.total; else if (step > line.total / 2) step -= line.total;
            rec.cum += step;
          }
          rec.lastDist = p.dist; rec.idx = best;
          if (rec.start == null && speed > 2) rec.start = time;
          if (rec.start != null) {
            // segment entry times by interpolation
            const a = Math.floor(rec.prevCum / state.seg), b = Math.floor(rec.cum / state.seg);
            for (let s = a + 1; s <= b; s++) {
              const frac = (s * state.seg - rec.prevCum) / Math.max(1e-6, rec.cum - rec.prevCum);
              rec.enter[s] = rec.prevT + (time - rec.prevT) * frac;
            }
            const sg = Math.floor(rec.cum / state.seg);
            const acc = rec.segs[sg] || (rec.segs[sg] = { n: 0, lat: 0, alat: 0, v: 0, plan: 0, held: 0, muCar: 0, muLine: 0, slip: 0, away: 0, near: 0, minLat: 99, maxLat: -99 });
            const st = entry.drv.state;
            acc.n++; acc.lat += lat; acc.alat += Math.abs(lat); acc.v += speed; acc.plan += st.vPlan ?? 0; acc.held += st.capBinds ? 1 : 0;
            acc.muCar += (car.surface && car.surface.mu) || 0;
            const row = line.mu[best]; let col = 0;
            for (let c = 1; c < line.lat.length; c++) if (Math.abs(line.lat[c] - (p.off + lat)) < Math.abs(line.lat[col] - (p.off + lat))) col = c;
            acc.muLine += row[col] ?? 0;
            acc.slip += (car.t?.slipSpeedF || 0) + (car.t?.slipSpeedR || 0);
            if (Math.abs(lat + p.off) > state.half) acc.away++;
            acc.minLat = Math.min(acc.minLat, lat); acc.maxLat = Math.max(acc.maxLat, lat);
            rec.nowLat = lat; rec.x = car.x; rec.y = car.y;
          }
          rec.prevCum = rec.cum; rec.prevT = time;
          if (rec.cum >= 5000) over++;
        });
        // neighbours within 6 m, touches within 2 m
        for (let a = 0; a < list.length; a++) for (let b = a + 1; b < list.length; b++) {
          const ra = state.cars[a], rb = state.cars[b];
          if (!ra || !rb || ra.start == null || rb.start == null) continue;
          const d = Math.hypot(ra.x - rb.x, ra.y - rb.y);
          if (d < 6) for (const r of [ra, rb]) { const sg = Math.floor(r.cum / state.seg); if (r.segs[sg]) r.segs[sg].near++; }
          if (d < 2) state.touch++;
        }
        return over >= list.length - 1 && time > 30;
      });
      frames += 6;
    }
    const result = await page.evaluate(() => {
      const state = window.__w;
      return { touch: state.touch, cars: state.cars.map((rec) => ({ enter: rec.enter, segs: Object.fromEntries(Object.entries(rec.segs).map(([k, a]) => [k, {
        n: a.n, lat: +(a.lat / a.n).toFixed(2), alat: +(a.alat / a.n).toFixed(2), v: +(a.v / a.n).toFixed(1), plan: +(a.plan / a.n).toFixed(1), held: +(a.held / a.n).toFixed(2),
        muCar: +(a.muCar / a.n).toFixed(2), muLine: +(a.muLine / a.n).toFixed(2), slip: +(a.slip / a.n).toFixed(2), away: a.away, near: a.near, minLat: +a.minLat.toFixed(1), maxLat: +a.maxLat.toFixed(1) }])) })) };
    });
    console.log('ESW ' + JSON.stringify({ level: LEVEL, diff: DIFF, query: QUERY, seed, frames, errors: errors.slice(0, 2), ...result }));
    if (errors.length) code = 1;
    await page.context().close();
  }
} finally { await browser.close(); server.stop(); }
process.exit(code);
