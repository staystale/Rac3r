// _n37cp.mjs label=file ... - the ?cornerpace runs side by side (files of _n37ai.mjs): per
// context and rank, every driver's mean lap and the seconds more than 0.5 m past the road's edge
// (the first driver's median lap). Measure only.
import fs from 'node:fs';
const runs = process.argv.slice(2).map((arg) => ({ label: arg.split('=')[0],
  data: JSON.parse(fs.readFileSync(arg.split('=')[1], 'utf8')) }));
const mean = (list) => list.reduce((a, b) => a + b, 0) / (list.length || 1);
const secPast = (prof) => {
  if (!prof) return NaN;
  let sum = 0;
  for (let i = 1; i < prof.n; i++) if (prof.edge[i] > 0.5) sum += prof.t[i] - prof.t[i - 1];
  return sum;
};
for (const ctx of runs[0].data) {
  console.log(`\n=== ${ctx.level} ${ctx.car} ${ctx.weather} (owner best ${ctx.owner?.best ?? ''})`);
  console.log('rank'.padEnd(9), runs.map((run) => run.label.padStart(18)).join(''));
  for (const [index, rank] of ctx.ranks.entries()) {
    const cells = runs.map((run) => {
      const row = run.data.find((other) => other.key === ctx.key)?.ranks[index];
      if (!row) return '-'.padStart(18);
      const times = [...row.times, ...row.seeds.flat()];
      return `${mean(times).toFixed(2)} ${secPast(row.prof).toFixed(1)}s${row.dnf ? ' DNF' : ''}`.padStart(18);
    });
    console.log(rank.rank.padEnd(9), cells.join(''));
  }
}
