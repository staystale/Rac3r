// stagesigns.mjs - every sign board of every level under ?stagesigns: the old-style dark label
// boards it removes (long, no sponsor picture, not an exit panel, not kept), the long boards
// that are left (and why), per level and per kind of level, and for a rally stage the crest
// signs. STAGESIGNS=1 [SPONSORBOARDS=1] node tools/stagesigns.mjs [levelId ...]
import * as L from '../src/lab.ts';
import { addStageLevels } from '../src/stagegen.ts';
import { isOldBanner } from '../src/sponsorboards.ts';
import { catOf } from '../src/world/levels/category.ts';

addStageLevels();
const only = process.argv.slice(2);
const totals = { levels: 0, boards: 0, removed: 0 };
const byKind = {};
for (const entry of L.LEVELS) {
  if (only.length && !only.includes(entry.id)) continue;
  L.setLevel(entry.id);
  const boards = (L.LEVEL.props || []).filter((prop) => prop.kind === 'board');
  const removed = boards.filter((prop) => isOldBanner(prop));
  const left = boards.filter((prop) => !isOldBanner(prop) && !prop.blue && (prop.signW ?? 18) >= 10);
  const kind = byKind[catOf(L.LEVEL)] ||= { levels: 0, removed: 0, leftLong: [] };
  kind.levels++;
  kind.removed += removed.length;
  kind.leftLong.push(...left.map((prop) => `${entry.id}:${prop.label}${prop.keep ? ' (kept)' : ''}`));
  totals.levels++; totals.boards += boards.length; totals.removed += removed.length;
  if (only.length || removed.length) {
    console.log(`${entry.id.padEnd(28)} boards ${String(boards.length).padStart(3)} removed `
      + `${String(removed.length).padStart(3)} | ${removed.map((prop) => prop.label).slice(0, 8).join(', ')}`);
  }
}
for (const [name, kind] of Object.entries(byKind)) {
  console.log(`KIND ${name}: levels ${kind.levels} removed ${kind.removed} long boards left `
    + `${kind.leftLong.length} ${kind.leftLong.slice(0, 12).join(' | ')}`);
}
console.log('TOTAL', JSON.stringify(totals));
process.exit(0);
