// _aisteertrace.mjs - MEASURE the AI's steering jitter, node only: one lone AI driver (no others) laps a
// level; per corner of the racing line (fast sweeper / medium / hairpin by apex R) the steer's fast part
// (steer less its 1 s running mean), its zero crossings, peak yaw over mean yaw, the lateral error to the
// line, the aim point's jumps (the path index the look point lands on), and the car's REAL path radius
// (a circle fitted to its positions through the corner) against the line's own (a circle fitted to the
// same stretch of the line's points) and the plan's (the per-point R read at the apex).
// node tools/scratch/_aisteertrace.mjs [level] [car] [laps] [diff]      (AISTEER=1 for the fix)
import { makeCar, step, reset, PHYSICS_STEP_SECONDS } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import { levelMods, levelsOf, rallyBuildSpec } from '../../src/carlevels.ts';
const { createAIDriver } = await import('../../src/ai/circuit.ts'), { aiTraits } = await import('../../src/ai/traits.ts');
const { steerAim } = await import('../../src/ai/driverSteps.ts');
const [lv = 'thruston', carId = 'hatch-rwd', lapsArg = '2', d = '2'] = process.argv.slice(2);
const LAPS = +lapsArg, dt = PHYSICS_STEP_SECONDS;
L.setLevel(lv); L.clearWear();
const sub = L.LEVEL.subtrack, total = sub.totalDist, sp = L.LEVEL.spawn;
const car = makeCar(carId);
if (process.env.RALLY) { const RL = { engine: 7, body: 7, suspension: 8, drivetrain: 8, quality: 8 };
  Object.assign(car.mods, levelMods(carId, levelsOf(carId, RL))); Object.assign(car.spec, rallyBuildSpec(carId, levelsOf(carId, RL)) || {}); }
const offLap = L.querySubtrack(sub, sp.x, sp.y).dist > sub.width / 2;
if (offLap) reset(car, sp.x, sp.y, sp.heading); else { const p = L.onTrack(sub, total - 15, 0, {}); reset(car, p.x, p.y, p.rot); }
const drv = createAIDriver(L.LEVEL, aiTraits(+d, 0, 1, 7)); car.mods.power *= drv.traits.power ?? 1; if (!process.env.MIST) drv.traits.mistake = 0;   // MIST=1: keep the mistakes
const line = drv.state.path.pts ? drv.state.path : null;
let MAIN = null; const rows = []; let t = 0, lastI = -1, laps = 0, prevI = 0;
while (t < 60 + LAPS * 150) {
  L.barrierClamp(car); L.solidClamp(car); L.applyGround(car, dt);
  const u = drv.drive(car, dt, { cars: [], lap: laps + 1, laps: LAPS + 1 });
  step(car, u, dt); t += dt;
  const st = drv.state, hold = st.steerHold; if (!MAIN && st.path.cid) MAIN = st.path;
  if (!hold || t < 3) continue;
  const path = hold.path, pts = path.pts, i = st.i, size = path.n;
  if (i < prevI - size / 2) laps++; prevI = i;
  const idx = (p) => ((p % size) + size) % size, speed = Math.hypot(car.vx, car.vy);
  const aim = steerAim(car, path, hold.nearIdx, idx, speed, hold.latT, hold.crossMax);
  const pt = pts[i], cross = (car.x - pt.x) * -Math.sin(pt.h) + (car.y - pt.y) * Math.cos(pt.h);
  const H = (k) => pts[idx(k)].h, dh = Math.atan2(Math.sin(H(i + 8) - H(i - 8)), Math.cos(H(i + 8) - H(i - 8))), ideal = speed * dh / (16 * path.sp);
  rows.push({ latT: hold.latT, ideal, t, lap: laps, i, v: speed, steer: u.steer, delta: car.delta, yaw: car.yawRate, psi: aim.psi, dS: aim.deltaS, cross, R: pt.R, turn: pt.turn, x: car.x, y: car.y, cid: 0 });
  if (laps >= LAPS) break;
}
const pts = MAIN.pts, corners = MAIN.corners, n = MAIN.n, sp_ = MAIN.sp;
// circle fit (Kasa) -> radius
const fit = (P) => { let mx = 0, my = 0; for (const p of P) { mx += p.x; my += p.y; } mx /= P.length; my /= P.length;
  let suu = 0, svv = 0, suv = 0, suuu = 0, svvv = 0, suvv = 0, svuu = 0;
  for (const p of P) { const u = p.x - mx, v = p.y - my; suu += u * u; svv += v * v; suv += u * v; suuu += u ** 3; svvv += v ** 3; suvv += u * v * v; svuu += v * u * u; }
  const det = suu * svv - suv * suv; if (Math.abs(det) < 1e-9) return Infinity;
  const uc = (suuu * svv + suvv * svv - svuu * suv - svvv * suv) / (2 * det) , vc = (svvv * suu + svuu * suu - suvv * suv - suuu * suv) / (2 * det);
  return Math.sqrt(uc * uc + vc * vc + (suu + svv) / P.length); };
