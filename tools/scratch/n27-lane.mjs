import * as L from '../../src/lab.ts';
L.setLevel(process.argv[2]);
const lv = L.LEVEL;
console.log('lanes', lv.lanes.map((l, i) => `${i}:${l.pts.length}pts w${l.width} ${l.pts[0].map(Math.round)}->${l.pts.at(-1).map(Math.round)}`).join(' | '));
for (const b of lv.barriers.filter((x) => x.kind === 'pitwall')) {
  b.pts.forEach(([x, y], k) => lv.lanes.forEach((ln, li) => {
    const hit = ln.pts.some(([a, c], i) => { const q = ln.pts[i + 1]; if (!q) return false; const dx = q[0] - a, dy = q[1] - c, l2 = dx * dx + dy * dy || 1e-6; let t = ((x - a) * dx + (y - c) * dy) / l2; t = Math.max(0, Math.min(1, t)); return Math.hypot(x - a - dx * t, y - c - dy * t) <= ln.width / 2 - 0.1; });
    if (hit) console.log('pitwall pt', k, Math.round(x), Math.round(y), 'on lane', li);
  }));
}
