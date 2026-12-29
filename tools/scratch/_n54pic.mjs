// _n54pic.mjs <level> <from m> <to m> <out.png> <layer>... - a plan view of a stretch: the road, kerbs and lines.
// Layers: owner (his best lap, blue) | line:SHARE (the racing line at a linked share, as drawn colour list)
//   | drive:RANK:SHARE (our driver's flying lap at its dials; SHARE 0 = linkedbends off: orange/green/white)
import fs from 'node:fs';
import { encodePng } from '../lib/png.mjs';
import { driveLaps, ownerRows, RIVAL_RANKS, L, prepLevel } from './_n54lib.mjs';
import { racingLine } from '../../src/ai/line.ts';
import { querySubtrack } from '../../src/world/tyrewall.ts';
import { drawText, textWidth } from './_n54font.mjs';

const [levelId, fromArg, toArg, outFile, ...layers] = process.argv.slice(2);
const W = 900, from = +fromArg, to = +toArg;
const lv = prepLevel(levelId), st = lv.st, half = lv.width / 2;
const probe = st.pts[Math.floor(st.pts.length / 3)];
const sgn = querySubtrack(st, probe.x + probe.nx * 2, probe.y + probe.ny * 2).side === 'left' ? 1 : -1;
const pointAt = (s) => {
  let lo = 0, hi = st.pts.length - 1;
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (st.pts[mid].dist <= s) lo = mid; else hi = mid; }
  return st.pts[lo];
};
const world = (s, lat) => { const p = pointAt(((s % lv.total) + lv.total) % lv.total); return [p.x + p.nx * lat * sgn, p.y + p.ny * lat * sgn]; };
const xs = [], ys = [];
for (let s = from; s <= to; s += 3) for (const lat of [-half - 3, half + 3]) { const w = world(s, lat); xs.push(w[0]); ys.push(w[1]); }
const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
const pad = 20, legendH = 18 * (layers.length + 1) + 16;
const scale = (W - 2 * pad) / (x1 - x0), H = Math.round((y1 - y0) * scale + 2 * pad + legendH);
const px = new Uint8Array(W * H * 4);
for (let i = 0; i < W * H; i++) { px[i * 4] = 28; px[i * 4 + 1] = 40; px[i * 4 + 2] = 28; px[i * 4 + 3] = 255; }
const dot = (x, y, r, [R, G, B], alpha = 1) => {
  for (let j = Math.floor(y - r); j <= Math.ceil(y + r); j++) for (let i = Math.floor(x - r); i <= Math.ceil(x + r); i++) {
    if (i < 0 || j < 0 || i >= W || j >= H || (i - x) ** 2 + (j - y) ** 2 > r * r) continue;
    const k = (j * W + i) * 4;
    px[k] = px[k] * (1 - alpha) + R * alpha; px[k + 1] = px[k + 1] * (1 - alpha) + G * alpha; px[k + 2] = px[k + 2] * (1 - alpha) + B * alpha;
  }
};
const seg = (a, b, r, colour, alpha = 1) => {
  const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
  for (let s = 0; s <= steps; s++) dot(a[0] + (b[0] - a[0]) * s / steps, a[1] + (b[1] - a[1]) * s / steps, r, colour, alpha);
};
const toPx = (w) => [pad + (w[0] - x0) * scale, pad + (w[1] - y0) * scale];
for (let s = from; s <= to; s += 0.5) for (let lat = -half; lat <= half; lat += 0.7) { const q = toPx(world(s, lat)); dot(q[0], q[1], scale * 0.45 + 1, [70, 70, 74]); }
for (let s = from; s <= to; s += 1) {
  for (const side of [-1, 1]) { const q = toPx(world(s, side * half)); dot(q[0], q[1], 1.2, [230, 230, 230]); }
  const centre = toPx(world(s, 0)); if (Math.floor(s / 6) % 2 === 0) dot(centre[0], centre[1], 0.9, [150, 150, 90]);
}
for (const kerb of st.curvedKerbs || []) {
  const wraps = kerb.endDist < kerb.startDist;
  for (let s = from; s <= to; s += 1) {
    const d = ((s % lv.total) + lv.total) % lv.total;
    if (!(wraps ? d >= kerb.startDist || d <= kerb.endDist : d >= kerb.startDist && d <= kerb.endDist)) continue;
    const side = kerb.side === 'left' ? 1 : -1;
    for (let w = 0; w < kerb.width; w += 0.5) { const q = toPx(world(s, side * (half + w))); dot(q[0], q[1], scale * 0.3 + 0.8, Math.floor(s / 2) % 2 ? [200, 40, 40] : [235, 235, 235]); }
  }
}
// markers every 50 m along the road's middle
for (let s = Math.ceil(from / 50) * 50; s <= to; s += 50) {
  const q = toPx(world(s, 0)); dot(q[0], q[1], 2.5, [255, 255, 255]);
  drawText(px, W, H, q[0] + 5, q[1] - 12, String(s), [255, 255, 255]);
}
const COLOURS = { owner: [60, 140, 255], 0: [255, 150, 30], 1: [60, 230, 90], 2: [255, 80, 200] };
const palette = (name, i) => (name === 'owner' ? COLOURS.owner : [[255, 150, 30], [60, 230, 90], [255, 80, 200], [255, 255, 255]][i % 4]);
const row = ownerRows().find((r) => r.time === 64.383);
const legend = [];
let colourIndex = 0;
for (const layer of layers) {
  const [kind, a, b, label] = layer.split('|');
  let lats = null, text = '';
  if (kind === 'owner') { lats = row.prof.lat; text = "OWNER'S BEST LAP 64.38 S"; }
  else if (kind === 'line') { const line = racingLine(L.LEVEL, null, +a); lats = Array.from({ length: Math.ceil(lv.total) }, (_, m) => line.pts[Math.round(m / line.sp) % line.n].off); text = label || `RACING LINE, LINKED SHARE ${a}`; }
  else if (kind === 'drive') {
    const along = RIVAL_RANKS.find((r) => r.rank === a).from; lats = new Array(Math.ceil(lv.total)).fill(0);
    const res = driveLaps(row, levelId, along, 2, (car, drv, input, q, done) => { if (done === 1) lats[Math.floor(q.trackDist)] = (q.side === 'left' ? 1 : -1) * q.dist; });
    text = label || `${a} DRIVEN`;
  }
  if (kind === 'file') { lats = JSON.parse(fs.readFileSync(a, 'utf8')); text = b || a; }
  if (kind === 'drive' && process.env.SAVE) fs.writeFileSync(process.env.SAVE, JSON.stringify(lats));
  const colour = palette(kind, colourIndex++);
  let prev = null;
  for (let s = Math.max(0, Math.floor(from)); s <= Math.min(lats.length - 1, Math.ceil(to)); s++) {
    const q = toPx(world(s, lats[s]));
    if (prev) seg(prev, q, 2.2, colour, 1);
    prev = q;
  }
  legend.push([colour, text]);
}
let ly = H - legendH + 10;
for (const [colour, text] of legend) { seg([pad, ly + 5], [pad + 28, ly + 5], 2.5, colour); drawText(px, W, H, pad + 38, ly, text, [255, 255, 255]); ly += 18; }
drawText(px, W, H, pad, ly, `${levelId.toUpperCase()} ${from}-${to} M, METRES FROM THE START MARKED`, [190, 190, 190]);
fs.mkdirSync(outFile.replace(/[\\/][^\\/]*$/, ''), { recursive: true });
fs.writeFileSync(outFile, encodePng(W, H, Buffer.from(px)));
console.log('wrote', outFile, W + 'x' + H);
