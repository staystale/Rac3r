// fd-job7.mjs - the checks at the final commit: hashes (reference from 831e2fe0 in this run), verify,
// simhash with ?wideline=1 (the highway runs should now be SAME), the page load
import { spawnSync } from 'node:child_process';
const run = (cmd, args, env = {}) => { const o = spawnSync(cmd, args, { env: { ...process.env, ...env }, maxBuffer: 1e9, encoding: 'utf8', shell: cmd === 'npm' }); return (o.stdout || '') + (o.status ? ' FAILED ' + String(o.stderr).slice(0, 500) : ''); };
const last = (text, count) => text.split('\n').filter((l) => l && !/^venue/.test(l)).slice(-count).join('\n');
const mine = run('git', ['rev-parse', 'HEAD']).trim();
const checkout = (sha) => run('git', ['-c', 'advice.detachedHead=false', 'checkout', '-q', '-f', sha]);
checkout('831e2fe0');
run('node', ['tools/worldhash.mjs', 'save']); run('node', ['tools/simhash.mjs', 'save']);
checkout(mine);
console.log('== off, commit ' + mine + '\n' + last(run('node', ['tools/worldhash.mjs']), 2) + '\n' + last(run('node', ['tools/simhash.mjs']), 2));
console.log('== simhash ?wideline=1\n' + run('node', ['tools/simhash.mjs'], { RAC3R_QUERY: '&wideline=1' }).split('\n').filter((l) => /SAME|DIFF|simhash/.test(l)).join('\n'));
console.log('== verify\n' + last(run('npm', ['run', '-s', 'verify']), 3));
console.log(last(run('node', ['tools/scratch/_fmload.mjs', '', '&wideline=1']), 4));
process.exit(0);
