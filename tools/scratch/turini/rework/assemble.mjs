// assemble.mjs - the reshaped road: laid chains spliced over the snarls, the rest relaxed, 2 m resample,
// rises carried by arc fraction. Output: a module with TURINI_ROAD / TURINI_RISE (same names as venues/turini.ts).
import { fitted, dists } from '../../_turinirework_geo.mjs';
import { chain } from './lay.mjs';
import { relax } from './relax.mjs';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const lerpAt = (d, v, m) => { let lo = 0, hi = d.length - 1; while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (d[mid] <= m) lo = mid; else hi = mid; } const t = (m - d[lo]) / (d[hi] - d[lo] || 1); return v[lo] + (v[hi] - v[lo]) * Math.min(1, Math.max(0, t)); };
export function resampleRoad(pts, vals, step) {
  const d = dists(pts), out = [], ov = [], L = d.at(-1);
  for (let m = 0; m < L; m += step) { out.push([lerpAt(d, pts.map((p) => p[0]), m), lerpAt(d, pts.map((p) => p[1]), m)]); ov.push(lerpAt(d, vals, m)); }
  out.push(pts.at(-1)); ov.push(vals.at(-1)); return { pts: out, vals: ov };
}
/** splice laid chains over the old road; returns { road, rises, notes } at 1 m */
export function splice(layFiles) {
  let road = fitted.road.map((p) => [...p]), rises = fitted.rises.slice(); const notes = [];
  const lays = layFiles.map((f) => JSON.parse(readFileSync(f, 'utf8'))).sort((x, y) => y.a - x.a); // from the end so distances stay valid
  for (const lay of lays) {
    const d = dists(road), ia = d.findIndex((m) => m >= lay.a), ib = d.findIndex((m) => m >= lay.b);
    const c = chain(lay.A, lay.bends, lay.p, 1).pts, cd = dists(c);
    const A0 = road[ia], B0 = road[ib];
    // closure: spread the end error linearly along the chain
    const ex = B0[0] - c.at(-1)[0], ey = B0[1] - c.at(-1)[1];
    const seg = c.map((p, i) => [p[0] + ex * cd[i] / cd.at(-1), p[1] + ey * cd[i] / cd.at(-1)]);
    const dold = d.slice(ia, ib + 1).map((m) => m - d[ia]), rold = rises.slice(ia, ib + 1);
    const rnew = seg.map((_, i) => lerpAt(dold, rold, cd[i] / cd.at(-1) * dold.at(-1)));
    notes.push({ a: lay.a, b: lay.b, oldLen: +(d[ib] - d[ia]).toFixed(0), newLen: +cd.at(-1).toFixed(0), closure: +Math.hypot(ex, ey).toFixed(2) });
    road = [...road.slice(0, ia), ...seg, ...road.slice(ib + 1)]; rises = [...rises.slice(0, ia), ...rnew, ...rises.slice(ib + 1)];
  }
  return { road, rises, notes };
}
export function write(path, road, rises) {
  const f = (v) => +v.toFixed(2);
  writeFileSync(path, `// reshaped Turini road (scratch): ${road.length} points every 2 m\nexport const TURINI_ROAD = ${JSON.stringify(road.map((p) => [f(p[0]), f(p[1])]))};\nexport const TURINI_RISE = ${JSON.stringify(rises.map(f))};\n`);
}
