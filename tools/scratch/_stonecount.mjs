// per-level loose stone counts: node tools/scratch/_stonecount.mjs
import * as L from '../../src/lab.ts';
import { addStageLevels } from '../../src/stagegen.ts';
import { addHighwayLevel } from '../../src/highway.ts';
import { catOf, menuCatOf } from '../../src/world/levels/category.ts';
addStageLevels(); addHighwayLevel();
console.log('id cat menucat stage? sub? hidden km stones perkm dist');
for (const id of L.LEVELS.map((l) => l.id)) {
  Math.random = () => 0.5;
  try { L.setLevel(id); } catch (e) { console.log(id, 'ERR', e.message); continue; }
  const lv = L.LEVEL, cones = lv.cones || [];
  const st = cones.filter((c) => /^stone/.test(c.kind || '')).length;
  const km = lv.stage ? lv.stage.finish / 1000 : (lv.subtrack ? 0 : 0);
  const off = lv.subtrack && /dirt|gravel|sand|grass|snow/.test(JSON.stringify(lv.subtrack.surface||'')) ;
  if (st || lv.stage) console.log(id.padEnd(34), catOf(lv), menuCatOf(lv), !!lv.stage, !!lv.subtrack, !!(lv.subtrack&&lv.subtrack.hidden), km.toFixed(2), st, km ? (st/km).toFixed(0) : '-', lv.dakar? 'dakar':'');
}
