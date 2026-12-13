// _turiniprops.mjs - which of Turini's solid props stand on its road, and where along the stage
import * as L from '../../src/lab.ts';
L.setLevel('turini'); const st = L.LEVEL.subtrack, hw = st.width / 2;
for (const b of L.LEVEL.solids || []) {
  if (b.kind === 'gantry' || b.kind === 'footbridge') continue;
  const c = Math.cos(b.rot), s = Math.sin(b.rot); let best = 1e9, q0 = null;
  for (let u = -b.w / 2; u <= b.w / 2 + 1e-6; u += Math.min(1, b.w / 2 || 1)) for (let v = -b.h / 2; v <= b.h / 2 + 1e-6; v += Math.min(1, b.h / 2 || 1)) {
    const q = L.onGroundQuery(() => L.querySubtrack(st, b.x + c * u - s * v, b.y + s * u + c * v));
    if (q.dist < best) { best = q.dist; q0 = q; }
  }
  if (best < hw - 0.5) console.log(b.kind, 'at', b.x.toFixed(1), b.y.toFixed(1), 'size', b.w.toFixed(1), 'x', b.h.toFixed(1), 'dist', best.toFixed(2), 'hw', hw.toFixed(2), 'along', JSON.stringify(Object.fromEntries(Object.entries(q0).filter(([k, v]) => typeof v === 'number').map(([k, v]) => [k, +v.toFixed(1)]))));
}
