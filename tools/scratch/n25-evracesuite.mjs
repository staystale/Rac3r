// n25-evracesuite.mjs: stand-in player races, cells x 3 seasons x REPEATS, CONC at a time; prints a table.
// node tools/scratch/n25-evracesuite.mjs EVENT LEVEL LAPS cell...   cell = label:FRONT:PLAYER:PCAR:REP:DIFF[:NEXT[:MIX2]]  (NEXT empty or 1; MIX2 1 = ?rivalmix2; FRONT 1|0, PLAYER new|decent|quick, PCAR stock|top)
// env: REPEATS (3), CONC (4), PCARID (pugoat-106)
import { execFile } from 'node:child_process';
import { EVENTS } from '../../src/story/events.ts';
import { dealSeedOf } from '../../src/story/eventrun.ts';
const [id, level, laps, ...cells] = process.argv.slice(2);
const ev = EVENTS.find((e) => e.id === id), N = ev.rivals + 1, REPEATS = +(process.env.REPEATS || 3), CONC = +(process.env.CONC || 4);
const jobs = [], out = {};
for (const c of cells) { const [label, front, player, pcar, rep, diff, next, mix2] = c.split(':'); for (let s = 0; s < 3; s++) for (let r = 0; r < REPEATS; r++) jobs.push({ label, front, player, pcar, rep, diff, s, next, mix2 }); }
const run = (j) => new Promise((res) => execFile('node', ['tools/scratch/n25-evrace.mjs', level, process.env.PCARID || 'pugoat-106', j.diff, String(N), String(dealSeedOf(id, j.s, 0)), laps],
  { maxBuffer: 1e7, env: { ...process.env, CAREERRAMP: '1', FRONTRUNNERS: j.front, ...(j.mix2 === '1' ? { RIVALMIX2: '1' } : {}), EVENT: id, REP: j.rep, SEASON: String(j.s), FRONT: j.front, PLAYER: j.player, PCAR: j.pcar, ...(j.next ? { FRONTNEXT: '1' } : {}) } },
  (e, o) => { const m = String(o).match(/JSON (.*)/); if (m) (out[j.label] ||= []).push(JSON.parse(m[1])); else console.error('FAIL', j.label, String(e).slice(0, 150)); res(); }));
for (let i = 0; i < jobs.length; i += CONC) await Promise.all(jobs.slice(i, i + CONC).map(run));
const mean = (a, k) => { const v = a.map((r) => r[k]).filter((x) => x != null); return v.length ? v.reduce((x, y) => x + y, 0) / v.length : NaN; };
const med = (a, k) => { const v = a.map((r) => r[k]).filter((x) => x != null).sort((x, y) => x - y); return v.length ? v[Math.floor(v.length / 2)] : NaN; };
console.log(`${id} on ${level}, ${laps} laps, ${N} cars, ${3 * REPEATS} races a cell`);
console.log('cell'.padEnd(22) + 'n   avg place  wins  top3  prize  player lap  front lap  rest lap  passes  contacts/car  incidents  plr-touch  plr-big  spread');
for (const [l, a] of Object.entries(out)) console.log(l.padEnd(22) + [a.length, mean(a, 'place').toFixed(1), a.filter((r) => r.place === 1).length, a.filter((r) => r.place <= 3).length, mean(a, 'prize').toFixed(0), med(a, 'pLap').toFixed(1), med(a, 'frontLap').toFixed(1), med(a, 'restLap').toFixed(1), mean(a, 'passes').toFixed(0), mean(a, 'contactPerCar').toFixed(0), mean(a, 'incidents').toFixed(1), mean(a, 'playerTouch').toFixed(1), mean(a, 'playerBig').toFixed(1), med(a, 'spread').toFixed(1)].map((x) => String(x).padEnd(12)).join(''));
