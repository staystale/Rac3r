// n61-round.mjs - rounds of flights over farm, desert and snow, the switch off then on for each (so
// both sides meet the same load from the machine's other jobs), and their readings.
// node tools/scratch/n61-round.mjs dir   env: SIDES=0,1 ROUNDS=1 TRACKS=thruston,yasmarina,dongington
//   and all of n61-flyrec.mjs (TRACE, CPU, SHOTS)
import { spawnSync } from 'node:child_process';

const dir = process.argv[2], sides = (process.env.SIDES || '0,1').split(',');
const run = (file, args, env) => spawnSync(process.execPath, [`tools/scratch/${file}`, ...args],
  { stdio: 'inherit', env: { ...process.env, OUTDIR: dir, ...env } });
const tracks = (process.env.TRACKS || 'thruston,yasmarina,dongington').split(',');
for (let round = 0; round < Number(process.env.ROUNDS || 1); round++) {
  for (const LEVELS of tracks) for (const ON of sides) {
    run('n61-flyrec.mjs', [], { ON, LEVELS, FIRST_RUN: String(round),
      ...(LEVELS === 'dongington' ? { AS_SNOW: '1' } : {}) });
  }
}
run(process.env.SHOTS === '1' ? 'n61-flypics.mjs' : 'n61-flyread.mjs', [dir], {});
if (process.env.TRACE === '1') {
  for (const ON of sides) for (const level of tracks) {
    console.log(`\n#### CPU ${ON === '1' ? 'on' : 'off'} ${level}`);
    run('n61-flytrace.mjs', [`${dir}/${ON === '1' ? 'on' : 'off'}-${level}-caravan${process.env.CPU ? `-x${process.env.CPU}` : ''}-r0.trace.json`,
      '25', '6'], {});
  }
}
