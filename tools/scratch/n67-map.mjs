// n67-map.mjs - THE TEST CENTRE'S ROADS (lesson 4's new route): which tarmac and lane runs where.
import * as L from '../../src/lab.ts';
L.setLevel('testcentre');
const { groundAt } = await import('../../src/world/wear.ts');
const lv = L.LEVEL;
console.log('lanes', (lv.lanes || []).length, JSON.stringify((lv.lanes || []).slice(0, 3)).slice(0, 400));
const rows = [];
for (let y = 40; y <= 180; y += 5) {
  let row = String(y).padStart(4) + ' ';
  for (let x = -20; x <= 220; x += 5) { const id = groundAt(x, y).surface.id; row += id === 'tarmac' ? 'T' : id.startsWith('grass') ? '.' : id.startsWith('pud') ? 'W' : '?'; }
  rows.push(row);
}
console.log(rows.join('\n'));
console.log('x from -20 step 5');
(lv.lanes || []).forEach((lane, i) => {
  const p = lane.pts, a = p[0], b = p[p.length - 1], xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
  console.log(i, 'n', p.length, 'from', a.map((v) => v.toFixed(0)).join(','), 'to', b.map((v) => v.toFixed(0)).join(','), 'box x', Math.min(...xs).toFixed(0), Math.max(...xs).toFixed(0), 'y', Math.min(...ys).toFixed(0), Math.max(...ys).toFixed(0), JSON.stringify(Object.keys(lane).filter((k) => k !== 'pts')));
});
