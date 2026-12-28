// n67-route.mjs - LESSON 4's new lap, cut from the real roads: the ring's own centre line from the bottom
// roundabout round the south-east corner and up to Park Street, offset to the left lane.
import * as L from '../../src/lab.ts';
L.setLevel('testcentre');
const sub = L.LEVEL.subtrack, pts = sub.pts;
console.log('ring pts', pts.length, 'width', sub.width, 'first', JSON.stringify(pts[0]), 'closed', sub.closed);
const near = (x, y) => { let best = 0, d = 1e9; pts.forEach((p, i) => { const e = Math.hypot(p.x - x, p.y - y); if (e < d) { d = e; best = i; } }); return best; };
const a = near(14, 165), b = near(200, 62);
console.log('bottom', a, JSON.stringify(pts[a]), 'east of park street', b, JSON.stringify(pts[b]));
// the direction: from a towards b along increasing index or decreasing
const n = pts.length, fwd = (b - a + n) % n, back = (a - b + n) % n;
console.log('index steps forward', fwd, 'backward', back);
const step = fwd < back ? 1 : -1, out = [];
for (let i = a; i !== b; i = (i + step + n) % n) out.push(pts[i]);
out.push(pts[b]);
console.log('segment length points', out.length);
// every ~12th point, offset left of travel by 1.9 m
const route = [];
for (let k = 0; k < out.length; k += Math.max(1, Math.floor(out.length / 24))) {
  const p = out[k], q = out[Math.min(out.length - 1, k + 1)], r = out[Math.max(0, k - 1)];
  let dx = q.x - r.x, dy = q.y - r.y; const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
  route.push([+(p.x + dy * 1.9).toFixed(1), +(p.y - dx * 1.9).toFixed(1)]);
}
console.log(JSON.stringify(route));
// the parked cars and props near the route's lane
const route2 = [];
const seg = (x0, y0, x1, y1) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)); for (let i = 0; i <= n; i++) route2.push([x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]); };
seg(2, 66, 2, 148); seg(14.9, 165.4, 150.5, 163.1); seg(198.1, 126, 198.1, 64); seg(198, 64, 4, 64); seg(2, 64, 2, 100);
const near2 = (o) => route2.some((p) => Math.hypot(p[0] - o.x, p[1] - o.y) < 3.2);
const bays = (L.LEVEL.bays || []).filter((b) => b.carId && near2(b));
console.log('parked cars within 3.2 m of the lane:', bays.length, JSON.stringify(bays.slice(0, 6).map((b) => [b.x, b.y, b.carId])));
const props = (L.LEVEL.props || []).filter((o) => o.kind !== 'tree' && near2(o));
console.log('props within 3.2 m of the lane:', props.length, JSON.stringify(props.slice(0, 8).map((o) => [o.kind, +o.x.toFixed(0), +o.y.toFixed(0)])));
const solids = (L.LEVEL.solids || []).filter((o) => near2({ x: o.x ?? o.cx, y: o.y ?? o.cy }));
console.log('solids within 3.2 m of the lane:', solids.length);
console.log('cones on the lane:', (L.LEVEL.cones || []).filter(near2).length, 'barriers', (L.LEVEL.barriers || []).length);
