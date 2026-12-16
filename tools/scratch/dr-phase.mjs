// dr-phase.mjs: the line error by controller phase from a dr-qrun json (stdin): DIFF=4 SEED=3 COUNT=8 node tools/scratch/dr-qrun.mjs | node tools/scratch/dr-phase.mjs
import { readFileSync } from 'node:fs';
const { runs } = JSON.parse(readFileSync(0, 'utf8').trim().split('\n').pop()), tot = {};
for (const r of runs) for (const [k, [n, s]] of Object.entries(r.ph ?? {})) { const t = (tot[k] ??= [0, 0]); t[0] += n; t[1] += s; }
const all = Object.values(tot).reduce((a, [n]) => a + n, 0);
for (const [k, [n, s]] of Object.entries(tot)) console.log(k.padEnd(8), 'share', (100 * n / all).toFixed(0) + '%', 'rms', Math.sqrt(s / n).toFixed(2), 'm');
