// _planradius.mjs - the speed plan's per-point radius (ai/line.ts finishPath: heading change over ~9 m) against the
// line's real radius (a circle fitted to the points +-10 m, +-6 m about each point), over the points whose line is
// tighter than R_MAX, per level. node tools/scratch/_planradius.mjs [level ...]
import * as L from '../../src/lab.ts';
import { createAIDriver } from '../../src/ai/circuit.ts';
import { aiTraits } from '../../src/ai/traits.ts';
import { makeCar, reset } from '../../src/vehicle.ts';
const R_MAX = +(process.env.R_MAX || 200);
const fit = (P) => { let mx = 0, my = 0; for (const p of P) { mx += p.x; my += p.y; } mx /= P.length; my /= P.length;
  let suu = 0, svv = 0, suv = 0, suuu = 0, svvv = 0, suvv = 0, svuu = 0;
  for (const p of P) { const u = p.x - mx, v = p.y - my; suu += u * u; svv += v * v; suv += u * v; suuu += u ** 3; svvv += v ** 3; suvv += u * v * v; svuu += v * u * u; }
  const det = suu * svv - suv * suv; if (Math.abs(det) < 1e-9) return Infinity;
  const uc = (suuu * svv + suvv * svv - svuu * suv - svvv * suv) / (2 * det), vc = (svvv * suu + svuu * suu - suvv * suv - suuu * suv) / (2 * det);
  return Math.sqrt(uc * uc + vc * vc + (suu + svv) / P.length); };
for (const lv of process.argv.slice(2)) {
  L.setLevel(lv); L.clearWear();
  const sub = L.LEVEL.subtrack, sp = L.LEVEL.spawn, car = makeCar('hatch-rwd'); reset(car, sp.x, sp.y, sp.heading);
  const drv = createAIDriver(L.LEVEL, aiTraits(2, 0, 1, 7)); drv.drive(car, 1 / 120, { cars: [], lap: 1, laps: 3 });
  const path = drv.state.path, pts = path.pts, n = path.n, sp_ = path.sp; if (!path.closed) { console.log(lv, 'open path'); continue; }
  const half = Math.round(10 / sp_), ratios = [], hr = [];
  const wr = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  for (let k = 0; k < n; k++) { if (pts[k].R > R_MAX) continue; const P = []; for (let j = -half; j <= half; j++) P.push(pts[(k + j + n) % n]); const f = fit(P); if (!isFinite(f)) continue; ratios.push(pts[k].R / f); const d = Math.abs(wr(pts[(k + half) % n].h - pts[(k - half + n) % n].h)); hr.push(pts[k].R / (2 * half * sp_ / Math.max(1e-4, d))); }
  ratios.sort((a, b) => a - b); const q = (p) => ratios[Math.floor(p * (ratios.length - 1))].toFixed(3), mean = ratios.reduce((a, b) => a + b, 0) / ratios.length;
  hr.sort((a, b) => a - b); const qh = (p) => hr[Math.floor(p * (hr.length - 1))].toFixed(3);
  console.log(`   same window by heading change: planR / R20 mean ${(hr.reduce((a, b) => a + b, 0) / hr.length).toFixed(3)} p10 ${qh(0.1)} p50 ${qh(0.5)} p90 ${qh(0.9)}`);
  console.log(`${lv.padEnd(14)} sp ${sp_.toFixed(2)} m, ${ratios.length} pts R<${R_MAX}: planR / fitR(20 m) mean ${mean.toFixed(3)} p10 ${q(0.1)} p50 ${q(0.5)} p90 ${q(0.9)}`);
}
