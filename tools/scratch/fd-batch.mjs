// fd-batch.mjs - aidrivecheck lap times per VARIANT over levels (one level a process):
// node tools/scratch/fd-batch.mjs [levels,comma] [diffs,comma] [car]
// VARIANTS='[{"name":"off","env":{"WIDELINE":"0"}},{"name":"on","env":{"WIDELINE":"1","FDX_WBRAKE":"0.08"}}]'
// (FDX_NAME=value sets the AI debug value __NAME through tools/scratch/fd-preload.mjs); PAR processes at once
import { execFile } from 'node:child_process';
import { readFileSync } from 'node:fs';
const levels = (process.argv[2] || 'sillystone,thruston,brands-snatch,castle-cum,moanaco,shelsley-squalls,corsica,ouninpohja').split(',');
const diffs = process.argv[3] || '0,4', car = process.argv[4] || 'hatch-rwd';
const variants = JSON.parse(process.env.VARIANTS || (process.env.VARFILE ? readFileSync(process.env.VARFILE, 'utf8') : '[{"name":"off","env":{"WIDELINE":"0"}},{"name":"on","env":{"WIDELINE":"1"}}]'));
const jobs = []; for (const variant of variants) for (const lv of levels) jobs.push({ variant, lv });
const one = ({ variant, lv }) => new Promise((res) => execFile('node', ['--import', './tools/scratch/fd-preload.mjs', 'tools/aidrivecheck.mjs', lv, car, diffs],
  { maxBuffer: 1e7, env: { ...process.env, ...variant.env } }, (e, out) => res({ name: variant.name, lv, out: (out || String(e)).split('\n').filter((l) => /bench/.test(l)).join(' ') })));
const results = [], PAR = +(process.env.PAR || 3);
for (let i = 0; i < jobs.length; i += PAR) results.push(...await Promise.all(jobs.slice(i, i + PAR).map(one)));
for (const r of results) console.log(`${r.name.padEnd(10)} ${r.lv.padEnd(17)} ${r.out}`);
process.exit(0);
