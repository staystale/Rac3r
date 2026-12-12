import { addStageLevels } from '../../src/stagegen.ts';
import { addHighwayLevel } from '../../src/highway.ts';
import { LEVELS } from '../../src/world/levels/index.ts';
import * as L from '../../src/lab.ts';
import * as S from '../../src/world/state.ts';
addStageLevels(); addHighwayLevel();
for (const e of LEVELS) {
  try { L.setLevel(e.id); } catch (err) { console.log(e.id, 'ERR'); continue; }
  const lv = S.LEVEL;
  console.log(e.id.padEnd(30), 'stage', !!lv.stage, 'climb', !!lv.climb, 'base', lv.base && lv.base.name,
    'hidden', !!(lv.subtrack && lv.subtrack.hidden), 'noLines', !!(lv.subtrack && lv.subtrack.noLines),
    'ngen', !!lv.generated, Object.keys(lv).filter((k) => /stage|rally|theme|kind|type|hill|ghost/i.test(k)).join(','));
}
