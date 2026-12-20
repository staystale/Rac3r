// fl-profall.mjs - the CPU profile (tools/profile.mjs, RACE=1, 5 AI, CPU x4) of each level in turn, each summarised by
// tools/scratch/fl-profsum.mjs. node tools/scratch/fl-profall.mjs id[@WxH],id,...   env SECONDS (15)
import { spawnSync } from 'node:child_process';

for (const spec of process.argv[2].split(',')) {
  const [id, view = '844x390'] = spec.split('@');
  const file = `prof-${id}-${view}.json`;
  const env = { ...process.env, RACE: '1', SECONDS: process.env.SECONDS || '15', VIEW: view, PROFILE_OUT: file, HW_DRIVE: id === 'highway' ? '1' : '' };
  const run = spawnSync(process.execPath, ['tools/profile.mjs', id, '&ai=5'], { env, encoding: 'utf8', timeout: 240000 });
  console.log(`\n===== ${id} ${view} (profile exit ${run.status}) =====`);
  if (run.status !== 0) { console.log((run.stdout + run.stderr).slice(-400)); continue; }
  const sum = spawnSync(process.execPath, ['tools/scratch/fl-profsum.mjs', file, '16'], { encoding: 'utf8' });
  console.log(sum.stdout + sum.stderr);
}
process.exit(0);
