// _n50traps.mjs - the Carstle's gravel per bend (?carstle): zones, area (m2), the nearest a zone's
// outline comes to the road's middle (the road is 4.5 m a side), per track.
// STORY=1 STORYHUB=1 HOMEBUY=1 CARSTLE=1 FLYFIELDS=1 FLYLIVE=1 node tools/scratch/_n50traps.mjs [a b c]
import * as L from '../../src/lab.ts';
import { TRACKS, TRACK_KEYS, trackLine, carstleTrackScene } from '../../src/world/levels/homes/carstletracks.ts';
import { bendsOf } from '../../src/world/levels/homes/carstledress.ts';

const KEYS = process.argv.length > 2 ? process.argv.slice(2) : TRACK_KEYS;
/** The outline of a zone as points (a rotated box's corners, or its poly), densified to 0.5 m. */
function outline(zone) {
  let pts = zone.poly;
  if (!pts) {
    const rot = zone.rot || 0, cos = Math.cos(rot), sin = Math.sin(rot);
    pts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [zone.x + cos * a * zone.w / 2 - sin * b * zone.h / 2,
      zone.y + sin * a * zone.w / 2 + cos * b * zone.h / 2]);
  }
  const out = [];
  pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.5));
    for (let s = 0; s < n; s++) out.push([p[0] + (q[0] - p[0]) * s / n, p[1] + (q[1] - p[1]) * s / n]); });
  return { pts, dense: out };
}
const area = (pts) => Math.abs(pts.reduce((sum, p, i) => { const q = pts[(i + 1) % pts.length]; return sum + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
for (const key of KEYS) {
  const layout = TRACKS[key], line = trackLine(layout.points), scene = carstleTrackScene(layout);
  const bends = bendsOf(line, 2), zones = scene.zones().filter((z) => z.surface.id === 'gravel' && (z.rot !== undefined || z.poly) && z.w < 200);
  const per = bends.map((b) => ({ b, n: 0, area: 0, near: Infinity }));
  let total = 0;
  for (const zone of zones) {
    const { pts, dense } = outline(zone);
    let best = per[0], gap = Infinity;
    for (const row of per) { const d = Math.hypot(line[row.b.apex][0] - zone.x, line[row.b.apex][1] - zone.y); if (d < gap) [best, gap] = [row, d]; }
    // (a rect overlaps its neighbours: the union is measured by sampling below)
    best.n++;
    for (const p of dense) { const d = Math.min(...line.map((q) => Math.hypot(q[0] - p[0], q[1] - p[1]))); best.near = Math.min(best.near, d); best.far = Math.max(best.far || 0, d); }
    best.zones = (best.zones || []).concat([zone]);
  }
  for (const row of per) {
    // union area by 0.5 m sampling of the bend's zones' bounding box, with the game's own test
    let cells = 0;
    for (const zone of row.zones || []) {
      const rot = zone.rot || 0, cos = Math.cos(-rot), sin = Math.sin(-rot);
      row.cache = row.cache || [];
    }
    const zs = row.zones || [];
    if (zs.length) {
      const x0 = Math.min(...zs.map((z) => z.x - z.w)), x1 = Math.max(...zs.map((z) => z.x + z.w));
      const y0 = Math.min(...zs.map((z) => z.y - z.h)), y1 = Math.max(...zs.map((z) => z.y + z.h));
      const inside = (z, x, y) => {
        if (z.poly) { let c = false; const p = z.poly; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; }
        const dx = x - z.x, dy = y - z.y, r = z.rot || 0;
        return Math.abs(dx * Math.cos(r) + dy * Math.sin(r)) <= z.w / 2 && Math.abs(-dx * Math.sin(r) + dy * Math.cos(r)) <= z.h / 2;
      };
      for (let x = x0; x <= x1; x += 0.5) for (let y = y0; y <= y1; y += 0.5) if (zs.some((z) => inside(z, x, y))) cells++;
    }
    row.area = cells * 0.25; total += row.area;
  }
  console.log(`track ${key}: ${bends.length} bends, ${zones.length} gravel zones, ${total.toFixed(0)} m2`);
  per.forEach((r, i) => console.log(`  bend ${i} apex ${r.b.apex} (${line[r.b.apex].map((v) => v.toFixed(0))}) r${r.b.radius.toFixed(0)} ${r.b.turn > 0 ? 'R' : 'L'} turn ${(r.b.turn * 57.3).toFixed(0)}deg: zones ${r.n}, ${r.area.toFixed(0)} m2, nearest ${r.near === Infinity ? '-' : r.near.toFixed(2)} m, farthest ${(r.far || 0).toFixed(2)} m from centre`));
}
process.exit(0);
