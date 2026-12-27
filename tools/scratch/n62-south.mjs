import * as L from '../../src/lab.ts';
L.setLevel('testcentre');
const { groundAt } = await import('../../src/world/wear.ts');
for (let y = 126; y <= 230; y += 6) {
  let row = String(y).padStart(4) + ' ';
  for (let x = -150; x <= -50; x += 4) { const id = groundAt(x, y).surface.id; row += id === 'tarmac' ? 'T' : id.startsWith('pud') ? 'W' : id.startsWith('grass') ? 'g' : '?'; }
  console.log(row);
}
console.log('x -150..-50 step 4; spawn', JSON.stringify(L.LEVEL.bounds));
