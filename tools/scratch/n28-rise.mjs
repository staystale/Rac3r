// n28-rise.mjs - the ground height (rise) under the road along a climb: LEVEL=id FROM=m TO=m STEP=m
import * as L from '../../src/lab.ts';
L.setLevel(process.env.LEVEL);
const sub = L.LEVEL.subtrack;
const from = +process.env.FROM, to = +process.env.TO, step = +process.env.STEP || 10;
const out = [];
for (let d = from; d <= to; d += step) {
  const dd = d < 0 ? sub.totalDist + d : d;
  const p = sub.pts.find((q) => q.dist >= dd);
  const r = L.LEVEL.roadRiseAt(p.x, p.y);
  out.push(`${d}:${r ? r.rise.toFixed(2) : '-'}`);
}
console.log(out.join(' '));
