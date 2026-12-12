// on-road pebbles: where along the road, how tight the bend there (deg in 12 m)
import { addStageLevels } from '../../src/stagegen.ts';
import * as L from '../../src/lab.ts';
import * as S from '../../src/world/state.ts';
import { querySubtrack } from '../../src/world/tyrewall.ts';
addStageLevels();
for (const id of process.argv.slice(2)) {
  L.setLevel(id); const lv = S.LEVEL, sub = lv.subtrack;
  const at = (d) => { let lo=0, hi=sub.pts.length-1; while (lo<hi){const m=(lo+hi)>>1; if (sub.pts[m].dist<d) lo=m+1; else hi=m;} return sub.pts[lo]; };
  const rows = [];
  for (const c of (lv.cones||[]).filter((c)=>/^stone/.test(c.kind))) {
    const q = querySubtrack(sub, c.x, c.y), edge = q.dist - sub.width/2;
    if (edge >= 0.3) continue;
    const a=at(q.trackDist-6), b=at(q.trackDist+6); let t=Math.atan2(Math.sin(Math.atan2(b.dirY,b.dirX)-Math.atan2(a.dirY,a.dirX)),Math.cos(Math.atan2(b.dirY,b.dirX)-Math.atan2(a.dirY,a.dirX)))*180/Math.PI;
    rows.push({ k: c.kind, e: +edge.toFixed(2), d: Math.round(q.trackDist), t: Math.round(t) });
  }
  console.log(id, 'width', sub.width, rows.length); console.log(rows.sort((p,q)=>p.d-q.d).map((r)=>r.d+':'+r.t+':'+r.e).join('  '));
}
