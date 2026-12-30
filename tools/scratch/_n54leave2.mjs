// _n54leave2.mjs <raw files...> - what "off the road to corner 2" counts, from raw aifieldcheck output (OPENING=1 TRACE=1): leavings (rising edge of the car's
// middle over 0.5 m past the edge, to 40 s), different cars, leavings per car, and for the cars that left: seconds lost to a clear run (x2 - solo)
// and places lost from the grid to corner 2's exit, against the cars that did not leave
import fs from 'node:fs';
let leavings = 0, races = 0; const cars = { left: [], stayed: [] };
for (const file of process.argv.slice(2)) {
  const lines = fs.readFileSync(file, 'utf8').split('\n'), open = lines.find((r) => r.startsWith('OPEN '));
  if (!open) continue;
  const o = JSON.parse(open.slice(5)), offs = lines.filter((r) => r.startsWith('TRACE OFF ')).map((r) => JSON.parse(r.slice(10))).filter((x) => x.prog < o.exitDist);
  races++; leavings += offs.length;
  const idxOf = (point) => o.points.findIndex((p) => Math.abs(p - point) < 0.006);
  const count = new Map(); for (const x of offs) { const i = idxOf(x.point); count.set(i, (count.get(i) ?? 0) + 1); }
  o.rows.forEach((row, i) => {
    const gridPlace = row.place, exitPlace = o.exitOrder.indexOf(i);
    const rec = { lost: row.x2 == null || row.solo == null ? NaN : row.x2 - row.solo, places: exitPlace - gridPlace, times: count.get(i) ?? 0 };
    (count.has(i) ? cars.left : cars.stayed).push(rec);
  });
}
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length, f = (x, d = 1) => x.toFixed(d);
const share = (a, test) => `${f(100 * a.filter(test).length / a.length, 0)} %`;
const left = cars.left, stayed = cars.stayed, lost = (a) => a.filter((r) => Number.isFinite(r.lost));
console.log(`${races} races: ${f(leavings / races)} leavings a race by different cars ${f(left.length / races)} a race (of 20); ${f(leavings / Math.max(1, left.length), 2)} leavings per car that left; ${share(left, (r) => r.times > 1)} of those cars left more than once`);
console.log('cars that left: mean seconds lost to a clear run', f(mean(lost(left).map((r) => r.lost))), ', over 1 s', share(lost(left), (r) => r.lost > 1), ', lost a place or more to the exit', share(left, (r) => r.places > 0), ', mean places', f(mean(left.map((r) => r.places))));
console.log('cars that did not leave: seconds lost', f(mean(lost(stayed).map((r) => r.lost))), ', over 1 s', share(lost(stayed), (r) => r.lost > 1), ', lost a place or more', share(stayed, (r) => r.places > 0), ', mean places', f(mean(stayed.map((r) => r.places))));
