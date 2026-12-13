// _turinigrade.mjs - Col de Turini's road grade along the stage (LEVEL.climb on the road)
import * as L from '../../src/lab.ts';
L.setLevel('turini'); const lv = L.LEVEL, st = lv.subtrack, n = st.pts.length;
const end = st.pts[n - 1].dist, step = 10, grades = [];
for (let d = 0; d + step <= end; d += step) {
  const a = st.pts.find((p) => p.dist >= d), b = st.pts.find((p) => p.dist >= d + step);
  const za = lv.climb(d, a.x, a.y, 0), zb = lv.climb(d + step, b.x, b.y, 0);
  grades.push({ d, g: (zb - za) / step * 100 });
}
const abs = grades.map((x) => Math.abs(x.g)).sort((x, y) => x - y), q = (f) => abs[Math.floor(f * (abs.length - 1))];
console.log('length', end.toFixed(0), 'climb', (lv.climb(end, st.pts[n - 1].x, st.pts[n - 1].y, 0) - lv.climb(0, st.pts[0].x, st.pts[0].y, 0)).toFixed(0), 'm');
console.log('grade % median', q(0.5).toFixed(1), 'p90', q(0.9).toFixed(1), 'p99', q(0.99).toFixed(1), 'max', abs[abs.length - 1].toFixed(1));
console.log('stretches over 15%:', grades.filter((x) => Math.abs(x.g) > 15).length * step, 'm; over 20%:', grades.filter((x) => Math.abs(x.g) > 20).length * step, 'm');
console.log('steepest:', grades.sort((x, y) => Math.abs(y.g) - Math.abs(x.g)).slice(0, 8).map((x) => `${x.d}:${x.g.toFixed(1)}`).join(' '));
