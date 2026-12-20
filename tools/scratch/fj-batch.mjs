// fj-batch.mjs - runs fj-gates.mjs for a list of levels and difficulties, one process each, and prints
// the FJRESULT / FJTRAIL lines.   LEVELS=dakar-1,dakar-4 DIFFS=0,4 SEEDS=1,2 QUERY="&gateblind=1" node tools/scratch/fj-batch.mjs
import { spawnSync } from 'node:child_process';
const levels = (process.env.LEVELS || 'dakar-1,dakar-4,dakar-6').split(','), diffs = (process.env.DIFFS || '0,4').split(',');
for (const level of levels) for (const diff of diffs) {
  const run = spawnSync(process.execPath, ['tools/scratch/fj-gates.mjs'], { env: { ...process.env, LEVEL: level, DIFF: diff, AI: process.env.AI || '15' }, encoding: 'utf8', maxBuffer: 1 << 28 });
  const lines = (run.stdout || '').split('\n').filter((text) => text.startsWith('FJ'));
  console.log(lines.length ? lines.join('\n') : `FJFAILED ${level} d${diff} ${(run.stderr || '').slice(0, 300)}`);
}
process.exit(0);
