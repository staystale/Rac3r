// gn-near.mjs - props of a kind near a spot, with the lap's nearest point and lane:
//   node tools/scratch/gn-near.mjs <kind> <x> <y> [radius]
process.env.MONTREAL = '1';
const { LEVELS } = await import('../../src/world/levels/index.ts');
const { buildLevel } = await import('../../src/world/load.ts');
const [kind, x, y, radius] = [process.argv[2], +process.argv[3], +process.argv[4], +(process.argv[5] || 40)];
const level = buildLevel(LEVELS.find((entry) => entry.id === 'montreal'));
for (const prop of level.props) {
  if (kind !== 'any' && prop.kind !== kind) continue;
  if (Math.hypot(prop.x - x, prop.y - y) > radius) continue;
  const near = level.subtrack.pts.reduce((best, q) => (Math.hypot(q.x - prop.x, q.y - prop.y)
    < Math.hypot(best.x - prop.x, best.y - prop.y) ? q : best));
  console.log(prop.kind, prop.x.toFixed(1), prop.y.toFixed(1), 'w', prop.w, 'h', prop.h, 'rot', prop.rot,
    'nearest track', near.x.toFixed(1), near.y.toFixed(1), 'dist', Math.hypot(near.x - prop.x, near.y - prop.y).toFixed(1));
}
for (const lane of level.lanes) console.log('lane', lane.width, lane.pts.filter((p, i) => i % 12 === 0)
  .map((p) => p.map(Math.round).join(',')).join(' | '));
process.exit(0);
