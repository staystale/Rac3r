// lay.mjs - re-lay a snarl as a crossing-free chain of arcs and straights between two fixed poses.
// bends: [{dir:+1 right|-1 left (screen, y south), deg prior}], params found by annealing.
const rad = (d) => d * Math.PI / 180;
/** polyline of the chain from pose A with unknown straights s[0..n] radii r[i] angles a[i] (deg), step m */
export function chain(A, bends, p, step = 4) {
  let x = A.x, y = A.y, h = A.h; const pts = [[x, y]];
  const adv = (len) => { const n = Math.max(1, Math.ceil(len / step)), dl = len / n; for (let k = 0; k < n; k++) { x += Math.cos(h) * dl; y += Math.sin(h) * dl; pts.push([x, y]); } };
  for (let i = 0; i < bends.length; i++) {
    adv(p.s[i]);
    const R = p.r[i], ang = rad(p.a[i]), n = Math.max(2, Math.ceil(R * ang / step)), dh = bends[i].dir * ang / n, dl = 2 * R * Math.sin(Math.abs(dh) / 2);
    for (let k = 0; k < n; k++) { h += dh / 2; x += Math.cos(h) * dl; y += Math.sin(h) * dl; h += dh / 2; pts.push([x, y]); }
  }
  adv(p.s[bends.length]); return { pts, x, y, h };
}
function segX(a, b, c, e) { const r0 = b[0] - a[0], r1 = b[1] - a[1], s0 = e[0] - c[0], s1 = e[1] - c[1], den = r0 * s1 - r1 * s0; if (Math.abs(den) < 1e-9) return false;
  const t = ((c[0] - a[0]) * s1 - (c[1] - a[1]) * s0) / den, u = ((c[0] - a[0]) * r1 - (c[1] - a[1]) * r0) / den; return t >= 0 && t <= 1 && u >= 0 && u <= 1; }
export function cost(A, B, bends, p, ctx) {
  const c = chain(A, bends, p), pts = c.pts, n = pts.length;
  const hErr = Math.atan2(Math.sin(c.h - B.h), Math.cos(c.h - B.h)) * 57.3;
  let k = ((c.x - B.x) ** 2 + (c.y - B.y) ** 2) * 20 + hErr * hErr * 2;
  // arc length along new chain
  const d = [0]; for (let i = 1; i < n; i++) d.push(d[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  let cross = 0, gapPen = 0, minGap = 1e9;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { if (d[j] - d[i] < ctx.along) continue; const g = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]); minGap = Math.min(minGap, g); if (g < ctx.G) gapPen += (ctx.G - g) ** 2; }
  for (let i = 0; i + 1 < n; i++) for (let j = i + 3; j + 1 < n; j++) if (segX(pts[i], pts[i + 1], pts[j], pts[j + 1])) cross++;
  // against the fixed road outside the section
  for (const q of ctx.fixed) for (let i = 0; i < n; i++) { if ((q[2] === 1 && d[i] < 40) || (q[2] === 2 && d[n - 1] - d[i] < 40)) continue; const g = Math.hypot(pts[i][0] - q[0], pts[i][1] - q[1]); minGap = Math.min(minGap, g); if (g < ctx.Gfix) gapPen += (ctx.Gfix - g) ** 2; }
  // fidelity to the old line
  let fid = 0; for (let i = 0; i < n; i += 2) { let m = 1e9; for (const q of ctx.old) m = Math.min(m, Math.hypot(pts[i][0] - q[0], pts[i][1] - q[1])); fid += m; } fid /= Math.ceil(n / 2);
  let cov = 0; for (const q of ctx.old) { let m = 1e9; for (let i = 0; i < n; i++) m = Math.min(m, Math.hypot(pts[i][0] - q[0], pts[i][1] - q[1])); cov += m; } cov /= ctx.old.length;
  const len = d[n - 1];
  k += gapPen * 3 + cross * 5000 + (fid + cov) * ctx.wFid + ((len - ctx.target) / 20) ** 2 * ctx.wLen;
  let pri = 0; bends.forEach((b, i) => { pri += ((p.a[i] - b.deg) / 20) ** 2; }); k += pri * ctx.wPrior;
  return { k, cross, minGap, len, hErr, posErr: Math.hypot(c.x - B.x, c.y - B.y), fid, pts };
}
export function anneal(A, B, bends, ctx, seed = 1, iters = 30000, init = null, tScale = 1) {
  let s = seed; const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const nb = bends.length, chord = Math.hypot(B.x - A.x, B.y - A.y);
  let p = { s: Array.from({ length: nb + 1 }, () => 10 + rnd() * (ctx.sMax || chord / nb)), r: bends.map(() => ctx.Rmin + rnd() * 10), a: bends.map((b) => b.deg + (rnd() - 0.5) * 30) };
  if (init) p = JSON.parse(JSON.stringify(init));
  let cur = cost(A, B, bends, p, ctx), best = { p: JSON.parse(JSON.stringify(p)), c: cur };
  for (let it = 0; it < iters; it++) {
    const T = (1 - it / iters) * tScale, q = JSON.parse(JSON.stringify(p)), w = Math.floor(rnd() * 4), i = Math.floor(rnd() * (w === 0 ? nb + 1 : w === 3 ? nb : nb));
    if (w === 0) q.s[i] = Math.max(3, q.s[i] + (rnd() - 0.5) * 60 * T - 0); else if (w === 1) q.r[i] = Math.min(ctx.Rmax, Math.max(ctx.Rmin, q.r[i] + (rnd() - 0.5) * 10 * T)); else if (w === 3) { const dl = (rnd() - 0.5) * 80 * T; q.s[i] = Math.max(3, q.s[i] + dl); q.s[i + 1] = Math.max(3, q.s[i + 1] + dl); } else q.a[i] = Math.min(ctx.aMax, Math.max(ctx.aMin, q.a[i] + (rnd() - 0.5) * 30 * T));
    const c = cost(A, B, bends, q, ctx);
    if (c.k < cur.k || rnd() < Math.exp(-(c.k - cur.k) / (50 * T + 1e-3))) { p = q; cur = c; if (c.k < best.c.k) best = { p: JSON.parse(JSON.stringify(q)), c }; }
  }
  return best;
}
