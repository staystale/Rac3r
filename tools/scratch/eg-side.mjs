// eg-side.mjs - where roadSideAt puts a place (no browser): node tools/scratch/eg-side.mjs x y dirDeg
import * as L from '../../src/lab.ts';
import { roadSideAt } from '../../src/missions/roadside.ts';
import { roadGraphOf } from '../../src/ai/roadGraph.ts';
L.setLevel('testcentre');
const graph = roadGraphOf(L.LEVEL);
console.log('roads', graph.roads.length, 'rounds', graph.roads.filter((one) => one.isRound).length);
const pts = [[193.7, -11.8, 0], [199, -13.5, 0], [206.3, 15.4, 100], [205.3, 24, 90]];
for (const [x, y, deg] of pts) {
  const rad = (deg * Math.PI) / 180;
  console.log(x, y, JSON.stringify(roadSideAt(L.LEVEL, x, y, Math.cos(rad), Math.sin(rad))));
}
process.exit(0);
