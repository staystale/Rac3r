// _morestones.mjs: stones added per level by ?morestones. node tools/scratch/_morestones.mjs ids...
import { addStageLevels } from '../../src/stagegen.ts';
import * as L from '../../src/lab.ts';
import * as S from '../../src/world/state.ts';
import { querySubtrack } from '../../src/world/tyrewall.ts';
addStageLevels();
for (const id of process.argv.slice(2)) {
  L.setLevel(id);
  const lv = S.LEVEL, sub = lv.subtrack;
  const st = (lv.cones || []).filter((c) => /^stone/.test(c.kind));
  const km = ((lv.stage && lv.stage.finish) || 0) / 1000;
  let minEdge = 1e9, bigMin = 1e9;
  for (const c of st) { const d = querySubtrack(sub, c.x, c.y).dist - sub.width / 2; minEdge = Math.min(minEdge, d); if (c.kind !== 'stone') bigMin = Math.min(bigMin, d); }
  console.log(id.padEnd(24), 'km', km.toFixed(2), 'stones', st.length, 'perkm', km ? (st.length / km).toFixed(0) : '-', 'minEdge', minEdge.toFixed(2), 'bigMinEdge', bigMin.toFixed(2));
}
