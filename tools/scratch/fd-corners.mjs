// fd-corners.mjs - WIDE LINES measurement (node only): per corner of a level, the width the racing
// line uses, its R against the widest R that fits, the speed plan's drop and braking, and where the
// car really starts braking and how hard on a driven lap, against the car's real braking decel.
// node tools/scratch/fd-corners.mjs levels,comma [car] [diff] [json-out]   (WIDELINE=1 for the wide line)
import fs from 'fs';
import { makeCar, step, reset, PHYSICS_STEP_SECONDS, neutralInput } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import { addStageLevels } from '../../src/stagegen.ts';
addStageLevels();
const { createAIDriver } = await import('../../src/ai/circuit.ts');
const { aiTraits } = await import('../../src/ai/traits.ts');
const { racingLine, profileOf, finishPath, planBrakeOf } = await import('../../src/ai/line.ts');
const levels = (process.argv[2] || 'sillystone').split(',');
const carId = process.argv[3] || 'hatch-rwd';
const diff = +(process.argv[4] ?? 2);
const outFile = process.argv[5];
const DT = PHYSICS_STEP_SECONDS;
const KMH = 3.6;

/** Windows of the road's own bends: centre R < 80 over +-6 points, merged, turn over 0.35 rad. */
function cornerWindows(line, sub) {
  const n = line.n, c = sub.pts, sp = line.sp, R = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const a = c[(i - 6 + n) % n], b = c[(i + 6) % n];
    const t1 = Math.atan2(c[i].y - a.y, c[i].x - a.x), t2 = Math.atan2(b.y - c[i].y, b.x - c[i].x);
    const d = Math.abs(Math.atan2(Math.sin(t2 - t1), Math.cos(t2 - t1)));
    R[i] = (6 * sp) / Math.max(d, 1e-4);
  }
  const wins = [];
  let cur = null;
  for (let i = 0; i < n; i++) {
    if (R[i] < 80) { if (cur && i - cur.end <= Math.round(20 / sp)) cur.end = i; else { cur = { start: i, end: i }; wins.push(cur); } }
  }
  const out = [];
  for (const w of wins) {
    let turn = 0, apex = w.start;
    for (let i = w.start; i <= w.end; i++) { if (R[i] < R[apex]) apex = i; }
    for (let i = w.start; i < w.end; i++) {
      const t1 = Math.atan2(c[i + 1].y - c[i].y, c[i + 1].x - c[i].x);
      const t2 = Math.atan2(c[(i + 2) % n].y - c[i + 1].y, c[(i + 2) % n].x - c[i + 1].x);
      turn += Math.atan2(Math.sin(t2 - t1), Math.cos(t2 - t1));
    }
    if (Math.abs(turn) < 0.35 || w.end - w.start < 3) continue;
    out.push({ ...w, apex, turnDeg: Math.round(turn * 57.3), centreR: Math.round(R[apex]) });
  }
  return { wins: out, centreR: R };
}

function brakeTest(line, sub) {
  // the longest straight (R > 400 on the line)
  const n = line.n;
  let best = 0, bi = 0, run = 0;
  for (let i = 0; i < 2 * n; i++) { if (line.pts[i % n].R > 400) { run++; if (run > best) { best = run; bi = (i % n) - run + 1; } } else run = 0; }
  bi = ((bi % n) + n) % n;
  const p = line.pts[bi], q = line.pts[(bi + 3) % n], h = Math.atan2(q.y - p.y, q.x - p.x);
  const car = makeCar(carId); reset(car, p.x, p.y, h);
  car.vx = 27.78 * Math.cos(h); car.vy = 27.78 * Math.sin(h); car.gear = Math.min(5, car.spec.gears.length); car.rpm = 5000;
  const inp = { ...neutralInput(), brake: 1 };
  let t = 0, t78 = null, d78 = 0, peak = 0, last = [];
  const vh = () => Math.hypot(car.vx, car.vy);
  while (vh() > 0.5 && t < 12) {
    const v0 = vh(); L.applyGround(car, DT); step(car, inp, DT); t += DT;
    last.push(vh()); if (last.length > 30) last.shift();
    if (last.length === 30) peak = Math.max(peak, (last[0] - last[29]) / (29 * DT));
    if (t78 == null && vh() <= 21.67) t78 = t;
  }
  return { decel100to78: +(6.11 / (t78 || 1)).toFixed(2), peak: +peak.toFixed(2), stopT: +t.toFixed(2) };
}

