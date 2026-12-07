import { pathToFileURL } from 'node:url';
const imp = (path) => import(pathToFileURL(process.cwd() + path).href);
const { addStageLevels } = await imp('/src/stagegen.ts');
addStageLevels();
const { setLevel } = await imp('/src/world/load.ts');
const world = await imp('/src/world/state.ts');
const { segmentHitsSolid } = await imp('/src/world/tapefair.ts');
const { solidsFromProps } = await imp('/src/world/barriers.ts');
setLevel(process.env.LV);
const level = world.LEVEL, boxes = [...(level.solids || []), ...solidsFromProps(level.props || [])];
const runs = new Map();
for (const cone of level.cones) if (cone.kind === 'tapepost') { if (!runs.has(cone.tape)) runs.set(cone.tape, []); runs.get(cone.tape).push(cone); }
let shown = 0;
for (const posts of runs.values()) { posts.sort((a, b) => a.idx - b.idx);
  for (let i = 0; i + 1 < posts.length && shown < 4; i++) { if (posts[i + 1].idx !== posts[i].idx + 1) continue;
    const hit = boxes.find((box) => segmentHitsSolid(box, posts[i].x, posts[i].y, posts[i + 1].x, posts[i + 1].y));
    if (hit && (hit.kind === 'rock' || hit.kind === 'block' || hit.kind === 'boulder')) { shown++; console.log(JSON.stringify({ kind: hit.kind, w: +hit.w.toFixed(1), x: +hit.x.toFixed(1), y: +hit.y.toFixed(1), px: +posts[i].x.toFixed(1), py: +posts[i].y.toFixed(1), ang: +Math.atan2(posts[i + 1].y - posts[i].y, posts[i + 1].x - posts[i].x).toFixed(2) })); } } }
