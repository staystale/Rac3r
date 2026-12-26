// n25-evsuite.mjs: runs n25-evfield.mjs over configs x 3 deal seeds, 3 at a time, prints a table of means.
// node tools/scratch/n25-evsuite.mjs EVENT "label=TUNE[;EVMIX]" ...   e.g.  mud-monday ramp100=ramp:100 full2=full
// env: DIFF (2), LAPS (3), CAR (pugoat-106), REPS (1: repeats per seed; the sim is not deterministic), LEVEL (grass-track), N (event rivals), EXTRA (env pairs "K=V,K=V")
import { execFile } from 'node:child_process';
import { EVENTS } from '../../src/story/events.ts';
import { dealSeedOf } from '../../src/story/eventrun.ts';
const [id, ...cfgs] = process.argv.slice(2);
const ev = EVENTS.find((e) => e.id === id), N = process.env.N || ev.rivals, LEVEL = process.env.LEVEL || ev.venues[0];
const seeds = [0, 1, 2].map((s) => dealSeedOf(id, s, 0)), reps = +(process.env.REPS || 1);
const extra = Object.fromEntries((process.env.EXTRA || '').split(',').filter(Boolean).map((p) => p.split('=')));
const jobs = [];
for (const c of cfgs) { const [label, spec] = [c.split('=')[0], c.slice(c.indexOf('=') + 1)]; const [t1, mix] = spec.split('@'), [tune, dd] = t1.split('#'); for (const s of seeds) for (let r = 0; r < reps; r++) jobs.push({ label, tune, mix, s, dd }); }
const out = {};
const run = (j) => new Promise((res) => execFile('node', ['tools/scratch/n25-evfield.mjs', LEVEL, process.env.CAR || 'pugoat-106', j.dd || process.env.DIFF || '2', N, String(j.s), process.env.LAPS || '3'],
  { maxBuffer: 1e7, env: { ...process.env, CAREERRAMP: '1', TUNE: j.tune, ...(j.mix ? { EVMIX: j.mix } : {}), ...extra } }, (e, o) => { const m = String(o).match(/JSON (.*)/); if (m) (out[j.label] ||= []).push(JSON.parse(m[1])); else console.error('FAIL', j.label, j.s, String(e).slice(0, 200)); res(); }));
for (let i = 0; i < jobs.length; i += 3) await Promise.all(jobs.slice(i, i + 3).map(run));
const mean = (a, k) => a.reduce((x, r) => x + r[k], 0) / a.length, f = (v, d = 2) => v.toFixed(d);
console.log(`${id} on ${LEVEL} diff ${process.env.DIFF || 2} ${N} cars, ${seeds.length} seeds x ${reps}`);
console.log('config'.padEnd(14) + 'best lap  med-best  med lap  passes  contacts/car  off share  incidents  resets  nose-tail  side');
for (const l of Object.keys(out)) { const a = out[l]; console.log(l.padEnd(14) + [f(mean(a, 'best')), f(mean(a, 'bestMed')), f(mean(a, 'medLap')), f(mean(a, 'passes'), 1), f(mean(a, 'contactPerCar'), 1), f(mean(a, 'offShare') * 100, 1) + '%', f(mean(a, 'incidents'), 1), f(mean(a, 'resets'), 1), f(mean(a, 'noseTail'), 0), f(mean(a, 'side'), 0)].map((x) => x.padEnd(10)).join('')); }
