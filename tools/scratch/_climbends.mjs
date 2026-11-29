// _climbends.mjs - ?climbends' numbers per hill climb: the lap, finish, stop zone and run-up, how
// near the extended ends come to the course (a crossing would be a fault) and to the map's edge,
// the trees, the stones / bales, the map's box.
// CLIMBENDS=1 node tools/scratch/_climbends.mjs
import * as L from '../../src/lab.ts';
for (const id of ['shelsley-squalls', 'prescot-free', 'spikes-peak']) {
  L.setLevel(id);
  const lv = L.LEVEL, sub = lv.subtrack, finish = lv.stage.finish, ghost = sub.ghost, total = sub.totalDist;
  const course = [], ends = [];
  for (let d = 0; d < finish; d += 4) course.push(L.onTrack(sub, d, 0, {}));
  for (let d = finish + 300; d < ghost.d0; d += 4) ends.push(L.onTrack(sub, d, 0, {}));
  for (let d = ghost.d1; d < total - 300; d += 4) ends.push(L.onTrack(sub, d, 0, {}));
  let near = Infinity, edge = Infinity;
  const b = lv.bounds;
  for (const e of ends) for (const c of course) near = Math.min(near, Math.hypot(e.x - c.x, e.y - c.y));
  for (let d = finish; d < ghost.d0; d += 4) { const p = L.onTrack(sub, d, 0, {}); edge = Math.min(edge, p.x - b.x0, b.x1 - p.x, p.y - b.y0, b.y1 - p.y); }
  for (let d = ghost.d1; d < total; d += 4) { const p = L.onTrack(sub, d, 0, {}); edge = Math.min(edge, p.x - b.x0, b.x1 - p.x, p.y - b.y0, b.y1 - p.y); }
  const trees = (lv.props || []).filter((p) => /tree|pine|oak|fir/.test(p.kind)).length;
  console.log(`${id}: lap ${total.toFixed(0)} m, finish ${finish.toFixed(0)}, stop zone ${(ghost.d0 - finish).toFixed(0)} m, run-up ${(total - ghost.d1).toFixed(0)} m; ends (past 300 m) come within ${near.toFixed(0)} m of the course and ${edge.toFixed(0)} m of the map's edge; trees ${trees}, props ${(lv.props || []).length}, cones ${(lv.cones || []).length}, map box ${[b.x0, b.x1, b.y0, b.y1].map((v) => v.toFixed(1)).join(' / ')}`);
}
