// gn-audit.mjs - the consistency audit: what Notre-Dam carries against Zandvroom, Imolasses and
// Albert Spark (counts of each prop kind, barrier kind, kerbs, paint, boards, lanes, covers).
//   node tools/scratch/gn-audit.mjs [id,id,...]
for (const name of ['MONTREAL', 'ZANDVOORT', 'IMOLA', 'ALBERTPARK']) process.env[name] = '1';
const { LEVELS } = await import('../../src/world/levels/index.ts');
const { buildLevel } = await import('../../src/world/load.ts');
const { menuCatOf, catOf } = await import('../../src/world/levels/category.ts');
const tally = (list, key) => {
  const counts = {};
  for (const item of list || []) counts[key(item)] = (counts[key(item)] || 0) + 1;
  return Object.entries(counts).sort().map(([name, count]) => `${name}:${count}`).join(' ');
};
const ids = (process.argv[2] || 'montreal,zandvoort,imola,albertpark').split(',');
for (const id of ids) {
  const level = buildLevel(LEVELS.find((entry) => entry.id === id));
  const sub = level.subtrack;
  console.log(`== ${id} (${level.name}) venue=${level.venue} lap=${Math.round(sub.totalDist)} m`
    + ` width=${sub.width} category=${catOf(level)} menu=${menuCatOf(level)}`);
  console.log(' props', tally(level.props, (prop) => prop.kind));
  console.log(' barriers', tally(level.barriers, (barrier) => barrier.kind));
  console.log(' kerbs', (sub.curvedKerbs || []).length, 'paint',
    tally(level.paint, (paint) => paint.kind || paint.type), 'boards', (level.boards || []).length,
    'lanes', (level.lanes || []).length, 'pits', !!level.pits, 'bounds',
    JSON.stringify(level.bounds || null));
  console.log(' covers', tally(level.covers, (cover) => cover.cover + (cover.water ? '/water' : '')),
    'zones', tally(level.zones, (zone) => zone.surface?.id || '?'));
}
process.exit(0);
