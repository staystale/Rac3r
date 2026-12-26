import * as L from '../../src/lab.ts';
L.setLevel('lagunaseca');
const sub = L.LEVEL.subtrack, scale = 0.5 * 3602 / 3605;
for (const [name, x, y] of [['corkscrew start', 405, -38], ['corkscrew end', 355, -135], ['rainey start', 349, -259], ['rainey end', 276, -307], ['andretti start', -370, 155], ['rahal start', 390, 271]]) {
  const hit = L.querySubtrack(sub, x * scale, y * scale);
  console.log(name, hit.trackDist.toFixed(0), 'edge dist', hit.dist.toFixed(1));
}
console.log('lap', sub.totalDist.toFixed(1));
