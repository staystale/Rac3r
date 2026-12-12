// _stonedens.mjs: loose stones per km of road, per level. node tools/scratch/_stonedens.mjs [ids]
import { addStageLevels } from '../../src/stagegen.ts';
import * as L from '../../src/lab.ts';
import * as S from '../../src/world/state.ts';
addStageLevels();
const ids = process.argv.slice(2);
for (const id of ids) {
  L.setLevel(id);
  const lv = S.LEVEL, sub = lv.subtrack;
  const km = ((lv.stage && lv.stage.finish) || sub.totalDist || 0) / 1000;
  const st = (lv.cones || []).filter((c) => /^stone/.test(c.kind));
  const by = {};
  for (const c of st) by[c.kind] = (by[c.kind] || 0) + 1;
  console.log(id.padEnd(22), 'km', km.toFixed(2), 'width', sub.width, 'stones', st.length, 'per km',
    (st.length / km).toFixed(0), JSON.stringify(by), 'bigRocks',
    (lv.props || []).filter((p) => p.kind === 'rock').length);
}
