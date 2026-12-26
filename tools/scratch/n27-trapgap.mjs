// n27-trapgap.mjs - how close Laguna Seka's gravel / sand traps come to the road: per trap zone, the
// least distance from its outline to the road's edge (the centre line less half the width), over
// every layout sample, and the kerbs' and rails' nearest points. node tools/scratch/n27-trapgap.mjs
import * as L from '../../src/lab.ts';
L.setLevel(process.argv[2] || 'lagunaseca');
const sub = L.LEVEL.subtrack, half = sub.width / 2;
const zones = (L.LEVEL.zones || []).filter((zone) => zone.poly && zone.surface.id === 'gravel');
const segGap = (px, py, ax, ay, bx, by) => {
  const dx = bx - ax, dy = by - ay, len2 = dx * dx + dy * dy || 1e-9;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2));
  return Math.hypot(px - ax - dx * t, py - ay - dy * t);
};
const inside = (poly, x, y) => {
  let side = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [ax, ay] = poly[i], [bx, by] = poly[j];
    if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) side = !side;
  }
  return side;
};
// the kerbs' outer edge (the road's edge plus the kerb's width) where a kerb runs, else the road's
const kerbs = sub.curvedKerbs || [];
const reachAt = (dist) => Math.max(0, ...kerbs.filter((kerb) => dist >= kerb.startDist
  && dist <= kerb.endDist).map((kerb) => kerb.width));
let worst = Infinity, worstKerb = Infinity;
zones.forEach((zone, index) => {
  let gap = Infinity, kerbGap = Infinity, onRoad = 0;
  for (const point of sub.pts) {
    if (inside(zone.poly, point.x, point.y)) onRoad++;
    let near = Infinity;
    for (let i = 1; i < zone.poly.length; i++) {
      near = Math.min(near, segGap(point.x, point.y, ...zone.poly[i - 1], ...zone.poly[i]));
    }
    gap = Math.min(gap, near);
    kerbGap = Math.min(kerbGap, near - half - reachAt(point.dist));
  }
  const edgeGap = gap - half;
  worst = Math.min(worst, edgeGap);
  worstKerb = Math.min(worstKerb, kerbGap);
  console.log(`trap ${index}: ${zone.poly.length} pts, centre ${zone.x.toFixed(0)},${zone.y.toFixed(0)}, `
    + `outline to road edge ${edgeGap.toFixed(1)} m, to the kerbs' outer edge ${kerbGap.toFixed(1)} m, road samples inside it ${onRoad}`);
});
console.log(`traps ${zones.length}, least gap to the edge ${worst.toFixed(1)} m, to the kerbs ${worstKerb.toFixed(1)} m (kerbs ${kerbs.length})`);
