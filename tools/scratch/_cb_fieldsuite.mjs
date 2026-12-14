// _cb_fieldsuite.mjs (scratch, worker CB): the BTCC and GT3 series races, 3 laps, 6 seeds, builds in the
// field, switch off then on (RACEGRIP=1 is set for the 'on' children). node tools/scratch/_cb_fieldsuite.mjs <out>
import { execFile } from 'node:child_process';
import { writeFileSync } from 'node:fs';
const SERIES = {
  gt3: [{ id: 'porch-gt3r', kind: 'P' }, { id: 'bmv-m4gt3', kind: 'P' }, { id: 'nissun-gtarr', kind: 'B', tyre: 'gt3-slick' },
    { id: 'lambo-awd', kind: 'B', tyre: 'gt3-slick' }, { id: 'aston-vantage', kind: 'B', tyre: 'gt3-slick' }],
  btcc: [{ id: 'civvic-btcc', kind: 'P' }, { id: 'toyoter-corolla', kind: 'P' }, { id: 'ashtray-j', kind: 'B', tyre: 'btcc-slick' },
    { id: 'hiyundai-i30n', kind: 'B', tyre: 'btcc-slick' }],
};
const jobs = [];
for (const on of [false, true]) for (const [name, field] of Object.entries(SERIES)) for (const seed of [1, 2, 3, 4, 5, 6]) {
  jobs.push({ on, name, seed, field: field.map((x) => (on || !x.tyre ? x : { ...x, tyre: undefined })) });
}
const run = (j) => new Promise((res) => execFile(process.execPath, ['tools/scratch/_cb_field.mjs', 'thruston', '3', String(j.seed), '3'],
  { env: { ...process.env, FIELD: JSON.stringify(j.field), ...(j.on ? { RACEGRIP: '1' } : { RACEGRIP: '' }) }, maxBuffer: 1e7 },
  (e, out) => res({ ...j, line: (out || String(e)).split('\n').filter((l) => l.startsWith('{')).pop() })));
const results = [];
for (let i = 0; i < jobs.length; i += 4) results.push(...await Promise.all(jobs.slice(i, i + 4).map(run)));
writeFileSync(process.argv[2], results.map((r) => `${r.on ? 'ON ' : 'OFF'} ${r.name} ${r.line}`).join('\n') + '\nfinished\n');
