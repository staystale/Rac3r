// fd-job3.mjs - the PC's last ?wideline run, in one job: the hashes (a reference saved from the base
// commit 831e2fe0 in this run, then this commit compared), verify, the per-corner tables, the pole car,
// the page load, and the field suite at difficulty 4, off and on.
// node tools/scratch/fd-job3.mjs   (CHECK_PORT in the environment)
import { execFileSync } from 'node:child_process';
const run = (cmd, args, env = {}) => {
  try {
    return execFileSync(cmd, args, { env: { ...process.env, ...env }, maxBuffer: 1e9, shell: cmd === 'npm' }).toString();
  } catch (err) { return 'FAILED ' + String(err.stdout || '') + String(err.stderr || err).slice(0, 800); }
};
const lastLines = (text, count) => text.split('\n').filter(Boolean).slice(-count).join('\n');
const mine = run('git', ['rev-parse', 'HEAD']).trim();
const checkout = (sha) => run('git', ['-c', 'advice.detachedHead=false', 'checkout', '-q', '-f', sha]);
checkout('831e2fe0');
console.log('== reference at 831e2fe0\n' + lastLines(run('node', ['tools/worldhash.mjs', 'save']), 2)
  + '\n' + lastLines(run('node', ['tools/simhash.mjs', 'save']), 2));
checkout(mine);
console.log('== this commit ' + mine + ' (?wideline off)\n' + lastLines(run('node', ['tools/worldhash.mjs']), 2)
  + '\n' + lastLines(run('node', ['tools/simhash.mjs']), 3));
console.log('== simhash with ?wideline=1 (the AI runs differ; highway and crash runs should be SAME)\n'
  + run('node', ['tools/simhash.mjs'], { RAC3R_QUERY: '&wideline=1' }).split('\n').filter((l) => /SAME|DIFF|simhash|highway|crash|stage|knobhill-rx|error|Error/i.test(l)).join('\n'));
console.log('== verify\n' + lastLines(run('npm', ['run', '-s', 'verify']), 4));
console.log(run('node', ['tools/scratch/fd-final.mjs']));
console.log(run('node', ['tools/scratch/fd-proof.mjs'], { LAPS: '0', FIELD: '4', VARFILE: 'tools/scratch/fd-variants3.json' }));
process.exit(0);
