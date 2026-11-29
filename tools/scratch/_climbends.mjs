// _climbends.mjs - ?climbends' numbers per hill climb: the lap, finish, stop zone and run-up, how
// near the extended ends come to the course (a crossing would be a fault), the trees, the map.
// CLIMBENDS=1 node tools/scratch/_climbends.mjs
import * as L from '../../src/lab.ts';
for (const id of ['shelsley-squalls', 'prescot-free', 'spikes-peak']) {
  L.setLevel(id);
  const lv = L.LEVEL, sub = lv.subtrack, finish = lv.stage.finish, ghost = sub.ghost, total = sub.totalDist;
  const course = [], ends = [];
  for (let d = 0; d < finish; d += 4) course.push(L.onTrack(sub, d, 0, {}));
  for (let d = finish + 300; d < ghost.d0; d += 4) ends.push(L.onTrack(sub, d, 0, {}));
  for (let d = ghost.d1; d < total - 300; d += 4) ends.push(L.onTrack(sub, d, 0, {}));
  let near = Infinity;
  for (const e of ends) for (const c of course) near = Math.min(near, Math.hypot(e.x - c.x, e.y - c.y));
  const trees = (lv.props || []).filter((p) => /tree|pine|oak|fir/.test(p.kind)).length;
  console.log(`${id}: lap ${total.toFixed(0)} m, finish ${finish.toFixed(0)}, stop zone ${(ghost.d0 - finish).toFixed(0)} m, run-up ${(total - ghost.d1).toFixed(0)} m; ends (past 300 m) come within ${near.toFixed(0)} m of the course; trees ${trees}, props ${(lv.props || []).length}, map ${(lv.bounds.x1 - lv.bounds.x0).toFixed(0)} x ${(lv.bounds.y1 - lv.bounds.y0).toFixed(0)} m`);
}
