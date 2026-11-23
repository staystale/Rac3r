// _pitmouths.mjs - MEASURE ONLY (the owner 11-23: "the pit lane doesn't link up with the actual
// track, a grass patch in between"): every level with a pit lane, its two mouths (the lane's
// first and last points): the lane's centre off the road's centre line, and the gap from the
// lane's edge to the road's edge (+ grass between them, - overlapping the road); the ground's
// surface sampled every 0.5 m along the straight from the lane's end to the nearest road point;
// and what is in the way within the lane's half width of its last 20 m and that strip: barrier
// segments crossing it, solids, loose objects (cones, tyres).
// node tools/scratch/_pitmouths.mjs [level,...]   (FIX pitstops on: PITSTOPS=1)
import * as L from '../../src/lab.ts';
import { LEVELS } from '../../src/world/levels/index.ts';
import { groundAt } from '../../src/world/wear.ts';

const only = process.argv[2] ? process.argv[2].split(',') : null;
for (const level of LEVELS) {
  if (only && !only.includes(level.id)) continue;
  try { L.setLevel(level.id); } catch { continue; }
  const pits = L.LEVEL.pits, sub = L.LEVEL.subtrack;
  if (!pits || !sub) continue;
  const halfRoad = sub.width / 2, rows = [];
  for (const [label, end, next] of [['entry', pits.pts[0], pits.pts[1]],
    ['exit', pits.pts[pits.pts.length - 1], pits.pts[pits.pts.length - 2]]]) {
    const [x, y] = end, hit = L.querySubtrack(sub, x, y);
    const gap = hit.dist - pits.width / 2 - halfRoad;
    const near = L.findNearestSubtrackPoint(sub, x, y);
    // the strip from the lane's end to the road: its surfaces and what crosses it
    const surfaces = new Set();
    const steps = Math.max(1, Math.ceil(Math.hypot(near.x - x, near.y - y) / 0.5));
    for (let i = 0; i <= steps; i++) {
      const px = x + (near.x - x) * i / steps, py = y + (near.y - y) * i / steps;
      surfaces.add(groundAt(px, py).surface.name || groundAt(px, py).surface.id || '?');
    }
    // the mouth's line: 20 m of the lane back from its end, then the strip to the road
    const back = label === 'entry' ? pits.pts.slice(0, 11) : pits.pts.slice(-11).reverse();
    const line = [...back.slice().reverse(), [near.x, near.y]];
    const nearLine = (px, py, reach) => line.some(([ax, ay], i) => {
      if (i === 0) return false;
      const [bx, by] = line[i - 1], dx = ax - bx, dy = ay - by, l2 = dx * dx + dy * dy || 1;
      const t = Math.max(0, Math.min(1, ((px - bx) * dx + (py - by) * dy) / l2));
      return Math.hypot(px - bx - t * dx, py - by - t * dy) < reach;
    });
    let walls = 0;
    for (const barrier of L.LEVEL.barriers || []) for (const seg of barrier._segs || []) {
      for (let k = 0; k <= 4; k++) if (nearLine(seg.ax + seg.dx * k / 4, seg.ay + seg.dy * k / 4, pits.width / 2)) { walls++; break; }
    }
    const solids = (L.LEVEL.solids || []).filter((solid) => nearLine(solid.x, solid.y, pits.width / 2)).length;
    const loose = (L.LEVEL.cones || []).filter((cone) => nearLine(cone.x, cone.y, pits.width / 2)).length;
    rows.push(`${label}: lane centre ${hit.dist.toFixed(1)} m off the road's middle (road half ${halfRoad.toFixed(1)}, lane half ${(pits.width / 2).toFixed(1)}): gap ${gap > 0 ? '+' : ''}${gap.toFixed(1)} m; strip ${[...surfaces].join('/')}; in the way: ${walls} wall segments, ${solids} solids, ${loose} loose`);
  }
  console.log(`${level.id}: ${rows.join(' | ')}`);
}
