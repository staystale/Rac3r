// _turinirework_geo.mjs - Col de Turini: where do two legs of the road come close? (measure only)
// node tools/scratch/_turinirework_geo.mjs [N=40]
import { TURINI_ROAD, TURINI_RISE } from '../../src/world/levels/venues/turini.ts';
import { fitClimbRoad } from '../../src/world/levels/climbcurves.ts';
import { writeFileSync } from 'node:fs';
export const fitted = fitClimbRoad(TURINI_ROAD, TURINI_RISE);
export function dists(road) { const d = [0]; for (let i = 1; i < road.length; i++) d.push(d[i-1] + Math.hypot(road[i][0]-road[i-1][0], road[i][1]-road[i-1][1])); return d; }
/** pairs (i,j) j>i whose road distance apart >= minAlong and centre gap < N: returns per-point nearest foreign-leg gap */
export function nearLeg(road, minAlong = 30) {
  const d = dists(road), n = road.length, gap = new Array(n).fill(Infinity), mate = new Array(n).fill(-1);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    if (Math.abs(d[i]-d[j]) < minAlong) continue;
    const g = Math.hypot(road[i][0]-road[j][0], road[i][1]-road[j][1]);
    if (g < gap[i]) { gap[i] = g; mate[i] = j; }
  }
  return { d, gap, mate };
}
export function sections(road, N, minAlong = 30, join = 60) {
  const { d, gap, mate } = nearLeg(road, minAlong), out = []; let cur = null;
  for (let i = 0; i < road.length; i++) if (gap[i] < N) {
    if (cur && d[i] - cur.to <= join) { cur.to = d[i]; cur.min = Math.min(cur.min, gap[i]); cur.mates.push(d[mate[i]]); }
    else { cur = { from: d[i], to: d[i], min: gap[i], mates: [d[mate[i]]] }; out.push(cur); }
  }
  return out;
}
if (process.argv[1].endsWith('_turinirework_geo.mjs')) {
  const N = +(process.argv[2] || 40);
  const d = dists(fitted.road); console.log('fitted points', fitted.road.length, 'length', d[d.length-1].toFixed(0));
  for (const n of [12, 20, 30, 40, 60]) { const s = sections(fitted.road, n); console.log('N', n, s.length, 'sections'); for (const x of s) console.log('  ', x.from.toFixed(0), '-', x.to.toFixed(0), 'min gap', x.min.toFixed(1), 'mates', Math.min(...x.mates).toFixed(0), '-', Math.max(...x.mates).toFixed(0)); }
}
