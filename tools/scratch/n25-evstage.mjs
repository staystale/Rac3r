// n25-evstage.mjs: solo times on a timed stage: each rival of an event (its car, levels, traits at the rep, season 0) and each stand-in (stock, top).
// node tools/scratch/n25-evstage.mjs EVENT LEVEL PCARID
import { execFile } from 'node:child_process';
import { EVENTS } from '../../src/story/events.ts';
import { dealSeedOf } from '../../src/story/eventrun.ts';
import { frontOf } from '../../src/story/frontrunners.ts';
import { startSlotByRep } from '../../src/story/gridplace.ts';
const [id, level, pcar] = process.argv.slice(2), ev = EVENTS.find((e) => e.id === id), N = ev.rivals + 1, seed = dealSeedOf(id, 0, 0);
const run = (env) => new Promise((res) => execFile('node', ['tools/scratch/n25-evrace.mjs', level, pcar, '2', String(N), String(seed), '1'], { maxBuffer: 1e7, env: { ...process.env, CAREERRAMP: '1', FRONTRUNNERS: '1', FRONT: '1', EVENT: id, SEASON: '0', ...env } },
  (e, o) => { const m = String(o).match(/JSON (.*)/); const t = m ? JSON.parse(m[1]).fin : null; res(t == null ? null : +t.toFixed(1)); }));
const jobs = [];
for (const rep of [20, 100]) for (let j = 0; j < ev.rivals; j++) jobs.push({ label: `rival ${j} rep ${rep}${frontOf(ev, 0, startSlotByRep('lower', rep, ev.rivals, seed)).slots.includes(j) ? ' FRONT' : ''}`, env: { SOLO: 'rival', J: String(j), REP: String(rep), PLAYER: 'decent' } });
for (const p of ['new', 'decent', 'quick']) for (const m of ['stock', 'top']) jobs.push({ label: `${p} ${m}`, env: { SOLO: m, REP: '20', PLAYER: p } });
const out = [];
for (let i = 0; i < jobs.length; i += 3) await Promise.all(jobs.slice(i, i + 3).map(async (j) => { out.push(j.label + ': ' + await run(j.env) + ' s'); }));
console.log(id, level, 'solo times (s), season 0'); console.log(out.sort().join('\n'));
