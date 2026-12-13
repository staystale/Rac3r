// _jokeridx.mjs - ?jokeridx: Pembreezy RX races (aifieldcheck, 6 cars, 3 laps) over seeds; counts the runs that threw.
// SEEDS=41,...,64 DIFF=2 PAR=4 [JOKERIDX=1] node tools/scratch/_jokeridx.mjs
import { execFile } from 'node:child_process';
const seeds = (process.env.SEEDS || '41,42').split(','), par = +(process.env.PAR || 4), lv = process.env.LV || 'pembreezyrx';
const one = (s) => new Promise((res) => execFile('node', ['--import', './tools/scratch/_seedrandom.mjs', 'tools/scratch/_aifieldrally.mjs', lv, 'rally-4x4', process.env.DIFF || '2', '6', s, process.env.LAPS || '3'],
  { maxBuffer: 1e7, env: { ...process.env, RANDOM_SEED: s } }, (e, out, err) => res({ s, ok: /INCIDENTS/.test(out || ''), msg: (err || String(e || '')).split('\n').find((l) => /Error/.test(l)) || '' })));
const outs = [];
for (let i = 0; i < seeds.length; i += par) outs.push(...await Promise.all(seeds.slice(i, i + par).map(one)));
const bad = outs.filter((o) => !o.ok);
console.log(`JOKERIDX=${process.env.JOKERIDX || 0} AIREWORK=${process.env.AIREWORK || 0} races ${outs.length} threw ${bad.length}`);
for (const b of bad) console.log(' seed', b.s, b.msg.slice(0, 160));
