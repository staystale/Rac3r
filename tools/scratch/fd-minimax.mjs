// the best achievable peak-curvature line through a window, by projected gradient on a p-norm
const L = await import('../../src/lab.ts');
const { addStageLevels } = await import('../../src/stagegen.ts'); addStageLevels();
const { racingLine } = await import('../../src/ai/line.ts');
L.setLevel(process.argv[2]);
const line = racingLine(L.LEVEL), sub = L.LEVEL.subtrack, n = line.n, hw = sub.width / 2;
const cx = +process.argv[3], cy = +process.argv[4], half = +process.argv[5], lim = hw - +(process.argv[6] || 1.2);
let bi = 0, bd = 1e9; line.pts.forEach((p, i) => { const d = Math.hypot(p.x - cx, p.y - cy); if (d < bd) { bd = d; bi = i; } });
const W = Math.round(half / line.sp), idx = []; for (let k = -W; k <= W; k++) idx.push((bi + k + n) % n);
const m = idx.length, base = idx.map((i) => line.pts[i].off);
const o = base.slice(); const SP = 2;
const P = (o) => idx.map((i, k) => [sub.pts[i].x + sub.pts[i].nx * o[k], sub.pts[i].y + sub.pts[i].ny * o[k]]);
const curv = (p, k) => { const a = p[k - SP], b = p[k], c = p[k + SP]; const cr = Math.abs((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])); return 2 * cr / (Math.hypot(b[0] - a[0], b[1] - a[1]) * Math.hypot(c[0] - b[0], c[1] - b[1]) * Math.hypot(c[0] - a[0], c[1] - a[1])); };
const cost = (o, pw) => { const p = P(o); let s = 0; for (let k = SP; k < m - SP; k++) s += (curv(p, k) * 50) ** pw; return s; };
const maxK = (o) => { const p = P(o); let mk = 0; for (let k = SP; k < m - SP; k++) mk = Math.max(mk, curv(p, k)); return mk; };
console.log('base minR', (1 / maxK(base)).toFixed(0));
const HELD = 4;
for (const pw of [4, 8, 16, 32]) {
  for (let it = 0; it < 4000; it++) {
    const g = new Array(m).fill(0), c0 = cost(o, pw);
    for (let k = HELD; k < m - HELD; k++) { const s = o[k]; o[k] = s + 1e-4; g[k] = (cost(o, pw) - c0) / 1e-4; o[k] = s; }
    const gn = Math.max(1e-12, Math.hypot(...g)); let step = 0.4;
    for (let t = 0; t < 12; t++) { const tr = o.map((v, k) => Math.max(-lim, Math.min(lim, v - step * g[k] / gn))); if (cost(tr, pw) < c0) { for (let k = 0; k < m; k++) o[k] = tr[k]; break; } step *= 0.5; }
  }
  console.log('p', pw, 'minR', (1 / maxK(o)).toFixed(0), 'off range', Math.min(...o).toFixed(1), Math.max(...o).toFixed(1));
}
console.log('offs', o.filter((_, k) => k % 3 == 0).map((v) => v.toFixed(1)).join(' '));
console.log('base', base.filter((_, k) => k % 3 == 0).map((v) => v.toFixed(1)).join(' '));
process.exit(0);
