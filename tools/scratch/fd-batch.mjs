// fd-batch.mjs - aidrivecheck lap times, ?wideline off and on, over levels (one level a process):
// node tools/scratch/fd-batch.mjs [levels,comma] [diffs,comma] [car] ; env FDX_WBRAKE etc pass through
import { execFile } from 'node:child_process';
const levels = (process.argv[2] || 'sillystone,thruston,brands-snatch,castle-cum,moanaco,shelsley-squalls,corsica,ouninpohja').split(',');
const diffs = process.argv[3] || '0,4', car = process.argv[4] || 'hatch-rwd';
const modes = (process.env.MODES || '0,1').split(',');
const jobs = []; for (const mode of modes) for (const lv of levels) jobs.push({ mode, lv });
const one = ({ mode, lv }) => new Promise((res) => execFile('node', ['--import', './tools/scratch/fd-preload.mjs', 'tools/aidrivecheck.mjs', lv, car, diffs],
  { maxBuffer: 1e7, env: { ...process.env, WIDELINE: mode[0], ...(mode.length > 1 ? { FDX_WBRAKE: mode.slice(2) } : {}) } }, (e, out) => res({ mode, lv, out: (out || String(e)).split('\n').filter((l) => /bench/.test(l)).join(' ') })));
const results = [], PAR = +(process.env.PAR || 3);
for (let i = 0; i < jobs.length; i += PAR) results.push(...await Promise.all(jobs.slice(i, i + PAR).map(one)));
for (const r of results) console.log(`wideline=${r.mode} ${r.lv.padEnd(17)} ${r.out}`);
process.exit(0);
