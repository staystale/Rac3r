// dv-attr.mjs - which switch moves which simhash run: runs tools/simhash.mjs once per configuration
// given (a RAC3R_QUERY each, e.g. "ghostdodge=1"; "" = none), printing each one's run lines, and
// worldhash with the same switches as NAME=1. node tools/scratch/dv-attr.mjs "ghostdodge=1" "conekerb=1"
import { spawnSync } from 'node:child_process';
for (const query of process.argv.slice(2)) {
  const env = { ...process.env, RAC3R_QUERY: query };
  for (const pair of query.split('&')) if (pair) env[pair.split('=')[0].toUpperCase()] = '1';
  for (const tool of ['worldhash', 'simhash']) {
    console.log(`=== [${query}] ${tool}`);
    const out = spawnSync('node', [`tools/${tool}.mjs`], { env, encoding: 'utf8', maxBuffer: 1 << 26 });
    console.log((out.stdout || '').split('\n').filter((line) => /^(\S+ {2}[0-9a-f]{16}|worldhash:|simhash:)/.test(line)).join('\n'));
  }
}
