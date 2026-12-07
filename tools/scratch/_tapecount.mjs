// _tapecount.mjs: tape stretches crossing a solid prop, per level (all levels): STONECLEAR=1 for the fair rule
import { pathToFileURL } from 'node:url';
const imp = (path) => import(pathToFileURL(process.cwd() + path).href);
const { LEVELS } = await imp('/src/world/levels/index.ts');
const { addStageLevels } = await imp('/src/stagegen.ts');
addStageLevels();
const { setLevel } = await imp('/src/world/load.ts');
const world = await imp('/src/world/state.ts');
const { segmentHitsSolid } = await imp('/src/world/tapefair.ts');
const { solidsFromProps } = await imp('/src/world/barriers.ts');
let total = 0, withTape = 0, bad = [], built = 0, failed = [];
for (const entry of LEVELS) {
  try { setLevel(entry.id); } catch (err) { failed.push(entry.id); continue; }
  const level = world.LEVEL;
  const boxes = [...(level.solids || []), ...solidsFromProps(level.props || [])];
  const runs = new Map();
  for (const cone of level.cones || []) if (cone.kind === 'tapepost') {
    if (!runs.has(cone.tape)) runs.set(cone.tape, []);
    runs.get(cone.tape).push(cone);
  }
  built = (typeof built === 'number' ? built : 0) + 1;
  if (!runs.size) continue;
  withTape++;
  let count = 0;
  for (const posts of runs.values()) {
    posts.sort((one, two) => one.idx - two.idx);
    for (let i = 0; i + 1 < posts.length; i++) {
      if (posts[i + 1].idx !== posts[i].idx + 1) continue;
      if (boxes.some((box) => segmentHitsSolid(box, posts[i].x, posts[i].y, posts[i + 1].x, posts[i + 1].y))) count++;
    }
  }
  if (count) { bad.push(`${entry.id}=${count}`); total += count; }
}
console.log('levels with tape:', withTape, '| levels with tape over a prop:', bad.length, '| stretches:', total);
console.log(bad.join(' '), '| built', built, 'of', LEVELS.length, '| failed', failed.length, failed.slice(0, 8).join(','));
