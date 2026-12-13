// relax.mjs - open the close legs of a road: push points of different legs (road distance apart >= ALONG)
// that are closer than G (centre to centre) apart, the push smoothed along the road so the shape
// stays a road; the two ends held. Keeps point order and count (rises carry by index). Scratch only.
import { dists } from '../../_turinirework_geo.mjs';
export function relax(road, { G = 22, ALONG = 40, iters = 400, sigmaM = 30, step = 0.35, hold = 80 } = {}) {
  const n = road.length, d = dists(road), p0 = road.map((p) => [p[0], p[1]]);
  let dl = p0.map(() => [0, 0]);
  const stepM = d[n - 1] / (n - 1), half = Math.max(1, Math.round(sigmaM / stepM));
  const ker = []; for (let k = -half * 2; k <= half * 2; k++) ker.push(Math.exp(-0.5 * (k / half) ** 2)); const ks = ker.reduce((a, b) => a + b);
  const taper = d.map((s) => Math.min(1, Math.min(s, d[n - 1] - s) / hold));
  for (let it = 0; it < iters; it++) {
    const pos = p0.map((p, i) => [p[0] + dl[i][0], p[1] + dl[i][1]]);
    const grid = new Map(), cs = G;
    pos.forEach((p, i) => { const key = Math.floor(p[0] / cs) + ',' + Math.floor(p[1] / cs); (grid.get(key) || grid.set(key, []).get(key)).push(i); });
    const push = p0.map(() => [0, 0]); let worst = 0;
    for (let i = 0; i < n; i++) {
      const cx = Math.floor(pos[i][0] / cs), cy = Math.floor(pos[i][1] / cs);
      for (let ax = -1; ax <= 1; ax++) for (let ay = -1; ay <= 1; ay++) for (const j of grid.get((cx + ax) + ',' + (cy + ay)) || []) {
        if (Math.abs(d[i] - d[j]) < ALONG) continue;
        let dx = pos[i][0] - pos[j][0], dy = pos[i][1] - pos[j][1]; const dd = Math.hypot(dx, dy);
        if (dd >= G) continue;
        worst = Math.max(worst, G - dd);
        if (dd < 1e-6) { dx = 1; dy = 0; } else { dx /= dd; dy /= dd; }
        const f = (G - dd) * 0.5; push[i][0] += dx * f; push[i][1] += dy * f;
      }
    }
    if (worst < 0.05) break;
    const nd = dl.map((v, i) => [v[0] + step * push[i][0] * taper[i], v[1] + step * push[i][1] * taper[i]]);
    // smooth the displacement field along the road (Gaussian)
    dl = nd.map((_, i) => { let sx = 0, sy = 0, w = 0; for (let k = -half * 2; k <= half * 2; k++) { const j = Math.min(n - 1, Math.max(0, i + k)); const wt = ker[k + half * 2]; sx += nd[j][0] * wt; sy += nd[j][1] * wt; w += wt; } return [sx / w * taper[i], sy / w * taper[i]]; });
    if (it % 50 === 0) process.stderr.write(`it ${it} worst ${worst.toFixed(2)}\n`);
  }
  return p0.map((p, i) => [p[0] + dl[i][0], p[1] + dl[i][1]]);
}
