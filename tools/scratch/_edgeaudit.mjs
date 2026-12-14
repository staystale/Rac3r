import * as L from '../../src/lab.ts';
import { addStageLevels } from '../../src/stagegen.ts';
addStageLevels();
const ids = L.LEVELS.map((l) => l.id).filter((id) => /^(dakar|fafe|panzer|condor|whaanga|corsica|mexico|japan|croatia|estonia|turini|ouninpohja|sardinia|safari|acropolis|sweaty|killder|stage-|gen-)/.test(id));
for (const id of ids) {
  L.setLevel(id); const lv = L.LEVEL;
  const z = (lv.zones || []).map((q) => q.surface?.id + (q.shape || '')).reduce((a, k) => (a[k] = (a[k] || 0) + 1, a), {});
  const c = (lv.covers || []).map((q) => q.cover + (q.water ? 'W' : '') + ':' + (q.shape || 'rect')).reduce((a, k) => (a[k] = (a[k] || 0) + 1, a), {});
  const sec = new Set((lv.subtrack?.sectors || []).map((s) => s.surface.id));
  console.log(id.padEnd(28), 'base', lv.base?.id, 'sectors', [...sec].join('+'), 'zones', JSON.stringify(z), 'covers', JSON.stringify(c), 'ell', (lv.patches || []).filter((p) => !p.sq).length, 'field', !!lv.groundField);
}
