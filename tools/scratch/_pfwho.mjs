import { addStageLevels } from '../../src/stagegen.ts';
import * as L from '../../src/lab.ts';
import * as S from '../../src/world/state.ts';
addStageLevels();
for (const id of process.argv.slice(2)) {
  L.setLevel(id); const lv = S.LEVEL;
  for (const c of (lv.cones||[]).filter((c)=>/^stone/.test(c.kind))) {
    for (const b of lv.solids || []) {
      const dx=c.x-b.x, dy=c.y-b.y, cs=Math.cos(-b.rot), sn=Math.sin(-b.rot);
      if (Math.abs(dx*cs-dy*sn)<b.w/2 && Math.abs(dx*sn+dy*cs)<b.h/2) { console.log(id, c.kind, c.x.toFixed(1), c.y.toFixed(1), 'solid', b.kind, b.w.toFixed(1), b.h.toFixed(1)); break; }
    }
  }
}
