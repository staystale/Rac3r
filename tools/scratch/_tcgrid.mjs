import * as L from '../../src/lab.ts';
L.setLevel('testcentre');
const [x0, x1, y0, y1, st] = process.argv.slice(2).map(Number);
let out = '';
for (let y = y0; y <= y1; y += st) { let row = '';
  for (let x = x0; x <= x1; x += st) {
    const s = L.zoneAt(x, y); const road = s !== L.LEVEL.base;
    const q = L.querySubtrack(L.LEVEL.subtrack, x, y); const ring = q.dist <= L.LEVEL.subtrack.width / 2;
    const sol = L.LEVEL.solids.some((o) => Math.hypot(o.x - x, o.y - y) < o.r + 0.8 && Math.abs(Math.cos(o.rot)*(x-o.x)+Math.sin(o.rot)*(y-o.y)) < o.w/2+0.8 && Math.abs(-Math.sin(o.rot)*(x-o.x)+Math.cos(o.rot)*(y-o.y)) < o.h/2+0.8);
    row += sol ? '#' : ring ? 'R' : road ? '.' : ' ';
  } out += row + '\n'; }
console.log(out);
