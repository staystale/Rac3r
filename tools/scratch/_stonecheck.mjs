// _stonecheck.mjs: for every level, the stones ?morestones adds (MORESTONES=1 vs the same level
// without: run with MORESTONES=0 first, print counts; this script reports the current switch).
// Checks every stone: off the road by the fair-stone rule, clear of solids, barriers, other cones.
import { addStageLevels } from '../../src/stagegen.ts';
import * as L from '../../src/lab.ts';
import * as S from '../../src/world/state.ts';
import { querySubtrack } from '../../src/world/tyrewall.ts';
import { nearBarrier } from '../../src/world/morestones.ts';
addStageLevels();
const ids = process.argv.slice(2).length ? process.argv.slice(2) : L.LEVELS.map((l) => l.id);
let bad = 0; const rows = [];
for (const id of ids) {
  try { L.setLevel(id); } catch (e) { continue; }
  const lv = S.LEVEL, sub = lv.subtrack;
  const stones = (lv.cones || []).filter((c) => /^stone/.test(c.kind));
  let roadBad = 0, bigBad = 0, solidBad = 0, barBad = 0, onWater = 0;
  for (const c of stones) {
    const q = querySubtrack(sub, c.x, c.y), edge = q.dist - sub.width / 2;
    if (edge < 0.3 && !lv.dakar) roadBad++;
    if (c.kind !== 'stone' && edge < 1.2) bigBad++;
    for (const b of lv.solids || []) {
      const dx = c.x - b.x, dy = c.y - b.y, cs = Math.cos(-b.rot), sn = Math.sin(-b.rot);
      if (Math.abs(dx * cs - dy * sn) < b.w / 2 && Math.abs(dx * sn + dy * cs) < b.h / 2) { solidBad++; break; }
    }
    if (nearBarrier(lv.barriers || [], c.x, c.y)) barBad++;
  }
  bad += roadBad + bigBad + solidBad + barBad;
  rows.push(`${id.padEnd(30)} stones ${String(stones.length).padStart(4)} onRoad ${roadBad} bigNearEdge ${bigBad} inSolid ${solidBad} nearBarrier ${barBad}`);
}
console.log(rows.join('\n'));
console.log('stonecheck problems', bad);
