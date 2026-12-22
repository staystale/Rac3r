// gm-imaudit.mjs - the consistency audit: what Imolasses carries against Interlagoon and Red
// Bullock Ring (counts of each prop kind, barrier kind, kerbs, paint, boards, gantries, lanes).
//   node tools/scratch/gm-imaudit.mjs
process.env.IMOLA = '1';
process.env.INTERLAGOS = '1';
process.env.REDBULLRING = '1';
const { LEVELS } = await import('../../src/world/levels/index.ts');
const { buildLevel } = await import('../../src/world/load.ts');
const tally = (list, key) => {
  const counts = {};
  for (const item of list || []) counts[key(item)] = (counts[key(item)] || 0) + 1;
  return Object.entries(counts).sort().map(([name, count]) => `${name}:${count}`).join(' ');
};
for (const id of ['imola', 'interlagos', 'redbullring']) {
  const level = buildLevel(LEVELS.find((entry) => entry.id === id));
  const sub = level.subtrack;
  console.log(`== ${id} (${level.name}) venue=${level.venue} lap=${Math.round(sub.totalDist)} m`
    + ` width=${sub.width}`);
  console.log(' props', tally(level.props, (prop) => prop.kind));
  console.log(' barriers', tally(level.barriers, (barrier) => barrier.kind));
  console.log(' kerbs', (sub.kerbs || []).length, 'paint', tally(level.paint, (paint) => paint.kind || paint.type),
    'boards', (level.boards || []).length, 'lanes', (level.lanes || []).length,
    'covers', tally(level.covers, (cover) => cover.surface || cover.kind));
}