const sd = (a) => { const m = a.reduce((x, y) => x + y, 0) / a.length; return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / a.length); };
const yawErr = (w) => { const e = w.map((r) => r.yaw - r.ideal); let zc = 0; const m = e.reduce((a, b) => a + b, 0) / e.length; for (let k = 1; k < e.length; k++) if ((e[k - 1] - m) * (e[k] - m) < 0) zc++; return [sd(e), zc / (w.length * dt)]; };
const sm2 = (a, w) => a.map((_, k) => { let q = 0, c = 0; for (let j = Math.max(0, k - w); j <= Math.min(a.length - 1, k + w); j++) { q += a[j]; c++; } return q / c; });
const out = [], BEND_R = +(process.env.BEND_R || 250), bends = [];
{ const inB = (k) => pts[k].R < BEND_R; let k = 0; while (k < n && inB(k)) k++; const start = k; let run = null;
  for (let q = 0; q < n; q++) { const p = (start + q) % n; if (inB(p)) { if (!run) run = { a: p, p0: p, m: p }; run.p1 = p; if (pts[p].R < pts[run.m].R) run.m = p; } else if (run) { run.gap = (run.gap || 0) + 1; if (run.gap > 12) { bends.push(run); run = null; } } else continue; if (run && inB(p)) run.gap = 0; }
  if (run) bends.push(run); }
