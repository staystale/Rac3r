// _ovalab.mjs - _ovaldodge.mjs with an old commit's obstacle rule, then with this checkout's.
// node tools/scratch/_ovalab.mjs OLDSHA "seeds" "level cars diff laps" ["level ..." ...] (LINK=1: the link's switches; FILE= the source swapped, by default the obstacle rule)
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
const [old, seeds, ...runs] = process.argv.slice(2), file = process.env.FILE || 'src/ai/driverObstacle.ts', now = readFileSync(file);
const before = execFileSync('git', ['show', old + ':' + file]);
try { for (const run of runs) for (const [name, code] of [['BEFORE', before], ['AFTER', now]]) {
  writeFileSync(file, code); console.log('== ' + name + ' ' + run); const [lv, cars, diff, laps] = run.split(' ');
  for (const seed of seeds.split(' ')) { const out = spawnSync(process.execPath, ['tools/scratch/_ovaldodge.mjs', lv, cars, diff, seed, laps], { encoding: 'utf8', env: { ...process.env, SHORT: '1' } }); console.log((out.stdout + out.stderr.slice(0, 600)).trimEnd()); }
} } finally { writeFileSync(file, now); }