function driveLap(drvTraits, line, sub, wins) {
  L.clearWear();
  const car = makeCar(carId); const st = sub, p = L.onTrack(st, st.totalDist - 30, 0, {}); reset(car, p.x, p.y, p.rot);
  const drv = createAIDriver(L.LEVEL, drvTraits);
  const rec = wins.map(() => ({ brakeStart: null, peak: 0, brakeT: 0, v0: 0, vMin: 99, off: 0, n: 0 }));
  const n = line.n;
  // trackDist of each corner's apex and window start
  const apexD = wins.map((w) => sub.pts[w.apex].dist), startD = wins.map((w) => sub.pts[w.start].dist);
  const total = sub.totalDist;
  let laps = 0, prev = null, t = 0, lapT = 0, hist = [];
  const hw = st.width / 2;
  while (t < 400) {
    const inp = drv.drive(car, DT); L.applyGround(car, DT); step(car, inp, DT); t += DT;
    const q = L.querySubtrack(st, car.x, car.y); const v = Math.hypot(car.vx, car.vy);
    hist.push(v); if (hist.length > 30) hist.shift();
    if (prev !== null && isFinite(q.dist) && prev > total - 60 && q.trackDist < 60) { laps++; if (laps === 3) break; lapT = t; }
    if (isFinite(q.dist)) prev = q.trackDist;
    if (laps === 2 && isFinite(q.dist)) {
      const dd = q.trackDist;
      const dec = hist.length === 30 ? (hist[0] - hist[29]) / (29 * DT) : 0;
      for (let k = 0; k < wins.length; k++) {
        const toApex = ((apexD[k] - dd) % total + total) % total;
        const r = rec[k];
        if (toApex < 160) {
          if (inp.brake > 0.1) { if (r.brakeStart == null || toApex > r.brakeStart) { if (r.brakeStart == null) r.v0 = v; r.brakeStart = Math.max(r.brakeStart ?? 0, toApex); } r.peak = Math.max(r.peak, dec); r.brakeT += DT; }
          if (toApex < 40) { r.vMin = Math.min(r.vMin, v); }
          if (q.dist - hw > r.off) r.off = q.dist - hw;
        }
      }
    }
  }
  return { rec, lap: (t - lapT) };
}