for (let c = 0; c < bends.length; c++) {
  const co = { apex: bends[c].m }, apex = co.apex, R = pts[apex].R, b = bends[c];
  const win = rows.filter((r) => r.lap >= 1 && ((r.i - b.a + n) % n) <= ((b.p1 - b.a + n) % n));   // lap 2 on (laps counted from 0): the first is the standing start
  if (win.length < 100) continue;
  // fast part of the steer: less a 1 s running mean
  const N = Math.round(1 / dt), hp = [];
  for (let k = 0; k < win.length; k++) { let s = 0, q = 0; for (let j = Math.max(0, k - N / 2); j <= Math.min(win.length - 1, k + N / 2); j++) { s += win[j].steer; q++; } hp.push(win[k].steer - s / q); }
  const sm = (a, w) => a.map((_, k) => { let q = 0, c = 0; for (let j = Math.max(0, k - w); j <= Math.min(a.length - 1, k + w); j++) { q += a[j]; c++; } return q / c; });
  const raw = win.map((r) => r.steer * 32), slowS = sm(raw, N / 2), midS = sm(raw, Math.round(0.075 / dt));
  const bandMid = sd(midS.map((v, k) => v - slowS[k])), bandFast = sd(raw.map((v, k) => v - midS[k]));
  let zc = 0; for (let k = 1; k < hp.length; k++) if (hp[k - 1] * hp[k] < 0 && Math.abs(hp[k]) > 0.002) zc++;
  const yaws = win.map((r) => Math.abs(r.yaw)), meanYaw = yaws.reduce((a, b) => a + b, 0) / yaws.length;
  // the real path: the car's positions; the line: the points the car passed (same index range)
  const i0 = win[0].i, i1 = win[win.length - 1].i, linePts = [];
  for (let p = i0; p !== (i1 + 1) % n; p = (p + 1) % n) linePts.push(pts[p]);
  const apexWin = win.filter((r) => Math.abs(((r.i - apex + n * 1.5) % n) - n / 2) * sp_ <= 12);
  const rA = apexWin.length > 20 ? fit(apexWin) : NaN;
  // the whole bend: the car's positions on the stretch and the line's points on the same stretch
  const rAll = fit(win), lAll = fit(linePts);
  const lA = []; for (let p = apex - Math.round(12 / sp_); p <= apex + Math.round(12 / sp_); p++) lA.push(pts[((p % n) + n) % n]);
  const jumps = []; for (let k = 1; k < win.length; k++) jumps.push(Math.abs(Math.atan2(Math.sin(win[k].psi - win[k - 1].psi), Math.cos(win[k].psi - win[k - 1].psi))));
  out.push({ corner: c, apexR: +R.toFixed(0), dur: +(win.length * dt).toFixed(1), v: +(win.reduce((a, r) => a + r.v, 0) / win.length).toFixed(1),
    bandMidDeg: +bandMid.toFixed(2), bandFastDeg: +bandFast.toFixed(2), steerHpDeg: +(sd(hp) * (car.spec.steerMax || 0.56) * 57.3).toFixed(2), zcPerS: +(zc / (win.length * dt)).toFixed(2),
    yawErrRms: +yawErr(win)[0].toFixed(3), yawErrZc: +yawErr(win)[1].toFixed(2), yawPeakOverMean: +(Math.max(...yaws) / meanYaw).toFixed(2), crossRms: +sd(win.map((r) => r.cross)).toFixed(2),
    psiJumpMaxMrad: +(Math.max(...jumps) * 1000).toFixed(1), realR: +rA.toFixed(1), realRall: +rAll.toFixed(1), lineRall: +lAll.toFixed(1), ratioAll: +(rAll / lAll).toFixed(3), lineR24: +fit(lA).toFixed(1), planR: +R.toFixed(1),
    minSpeed: +Math.min(...win.map((r) => r.v)).toFixed(1) });
}
const pick = (f) => out.filter(f);
console.log(`${lv} ${carId} diff ${d} laps ${LAPS} AISTEER=${process.env.AISTEER || 0}  rows ${rows.length}`);
console.log('corner apexR dur v band(0.15-1s) band(>7Hz) yawErrRms yawErrZc/s steerHp(deg) zc/s yawPk/Mean crossRms psiJump(mrad) | realR(24m) realRall lineRall ratio lineR(24m circle) planR');
for (const o of out.sort((a, b) => a.apexR - b.apexR)) console.log(Object.values(o).join('\t'));
// a straight: the longest corner-free stretch
{ const all = rows.filter((r) => r.lap >= 1), T = all.length * dt; const bend = all.filter((r) => pts[r.i].R < BEND_R), str = all.filter((r) => pts[r.i].R >= BEND_R);
  const st = (w) => w.map((r) => r.steer * 32), hpf = (w) => { const a = st(w), b = sm2(a, Math.round(0.5 / dt)); return sd(a.map((v, k) => v - b[k])); };
  const yhp = (w) => { const a = w.map((r) => r.yaw), b = sm2(a, Math.round(0.5 / dt)), c = sm2(a, Math.round(0.05 / dt)); return sd(c.map((v, k) => v - b[k])); }; const slowAll = all.map((r) => r.ideal);
  console.log(`LAP-WIDE yaw hp(0.1-1s) bend ${yhp(bend).toFixed(3)} straight ${yhp(str).toFixed(3)} rad/s |`);
  console.log(`LAP-WIDE ${T.toFixed(0)} s: bend yawErr rms ${yawErr(bend)[0].toFixed(3)} rad/s (${yawErr(bend)[1].toFixed(2)} cross/s), straight yawErr ${yawErr(str)[0].toFixed(3)} (${yawErr(str)[1].toFixed(2)}/s) | steer hp(0.5 s) bend ${hpf(bend).toFixed(2)} deg, straight ${hpf(str).toFixed(2)} deg | trackErr(cross-latT) rms bend ${sd(bend.map((r) => r.cross - r.latT)).toFixed(2)} straight ${sd(str.map((r) => r.cross - r.latT)).toFixed(2)} m, mean abs bend ${(bend.reduce((a, r) => a + Math.abs(r.cross - r.latT), 0) / bend.length).toFixed(2)}`); }
