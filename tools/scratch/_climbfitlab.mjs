// scratch: fitting variants for ?climbcurves on a traced road - each one's largest shift, its
// roughness (curvature change a 2 m step, p95), kinks (> 2 deg/m) and tightest radius.
// node tools/scratch/_climbfitlab.mjs spikes|shelsley
import { SPIKES_ROAD, SPIKES_RISE } from '../../src/world/levels/venues/spikes.ts';
import { SHELSLEY_ROAD, SHELSLEY_RISE } from '../../src/world/levels/venues/shelsley.ts';
import { smoothRoad } from '../../src/world/levels/spikes.ts';

const which = process.argv[2] || 'spikes';
const [road, rises] = which === 'spikes' ? [SPIKES_ROAD, SPIKES_RISE] : [SHELSLEY_ROAD, SHELSLEY_RISE];
const resample = (pts, step) => { const out = [pts[0]]; let carried = 0; for (let i = 1; i < pts.length; i++) { const [sx, sy] = pts[i - 1], dx = pts[i][0] - sx, dy = pts[i][1] - sy, seg = Math.hypot(dx, dy); let along = step - carried; for (; along < seg; along += step) out.push([sx + dx * along / seg, sy + dy * along / seg]); carried = seg - (along - step); } out.push(pts.at(-1)); return out; };
const measure = (pts) => {
  const line = resample(pts, 2), head = [], curv = [], rough = [];
  for (let i = 1; i < line.length; i++) head.push(Math.atan2(line[i][1] - line[i - 1][1], line[i][0] - line[i - 1][0]));
  for (let i = 1; i < head.length; i++) curv.push(Math.atan2(Math.sin(head[i] - head[i - 1]), Math.cos(head[i] - head[i - 1])) * 180 / Math.PI / 2);
  for (let i = 1; i < curv.length; i++) rough.push(Math.abs(curv[i] - curv[i - 1]));
  const sorted = [...rough].sort((a, b) => a - b), maxC = Math.max(...curv.map(Math.abs));
  return `rough p95 ${sorted[Math.floor(sorted.length * 0.95)].toFixed(2)} kinks ${rough.filter((v) => v > 2).length} tightest r ${(180 / Math.PI / maxC).toFixed(1)} m`;
};
const shiftOf = (pts, traced) => Math.max(...pts.map((p, i) => Math.hypot(p[0] - traced[i][0], p[1] - traced[i][1])));
const traced = resample(road, 2);
console.log('raw        ', measure(road));
console.log('catmull    ', measure(smoothRoad(road, rises).road));
const pass = (pts, weight) => pts.map((p, i) => (i === 0 || i === pts.length - 1) ? p : [p[0] + ((pts[i - 1][0] + pts[i + 1][0]) / 2 - p[0]) * weight, p[1] + ((pts[i - 1][1] + pts[i + 1][1]) / 2 - p[1]) * weight]);
const clamp = (pts, cap) => pts.map((p, i) => { const dx = p[0] - traced[i][0], dy = p[1] - traced[i][1], d = Math.hypot(dx, dy), s = d > cap ? cap / d : 1; return [traced[i][0] + dx * s, traced[i][1] + dy * s]; });
// B: plain averaging, stopped (no clamp) the pass before any point would pass the cap
for (const cap of [0.75]) {
  let pts = traced, passes = 0;
  for (; passes < 5000; passes++) { const next = pass(pts, 0.5); if (shiftOf(next, traced) > cap) break; pts = next; }
  console.log(`stop@${cap}    `, 'passes', passes, 'shift', shiftOf(pts, traced).toFixed(2), measure(pts));
}
// C: plain averaging with a per-point clamp, N passes
for (const count of [50, 200, 800]) {
  let pts = traced;
  for (let i = 0; i < count; i++) pts = clamp(pass(pts, 0.5), 0.75);
  console.log(`clamp ${count}`.padEnd(11), 'shift', shiftOf(pts, traced).toFixed(2), measure(pts));
}
// D: Taubin pairs (SHRINK 0.5, GROW mu) with the per-point clamp, as world/levels/climbcurves.ts
for (const mu of [-0.505, -0.51, -0.53]) {
  for (const count of [50, 100, 200]) {
    let pts = traced;
    for (let i = 0; i < count; i++) pts = clamp(pass(clamp(pass(pts, 0.5), 0.75), mu), 0.75);
    console.log(`taubin ${mu} x${count}`.padEnd(22), 'shift', shiftOf(pts, traced).toFixed(2), measure(pts));
  }
}
