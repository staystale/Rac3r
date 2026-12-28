// _n37bankpic.mjs <out png> <cx> <cy> <half m> - a plan view of the level (set by the env) round a place: the
// road, the ground's height (bumps, bluer = higher), the barriers and the props, and a list of the
// barriers and the props within the picture. Measure only.
import fs from 'node:fs';
import { encodePng } from '../lib/png.mjs';
import { L, prepLevel } from './_n37lib.mjs';
const [, , level, outPng, cxArg, cyArg, halfArg] = process.argv;
const lv = prepLevel(level), st = L.LEVEL.subtrack, W = 720, H = 720;
const cx = +cxArg, cy = +cyArg, half = +halfArg, scale = W / (2 * half);
const px = new Uint8Array(W * H * 4);
const toPx = (x, y) => [(x - cx + half) * scale, (half - (y - cy)) * scale];
for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
  const x = cx - half + i / scale, y = cy + half - j / scale, h = L.groundAt(x, y).h, k = (j * W + i) * 4;
  const v = Math.max(0, Math.min(1, h / 2.4));
  px[k] = 30 + 60 * v; px[k + 1] = 44 + 80 * v; px[k + 2] = 30 + 190 * v; px[k + 3] = 255;
}
const dot = (x, y, r, [R, G, B]) => {
  const [a, b] = toPx(x, y);
  for (let j = Math.floor(b - r); j <= Math.ceil(b + r); j++) for (let i = Math.floor(a - r); i <= Math.ceil(a + r); i++) {
    if (i < 0 || j < 0 || i >= W || j >= H || (i - a) ** 2 + (j - b) ** 2 > r * r) continue;
    const k = (j * W + i) * 4; px[k] = R; px[k + 1] = G; px[k + 2] = B;
  }
};
// the road's edges and middle
for (const p of st.pts) {
  if (Math.abs(p.x - cx) > half * 1.2 || Math.abs(p.y - cy) > half * 1.2) continue;
  for (const off of [-lv.width / 2, lv.width / 2]) dot(p.x + p.nx * off, p.y + p.ny * off, 1.6, [235, 235, 235]);
  dot(p.x, p.y, 1, [200, 200, 90]);
}
const inside = (x, y) => Math.abs(x - cx) <= half && Math.abs(y - cy) <= half;
const lines = [];
for (const b of L.LEVEL.barriers || []) {
  const near = b.pts.filter((q) => inside(q[0] ?? q.x, q[1] ?? q.y));
  if (!near.length) continue;
  lines.push(`barrier ${b.kind} ${near.length} points near, first (${(near[0][0] ?? near[0].x).toFixed(0)}, ${(near[0][1] ?? near[0].y).toFixed(0)})`);
  for (let i = 0; i < b.pts.length - 1; i++) {
    const a = b.pts[i], c = b.pts[i + 1], ax = a[0] ?? a.x, ay = a[1] ?? a.y, bx = c[0] ?? c.x, by = c[1] ?? c.y;
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 0.4));
    for (let s = 0; s <= n; s++) dot(ax + (bx - ax) * s / n, ay + (by - ay) * s / n, 1.4, b.kind === 'catchfence' ? [255, 150, 30] : [255, 60, 60]);
  }
}
const props = (L.LEVEL.props || []).filter((q) => inside(q.x, q.y));
const kinds = {};
for (const q of props) kinds[q.kind] = (kinds[q.kind] || 0) + 1;
lines.push(`props in the picture ${props.length} ${JSON.stringify(kinds)}`);
for (const q of props) dot(q.x, q.y, 2, [60, 255, 90]);
console.log(lines.join('\n'));
fs.writeFileSync(outPng, encodePng(W, H, Buffer.from(px.buffer)));
console.log('wrote', outPng, `bluer ground = higher (2.4 m top); white = road edges; orange = catch fence; red = other barriers; green = props`);
