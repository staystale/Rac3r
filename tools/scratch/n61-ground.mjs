import * as L from '../../src/lab.ts';
L.setLevel('testcentre');
const { groundAt } = await import('../../src/world/wear.ts');
for (const y of [20, 30, 40, 50, 56, 58, 60, 64, 70, 80, 90]) {
  let row = String(y).padStart(3) + ' ';
  for (let x = -112; x <= -88; x += 1) { const id = groundAt(x, y).surface.id; row += id === 'tarmac' ? 'T' : id.startsWith('pud') ? 'W' : id.startsWith('grass') ? 'g' : '?'; }
  console.log(row);
}
console.log('x -112..-88 step 1');
