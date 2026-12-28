// _n37pics.mjs - PLAN-VIEW PICTURES of corners: the road, its kerbs, the owner's lines (the best
// lap bold, his other laps thin) and our AI's line, one PNG a corner. Written on the PC.
//   node _n37pics.mjs <owner json> <ai json> <out folder> <context substring> <corner numbers, comma> [rank]
import fs from 'node:fs';
import { encodePng } from '../lib/png.mjs';
import { L, prepLevel, cornersOf } from './_n37lib.mjs';
import { querySubtrack } from '../../src/world/tyrewall.ts';

const [ownerFile, aiFile, outDir, filter, cornerList, rankName = 'EXPERT'] = process.argv.slice(2);
// (env AI2: a second AI json, drawn green - the same drivers with the change on)
const ai2 = process.env.AI2 ? JSON.parse(fs.readFileSync(process.env.AI2, 'utf8')) : null;
const owner = JSON.parse(fs.readFileSync(ownerFile, 'utf8')), ai = JSON.parse(fs.readFileSync(aiFile, 'utf8'));
const keyOf = (r) => [r.level, r.car, r.build, JSON.stringify(r.levels), r.tyre.id, r.weather.kind, r.aids.abs, r.aids.tcs].join('|');
fs.mkdirSync(outDir, { recursive: true });
const W = 720, H = 540;

/** A tiny canvas: pixels, a thick line, a disc. */
function canvas() {
  const px = new Uint8Array(W * H * 4);
  for (let i = 0; i < W * H; i++) { px[i * 4] = 28; px[i * 4 + 1] = 40; px[i * 4 + 2] = 28; px[i * 4 + 3] = 255; }
  const dot = (x, y, r, [R, G, B], alpha = 1) => {
    for (let j = Math.floor(y - r); j <= Math.ceil(y + r); j++) for (let i = Math.floor(x - r); i <= Math.ceil(x + r); i++) {
      if (i < 0 || j < 0 || i >= W || j >= H || (i - x) ** 2 + (j - y) ** 2 > r * r) continue;
      const k = (j * W + i) * 4;
      px[k] = px[k] * (1 - alpha) + R * alpha; px[k + 1] = px[k + 1] * (1 - alpha) + G * alpha; px[k + 2] = px[k + 2] * (1 - alpha) + B * alpha;
    }
  };
  const line = (a, b, r, colour, alpha = 1) => {
    const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
    for (let s = 0; s <= steps; s++) dot(a[0] + (b[0] - a[0]) * s / steps, a[1] + (b[1] - a[1]) * s / steps, r, colour, alpha);
  };
  return { px, dot, line };
}

for (const context of ai) {
  if (!context.key.includes(filter)) continue;
  const laps = owner.filter((row) => keyOf(row) === context.key).sort((a, b) => a.time - b.time);
  if (!laps.length) continue;
  const best = laps.find((lap) => lap.flying) || laps[0];
  const rank = context.ranks.find((r) => r.rank === rankName);
  const rank2 = ai2?.find((c) => c.key === context.key)?.ranks.find((r) => r.rank === rankName);
  const lv = prepLevel(context.level);
  const st = lv.st, corners = cornersOf(lv), half = lv.width / 2;
  // the side the normal points to, found by asking the game
  const probe = st.pts[Math.floor(st.pts.length / 3)], hit = querySubtrack(st, probe.x + probe.nx * 2, probe.y + probe.ny * 2);
  const sgn = hit.side === 'left' ? 1 : -1;
  const pointAt = (s) => {
    let lo = 0, hi = st.pts.length - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (st.pts[mid].dist <= s) lo = mid; else hi = mid; }
    return st.pts[lo];
  };
  const world = (s, lat) => { const p = pointAt(((s % lv.total) + lv.total) % lv.total); return [p.x + p.nx * lat * sgn, p.y + p.ny * lat * sgn]; };
  for (const number of cornerList.split(',').map(Number)) {
    const c = corners.find((one) => one.n === number);
    if (!c) continue;
    const from = c.from - 70, to = c.to + 50;
    const pts = [];
    for (let s = from; s <= to; s += 2) pts.push(world(s, 0));
    const xs = [], ys = [];
    for (let s = from; s <= to; s += 4) for (const lat of [-half - 6, half + 6]) { const w = world(s, lat); xs.push(w[0]); ys.push(w[1]); }
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const scale = Math.min((W - 30) / (x1 - x0), (H - 30) / (y1 - y0));
    const ox = (W - (x1 - x0) * scale) / 2, oy = (H - (y1 - y0) * scale) / 2;
    const toPx = (w) => [ox + (w[0] - x0) * scale, oy + (w[1] - y0) * scale];
    const { px, dot, line } = canvas();
    // the road: filled by dense discs; edge lines; kerbs
    for (let s = from; s <= to; s += 0.5) for (let lat = -half; lat <= half; lat += 0.7) { const q = toPx(world(s, lat)); dot(q[0], q[1], scale * 0.45 + 1, [70, 70, 74]); }
    for (let s = from; s <= to; s += 1) {
      for (const side of [-1, 1]) { const q = toPx(world(s, side * half)); dot(q[0], q[1], 1.2, [230, 230, 230]); }
      const centre = toPx(world(s, 0)); if (Math.floor(s / 6) % 2 === 0) dot(centre[0], centre[1], 0.9, [150, 150, 90]);
    }
    for (const kerb of st.curvedKerbs || []) {
      const wraps = kerb.endDist < kerb.startDist;
      for (let s = from; s <= to; s += 1) {
        const d = ((s % lv.total) + lv.total) % lv.total;
        const inside = wraps ? d >= kerb.startDist || d <= kerb.endDist : d >= kerb.startDist && d <= kerb.endDist;
        if (!inside) continue;
        const side = kerb.side === 'left' ? 1 : -1;
        for (let w = 0; w < kerb.width; w += 0.5) { const q = toPx(world(s, side * (half + w))); dot(q[0], q[1], scale * 0.3 + 0.8, Math.floor(s / 2) % 2 ? [200, 40, 40] : [235, 235, 235]); }
      }
    }
    // the lines: his other laps thin and pale, his best bold blue, the AI orange
    const trace = (prof, colour, radius, alpha) => {
      let prev = null;
      for (let s = Math.max(0, Math.floor(from)); s <= Math.min(prof.n - 1, Math.ceil(to)); s++) {
        const q = toPx(world(s, prof.lat[s]));
        if (prev) line(prev, q, radius, colour, alpha);
        prev = q;
      }
    };
    for (const lap of laps) if (lap !== best) trace(lap.prof, [120, 170, 255], 1, 0.45);
    trace(best.prof, [40, 110, 255], 2.4, 1);
    if (rank && rank.prof) trace(rank.prof, [255, 150, 30], 2.4, 1);
    if (rank2 && rank2.prof) trace(rank2.prof, [60, 230, 90], 2.4, 1);
    // the apex mark
    const apex = toPx(world(c.apex, 0)); dot(apex[0], apex[1], 3, [255, 255, 255]);
    const name = `${outDir}/${context.level}_${context.car}_corner${number}${ai2 ? '_oldnew' : ''}.png`;
    fs.writeFileSync(name, encodePng(W, H, Buffer.from(px.buffer ? px : px)));
    console.log('wrote', name, `corner ${number} R${c.minR}`, 'blue = his best', best.time, ', orange = our', rankName);
  }
}