let best = [0, 0], cur = 0;
for (let k = 1; k < rows.length; k++) { if (pts[rows[k].i].R >= BEND_R && rows[k].lap >= 1) { cur++; if (cur > best[1]) best = [k, cur]; } else cur = 0; }
if (best[1] > 200) { const w = rows.slice(best[0] - best[1], best[0]); const s = w.map((r) => r.steer * (car.spec.steerMax || 0.56) * 57.3);
  let zc = 0; const m = s.reduce((a, b) => a + b, 0) / s.length; for (let k = 1; k < s.length; k++) if ((s[k - 1] - m) * (s[k] - m) < 0) zc++;
  console.log(`STRAIGHT ${(best[1] * dt).toFixed(1)} s: steer rms ${sd(s).toFixed(2)} deg, zero crossings ${(zc / (best[1] * dt)).toFixed(2)}/s, cross rms ${sd(w.map((r) => r.cross)).toFixed(2)} m, v ${(w.reduce((a, r) => a + r.v, 0) / w.length).toFixed(1)}`); }
if (process.env.DUMP && best[1] > 200) { const w = rows.slice(best[0] - best[1], best[0]).filter((_, k) => k % 3 === 0).slice(0, +process.env.DUMP);
  console.log("t steerDeg deltaDeg yaw psiDeg dSdeg cross idx latT"); for (const r of w) console.log([r.t.toFixed(2), (r.steer * 32).toFixed(2), (r.delta * 57.3).toFixed(2), r.yaw.toFixed(4), (r.psi * 57.3).toFixed(2), (r.dS * 57.3).toFixed(2), r.cross.toFixed(2), r.i, r.latT.toFixed(2)].join('\t')); }
if (process.env.DUMPC) { const c = +process.env.DUMPC, apex = bends[c].m; const w = rows.filter((r) => r.lap >= 1 && Math.abs(((r.i - apex + n * 1.5) % n) - n / 2) * sp_ <= (+process.env.SPAN || 30)).filter((_, k) => k % 4 === 0);
  console.log('corner', c, 'apex idx', apex, 'R', pts[apex].R.toFixed(0), 'sp', sp_.toFixed(3)); console.log('t steerDeg yawRate psiDeg dSdeg cross idx v idealYaw lineR');
  for (const r of w) console.log([r.t.toFixed(2), (r.steer * 32).toFixed(2), r.yaw.toFixed(3), (r.psi * 57.3).toFixed(2), (r.dS * 57.3).toFixed(2), r.cross.toFixed(2), r.i, r.v.toFixed(1), r.ideal.toFixed(3), pts[r.i].R.toFixed(0)].join('\t')); }
{ // the line's own heading noise: per-point heading less its +-4-point mean, and the curvature (heading change per metre) wobble over 8 m windows
  const hd = (k) => pts[((k % n) + n) % n].h, wr = (a) => Math.atan2(Math.sin(a), Math.cos(a)); const e = [], kap = [];
  for (let k = 0; k < n; k++) { let m = 0; for (let j = -4; j <= 4; j++) m += wr(hd(k + j) - hd(k)); e.push(wr(hd(k) - hd(k)) - 0 + (m / 9)); kap.push(wr(hd(k + 3) - hd(k - 3)) / (6 * sp_)); }
  const e2 = e.filter((_, k) => pts[k].R > 150).map((v) => v * 57.3);
  console.log(`LINE heading noise on R>150 points: rms ${sd(e2).toFixed(3)} deg; n ${n} sp ${sp_.toFixed(2)} m`); }