const all = {};
for (const lv of levels) {
  L.setLevel(lv);
  const sub = L.LEVEL.subtrack, hw = sub.width / 2;
  const line = racingLine(L.LEVEL);
  const traits = aiTraits(diff, 0, 1);
  const prof = profileOf(line, { ...makeCar(carId).spec }, line, planBrakeOf(line, traits), traits.paceK);
  const { wins } = cornerWindows(line, sub);
  
  const bt = brakeTest(line, sub);
  const live = driveLap(traits, line, sub, wins);
  const n = line.n, sp = line.sp, rows = [];
  wins.forEach((w, k) => {
    const ext = Math.round(25 / sp), a = w.start - ext, b = w.end + ext;
    let lo = 1e9, hi = -1e9, minR = 1e9;
    for (let i = a; i <= b; i++) { const j = (i + n) % n, o = line.pts[j].off; lo = Math.min(lo, o); hi = Math.max(hi, o); minR = Math.min(minR, line.pts[j].R); }
    // plan: speed before the corner (max over the 150 m before the window) and the apex low
    let vMax = 0, vApex = 99;
    for (let i = w.start - Math.round(150 / sp); i <= w.apex; i++) vMax = Math.max(vMax, prof[(i + n) % n]);
    for (let i = w.start; i <= w.end; i++) vApex = Math.min(vApex, prof[i % n]);
    // braking: walk back from the apex while the plan falls toward it
    let i0 = w.apex; let low = prof[w.apex];
    while (prof[(i0 - 1 + n) % n] > prof[i0 % n] + 0.01 && w.apex - i0 < 400) i0--;
    const v0 = prof[(i0 + n) % n], len = (w.apex - i0) * sp;
    const planDecel = len > 1 ? (v0 * v0 - low * low) / (2 * len) : 0;
    const r = live.rec[k];
    rows.push({ k, apexDist: Math.round(sub.pts[w.apex].dist), turnDeg: w.turnDeg, centreR: w.centreR,
      swing: +(hi - lo).toFixed(1), widthPct: Math.round(100 * (hi - lo) / (2 * hw)),
      clearIn: +(hw - Math.max(Math.abs(hi), Math.abs(lo))).toFixed(1),
      minR: Math.round(minR),
      planDropKmh: Math.round((vMax - vApex) * KMH), planBrakeM: Math.round(len), planDecelG: +(planDecel / 9.81).toFixed(2),
      liveBrakeM: r.brakeStart == null ? 0 : Math.round(r.brakeStart), livePeakG: +(r.peak / 9.81).toFixed(2), liveBrakeS: +r.brakeT.toFixed(1),
      liveVapexKmh: Math.round(r.vMin * KMH), liveOff: +r.off.toFixed(1) });
  });
  all[lv] = { lap: +live.lap.toFixed(2), width: sub.width, brakeTest: bt, rows };
  const tag = process.env.WIDELINE === '1' ? 'ON ' : 'OFF';
  console.log(`\n== ${lv} ${tag} width ${sub.width} lap(d${diff}) ${live.lap.toFixed(1)}s  car ${carId}  full-brake 100->78 ${bt.decel100to78} m/s2 (${(bt.decel100to78 / 9.81).toFixed(2)} g) peak ${bt.peak}`);
  console.log('apex  turn cR   swing w%  clr  minR | planDrop planBrk planG | liveBrk livePkG brkS vApex off');
  for (const x of rows) console.log(`${String(x.apexDist).padStart(5)} ${String(x.turnDeg).padStart(4)} ${String(x.centreR).padStart(3)} ${String(x.swing).padStart(6)} ${String(x.widthPct).padStart(3)} ${String(x.clearIn).padStart(4)} ${String(x.minR).padStart(4)} | ${String(x.planDropKmh).padStart(6)} ${String(x.planBrakeM).padStart(6)} ${String(x.planDecelG).padStart(5)} | ${String(x.liveBrakeM).padStart(6)} ${String(x.livePeakG).padStart(6)} ${String(x.liveBrakeS).padStart(4)} ${String(x.liveVapexKmh).padStart(5)} ${x.liveOff}`);
  const m = (f) => rows.length ? rows.reduce((s, x) => s + f(x), 0) / rows.length : 0;
  console.log(`TOTAL ${rows.length} corners: width ${m((x) => x.widthPct).toFixed(0)}%  minR ${m((x) => x.minR).toFixed(0)}  planDrop ${m((x) => x.planDropKmh).toFixed(0)} km/h  planG ${m((x) => x.planDecelG).toFixed(2)}  liveBrake ${m((x) => x.liveBrakeM).toFixed(0)} m  livePeakG ${m((x) => x.livePeakG).toFixed(2)}  brakeS/lap ${rows.reduce((s, x) => s + x.liveBrakeS, 0).toFixed(1)}`);
}
if (outFile) fs.writeFileSync(outFile, JSON.stringify(all));
process.exit(0);
