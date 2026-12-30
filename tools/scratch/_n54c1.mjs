// _n54c1.mjs <files...> - what starts the pile-ups to corner 1's exit (raw opening output of _n54c1run.sh): each leaving (the car's middle 0.5 m past the edge) between
// the grid and corner 1's exit is put under ONE cause, first match: ACCIDENT (a car ahead within 40 m nearly stopped or sliding), RUB (touched or hit in the last 1.5 s,
// split: a DIVE if it was attacking), SQUEEZED (cars within 4 m on both sides), TOO FAST (2 m/s or more over its own plan in the last 1.6 s), DIVE (attacking, no touch),
// else OTHER (off its line 3 m+, or none of the above). Also the mean tyre grip at that moment and the share on cold tyres.
import fs from 'node:fs';
const kinds = {}; let races = 0, total = 0, gripSum = 0, gripN = 0, planGrip = 0;
const first = {};   // the first leaving of each race: what started it
const speeds = [];
for (const file of process.argv.slice(2)) {
  const lines = fs.readFileSync(file, 'utf8').split('\n'), open = lines.find((r) => r.startsWith('OPEN '));
  if (!open) continue;
  const o = JSON.parse(open.slice(5)), end = o.corners[0].end; races++;
  const offs = lines.filter((r) => r.startsWith('TRACE OFF ')).map((r) => JSON.parse(r.slice(10))).filter((x) => x.prog < end);
  offs.sort((a, b) => a.t - b.t);
  offs.forEach((x, n) => {
    const atk = x.row.some((r) => r.atk);
    const kind = x.accident ? 'accident ahead' : (x.touchAgo < 1.5 || x.hitAgo < 1.5) ? (atk ? 'rub after a dive' : 'rub') : x.squeezed ? 'squeezed both sides'
      : x.tooFast > 2 ? 'too fast for its plan' : atk ? 'dive' : 'other';
    kinds[kind] = (kinds[kind] || 0) + 1; total++;
    if (n === 0) first[kind] = (first[kind] || 0) + 1;
    if (x.grip != null) { gripSum += x.grip; gripN++; }
    speeds.push(x.tooFast);
  });
}
const f = (v, d = 1) => v.toFixed(d);
console.log(`${races} races, ${f(total / races)} leavings a race to corner 1's exit; mean tyre grip then ${f(gripSum / gripN, 3)} (1 = warm)`);
for (const [k, v] of Object.entries(kinds).sort((a, b) => b[1] - a[1])) console.log(`  ${k.padEnd(24)} ${f(v / races)} a race (${f(100 * v / total, 0)} %), the FIRST leaving of the race ${f((first[k] || 0) / races * 100, 0)} % of races`);
speeds.sort((a, b) => a - b);
console.log('  speed over plan (m/s) at the leaving: median', f(speeds[speeds.length >> 1]), ', share 2+ over', f(100 * speeds.filter((s) => s > 2).length / speeds.length, 0), '%');
