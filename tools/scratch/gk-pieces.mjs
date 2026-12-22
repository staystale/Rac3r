// gk-pieces.mjs - where each piece of the Zandvoort lap starts, in game lap metres (the
// distances the banking sections in zandvoort-venue.ts are set by).   ZANDVOORT=1 node tools/scratch/gk-pieces.mjs
import { pathToFileURL } from 'node:url';
const imp = (path) => import(pathToFileURL(process.cwd() + path).href);
const { LEVELS } = await imp('/src/world/levels/index.ts');
const { buildLevel } = await imp('/src/world/load.ts');
const { ZANDVOORT_VENUE: DATA } = await imp('/src/world/levels/venues/zandvoort.ts');
const level = buildLevel(LEVELS.find((entry) => entry.id === 'zandvoort'));
const total = level.subtrack.totalDist;
let real = 0;
const lens = DATA.layouts.gp.map(([name]) => {
  const pts = DATA.pieces.find((piece) => piece.name === name).pts;
  let length = 0;
  for (let i = 1; i < pts.length; i++) length += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return [name, length];
});
const sum = lens.reduce((a, [, l]) => a + l, 0);
console.log('game lap m', total.toFixed(1), 'real loop m', sum.toFixed(1));
for (const [name, length] of lens) {
  console.log(name.padEnd(22), 'game m', (real / sum * total).toFixed(0));
  real += length;
}
process.exit(0);
