// streetclimbcheck.mjs - node test of ?streetclimb (src/story/streetclimb.ts): the street field's
// centre and reach never beyond the events', the ranks a field holds, the prize curve (smooth,
// rising, 720 to 87,500), and OFF = exactly as before: the street offers' hash equals the one of
// foreman/round300 (8d63f0ae8), and the events' money is the same ON and OFF.
// node tools/streetclimbcheck.mjs
import fs from 'node:fs'; import { spawnSync } from 'node:child_process'; import { pathToFileURL } from 'node:url';
const LIST = 'tools/scratch/_n36q10.txt', LIST_ON = 'tools/scratch/_n36q10c.txt';
const BASE_OFFERS = 'fa1f1183dcdb';   // _n36dump.mjs on foreman/round300 8d63f0ae8 with LIST
let failed = 0;
const check = (what, ok, detail = '') => {
  console.log((ok ? 'ok   ' : 'FAIL ') + what + (detail ? ' - ' + detail : ''));
  if (!ok) failed++;
};
const dump = (list) => spawnSync(process.execPath, ['tools/scratch/_n36dump.mjs', list],
  { encoding: 'utf8' }).stdout.trim().split(' ');
const off = dump(LIST), on = dump(LIST_ON);
check('OFF: the street offers are exactly those of foreman/round300', off[1] === BASE_OFFERS, off[1]);
check('ON changes the street offers', on[1] !== off[1]);
check('the events\' money is the same ON and OFF', on[3] === off[3], on[3] + ' ' + off[3]);

for (const kv of fs.readFileSync(LIST_ON, 'utf8').trim().split(/[&,]/)) {
  const [k, v] = kv.split('='); process.env[k.toUpperCase()] = v ?? '1';
}
globalThis.localStorage = { getItem: () => null, setItem() {} };
const im = (p) => import(pathToFileURL(process.cwd() + '/' + p).href);
const C = await im('src/story/streetclimb.ts'), F = await im('src/story/fieldblend.ts');
const R = await im('src/story/ranks.ts');
const REPS = [0, 5, 100, 250, 400, 534, 700, 800, 900, 1000, 1100, 1250, 1350, 1500];
let calm = true, within = true, ordered = true, rangeOk = true;
for (const rep of REPS) {
  const step = F.fieldStepAt(rep), range = C.streetRangeAt(rep, step);
  if (range.centre > (step.front + step.slowest * step.front) / 2 + 1e-9) calm = false;
  if (range.most > step.front + 1e-9) within = false;
  if (!(range.least <= range.centre + 1e-9 && range.centre <= range.most + 1e-9)) ordered = false;
  if (range.least < 0) rangeOk = false;
}
check('the centre is never above the events\' middle at the same rep', calm);
check('the best driver is never above the events\' front', within);
check('least <= centre <= most, nothing below the floor', ordered && rangeOk);

// the ranks a field holds (20 evenly spread drivers): from rep 400 up mostly the player's rank
// and the one under, a few of the one above
const mix = (rep) => {
  const { least, most } = C.streetRangeAt(rep, F.fieldStepAt(rep)), out = {};
  for (let i = 0; i < 100; i++) { const r = R.rankAt(least + (most - least) * i / 99); out[r] = (out[r] ?? 0) + 1; }
  return out;
};
const rank = (rep) => R.rankOf(rep), order = ['ROOKIE', 'AMATEUR', 'SEMI-PRO', 'PRO', 'VETERAN', 'EXPERT'];
for (const rep of [400, 534, 700, 900, 1100, 1350]) {
  const m = mix(rep), own = order.indexOf(rank(rep)), under = Math.max(0, own - 1);
  const mostly = (m[order[own]] ?? 0) + (m[order[under]] ?? 0), above = Object.keys(m)
    .filter((k) => order.indexOf(k) > own).reduce((sum, k) => sum + m[k], 0);
  check(`rep ${rep} (${rank(rep)}): mostly its rank and the one under, at most a few above`,
    mostly >= 70 && above <= 20, JSON.stringify(m));
}
const win = (rep) => C.streetWinAt(rep);
check('the prize starts at 720 and ends at 87,500', Math.round(win(5)) === 720 && Math.round(win(1350)) === 87500);
let rising = true, smooth = true, prev = 0, prevSlope = 0;
for (let rep = 5; rep < 1350; rep += 5) {
  const w = win(rep); if (w < prev) rising = false; prev = w;
  const slope = Math.log(win(rep + 5) / w); if (slope < prevSlope - 1e-9) smooth = false; prevSlope = slope;
}
check('the prize only rises, and its steps only ever grow in proportion (no kink)', rising && smooth);
check('the prize past rank EXPERT stays at the top', win(2000) === win(1350));
console.log(failed ? 'FAILED ' + failed : 'ALL OK');
process.exit(failed ? 1 : 0);
