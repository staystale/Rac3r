// es-batch.mjs - runs es-linevary.mjs for one level: d0 and d4, ?linevary off and on, one after the other.
//   node tools/scratch/es-batch.mjs <level> <ai> [laps]   (prints each ESRESULT line)
import { spawnSync } from 'node:child_process';
const [level, ai, laps = '2'] = process.argv.slice(2);
const dakar = level.startsWith('dakar') ? '&dakar=1' : '';
for (const diff of (process.env.DIFFS || '0,4').split(',')) for (const on of (process.env.ONLY === 'on' ? [true] : [false, true])) {
  const env = { ...process.env, LEVEL: level, AI: ai, DIFF: diff, SEEDS: process.env.SEEDS || '1', LAPS: laps,
    QUERY: dakar + (on ? '&linevary=1' : ''), FRAMES: '40000' };
  const run = spawnSync(process.execPath, ['tools/scratch/es-linevary.mjs'], { env, encoding: 'utf8' });
  const line = (run.stdout || '').split('\n').find((text) => text.startsWith('ESRESULT')) || 'ESRESULT FAILED ' + (run.stderr || '').slice(0, 300);
  console.log(`${level} d${diff} ${on ? 'ON ' : 'OFF'} ${line}`);
}
process.exit(0);
