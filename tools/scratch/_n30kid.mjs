import { kidneyLoop, loopLengthM } from '../../src/world/levels/venues/grassgeo.ts';
function stats(p) {
  const n = p.length; let minR = 1e9, minAt = 0, concave = 0, minConcave = 1e9;
  for (let i = 0; i < n; i++) {
    const a = p[(i - 6 + n) % n], b = p[i], c = p[(i + 6) % n];
    const cross = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
    const ab = Math.hypot(b[0] - a[0], b[1] - a[1]), bc = Math.hypot(c[0] - b[0], c[1] - b[1]), ca = Math.hypot(a[0] - c[0], a[1] - c[1]);
    const R = ab * bc * ca / (2 * Math.abs(cross) + 1e-9);
    if (R < minR) { minR = R; minAt = i; }
    if (cross > 0) { concave++; minConcave = Math.min(minConcave, R); }
  }
  return { minR: minR.toFixed(1), at: minAt, concave, minConcave: minConcave.toFixed(0) };
}
for (const [hl, hw, dent, dw, skew] of [[117,63,43,0.8,0.08],[116,64,44,0.8,0.1]]) {
  const p = kidneyLoop({ halfLength: hl, halfWidth: hw, dent, dentWidth: dw, skew, tilt: 0.2 });
  console.log(hl, hw, dent, dw, loopLengthM(p).toFixed(0), JSON.stringify(stats(p)));
}
