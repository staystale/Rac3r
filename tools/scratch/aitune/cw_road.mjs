// cw_road.mjs (worker CW): the road's own curvature (centreline heading change over +-w m) against the AI line's R along a stretch.
//   node cw_road.mjs <level> <s0> <s1> [step] [w]
process.env.ESTONIA = '1'; process.env.DRIFT = '1'; process.env.DAKAR456 = '1';
const L = await import('../../../src/lab.ts');
const { addStageLevels } = await import('../../../src/stagegen.ts');
const { racingLine } = await import('../../../src/ai/line.ts');
addStageLevels();
const [lv, a, b, st = '10', wArg = '8'] = process.argv.slice(2);
L.setLevel(lv);
const sub = L.LEVEL.subtrack, pts = sub.pts, line = racingLine(L.LEVEL), w = +wArg;
const at = (d) => { let lo = 0, hi = pts.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (pts[m].dist <= d) lo = m; else hi = m - 1; } return pts[lo]; };
const wrap = (x) => Math.atan2(Math.sin(x), Math.cos(x));
console.log('road width', sub.width, 'pt spacing', sub.totalDist / pts.length);
for (let d = +a; d <= +b; d += +st) {
  const h0 = at(d - w).heading, h1 = at(d + w).heading, kr = Math.abs(wrap(h1 - h0)) / (2 * w);
  const i = line.pts.reduce((best, p, k) => Math.abs(p.dist - d) < Math.abs(line.pts[best].dist - d) ? k : best, 0);
  const lp = line.pts[i], lh0 = line.pts[(i - Math.round(w / line.sp) + line.n) % line.n].h, lh1 = line.pts[(i + Math.round(w / line.sp)) % line.n].h;
  console.log(String(d).padStart(5), 'road R', String(Math.round(1 / Math.max(1e-4, kr))).padStart(5), 'line R(plan)', String(Math.round(Math.min(lp.R, 9999))).padStart(5), 'line R(+-' + w + 'm)', String(Math.round(1 / Math.max(1e-4, Math.abs(wrap(lh1 - lh0)) / (2 * w)))).padStart(5), 'line off', (lp.off ?? 0).toFixed(2));
}
