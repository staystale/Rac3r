// gk-audit.mjs - the consistency audit's numbers for one venue level: what the level holds by
// kind (paint, props, barriers, zones, lanes), its camber and its category / label, so
// Zandvroom can be set beside Red Bullock Ring and Interlagoon.
//   REDBULLRING=1 INTERLAGOS=1 ZANDVOORT=1 node tools/scratch/gk-audit.mjs <level id>
import { LEVELS } from '../../src/world/levels/index.ts';
import { buildLevel } from '../../src/world/load.ts';
import { menuCatOf, catOf } from '../../src/world/levels/category.ts';

const tally = (rows, key) => {
  const counts = {};
  for (const row of rows || []) counts[key(row)] = (counts[key(row)] || 0) + 1;
  return JSON.stringify(Object.fromEntries(Object.entries(counts).sort()));
};
const found = LEVELS.find((entry) => entry.id === process.argv[2]);
const level = buildLevel(found);
console.log(level.id, level.name, 'venue', level.venue, 'category', catOf(level), "menu", menuCatOf(level));
console.log(' paint', tally(level.paint, (item) => item.kind));
console.log(' props', tally(level.props, (item) => item.kind));
console.log(' barriers', tally(level.barriers, (item) => item.kind));
console.log(' zones', tally(level.zones, (item) => item.surface?.id || '?'));
console.log(' lanes', level.lanes?.length, 'covers', level.covers?.length, 'patches', level.patches?.length);
console.log(' bumps', level.bumps?.length, 'camber sections', level.camber?.sections?.length);
console.log(' pits', !!level.pits, 'realShare', level.realShare, 'bushes', !!level.bushes);
process.exit(0);
