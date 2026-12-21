// ft-kinkdiag.mjs - round 5: per AI car through the Sillystone kink, every 4th frame: speed, plan target (state.vT),
// lateral accel (speed x velocity-angle rate), decel, slip angle (heading vs velocity), distance to apex, centre-line
// distance past the road edge, and the corner's plan / physical numbers. One car + seed per process on the PC.
// CAR=track-rwd SEED=1 RAC3R_QUERY="&wideline=1" node tools/scratch/ft-kinkdiag.mjs
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
import { openPage } from '../lib/determinism.mjs';
const LEVEL = process.env.LEVEL || 'sillystone', car = process.env.CAR || 'track-rwd', seed = +(process.env.SEED || 1);
const srv = await startServer(), errors = [];
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const page = await openPage(browser, srv.url, LEVEL, errors, '&noaudio=1&autopilot=1' + extraQuery());
const dials = Object.fromEntries(Object.entries(process.env).filter(([key]) => key.startsWith('FDX_')).map(([key, value]) => [key.slice(4), +value]));
await page.evaluate(([s, extra]) => { for (const [name, v] of Object.entries(extra)) window['__' + name] = v; dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.seed(s); window.__rt.step(10); }, [seed, dials]);
await page.evaluate(([lv, carId, nai]) => window.__game.launch(lv, carId, { ai: nai, laps: 3 }), [LEVEL, car, +(process.env.NAI || 20)]);
await page.waitForTimeout(800);
const out = await page.evaluate(async () => {
  const g = window.__game, { racingLine, profileOf, planBrakeOf } = await import('/src/ai/line.ts'), { querySubtrack } = await import('/src/world/tyrewall.ts');
  const line = racingLine(g.level), sub = g.level.subtrack;
  for (let i = 0; i < 60 * 40 && !(g.start && g.start.green); i++) window.__rt.step(1);
  const pole = g.ai.slice().sort((a, b) => (a.car._slot ?? 99) - (b.car._slot ?? 99))[0];
  let near = 0, best = 1e18; line.pts.forEach((p, i) => { const d = (p.x - pole.car.x) ** 2 + (p.y - pole.car.y) ** 2; if (d < best) { best = d; near = i; } });
  let corner = null, at = 1e9; line.corners.forEach((k) => { const ahead = (k.apex - near + line.n) % line.n; if (ahead > 40 / line.sp && ahead < at) { at = ahead; corner = k; } });
  const apex = corner.apex;
  const cs = [];
  for (let k = -60; k <= 60; k += 5) { const p = line.pts[(apex + Math.round(k / line.sp) + line.n) % line.n]; cs.push([k, +p.R.toFixed(0), +p.off.toFixed(1)]); }
  const info = { apex, R: line.pts[apex].R, off: line.pts[apex].off, turn: corner.turn, start: corner.start, sp: line.sp, hw: sub.width / 2, rprof: cs, spec: { mass: pole.car.spec.mass, dfF: pole.car.spec.downforceF, dfR: pole.car.spec.downforceR, mu: pole.car.spec.mu, tyre: pole.car.spec.tyre && pole.car.spec.tyre.id } };
  for (const e of g.ai) { const orig = e.drv.drive; e.drv.drive = function (...a) { const w = orig.apply(this, a); e.lastWant = w; return w; }; }
  const profs = g.ai.map((e) => profileOf(line, e.car.spec, line, planBrakeOf(line, e.drv.traits), e.drv.traits.paceK));
  const recs = g.ai.map((entry, id) => ({ entry, id, prev: null, rows: [], off: false, spin: false, offAt: null, started: false }));
  for (let f = 0; f < 60 * 45; f++) {
    window.__rt.step(1);
    for (const rec of recs) {
      const c = rec.entry.car, st = rec.entry.drv.state, i = st.i, back = (apex - i + line.n) % line.n, past = (i - apex + line.n) % line.n;
      const v = Math.hypot(c.vx, c.vy), vang = Math.atan2(c.vy, c.vx), m = back <= line.n / 2 ? back * line.sp : -past * line.sp;
      if (m > 160 || m < -90) { rec.prev = null; continue; }
      const q = querySubtrack(sub, c.x, c.y);
      let slide = vang - c.heading; slide = Math.atan2(Math.sin(slide), Math.cos(slide));
      if (m < 80) { if (Number.isFinite(q.dist) && q.dist > sub.width / 2 + 1) { rec.off = true; if (rec.offAt === null) rec.offAt = +m.toFixed(0); } if (v > 5 && Math.abs(slide) > 1.22) rec.spin = true; }
      if (rec.prev) {
        let dv = vang - rec.prev.vang; dv = Math.atan2(Math.sin(dv), Math.cos(dv));
        const latG = Math.abs(v * dv * 60) / 9.81, decG = (rec.prev.v - v) * 60 / 9.81;
        if (f % 4 === 0) { const t = c.t || {}, W = (c.spec.mass || 1000) * 9.81; let gap = 99; for (const o of g.ai) if (o !== rec.entry) { const dx = o.car.x - c.x, dy = o.car.y - c.y, ahead = dx * Math.cos(c.heading) + dy * Math.sin(c.heading), side = Math.abs(-dx * Math.sin(c.heading) + dy * Math.cos(c.heading)); if (ahead > 0 && side < 3 && ahead < gap) gap = ahead; }
          rec.rows.push([+m.toFixed(0), +(v * 3.6).toFixed(0), +((st.vT ?? 0) * 3.6).toFixed(0), +((t.ay || 0) / 9.81).toFixed(2), +((t.ax || 0) / 9.81).toFixed(2), +(t.slipF || 0).toFixed(2), +(t.slipR || 0).toFixed(2), +(Number.isFinite(q.dist) ? q.dist : 0).toFixed(1), +(c.wakeDown ?? 1).toFixed(2), +((t.FyF || 0) / Math.max(1, t.FyMaxF || 1)).toFixed(2), +((t.FyR || 0) / Math.max(1, t.FyMaxR || 1)).toFixed(2), +(((t.FzF || 0) + (t.FzR || 0)) / W).toFixed(2), (t.slidingF ? 1 : 0) + (t.slidingR ? 2 : 0) + (t.lockedF ? 4 : 0) + (t.lockedR ? 8 : 0) + (t.absWorking ? 16 : 0), +(st.zoneFF || 0).toFixed(2), +gap.toFixed(0), +((rec.entry.lastWant && rec.entry.lastWant.brake) || 0).toFixed(2), +((rec.entry.lastWant && rec.entry.lastWant.throttle) || 0).toFixed(2), +(t.gripTF || 0).toFixed(2), +(t.gripTR || 0).toFixed(2), +(((c.tyreT && c.tyreT[0]) || 0)).toFixed(0), +(profs[rec.id][i] * 3.6).toFixed(0), +(((st.vPlan) || 0) * 3.6).toFixed(0), +(rec.entry.drv.traits.pace).toFixed(3), +((st.dodge || 0)).toFixed(1), +((st.zoneDecel) || 0).toFixed(2), +st.t.toFixed(3), (st.vTHist ? st.vTHist.length : -1)]); }
      }
      rec.prev = { v, vang };
    }
  }
  return { info, cars: recs.map((r) => ({ id: r.id, off: r.off, offAt: r.offAt, spin: r.spin, rows: r.rows, skill: r.entry.drv.traits?.skill })) };
});
console.log('KDIAG ' + JSON.stringify({ car, seed, dials, q: process.env.RAC3R_QUERY || '', ...out }));
if (errors.length) console.log('ERR', errors[0]);
await browser.close(); srv.stop(); process.exit(0);
