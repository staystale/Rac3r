// _turinirework_metrics.mjs - old vs new road: crossings, close sections, radius, moves, lengths per section.
import { fitted, dists, sections, nearLeg } from './_turinirework_geo.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
const R = 'tools/scratch/turini/rework/', neu = JSON.parse(readFileSync(R + 'road-new.json', 'utf8')).road, old = fitted.road;
const dOld = dists(old), dNew = dists(neu), G = +(process.argv[2] || 22);
function crossings(road) { let n = 0; const cr = []; for (let i = 0; i < road.length - 1; i += 1) for (let j = i + 20; j < road.length - 1; j++) { const [a, b, c, e] = [road[i], road[i + 1], road[j], road[j + 1]]; const r0 = b[0] - a[0], r1 = b[1] - a[1], s0 = e[0] - c[0], s1 = e[1] - c[1], den = r0 * s1 - r1 * s0; if (Math.abs(den) < 1e-9) continue; const t = ((c[0] - a[0]) * s1 - (c[1] - a[1]) * s0) / den, u = ((c[0] - a[0]) * r1 - (c[1] - a[1]) * r0) / den; if (t >= 0 && t <= 1 && u >= 0 && u <= 1) { n++; cr.push(i); } } return { n, at: cr }; }
function minRadius(road, d, step = 6) { let m = 1e9, at = 0; for (let k = 0; k < road.length; k += 3) { const i = Math.max(0, k - step), j = Math.min(road.length - 1, k + step), a = road[i], b = road[k], c = road[j]; const ab = Math.hypot(a[0] - b[0], a[1] - b[1]), bc = Math.hypot(b[0] - c[0], b[1] - c[1]), ca = Math.hypot(c[0] - a[0], c[1] - a[1]); const area = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / 2; const r = area > 1e-6 ? ab * bc * ca / (4 * area) : 1e9; if (r < m) { m = r; at = d[k]; } } return { r: m, at }; }
const nearestIdx = (road, p) => { let b = 0, bd = 1e18; for (let i = 0; i < road.length; i++) { const dd = (road[i][0] - p[0]) ** 2 + (road[i][1] - p[1]) ** 2; if (dd < bd) { bd = dd; b = i; } } return { i: b, d: Math.sqrt(bd) }; };
const co = crossings(old), cn = crossings(neu);
console.log('length old', dOld.at(-1).toFixed(0), 'new', dNew.at(-1).toFixed(0), '| self-crossings old', co.n, 'new', cn.n, '| min radius old', JSON.stringify(minRadius(old, dOld)), 'new', JSON.stringify(minRadius(neu, dNew)));
const so = sections(old, G, 60, 40), sn = sections(neu, G, 60, 40);
const so40 = sections(old, G, 40, 40);
// per-section table on the OLD road using the 7 clusters (minAlong 40)
const rows = [];
for (const s of so40) {
  const a = Math.max(0, s.from - 30), b = Math.min(dOld.at(-1), s.to + 30);
  const ia = dOld.findIndex((m) => m >= a), ib = dOld.findIndex((m) => m >= b);
  // new road's matching span: nearest new point to the old span's two ends
  const na = nearestIdx(neu, old[ia]), nb = nearestIdx(neu, old[ib]);
  let maxMove = 0, sum = 0, cnt = 0; for (let i = ia; i <= ib; i += 2) { let md = 1e18; for (let j = Math.max(0, na.i - 400); j < Math.min(neu.length, nb.i + 400); j++) { const dd = (neu[j][0] - old[i][0]) ** 2 + (neu[j][1] - old[i][1]) ** 2; if (dd < md) md = dd; } md = Math.sqrt(md); maxMove = Math.max(maxMove, md); sum += md; cnt++; }
  // hairpins (turn>=100deg over 40 m) in the old span
  const { gap } = nearLeg(old, 60); const mingap = Math.min(...gap.slice(ia, ib + 1));
  // new-road min gap within matching span
  const gn = nearLeg(neu, 60).gap; const mingapNew = Math.min(...gn.slice(na.i, nb.i + 1));
  rows.push({ from: Math.round(s.from), to: Math.round(s.to), oldLen: Math.round(dOld[ib] - dOld[ia]), newLen: Math.round(dNew[nb.i] - dNew[na.i]), newFrom: Math.round(dNew[na.i]), newTo: Math.round(dNew[nb.i]), minGapOld: +mingap.toFixed(1), minGapNew: +mingapNew.toFixed(1), moveMean: +(sum / cnt).toFixed(1), moveMax: +maxMove.toFixed(1) });
}
console.table(rows);
writeFileSync(R + 'out/metrics.json', JSON.stringify({ G, rows, crossOld: co.n, crossNew: cn.n, lenOld: dOld.at(-1), lenNew: dNew.at(-1) }, null, 1));
console.log('sections still under G (minAlong 60) on new road:', sn.length, sn.map((s) => `${s.from.toFixed(0)}-${s.to.toFixed(0)} min ${s.min.toFixed(1)}`).join('; '));
// moved at all: share of the old road more than 2 m / 10 m from the new road
let m2 = 0, m10 = 0; for (let i = 0; i < old.length; i += 4) { let md = 1e18; for (let j = 0; j < neu.length; j += 1) { const dd = (neu[j][0] - old[i][0]) ** 2 + (neu[j][1] - old[i][1]) ** 2; if (dd < md) md = dd; } md = Math.sqrt(md); if (md > 2) m2++; if (md > 10) m10++; }
console.log('old road more than 2 m from the new road:', (m2 * 4).toFixed(0), 'm of', dOld.at(-1).toFixed(0), '; more than 10 m:', (m10 * 4).toFixed(0), 'm');
