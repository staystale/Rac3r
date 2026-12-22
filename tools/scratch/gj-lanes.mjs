// gj-lanes.mjs - the Red Bullock Ring level's roads (lanes) and pit lane: width, surface, ends,
// length, for finding what the venue audit flags.   REDBULLRING=1 node tools/scratch/gj-lanes.mjs
import { pathToFileURL } from 'node:url';

const imp = (path) => import(pathToFileURL(process.cwd() + path).href);
const { LEVELS } = await imp('/src/world/levels/index.ts');
const { buildLevel } = await imp('/src/world/load.ts');
const level = buildLevel(LEVELS.find((entry) => entry.id === 'redbullring'));
const round = (v) => Math.round(v);
level.lanes.forEach((lane, i) => {
  const a = lane.pts[0], b = lane.pts[lane.pts.length - 1];
  console.log(i, lane.surface.id, 'w' + lane.width, 'n' + lane.pts.length,
    `${round(a[0])},${round(a[1])} -> ${round(b[0])},${round(b[1])}`);
});
console.log('pit', JSON.stringify(Object.keys(level)).slice(0, 400));
// the pit lane (lane 0) within R game m of a spot:  node ... gj-lanes.mjs <x> <y> <R>
if (process.argv[2]) {
  const [px, py, reach] = process.argv.slice(2).map(Number);
  level.lanes[0].pts.forEach((p, i) => {
    if (Math.hypot(p[0] - px, p[1] - py) < reach) console.log('pit', i, p.map((v) => v.toFixed(1)).join(','));
  });
  const pitwalls = level.barriers.filter((b) => b.kind === 'pitwall');
  for (const wall of pitwalls) console.log('wall', JSON.stringify(wall.pts.map((p) => p.map(round))));
}
