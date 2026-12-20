// es-linevary.mjs - LINE VARIETY MEASURED (?linevary, worker ES): a level with N AI at a difficulty,
// the player on the demo driver, the field sampled every 6 frames: each car's m off the racing line
// (per 20 m bin of the line: the across-car spread, std and the typical gap between two cars), its
// time over the distance, offs (centre farther than the road's half width), put-backs (progress
// jumping back), touches (two cars under 2 m, new ones). Prints one JSON line.
//   LEVEL=dakar-1 AI=15 DIFF=0 SEEDS=1 QUERY="&linevary=1" FRAMES=30000 [LAPS=2] [SHOTS=dir]
//   node tools/scratch/es-linevary.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { openPage, installDriver } from '../lib/determinism.mjs';

const LEVEL = process.env.LEVEL || 'dakar-1', AI = +(process.env.AI || 15), DIFF = +(process.env.DIFF || 0);
const SEEDS = +(process.env.SEEDS || 1), QUERY = process.env.QUERY || '', FRAMES = +(process.env.FRAMES || 30000);
const LAPS = +(process.env.LAPS || 2), CHUNK = 6;
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const out = { level: LEVEL, ai: AI, diff: DIFF, query: QUERY, seeds: [] };
let code = 0;
try {
  for (let seed = 1; seed <= SEEDS; seed++) {
    const errors = [];
    let page = null;
      for (let tryN = 0; tryN < 4 && !page; tryN++) {
        // (the PC is shared: a page that did not load in time is opened again)
        try { page = await openPage(browser, server.url, LEVEL, errors, `${QUERY}&noaudio=1&skip=world,ground,car`); } catch { await new Promise((done) => setTimeout(done, 15000)); }
      }
      if (!page) throw new Error('page did not load');
    await page.evaluate((value) => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.seed(value); window.__rt.step(10); }, seed);
    // (a stage: the player drawn into the FIRST grid slot - drawGridSlot's own Math.random returns 0 - so every AI car starts at the line behind and is simulated the whole stage)
    await page.evaluate(() => {
      const draw = Math.random;
      Math.random = () => ((new Error().stack || '').includes('drawGridSlot') ? 0 : draw());
    });
    await page.evaluate(([id, ai, diff, laps]) => window.__game.launch(id, 'rally-4x4', { ai, diff, laps }), [LEVEL, AI, DIFF, LAPS]);
    await page.waitForTimeout(400);
    const ahead = await page.evaluate(() => window.__game.level.stage ? window.__game.aiDone.length + window.__game.ai.filter((entry) => (entry.car._slot ?? 0) < 0).length : 0);
    await page.evaluate(installDriver);
    await page.evaluate(async (laps) => {
      const { racingLine } = await import('/src/ai/line.ts');
      const game = window.__game, line = racingLine(game.level);
      const stage = !!game.level.stage, finish = stage ? game.level.stage.finish : 0;
      const half = game.level.subtrack.width / 2, total = line.total;
      window.__laps = laps; let last = line.n - 1;
      // (a stage: the first sight looks only at the stage's own points, not the stop and the ghost return leg)
      if (stage) while (last > 0 && line.pts[last].dist > finish + 30) last--;
      window.__es = { last, line, stage, finish, half, total, cars: new Map(), touches: 0, near: new Set(), t0: null, doneAt: null };
    }, LAPS);
    let frames = 0, done = false;
    while (frames < FRAMES && !done) {
      done = await page.evaluate((chunk) => {
        window.__rt.step(chunk);
        const state = window.__es, game = window.__game, line = state.line, pts = line.pts, count = line.n;
        state.frames = (state.frames || 0) + chunk; const time = state.frames / 60;
        const seen = [];
        for (const entry of game.ai) {
          const car = entry.car;
          let rec = state.cars.get(car);
          if (!rec) { rec = { idx: -1, cum: 0, lastDist: 0, bins: new Map(), t: [], d: [], backs: 0, off: 0, n: 0, start: null }; state.cars.set(car, rec); }
          // the nearest line point near where it was (or all points the first time)
          let best = -1, bestD = 1e18;
          const lo = rec.idx < 0 ? 0 : rec.idx - 60, hi = rec.idx < 0 ? state.last : rec.idx + 60;
          for (let k = lo; k <= hi; k++) {
            const i = ((k % count) + count) % count, dx = car.x - pts[i].x, dy = car.y - pts[i].y, d2 = dx * dx + dy * dy;
            if (d2 < bestD) { bestD = d2; best = i; }
          }
          const p = pts[best], lat = (car.x - p.x) * p.nx + (car.y - p.y) * p.ny;
          let step = p.dist - rec.lastDist;
          if (step < -state.total / 2) step += state.total; else if (step > state.total / 2) step -= state.total;
          if (rec.px != null && Math.hypot(car.x - rec.px, car.y - rec.py) > 12) rec.backs++;
          rec.px = car.x; rec.py = car.y;
          if (rec.idx < 0 && state.stage) rec.cum = p.dist; else rec.cum += rec.idx < 0 ? 0 : step; rec.lastDist = p.dist; rec.idx = best;
          const speed = Math.hypot(car.vx, car.vy);
          if (rec.start == null && speed > 2) rec.start = time;
          // (the sim's own clock when not a stage)
          const clock = time;
          if (rec.start != null) { rec.t.push(clock); rec.d.push(rec.cum); }
          if (Math.abs(lat + p.off) > state.half) rec.off += chunk / 60;
          // EXCURSIONS off the line: |lat| over 2 / 3.5 m, and past the road's edge (the 'edge' kind): one event from the first sample over to the first back under
          rec.ex = rec.ex || [{}, {}, {}];
          const tests = [Math.abs(lat) > 2, Math.abs(lat) > 3.5, Math.abs(lat + p.off) > state.half];
          for (let kind = 0; kind < 3; kind++) {
            const cur = rec.ex[kind];
            if (tests[kind] && rec.start != null) {
              if (!cur.on) { cur.on = true; cur.peak = 0; cur.from = rec.cum; }
              cur.peak = Math.max(cur.peak, Math.abs(lat)); cur.to = rec.cum;
            } else if (cur.on) { cur.on = false; (state.events ||= []).push([kind, +cur.peak.toFixed(1), Math.round(cur.to - cur.from), Math.round(cur.from)]); }
          }
          rec.n++;
          if (speed > 2 && rec.start != null && Math.abs(lat) < 12) {
            const bin = Math.floor(rec.cum / 20), slot = rec.bins.get(bin) || { s: 0, n: 0 };
            slot.s += lat; slot.n++; rec.bins.set(bin, slot);
          }
          seen.push({ x: car.x, y: car.y, id: car });
        }
        for (let a = 0; a < seen.length; a++) for (let b = a + 1; b < seen.length; b++) {
          const close = Math.hypot(seen[a].x - seen[b].x, seen[a].y - seen[b].y) < 2.0;
          const key = a * 100 + b;
          if (close && !state.near.has(key)) { state.touches++; state.near.add(key); }
          else if (!close) state.near.delete(key);
        }
        const need = state.stage ? Math.min(state.finish - 20, 5000) : state.total * window.__laps * 0.9;
        const recs = [...state.cars.values()], over = recs.filter((rec) => rec.cum >= need).length;
        return recs.length > 0 && over >= recs.length - 1 && time > 30;
      }, CHUNK);
      frames += CHUNK;
    }
    const result = await page.evaluate((laps) => {
      const state = window.__es, game = window.__game;
      const need = state.stage ? Math.min(state.finish - 20, 5000) : state.total * laps * 0.9, from = state.stage ? 300 : 100;
      const recs = [...state.cars.values()];
      const times = [], backs = recs.reduce((sum, rec) => sum + rec.backs, 0), offS = recs.reduce((sum, rec) => sum + rec.off, 0);
      for (const rec of recs) {
        if (rec.start == null) continue;
        // (the time between two fixed distances: cars placed down the stage count from where they are seen, only those seen before `from`)
        const j = rec.d.findIndex((dist) => dist >= from), k = rec.d.findIndex((dist) => dist >= need);
        if (j >= 0 && k >= 0 && rec.d[0] <= from + 60) times.push(rec.t[k] - rec.t[j]);
      }
      // per bin: each car's mean lat; spread = std and mean pair gap across the cars
      const byBin = new Map();
      for (const rec of recs) for (const [bin, slot] of rec.bins) {
        if (slot.n < 3) continue;
        if (!byBin.has(bin)) byBin.set(bin, []);
        byBin.get(bin).push(slot.s / slot.n);
      }
      const stds = [], gaps = [], counts = [];
      for (const [, lats] of byBin) {
        if (lats.length < 5) continue;
        const mean = lats.reduce((s, v) => s + v, 0) / lats.length;
        stds.push(Math.sqrt(lats.reduce((s, v) => s + (v - mean) ** 2, 0) / lats.length));
        let sum = 0, pairs = 0;
        for (let a = 0; a < lats.length; a++) for (let b = a + 1; b < lats.length; b++) { sum += Math.abs(lats[a] - lats[b]); pairs++; }
        gaps.push(sum / pairs); counts.push(lats.length);
      }
      const q = (arr, f) => { const s = [...arr].sort((a, b) => a - b); return s.length ? +s[Math.min(s.length - 1, Math.floor(f * s.length))].toFixed(2) : null; };
      const meanOf = (arr) => arr.length ? +(arr.reduce((s, v) => s + v, 0) / arr.length).toFixed(2) : null;
      const ev = state.events || [], km = Math.max(0.1, recs.reduce((sum, rec) => sum + Math.max(0, Math.min(rec.cum, need) - (state.stage ? 300 : 0)), 0) / 1000);
      const exc = [0, 1, 2].map((kind) => { const list = ev.filter((item) => item[0] === kind); const lens = list.map((item) => item[2]), peaks = list.map((item) => item[1]); return { perKm: +(list.length / km).toFixed(2), peakMed: q(peaks, 0.5), peakP90: q(peaks, 0.9), lenMed: q(lens, 0.5), lenP90: q(lens, 0.9) }; });
      return { exc, km: +km.toFixed(1), maxCum: recs.map((rec) => Math.round(rec.cum)), need: Math.round(need), cars: recs.length, finished: times.length, meanTimeS: meanOf(times), medTimeS: q(times, 0.5),
        binsUsed: stds.length, avgCarsPerBin: meanOf(counts), stdMed: q(stds, 0.5), stdP90: q(stds, 0.9), gapMed: q(gaps, 0.5), gapP90: q(gaps, 0.9),
        offCarS: +offS.toFixed(1), putBacks: backs, touches: state.touches, times: times.map((v) => +v.toFixed(1)) };
    }, LAPS);
    result.ahead = ahead; result.seed = seed; result.frames = frames; result.errors = errors.slice(0, 3);
    if (errors.length) code = 1;
    out.seeds.push(result);
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/es-end-${LEVEL}-${seed}.png` });
    await page.context().close();
  }
  console.log('ESRESULT ' + JSON.stringify(out));
} finally { await browser.close(); server.stop(); }
process.exit(code);
