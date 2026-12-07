// _rocks.mjs: the static rock-like props of every level: kinds and rock size bins (m), cone stones for contrast
import { pathToFileURL } from 'node:url';
const imp = (path) => import(pathToFileURL(process.cwd() + path).href);
const { addStageLevels } = await imp('/src/stagegen.ts'); addStageLevels();
const { LEVELS } = await imp('/src/world/levels/index.ts');
const { setLevel } = await imp('/src/world/load.ts');
const world = await imp('/src/world/state.ts');
const kinds = new Map(); let rows = [];
for (const entry of LEVELS) {
  try { setLevel(entry.id); } catch (err) { continue; }
  const lv = world.LEVEL, bins = { '<0.6': 0, '0.6-1.2': 0, '1.2-2': 0, '2+': 0 }; let total = 0, loose = 0;
  for (const p of lv.props || []) if (/rock|stone|boulder|pebble|scree/i.test(p.kind)) {
    kinds.set(p.kind, (kinds.get(p.kind) || 0) + 1); total++;
    const s = p.s || 1; bins[s < 0.6 ? '<0.6' : s < 1.2 ? '0.6-1.2' : s < 2 ? '1.2-2' : '2+']++;
  }
  for (const c of lv.cones || []) if (/^stone/.test(c.kind)) loose++;
  if (total || loose) rows.push(`${entry.id}: static ${total} (${Object.entries(bins).map(([k, v]) => `${k}:${v}`).join(' ')}) loose stones ${loose}`);
}
console.log('prop kinds:', [...kinds].map(([k, v]) => `${k}:${v}`).join(' '));
console.log(rows.join('\n'));
