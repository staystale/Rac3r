// tools/scratch/_tchill.mjs - the TEST CENTRE's hill start: grade along the east cross road.
process.env.TCMAP = '1';
const L = await import('../../src/lab.ts');
const { bumpAt } = await import('../../src/world/terrain.ts');
L.setLevel('testcentre');
let maxGrade = 0, maxAt = 0, top = 0;
const rows = [];
for (let x = 30; x <= 190; x += 1) {
  const grade = (bumpAt(x + 0.5, 2, true) - bumpAt(x - 0.5, 2, true)) * 100;
  if (grade > maxGrade) { maxGrade = grade; maxAt = x; }
  top = Math.max(top, bumpAt(x, 2, true));
  if (x % 10 === 0) rows.push(`${x}:${grade.toFixed(1)}%`);
}
let over7 = 0; for (let x = 30; x <= 190; x++) if ((bumpAt(x + 0.5, 2, true) - bumpAt(x - 0.5, 2, true)) * 100 >= 7) over7++;
console.log('max grade', maxGrade.toFixed(2), '% at x', maxAt, 'top', top.toFixed(2), 'm; metres at 7 % or more:', over7);
console.log(rows.join(' '));
console.log('edge of road (y 6) vs middle height at x 57:', bumpAt(57, 6, true).toFixed(2), bumpAt(57, 2, true).toFixed(2));
