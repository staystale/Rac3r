// _nookprobe2.mjs: the barrier segments within R m of (X, Y) on Nitrous Nook (distance to the segment).
import * as L from '../../src/lab.ts';
const [px, py, rad = 6] = process.argv.slice(2).map(Number);
L.setLevel('nitrousnook');
for (const b of L.LEVEL.barriers) for (let i = 0; i + 1 < b.pts.length; i++) {
  const a = b.pts[i], c = b.pts[i + 1], dx = c.x - a.x, dy = c.y - a.y, l2 = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((px - a.x) * dx + (py - a.y) * dy) / l2));
  const d = Math.hypot(a.x + t * dx - px, a.y + t * dy - py);
  if (d < rad) console.log('barrier', b.kind, `(${a.x.toFixed(1)},${a.y.toFixed(1)})->(${c.x.toFixed(1)},${c.y.toFixed(1)})`, 'd', d.toFixed(1), 'pts', b.pts.length);
}
