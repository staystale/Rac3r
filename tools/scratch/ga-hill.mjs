// ga-hill.mjs - a stage's road profile over a stretch: height, slope, the road's own surface, and
// the solids and loose objects beside it. Nothing is changed in the game.
//   node tools/scratch/ga-hill.mjs <level> <from m> <to m> [step m]
import * as L from '../../src/lab.ts';
import { addStageLevels } from '../../src/stagegen.ts';
import { onTrackSmooth } from '../../src/world/tyrewall.ts';
import { heightAt } from '../../src/world/terrain.ts';

const [levelId = 'stage-ikeaflatpack', from = '1600', to = '1900', step = '10'] = process.argv.slice(2);
addStageLevels();
L.setLevel(levelId);
const lv = L.LEVEL, sub = lv.subtrack;
console.log(levelId, 'width', sub.width, 'sectors', sub.sectors.map((s) => `${s.startDist.toFixed(0)}:${s.surface.id}`).join(' '));
let prev = null;
for (let dist = Number(from); dist <= Number(to); dist += Number(step)) {
  const pose = onTrackSmooth(sub, dist, 0), z = heightAt(pose.x, pose.y);
  const sector = [...sub.sectors].reverse().find((s) => s.startDist <= dist);
  const next = onTrackSmooth(sub, dist + 5, 0), slope = (heightAt(next.x, next.y) - z) / 5 * 100;
  console.log(String(dist).padStart(5), 'h', z.toFixed(2).padStart(7), 'slope', slope.toFixed(1).padStart(6), '%', sector ? sector.surface.id : '?');
  prev = z;
}
const near = [];
const consider = (kind, x, y, r) => {
  let best = Infinity, at = 0;
  for (let dist = Number(from); dist <= Number(to); dist += 2) {
    const pose = onTrackSmooth(sub, dist, 0), d = Math.hypot(pose.x - x, pose.y - y);
    if (d < best) { best = d; at = dist; }
  }
  if (best < sub.width / 2 + 3) near.push({ kind, s: at, d: +best.toFixed(1), r });
};
for (const solid of lv.solids || []) consider(solid.kind, solid.x, solid.y, solid.r);
for (const cone of lv.cones || []) consider(cone.kind, cone.x, cone.y, 0);
near.sort((a, b) => a.s - b.s);
console.log('objects within half the width + 3 m of the centre line:', near.length);
for (const o of near) console.log(JSON.stringify(o));
