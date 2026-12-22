// gk-sand.mjs - the dune sand of Circuit Zandvoort as VenueSpec.pads: every mapped natural=sand
// polygon within NEAR_M of the lap, as the smallest turned rectangle round it (real m, the
// venue's frame), printed ready to paste into zandvoort-venue.ts.   node tools/scratch/gk-sand.mjs
import fs from 'node:fs';
import { ZANDVOORT_VENUE as DATA } from '../../src/world/levels/venues/zandvoort.ts';

const ORIGIN = [52.3888, 4.5409];
const NEAR_M = 260;
const MIN_SIDE_M = 8;
const mLat = 111320;
const mLon = 111320 * Math.cos(ORIGIN[0] * Math.PI / 180);
const toGame = (n) => [(n.lon - ORIGIN[1]) * mLon, -(n.lat - ORIGIN[0]) * mLat];
const lap = DATA.pieces.flatMap((piece) => piece.pts);
const osm = JSON.parse(fs.readFileSync('tools/venues/zandvoort.osm.json', 'utf8'));
/** The smallest turned rectangle round points (rotating calipers over the hull's edges). */
function box(points) {
  let best = null;
  for (let i = 0; i < points.length; i++) {
    const [ax, ay] = points[i];
    const [bx, by] = points[(i + 1) % points.length];
    const angle = Math.atan2(by - ay, bx - ax);
    const c = Math.cos(angle), s = Math.sin(angle);
    let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
    for (const [x, y] of points) {
      const u = x * c + y * s, v = -x * s + y * c;
      u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v);
    }
    const area = (u1 - u0) * (v1 - v0);
    if (!best || area < best.area) {
      const mu = (u0 + u1) / 2, mv = (v0 + v1) / 2;
      best = { area, at: [mu * c - mv * s, mu * s + mv * c], w: u1 - u0, h: v1 - v0, rot: angle };
    }
  }
  return best;
}
const out = [];
for (const el of osm.elements) {
  if (el.tags?.natural !== 'sand' || !el.geometry) continue;
  const pts = el.geometry.map(toGame);
  const gap = Math.min(...pts.map(([x, y]) => Math.min(...lap.map(([px, py]) => Math.hypot(px - x, py - y)))));
  if (gap > NEAR_M) continue;
  const b = box(pts);
  if (Math.min(b.w, b.h) < MIN_SIDE_M) continue;
  out.push(`    { at: [${b.at.map((v) => Math.round(v)).join(', ')}], w: ${Math.round(b.w)}, h: ${Math.round(b.h)}, `
    + `rot: ${b.rot.toFixed(2)}, surface: 'sand' },   // way ${el.id}, ${Math.round(gap)} m off`);
}
console.log(out.join('\n'));
console.log(out.length, 'pads');
