// _n82table.mjs - the paired table from the ROW lines of RAW=1 runs of _n82dials.mjs (job output files):
//   node tools/scratch/_n82table.mjs <base cond> <file> ...     (per track: give that track's files)
import { readFileSync } from 'node:fs';

const [base, ...files] = process.argv.slice(2);
const rows = {};
for (const file of files) for (const line of readFileSync(file, 'utf8').split('\n')) {
  const found = line.match(/^ROW (\S*) (\d+) (.*)$/);
  if (found && found[3] !== 'null') (rows[found[1]] ??= {})[found[2]] = JSON.parse(found[3]);
}
const KEYS = ['crashes', 'contacts', 'overtakes', 'covers', 'mist', 'attacks', 'lap'];
const mean = (list) => list.reduce((sum, each) => sum + each, 0) / (list.length || 1);
for (const [cond, bySeed] of Object.entries(rows)) {
  const seeds = Object.keys(bySeed).filter((seed) => rows[base]?.[seed]);
  const cells = KEYS.map((key) => {
    const dp = key === 'lap' ? 2 : 1;
    if (cond === base) return key + ' ' + mean(seeds.map((seed) => bySeed[seed][key])).toFixed(dp);
    const diffs = seeds.map((seed) => bySeed[seed][key] - rows[base][seed][key]), m = mean(diffs);
    const se = Math.sqrt(mean(diffs.map((d) => (d - m) ** 2)) / Math.max(1, diffs.length - 1));
    return key + ' ' + (m >= 0 ? '+' : '') + m.toFixed(dp) + '+-' + se.toFixed(dp);
  });
  console.log((cond === base ? 'BASE ' : '') + cond.padEnd(26) + ' n ' + seeds.length + ' | ' + cells.join(' | '));
}
