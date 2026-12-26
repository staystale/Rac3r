// n26-radii.mjs - the smallest radius of the road inside each scored zone: LEVEL=id node tools/scratch/n26-radii.mjs
import * as L from '../../src/lab.ts';
L.setLevel(process.env.LEVEL);
const sp = L.LEVEL.subtrack.pts;
const out = [];
for (const zone of L.LEVEL.drift.zones) {
  let min = Infinity;
  for (let i = 2; i < sp.length - 2; i++) {
    if (Math.abs(sp[i].dist - zone.at) > zone.len / 2 + 15) continue;
    let dh = sp[i + 2].heading - sp[i - 2].heading;
    while (dh > Math.PI) dh -= 2 * Math.PI;
    while (dh < -Math.PI) dh += 2 * Math.PI;
    const ds = sp[i + 2].dist - sp[i - 2].dist;
    min = Math.min(min, Math.abs(ds / (dh || 1e-9)));
  }
  out.push(`${zone.at.toFixed(0)}:R${min.toFixed(0)}`);
}
console.log(process.env.LEVEL, 'width', L.LEVEL.subtrack.width, out.join(' '));
