// fd-final.mjs - the PC's last run for ?wideline: the per-corner tables (off and on, hatch-rwd d4) on
// the eight levels, the Sillystone pole car's first brake (off and on, 3 seeds), the page load check.
// node tools/scratch/fd-final.mjs   (CHECK_PORT in the environment for the browser runs)
import { execFileSync } from 'node:child_process';
const levels = (process.env.LEVELS || 'sillystone,thruston,brands-snatch,castle-cum,moanaco,shelsley-squalls,corsica,ouninpohja').split(',');
const run = (args, env = {}) => {
  try {
    return execFileSync('node', args, { env: { ...process.env, ...env }, maxBuffer: 1e8 }).toString()
      .split('\n').filter((l) => !/^venue/.test(l)).join('\n');
  } catch (err) { return 'FAILED ' + String(err.stdout || err).slice(0, 600); }
};
for (const level of levels) for (const mode of ['0', '1']) {
  console.log(run(['tools/scratch/fd-corners.mjs', level, 'hatch-rwd', '4'], { WIDELINE: mode }));
}
for (const query of ['', '&wideline=1']) {
  const out = run(['tools/scratch/fd-polebrake.mjs'], { SEEDS: '1,2,3', RAC3R_QUERY: query });
  console.log(`== pole car, query [${query}]\n` + out.split('\n').filter((l) => /FIRST|seed \d|ERR|FAILED/.test(l)).join('\n'));
}
console.log(run(['tools/scratch/_fmload.mjs', '', '&wideline=1']));
process.exit(0);
