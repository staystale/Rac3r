import * as L from '../../src/lab.ts';
L.setLevel(process.argv[2]);
const sp = L.LEVEL.subtrack.pts;
const from = +process.argv[3], to = +process.argv[4];
let out = [];
for (let i = 1; i < sp.length - 1; i++) {
  if (sp[i].dist < from || sp[i].dist > to) continue;
  let dh = sp[i + 1].heading - sp[i - 1].heading; while (dh > Math.PI) dh -= 2 * Math.PI; while (dh < -Math.PI) dh += 2 * Math.PI;
  const ds = sp[i + 1].dist - sp[i - 1].dist;
  out.push(`${sp[i].dist.toFixed(0)}:R${Math.abs(ds / (dh || 1e-9)).toFixed(0)}${dh > 0 ? 'r' : 'l'}`);
}
console.log(out.filter((_, i) => i % 3 === 0).join(' '));
