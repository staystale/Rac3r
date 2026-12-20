// fg-sweep.mjs - runs fg-load.mjs over the starts and sizes, OFF then ON (?loadall) of each start
// back to back (the PC's load drifts: a pair is read together), REPS times, one process each, and
// appends each JSON line to OUT (default fg-sweep.jsonl). EXTRA= query added to every run.
// STARTS=sweaty-lamb,spa SIZES=844x390 REPS=3 MODES=off,on TWICE=1 CPU=4  node tools/scratch/fg-sweep.mjs
import { spawnSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';

const env = process.env;
const starts = (env.STARTS || 'sillystone,spa,sweaty-lamb,dakar-1,spikes-peak,highway,testcentre')
  .split(',');
const sizes = (env.SIZES || '844x390,390x844').split(',');
const modes = (env.MODES || 'off,on').split(',');
const out = env.OUT || 'fg-sweep.jsonl';
const extra = env.EXTRA || '';
for (let rep = 1; rep <= +(env.REPS || 1); rep++) {
  for (const level of starts) for (const size of sizes) for (const mode of modes) {
    const [width, height] = size.split('x');
    const query = ['tracks=1', 'linevary=1', ...(mode === 'on' ? ['loadall=1'] : []),
      ...extra.split(',').filter(Boolean)].join(',');
    const run = spawnSync(process.execPath, ['tools/scratch/fg-load.mjs'], { encoding: 'utf8',
      timeout: 600000, env: { ...env, LEVEL: level, W: width, H: height, QUERY: query } });
    const line = (run.stdout || '').trim().split('\n').filter((row) => row.startsWith('{')).pop();
    const row = line ? JSON.parse(line) : { level, size, failed: String(run.stderr).slice(-300) };
    appendFileSync(out, JSON.stringify({ rep, mode, twice: !!env.TWICE, ...row }) + '\n');
  }
}
process.exit(0);
