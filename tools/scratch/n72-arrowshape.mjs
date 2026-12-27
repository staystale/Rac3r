// n72-arrowshape.mjs - the bent arrows' outlines do not cross themselves (no two edges meet)
const { bentArrowOutline } = await import('../../src/render/bentarrow.ts');
const cross = (a, b, c, d) => { const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0; };
let bad = 0;
for (const [len, bend] of [[18, -Math.PI], [18, Math.PI], [8, -Math.PI / 2], [8, Math.PI / 2]]) {
  const pts = bentArrowOutline(len, bend); let hits = 0;
  for (let i = 0; i < pts.length; i++) for (let j = i + 2; j < pts.length; j++) {
    if (i === 0 && j === pts.length - 1) continue;
    if (cross(pts[i], pts[(i + 1) % pts.length], pts[j], pts[(j + 1) % pts.length])) hits++;
  }
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  console.log((hits ? 'FAIL' : 'ok  ') + ' len ' + len + ' bend ' + (bend * 57.3).toFixed(0) + ': crossings ' + hits + ', size ' + (Math.max(...xs) - Math.min(...xs)).toFixed(1) + ' x ' + (Math.max(...ys) - Math.min(...ys)).toFixed(1) + ' m');
  bad += hits ? 1 : 0;
}
console.log(bad ? 'FAILED' : 'ALL OK');
