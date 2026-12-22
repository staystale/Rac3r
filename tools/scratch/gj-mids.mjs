// gj-mids.mjs - the middle point of lanes of the Red Bullock Ring level, for VenueSpec.finish.drop:
//   REDBULLRING=1 node tools/scratch/gj-mids.mjs 5 8 9
import { pathToFileURL } from 'node:url';

const imp = (path) => import(pathToFileURL(process.cwd() + path).href);
const { LEVELS } = await imp('/src/world/levels/index.ts');
const { buildLevel } = await imp('/src/world/load.ts');
const level = buildLevel(LEVELS.find((entry) => entry.id === 'redbullring'));
const mids = process.argv.slice(2).map((arg) => {
  const pts = level.lanes[Number(arg)].pts;
  return pts[Math.floor(pts.length / 2)].map(Math.round);
});
console.log(JSON.stringify(mids));
