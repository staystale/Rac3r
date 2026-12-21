// fj-gates.mjs - GATE-BLIND MEASURED (?gateblind, worker FJ): a Dakar stage with N AI at a difficulty, the
// player on the demo driver in the first slot, the field sampled every 6 frames. Per car: m off the plain
// racing line per 20 m bin (the across-car std and mean pair gap, median / p90: es-linevary.mjs's measure),
// where it crossed each gate (m along the gate's line from its middle; across-car std / gap per gate),
// the time to each gate, gates missed, put-backs (a jump over 12 m), touches (two cars under 2 m), seconds
// off the route's width, stuck spells (under 1.5 m/s for 3 s while running) and circling (more than a
// full turn between two gates). Prints 'FJRESULT <json>' (and 'FJTRAIL <json>' with TRAIL=g0,g1).
//   LEVEL=dakar-1 AI=15 DIFF=0 SEEDS=1,2 QUERY="&gateblind=1" node tools/scratch/fj-gates.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { openPage, installDriver } from '../lib/determinism.mjs';
import { installTap, tapSummary } from './fj-tap.mjs';

const LEVEL = process.env.LEVEL || 'dakar-1', AI = +(process.env.AI || 15), DIFF = +(process.env.DIFF || 0);
const SEEDS = (process.env.SEEDS || '1').split(',').map(Number), FRAMES = +(process.env.FRAMES || 40000);
const QUERY = process.env.QUERY || '', CHUNK = 6, TRAIL = process.env.TRAIL ? process.env.TRAIL.split(',').map(Number) : null;
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
let code = 0;
try {
  for (const seed of SEEDS) {
    const errors = [];
    let page = null;
    for (let tryN = 0; tryN < 4 && !page; tryN++) {
      try { page = await openPage(browser, server.url, LEVEL, errors, `&dakar=1${QUERY}&noaudio=1&skip=world,ground,car`); } catch { await new Promise((done) => setTimeout(done, 15000)); }
    }
    if (!page) throw new Error('page did not load');
    await page.evaluate((value) => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.seed(value); window.__rt.step(10); }, seed);
    await page.evaluate(() => {
      const draw = Math.random;
      Math.random = () => ((new Error().stack || '').includes('drawGridSlot') ? 0 : draw());
    });
    await page.evaluate(([id, ai, diff]) => window.__game.launch(id, 'rally-4x4', { ai, diff }), [LEVEL, AI, DIFF]);
    await page.waitForTimeout(400);
    await page.evaluate(installDriver);
    if (process.env.WATCH) await page.evaluate((spot) => { window.__watch = spot; }, process.env.WATCH.split(",").map(Number));
    await page.evaluate(async (trail) => {
      const { racingLine } = await import('/src/ai/line.ts');
      window.__ground = (await import('/src/world/wear.ts')).groundAt;
      window.__height = (await import('/src/world/terrain.ts')).heightAt;
      const game = window.__game, line = racingLine(game.level), finish = game.level.stage.finish;
      let last = line.n - 1;
      while (last > 0 && line.pts[last].dist > finish + 30) last--;
      window.__fj = { last, line, finish, half: game.level.subtrack.width / 2, total: line.total, cars: new Map(), touches: 0, near: new Set(), frames: 0,
        gates: game.level.dakar.gates, trail, trails: [] };
    }, TRAIL);
    await page.evaluate(installTap);
    let frames = 0, done = false;
    const startedAt = Date.now();
    while (frames < FRAMES && !done) {
      done = await page.evaluate((chunk) => {
        window.__rt.step(chunk);
        window.__tapStep(chunk);
        const state = window.__fj, game = window.__game, line = state.line, pts = line.pts, count = line.n, gates = state.gates;
        state.frames += chunk; const time = state.frames / 60;
        const seen = [];
        const speed0 = (car) => Math.hypot(car.vx, car.vy);
        const stuckNote = (car, speed) => { let best = null, bestD = 1e9; for (const solid of game.level.solids || []) { const d = Math.hypot(solid.x - car.x, solid.y - car.y) - (solid.r || 0); if (d < bestD) { bestD = d; best = solid; } } return { ...window.__tapInfo(car), x: Math.round(car.x), y: Math.round(car.y), surf: (window.__ground(car.x, car.y).surface || {}).id, solid: best && best.kind, solidD: Math.round(bestD), v: Math.round(speed) }; };
        for (const entry of game.ai) {
          const car = entry.car;
          if (window.__watch && Math.hypot(car.x - window.__watch[0], car.y - window.__watch[1]) < 45 && (state.watchRows ||= []).length < 120) { const st = entry.drv.state; state.watchRows.push([Math.round(state.frames / 6) / 10, Math.round(car.x), Math.round(car.y), +Math.hypot(car.vx, car.vy).toFixed(1), Math.round(car.heading * 57.3), +(car.delta || 0).toFixed(2), (entry.obs || []).length, (entry.obs || []).some((ob) => Math.hypot(ob.x - window.__watch[0], ob.y - window.__watch[1]) < 3), +(st.dodge || 0).toFixed(2), st.ownShape ? +st.ownShape.here.toFixed(1) : null, st.follow ? 1 : 0]); }
          let rec = state.cars.get(car);
          if (!rec) { rec = { idx: -1, cum: 0, lastDist: 0, bins: new Map(), backs: 0, off: 0, start: null, next: 0, gate: [], gateT: [], missed: 0, stillT: 0, stuck: 0, stuckOn: false, turn: 0, lastH: car.heading, circles: 0, trail: [] }; state.cars.set(car, rec); }
          const lo = rec.idx < 0 ? 0 : rec.idx - 60, hi = rec.idx < 0 ? state.last : rec.idx + 60;
          let best = -1, bestD = 1e18;
          for (let k = lo; k <= hi; k++) {
            const i = ((k % count) + count) % count, dx = car.x - pts[i].x, dy = car.y - pts[i].y, d2 = dx * dx + dy * dy;
            if (d2 < bestD) { bestD = d2; best = i; }
          }
          const p = pts[best], lat = (car.x - p.x) * p.nx + (car.y - p.y) * p.ny;
          let step = p.dist - rec.lastDist;
          if (step < -state.total / 2) step += state.total; else if (step > state.total / 2) step -= state.total;
          const racing = rec.cum < state.finish - 60 && rec.cum > 150;
          if (state.frames % 30 === 0) { rec.ring ||= []; rec.ring.push([Math.round(time), Math.round(car.x), Math.round(car.y), +Math.hypot(car.vx, car.vy).toFixed(1), Math.round(car.heading * 57.3), +(car.delta || 0).toFixed(2), (window.__ground(car.x, car.y).surface || {}).id, +window.__height(car.x, car.y).toFixed(1)]); if (rec.ring.length > 40) rec.ring.shift(); }
          if (racing && rec.px != null && Math.hypot(car.x - rec.px, car.y - rec.py) > 12) { rec.backs++; window.__tapBack(car); if ((state.backAt || []).length < 3) { (state.rings ||= []).push(rec.ring.slice(-30)); const px0 = rec.px, py0 = rec.py, near = (item) => Math.hypot(item.x - px0, item.y - py0) < 30; (state.around ||= []).push({ at: [Math.round(px0), Math.round(py0)], props: (game.level.props || []).filter(near).map((item) => [item.kind, Math.round(item.x), Math.round(item.y), item.s]), solids: (game.level.solids || []).filter(near).map((item) => [item.kind, Math.round(item.x), Math.round(item.y), item.w, item.h]), bumps: (game.level.bumps || []).filter(near).map((item) => [item.kind, Math.round(item.x), Math.round(item.y), item.r, item.h, item.d]), barriers: (game.level.barriers || []).filter((barrier) => (barrier.pts || []).some((pt) => Math.hypot(pt[0] - px0, pt[1] - py0) < 60)).map((barrier) => barrier.kind) }); } (state.backAt ||= []).push({ ...stuckNote(car, speed0(car)), cum: Math.round(rec.cum), next: rec.next, from: [Math.round(rec.px), Math.round(rec.py)] }); }
          const px = rec.px ?? car.x, py = rec.py ?? car.y;
          rec.px = car.x; rec.py = car.y;
          if (rec.idx < 0) rec.cum = p.dist; else rec.cum += step; rec.lastDist = p.dist; rec.idx = best;
          const speed = Math.hypot(car.vx, car.vy);
          if (rec.start == null && speed > 2) rec.start = time;
          if (rec.start != null) {
            if (racing && Math.abs(lat + p.off) > state.half) rec.off += chunk / 60;
            // stuck: under 1.5 m/s for 3 s once running, one event until it moves again
            if (!racing) { rec.stillT = 0; } else if (speed < 1.5) { rec.stillT += chunk / 60; if (rec.stillT > 3 && !rec.stuckOn) { rec.stuckOn = true; rec.stuck++; (state.stuckAt ||= []).push({ ...stuckNote(car, speed), cum: Math.round(rec.cum), next: rec.next, lat: Math.round(lat + p.off) }); } } else { rec.stillT = 0; rec.stuckOn = false; }
            // circling: more than a full turn of heading between two gates
            let dh = car.heading - rec.lastH; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); rec.turn += dh; rec.lastH = car.heading;
            if (!racing) rec.turn = 0;
            if (Math.abs(rec.turn) > Math.PI * 2) { rec.circles++; rec.turn = 0; (state.circleAt ||= []).push({ ...stuckNote(car, speed), cum: Math.round(rec.cum), next: rec.next, lat: Math.round(lat + p.off) }); }
            // gates: the segment from the last sample to now across the next three owed gates
            for (let g = rec.next; g < Math.min(gates.length, rec.next + 3); g++) {
              const gate = gates[g], gnx = -Math.sin(gate.heading), gny = Math.cos(gate.heading);
              const fx = gate.x - gnx * gate.half, fy = gate.y - gny * gate.half, tx = gate.x + gnx * gate.half, ty = gate.y + gny * gate.half;
              const side = (ax, ay, bx, by, cx, cy) => (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
              if (side(px, py, car.x, car.y, fx, fy) * side(px, py, car.x, car.y, tx, ty) < 0 && side(fx, fy, tx, ty, px, py) * side(fx, fy, tx, ty, car.x, car.y) < 0) {
                rec.missed += g - rec.next;
                rec.gate[g] = (car.x - gate.x) * gnx + (car.y - gate.y) * gny; rec.gateT[g] = time; rec.next = g + 1; rec.turn = 0;
                break;
              }
            }
            if (state.trail && rec.next >= state.trail[0] && rec.next <= state.trail[1]) rec.trail.push(+car.x.toFixed(1), +car.y.toFixed(1));
          }
          if (speed > 2 && rec.start != null && Math.abs(lat) < 40) {
            const bin = Math.floor(rec.cum / 20), slot = rec.bins.get(bin) || { s: 0, n: 0 };
            slot.s += lat; slot.n++; rec.bins.set(bin, slot);
          }
          seen.push({ x: car.x, y: car.y });
        }
        for (let a = 0; a < seen.length; a++) for (let b = a + 1; b < seen.length; b++) {
          const close = Math.hypot(seen[a].x - seen[b].x, seen[a].y - seen[b].y) < 2.0, key = a * 100 + b;
          if (close && !state.near.has(key)) { state.touches++; state.near.add(key); } else if (!close) state.near.delete(key);
        }
        const need = Math.min(state.finish - 20, 5000), recs = [...state.cars.values()];
        return recs.length > 0 && recs.filter((rec) => rec.cum >= need).length >= recs.length - 1 && time > 30;
      }, CHUNK);
      frames += CHUNK;
      if (process.env.PROGRESS && frames % 1200 === 0) console.log('PROGRESS', frames, Date.now() - startedAt, await page.evaluate(() => [...window.__fj.cars.values()].map((rec) => Math.round(rec.cum)).join(',')));
    }
    const tapOut = await page.evaluate(tapSummary);
    const result = await page.evaluate(() => {
      const game0 = window.__game, state = window.__fj, recs = [...state.cars.values()], gates = state.gates, need = Math.min(state.finish - 20, 5000);
      const q = (arr, f) => { const s = [...arr].sort((a, b) => a - b); return s.length ? +s[Math.min(s.length - 1, Math.floor(f * s.length))].toFixed(2) : null; };
      const meanOf = (arr) => arr.length ? +(arr.reduce((s, v) => s + v, 0) / arr.length).toFixed(2) : null;
      const spread = (lats) => { const mean = lats.reduce((s, v) => s + v, 0) / lats.length; let sum = 0, pairs = 0; for (let a = 0; a < lats.length; a++) for (let b = a + 1; b < lats.length; b++) { sum += Math.abs(lats[a] - lats[b]); pairs++; } return { std: Math.sqrt(lats.reduce((s, v) => s + (v - mean) ** 2, 0) / lats.length), gap: sum / pairs }; };
      // between gates: per bin
      const byBin = new Map();
      for (const rec of recs) for (const [bin, slot] of rec.bins) { if (slot.n < 3) continue; if (!byBin.has(bin)) byBin.set(bin, []); byBin.get(bin).push(slot.s / slot.n); }
      const stds = [], gaps = [];
      for (const [, lats] of byBin) { if (lats.length < 5) continue; const sp = spread(lats); stds.push(sp.std); gaps.push(sp.gap); }
      // at gates
      const gStd = [], gGap = [], gMean = [], gAbs = [];
      for (let g = 0; g < gates.length; g++) {
        const lats = recs.map((rec) => rec.gate[g]).filter((v) => v != null);
        if (lats.length < 5) continue;
        const sp = spread(lats); gStd.push(sp.std); gGap.push(sp.gap); gMean.push(lats.reduce((s, v) => s + v, 0) / lats.length); gAbs.push(...lats.map(Math.abs));
      }
      // stage time: from gate 0's crossing to the last gate's, per car that has both; plus the finish
      const last = gates.length - 1, gt = recs.filter((rec) => rec.gateT[0] != null && rec.gateT[last] != null).map((rec) => rec.gateT[last] - rec.gateT[0]);
      const missed = recs.reduce((sum, rec) => sum + rec.missed, 0), cross = recs.reduce((sum, rec) => sum + rec.gate.filter((v) => v != null).length, 0);
      const out = { cumMean: meanOf(recs.map((rec) => rec.cum)), cumMin: q(recs.map((rec) => rec.cum), 0), stuckNow: 0, cars: recs.length, gates: gates.length, crossings: cross, missed, finished: gt.length, gateTimeMean: meanOf(gt), gateTimeMed: q(gt, 0.5), gateTimeMax: q(gt, 1),
        binStdMed: q(stds, 0.5), binStdP90: q(stds, 0.9), binGapMed: q(gaps, 0.5), binGapP90: q(gaps, 0.9),
        gateStdMed: q(gStd, 0.5), gateStdP90: q(gStd, 0.9), gateGapMed: q(gGap, 0.5), gateGapP90: q(gGap, 0.9), gateMeanAbsOfMean: meanOf(gMean.map(Math.abs)), gateAbsMed: q(gAbs, 0.5), gateAbsP90: q(gAbs, 0.9),
        offRouteCarS: +recs.reduce((s, rec) => s + rec.off, 0).toFixed(1), putBacks: recs.reduce((s, rec) => s + rec.backs, 0), touches: state.touches,
        stuck: recs.reduce((s, rec) => s + rec.stuck, 0), circles: recs.reduce((s, rec) => s + rec.circles, 0), notDone: recs.filter((rec) => rec.cum < need).length, frames: state.frames };
      const tally = {}; for (const note of state.stuckAt || []) { const key = note.surf + "/" + (note.solidD < 6 ? note.solid : "-"); tally[key] = (tally[key] || 0) + 1; }
      out.stuckTally = tally; out.watchRows = state.watchRows || []; out.rings = state.rings || []; out.around = state.around || []; out.backFirst = (state.backAt || []).slice(0, 12); out.circleFirst = (state.circleAt || []).slice(0, 12); out.stuckFirst = (state.stuckAt || []).slice(0, 14);
      if (state.trail) { const xs = [], ys = []; for (const rec of recs) for (let i = 0; i < rec.trail.length; i += 2) { xs.push(rec.trail[i]); ys.push(rec.trail[i + 1]); } const x0 = Math.min(...xs) - 60, y0 = Math.min(...ys) - 60, x1 = Math.max(...xs) + 60, y1 = Math.max(...ys) + 60, step = Math.max(8, Math.ceil(Math.max(x1 - x0, y1 - y0) / 220)); const code = { sand: "s", mud: "m", dirt: "d", gravel: "g", salt: "w", grass: "r", bush: "b" }; const rows = []; for (let y = y0; y < y1; y += step) { let row = ""; for (let x = x0; x < x1; x += step) row += code[(window.__ground(x, y).surface || {}).id] || "."; rows.push(row); } out.ground = { x0, y0, step, rows }; out.marks = (state.backAt || []).map((note) => note.from).concat((state.stuckAt || []).map((note) => [note.x, note.y])); out.bumps = (game0.level.bumps || []).filter((bump) => bump.x > x0 && bump.x < x1 && bump.y > y0 && bump.y < y1).map((bump) => [Math.round(bump.x), Math.round(bump.y), Math.round(bump.r || bump.R || 1), bump.kind === "dip" ? 1 : bump.kind === "hump" ? 2 : 3, bump.h || bump.d || 0]); out.solids = (game0.level.solids || []).filter((solid) => solid.x > x0 && solid.x < x1 && solid.y > y0 && solid.y < y1).map((solid) => [Math.round(solid.x), Math.round(solid.y), Math.round(solid.r || 1)]); }
      out.trails = state.trail ? recs.map((rec) => rec.trail) : null;
      out.gateXY = state.trail ? gates.map((gate) => [gate.x, gate.y, gate.heading, gate.half]) : null;
      return out;
    });
    const trails = result.trails, gateXY = result.gateXY, ground = result.ground, solids = result.solids, marks = result.marks, bumps = result.bumps; delete result.marks; delete result.bumps; delete result.trails; delete result.gateXY; delete result.ground; delete result.solids;
    result.tap = tapOut;
    Object.assign(result, { level: LEVEL, diff: DIFF, query: QUERY, seed, errors: errors.slice(0, 3) });
    if (errors.length) code = 1;
    console.log('FJRESULT ' + JSON.stringify(result));
    if (trails) console.log('FJTRAIL ' + JSON.stringify({ level: LEVEL, diff: DIFF, query: QUERY, seed, trails, gateXY, ground, solids, marks, bumps }));
    await page.context().close();
  }
} finally { await browser.close(); server.stop(); }
process.exit(code);
