// fg-sweep.mjs - runs fg-load.mjs over the starts and both sizes, one process each, and writes
// each JSON line to OUT (default fg-sweep.jsonl). EXTRA= query added to every start (e.g. loadall=1).
// STARTS=sweaty-lamb,spa SIZES=844x390 CPU=4  node tools/scratch/fg-sweep.mjs
import { spawnSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';

const env = process.env;
const starts = (env.STARTS || 'sillystone,spa,sweaty-lamb,dakar-1,spikes-peak,highway,testcentre')
  .split(',');
const sizes = (env.SIZES || '844x390,390x844').split(',');
const out = env.OUT || 'fg-sweep.jsonl';
const extra = env.EXTRA || '';
for (const level of starts) for (const size of sizes) {
  const [width, height] = size.split('x');
  const query = ['tracks=1', 'linevary=1', ...extra.split(',').filter(Boolean)].join(',');
  const run = spawnSync(process.execPath, ['tools/scratch/fg-load.mjs'], { encoding: 'utf8',
    timeout: 400000, env: { ...env, LEVEL: level, W: width, H: height, QUERY: query } });
  const line = (run.stdout || '').trim().split('\n').filter((row) => row.startsWith('{')).pop();
  appendFileSync(out, (line || JSON.stringify({ level, size, failed: String(run.stderr).slice(-300) }))
    + '\n');
}
process.exit(0);
