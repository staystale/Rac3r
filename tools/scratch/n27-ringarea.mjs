// n27-ringarea.mjs - everything the Test Centre has standing or painted in a box, for placing the drift ring.
// node tools/scratch/n27-ringarea.mjs [x0 x1 y0 y1]
process.env.ADVLICENCE = '1'; process.env.ADVLESSONS2 = '1'; process.env.TCMISSIONS2 = '1'; process.env.TCEXAMINER = '1';
import * as L from '../../src/lab.ts';
L.setLevel('testcentre');
const [x0, x1, y0, y1] = process.argv.slice(2).map(Number).concat([126, 180, 90, 144]).slice(0, 4);
const lv = L.LEVEL, inBox = (x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1;
const pick = (list, label, getXY) => { const hits = (list || []).filter((o) => { const p = getXY(o); return p && inBox(p[0], p[1]); }); console.log(label + ':', hits.length, JSON.stringify(hits.slice(0, 12)).slice(0, 700)); };
pick(lv.props, 'props', (o) => [o.x, o.y]);
pick(lv.cones, 'cones', (o) => [o.x, o.y]);
pick(lv.solids, 'solids', (o) => [o.x ?? o.cx, o.y ?? o.cy]);
pick(lv.paint, 'paint', (o) => (o.pts ? o.pts[0] : [o.x, o.y]));
pick(lv.barriers, 'barriers', (o) => (o.pts ? o.pts[0] : [o.x, o.y]));
console.log('level keys:', Object.keys(lv).join(','));
// the ground: T tarmac, g grass, d dirt, o other, over x 100..210, y 76..160
const { groundAt } = await import('../../src/world/wear.ts');
for (let y = 76; y <= 160; y += 4) {
  let row = String(y).padStart(4) + ' ';
  for (let x = 100; x <= 210; x += 4) { const id = groundAt(x, y).surface.id; row += id === 'tarmac' ? 'T' : id.startsWith('grass') ? 'g' : id.startsWith('dirt') ? 'd' : 'o'; }
  console.log(row);
}
console.log('x from 100 step 4: ' + Array.from({ length: 28 }, (v, i) => (100 + i * 4) % 20 === 0 ? String((100 + i * 4) / 10 % 10) : '.').join(''));
