// jokercostall.mjs - jokercostfield.mjs over levels x difficulties x seeds, in parallel, then the table per level:
// mean / sd / n of the joker lap's extra seconds (the car's own normal laps in the same race as the reference) per difficulty,
// and the mean over the three. LEVELS=a,b  CAR=rally-4x4  DIFFS=1,2,3  SEEDS=1,...,8  PAR=4  LAPS=6  N=6
// node tools/jokercostall.mjs
import { execFile } from 'node:child_process';
const levels = (process.env.LEVELS || 'slidden-hill,knobhill,pembreezyrx').split(','), car = process.env.CAR || 'rally-4x4';
const diffs = (process.env.DIFFS || '1,2,3').split(','), seeds = (process.env.SEEDS || '1,2,3,4,5,6,7,8').split(',');
const jobs = []; for (const lv of levels) for (const d of diffs) for (const s of seeds) jobs.push([lv, d, s]);
const one = ([lv, d, s]) => new Promise((res) => execFile('node', ['--import', './tools/scratch/_seedrandom.mjs', 'tools/jokercostfield.mjs', lv, process.env.CAR_OF?.split(',').find((x) => x.startsWith(lv + ':'))?.split(':')[1] || car, d, process.env.N || '6', s, process.env.LAPS || '6'],
  { maxBuffer: 1e7, env: { ...process.env, RANDOM_SEED: s } }, (e, out) => { let r = null; try { r = JSON.parse(out.trim().split('\n').pop()); } catch { r = { lv, d: +d, seed: +s, err: String(e).slice(0, 200), rows: [] }; } res(r); }));
const outs = [], par = +(process.env.PAR || 4);
for (let i = 0; i < jobs.length; i += par) outs.push(...await Promise.all(jobs.slice(i, i + par).map(one)));
const stat = (a) => { const m = a.reduce((x, y) => x + y, 0) / (a.length || 1); const so = [...a].sort((x, y) => x - y); return { n: a.length, m, med: so.length ? so[Math.floor(so.length / 2)] : 0, sd: Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / (a.length || 1)) }; };
for (const lv of levels) {
  const per = {}, all = []; let errs = 0, skips = {};
  for (const o of outs.filter((x) => x.lv === lv)) { if (o.err) errs++; for (const r of o.rows) { if (r.skip) { skips[r.skip] = (skips[r.skip] || 0) + 1; continue; } (per[o.d] ||= []).push(r.cost); } }
  const line = diffs.map((d) => { const s = stat(per[d] || []); return `d${d} mean ${s.m.toFixed(2)} (median ${s.med.toFixed(2)}) sd ${s.sd.toFixed(2)} n ${s.n}`; }).join(' | ');
  const means = diffs.map((d) => stat(per[d] || []).m);
  console.log(`${lv.padEnd(16)} ${line} | mean of the 3 means ${(means.reduce((x, y) => x + y, 0) / means.length).toFixed(2)} s | runs failed ${errs} | skipped ${JSON.stringify(skips)}`);
}
if (process.env.RAW) console.log(JSON.stringify(outs));
