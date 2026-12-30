// n61-round.mjs - one round of flights, switch off then on (farm, desert, snow), and their readings.
// node tools/scratch/n61-round.mjs dir   env: SIDES=0,1 and all of n61-flyrec.mjs (TRACE, CPU, SHOTS)
import { spawnSync } from 'node:child_process';

const dir = process.argv[2], sides = (process.env.SIDES || '0,1').split(',');
const run = (file, args, env) => spawnSync(process.execPath, [`tools/scratch/${file}`, ...args],
  { stdio: 'inherit', env: { ...process.env, OUTDIR: dir, ...env } });
for (const ON of sides) {
  run('n61-flyrec.mjs', [], { ON, LEVELS: 'thruston,yasmarina' });
  run('n61-flyrec.mjs', [], { ON, LEVELS: 'dongington', AS_SNOW: '1' });
}
run(process.env.SHOTS === '1' ? 'n61-flypics.mjs' : 'n61-flyread.mjs', [dir], {});
if (process.env.TRACE === '1') {
  for (const ON of sides) for (const level of ['thruston', 'yasmarina', 'dongington']) {
    console.log(`\n#### CPU ${ON === '1' ? 'on' : 'off'} ${level}`);
    run('n61-flytrace.mjs', [`${dir}/${ON === '1' ? 'on' : 'off'}-${level}-caravan-r0.trace.json`,
      '25', '6'], {});
  }
}
