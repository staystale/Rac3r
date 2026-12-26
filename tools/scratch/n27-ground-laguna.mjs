// n27-ground-laguna.mjs - Laguna Seca's dry ground as VenueSpec.pads (the existing hand-laid surfaces),
// the way tools/scratch/n27-ground-laguna.mjs laid Zandvoort's dunes: the mapped natural=sand as sand, natural=scrub
// as dirt (the brown chaparral), on a CELL_M grid, merged into rectangles, off the road and off
// everything the venue lays itself. Writes src/world/levels/venues/lagunasecaground.ts.
//   node tools/scratch/n27-ground-laguna.mjs
import fs from 'node:fs';
import { LAGUNASECA_VENUE as DATA } from '../../src/world/levels/venues/lagunaseca.ts';

const ORIGIN = [36.5842, -121.7536];
const CELL_M = 16;
const CLEAR_M = 40;
const AROUND_M = 8;
// real m the dune ground runs on past the bounds (the ground is drawn to the level's floor: the
// bounds are the scenery's, the dunes do not stop at them)
const box = { x0: -600, y0: -680, x1: 600, y1: 540 };
const mLat = 111320;
const mLon = 111320 * Math.cos(ORIGIN[0] * Math.PI / 180);
const toReal = (node) => [(node.lon - ORIGIN[1]) * mLon, -(node.lat - ORIGIN[0]) * mLat];
const inside = (point, ring) => {
  let side = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, ay] = ring[i], [bx, by] = ring[j];
    if ((ay > point[1]) !== (by > point[1])
      && point[0] < (bx - ax) * (point[1] - ay) / (by - ay) + ax) side = !side;
  }
  return side;
};
const edgeGap = (point, ring) => {
  let best = Infinity;
  for (let i = 1; i < ring.length; i++) {
    const [ax, ay] = ring[i - 1], [bx, by] = ring[i];
    const dx = bx - ax, dy = by - ay, len2 = dx * dx + dy * dy || 1e-9;
    const along = Math.max(0, Math.min(1, ((point[0] - ax) * dx + (point[1] - ay) * dy) / len2));
    best = Math.min(best, Math.hypot(point[0] - ax - dx * along, point[1] - ay - dy * along));
  }
  return best;
};

// the land cover polygons: { rings (outer), holes }
const osm = JSON.parse(fs.readFileSync('tools/venues/lagunaseca.osm.json', 'utf8'));
const cover = { sand: [], dune: [], mown: [] };
for (const el of osm.elements) {
  const tags = el.tags || {};
  const kind = ['sand', 'beach'].includes(tags.natural) ? 'sand'
    : ['scrub'].includes(tags.natural) ? 'dune'
      : tags.landuse === 'grass' ? 'mown' : null;
  if (!kind) continue;
  const outers = el.type === 'way' ? [el.geometry] : (el.members || [])
    .filter((member) => member.role === 'outer' && member.geometry).map((member) => member.geometry);
  const holes = el.type === 'way' ? [] : (el.members || [])
    .filter((member) => member.role === 'inner' && member.geometry).map((member) => member.geometry.map(toReal));
  for (const ring of outers) cover[kind].push({ ring: ring.map(toReal), holes });
}
const covers = (kind, point) => cover[kind].some((poly) => inside(point, poly.ring)
  && !poly.holes.some((hole) => inside(point, hole)));

// what the venue lays itself: rings (kept AROUND_M off) and the roads (CLEAR_M)
const rectRing = (item) => {
  const cosR = Math.cos(item.rot), sinR = Math.sin(item.rot);
  return [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]].map(([u, v]) =>
    [item.x + cosR * u * item.w / 2 - sinR * v * item.h / 2,
      item.y + sinR * u * item.w / 2 + cosR * v * item.h / 2]);
};
const keepOff = [...DATA.buildings.map(rectRing), ...DATA.stands.map(rectRing),
  ...DATA.paddocks.map((item) => item.pts), ...DATA.traps.map((item) => item.pts),
  ...DATA.tyres.map((item) => item.pts), ...DATA.water.map((item) => item.pts),
  ...DATA.rails.map((item) => item.pts)];
const roads = [...DATA.pieces.map((piece) => piece.pts), ...DATA.pitLanes.map((lane) => lane.pts)];
const free = (point) => roads.every((line) => edgeGap(point, line) >= CLEAR_M)
  && keepOff.every((ring) => edgeGap(point, ring) >= AROUND_M && !inside(point, ring));

// the cell grid
const cols = Math.floor((box.x1 - box.x0) / CELL_M), rows = Math.floor((box.y1 - box.y0) / CELL_M);
const grid = [];
for (let row = 0; row < rows; row++) {
  grid.push([]);
  for (let col = 0; col < cols; col++) {
    const point = [box.x0 + (col + 0.5) * CELL_M, box.y0 + (row + 0.5) * CELL_M];
    let kind = 0;
    if (covers('sand', point)) kind = 1;
    else if (covers('dune', point) && !covers('mown', point)) kind = 2;
    grid[row].push(kind && free(point) ? kind : 0);
  }
}
// merge: runs along a row, then equal runs in the rows below
const pads = [];
const used = grid.map((row) => row.map(() => false));
for (let row = 0; row < rows; row++) {
  for (let col = 0; col < cols; col++) {
    const kind = grid[row][col];
    if (!kind || used[row][col]) continue;
    let end = col;
    while (end + 1 < cols && grid[row][end + 1] === kind && !used[row][end + 1]) end++;
    let last = row;
    const same = (r) => { for (let c = col; c <= end; c++) if (grid[r][c] !== kind || used[r][c]) return false; return true; };
    while (last + 1 < rows && same(last + 1)) last++;
    for (let r = row; r <= last; r++) for (let c = col; c <= end; c++) used[r][c] = true;
    pads.push({ kind, at: [box.x0 + (col + end + 1) / 2 * CELL_M, box.y0 + (row + last + 1) / 2 * CELL_M],
      w: (end - col + 1) * CELL_M, h: (last - row + 1) * CELL_M });
  }
}
const SURFACE = { 1: 'sand', 2: 'dirt' };
const lines = pads.map((pad) => `  { at: [${pad.at.map((v) => Math.round(v * 10) / 10).join(', ')}], w: ${pad.w}, h: ${pad.h}, `
  + `rot: 0, surface: '${SURFACE[pad.kind]}' },`);
fs.writeFileSync('src/world/levels/venues/lagunasecaground.ts', `// zandvoortdunes.ts - written by tools/scratch/n27-ground-laguna.mjs from the mapped land cover
// (OpenStreetMap natural=sand, scrub; map data (c) OpenStreetMap contributors, ODbL); do not
// edit by hand. The
// dry ground of Laguna Seca as VenueSpec.pads (real m in the venue's frame).
import type { VenueSpec } from '../../venue.ts';

export const LAGUNASECA_GROUND: NonNullable<VenueSpec['pads']> = [
${lines.join('\n')}
];
`);
const area = (kind) => pads.filter((pad) => pad.kind === kind).reduce((sum, pad) => sum + pad.w * pad.h, 0);
const total = (box.x1 - box.x0) * (box.y1 - box.y0);
console.log('cells', cols, 'x', rows, 'pads', pads.length, 'sand m2', area(1), 'dune grass m2', area(2),
  'of box m2', Math.round(total), `(${(100 * area(1) / total).toFixed(1)} % sand, ${(100 * area(2) / total).toFixed(1)} % dune grass)`);
process.exit(0);
