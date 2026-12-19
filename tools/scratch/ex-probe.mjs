import * as L from '../../src/lab.ts';
L.setLevel('sandbox'); L.clearWear();
const line = (y) => { let s = ''; for (let x = -20; x <= 140; x += 10) s += (L.groundAt(x, y).surface.id || '?').slice(0, 3) + ' '; return s; };
for (let y = 60; y <= 160; y += 10) console.log(y, line(y));
console.log(L.LEVEL.spawn);
process.exit(0);
