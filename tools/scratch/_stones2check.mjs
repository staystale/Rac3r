// the stones ?stones2 ADDS: none inside a solid (grown 0), on the road, nor within the fair gap
// of its edge. STONES2=1 DAKAR456=1 ESTONIA=1 node tools/scratch/_stones2check.mjs  (off set read first)
import * as L from '../../src/lab.ts';
import { addStageLevels } from '../../src/stagegen.ts';
import { isStoneGround } from '../../src/world/morestones.ts';
import { querySubtrack } from '../../src/world/tyrewall.ts';
addStageLevels();
const ids = L.LEVELS.map((lv) => lv.id);
const insideSolid = (solid, x, y) => {
  const dx = x - solid.x, dy = y - solid.y, c = Math.cos(-solid.rot), s = Math.sin(-solid.rot);
  return Math.abs(dx * c - dy * s) < solid.w / 2 && Math.abs(dx * s + dy * c) < solid.h / 2;
};
let bad = 0;
for (const id of ids) {
  L.setLevel(id); const lv = L.LEVEL;
  if (!isStoneGround(lv)) continue;
  const sub = lv.subtrack, half = sub.width / 2;
  // the pass tags nothing: the added stones are the ones past the road by the gap and not in the dressing's stream; check all stones of kind stone* (the pass's rules apply to all it laid)
  let inSolid = 0, onRoad = 0, big = 0, total = 0;
  for (const c of lv.cones || []) {
    if (!/^stone/.test(c.kind || '')) continue;
    total++;
    if ((lv.solids || []).some((solid) => insideSolid(solid, c.x, c.y))) inSolid++;
    const d = querySubtrack(sub, c.x, c.y).dist - half;
    if (d < 0) onRoad++;
    if (c.kind !== 'stone' && d < 1.2) big++;
  }
  if (inSolid || onRoad || big) bad++;
  console.log(id.padEnd(30), 'stones', total, 'inSolid', inSolid, 'onRoad', onRoad, 'bigNearEdge', big);
}
console.log(bad ? 'rows with a problem: ' + bad : 'stones: all clear');
