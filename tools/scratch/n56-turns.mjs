import * as L from '../../src/lab.ts';
L.setLevel('testcentre');
const { NIGHT_ROUTE, denseRoute } = await import('../../src/missions/lessonlay.ts');
const { groundAt } = await import('../../src/world/wear.ts');
const { pts, along } = denseRoute(NIGHT_ROUTE, 1);
const head = (i) => Math.atan2(pts[Math.min(pts.length - 1, i + 3)][1] - pts[i][1], pts[Math.min(pts.length - 1, i + 3)][0] - pts[i][0]);
let i = 0;
const out = [];
for (let k = 10; k < pts.length - 30; k++) {
  const a = head(k), b = head(Math.min(pts.length - 4, k + 25));
  let d = b - a; d = Math.atan2(Math.sin(d), Math.cos(d));
  if (Math.abs(d) > 0.6 && (!out.length || k - out[out.length - 1].k > 40)) out.push({ k, d: +(d * 57.3).toFixed(0), at: pts[k].map((v) => +v.toFixed(0)), along: +along[k].toFixed(0) });
}
console.log(JSON.stringify(out));
console.log('route length', along[along.length - 1].toFixed(0));
