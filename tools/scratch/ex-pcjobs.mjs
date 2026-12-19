// ex-pcjobs.mjs - the PC jobs of ?axlegrip: node tools/scratch/ex-pcjobs.mjs hash BASE | laps | ai | cost BASE
import { execFileSync, execFile } from 'node:child_process';
import { copyFileSync } from 'node:fs';
const [mode, base] = process.argv.slice(2);
const run = (args, env = {}) => new Promise((res) => execFile('node', args,
  { maxBuffer: 1e8, env: { ...process.env, ...env } }, (e, out, err) => res(out + (e ? '\nERR ' + err.slice(0, 500) : ''))));
const git = (...a) => execFileSync('git', a, { encoding: 'utf8' }).trim();
if (mode === 'hash') {
  const mine = git('rev-parse', 'HEAD');
  git('checkout', '-q', base);
  console.log('BASE', base);
  console.log((await run(['tools/worldhash.mjs', 'save'])).split('\n').slice(-3).join('\n'));
  console.log((await run(['tools/simhash.mjs', 'save'])).split('\n').slice(-4).join('\n'));
  git('checkout', '-q', mine);
  console.log('MINE', mine);
  console.log((await run(['tools/worldhash.mjs'])).split('\n').slice(-3).join('\n'));
  console.log((await run(['tools/simhash.mjs'])).split('\n').slice(-4).join('\n'));
  console.log('ON (axlegrip=1), worldhash:');
  console.log((await run(['tools/worldhash.mjs'], { AXLEGRIP: '1' })).split('\n').slice(-3).join('\n'));
} else if (mode === 'laps') {
  const args = ['tools/aidrivecheck.mjs', 'shelsley-squalls,ouninpohja,thruston,castle-cum', 'hatch-fwd,hatch-rwd,rally-4x4', '0,2,4'];
  const [off, on] = await Promise.all([run(args), run(args, { AXLEGRIP: '1' })]);
  console.log('=== OFF ===\n' + off + '\n=== ON ===\n' + on);
} else if (mode === 'ai') {
  for (const [d, car] of [['0', 'hatch-rwd'], ['4', 'hatch-rwd'], ['0', 'hatch-fwd'], ['4', 'hatch-fwd']]) {
    for (const on of [false, true]) {
      const out = await run(['tools/aifieldsuite.mjs', d, car, '3'], on ? { AXLEGRIP: '1' } : {});
      console.log(`--- ${car} diff ${d} ${on ? 'ON' : 'OFF'}\n` + out.split('\n').filter((l) => /^(TOTAL|INCIDENTS)/.test(l)).join('\n'));
    }
  }
} else if (mode === 'cost') {
  const mine = git('rev-parse', 'HEAD');
  copyFileSync('tools/scratch/ex-cost.mjs', 'tools/scratch/ex-costu.mjs');   // untracked: survives the checkout of the base
  const cases = [['thruston', 'hatch-fwd'], ['ouninpohja', 'rally-4x4']];
  const go = async (label, env) => { for (const [l, c] of cases) console.log(label, (await run(['tools/scratch/ex-costu.mjs', l, c, '60', '5'], env)).trim()); };
  git('checkout', '-q', base); await go('BASE   ', {});
  git('checkout', '-q', mine); await go('MINE-OFF', {}); await go('MINE-ON ', { AXLEGRIP: '1' });
  git('checkout', '-q', base); await go('BASE   ', {});
  git('checkout', '-q', mine); await go('MINE-OFF', {}); await go('MINE-ON ', { AXLEGRIP: '1' });
}
process.exit(0);
