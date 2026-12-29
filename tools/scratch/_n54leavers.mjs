// _n54leavers.mjs <level> <files...> - the cars that leave the road in the opening (aifieldcheck TRACE=1 TRACEFULL=1 output): at the moment
// of leaving, was the car on the INSIDE or the OUTSIDE of the racing line (by the bend's turn there), how far off it (m), and was its speed over
// the plan (which already holds the cut for being inside the line)
import fs from 'node:fs';
import { L, prepLevel } from './_n37lib.mjs';
import { racingLine } from '../../src/ai/line.ts';
const [level, ...files] = process.argv.slice(2);
prepLevel(level);
const line = racingLine(L.LEVEL), rows = [];
for (const file of files) for (const text of fs.readFileSync(file, 'utf8').split('\n')) {
  if (!text.startsWith('TRACE OFF ')) continue;
  const one = JSON.parse(text.slice(10));
  if (!one.full || !one.full.length) continue;
  const last = one.full[one.full.length - 1], at = Math.round((one.prog % L.LEVEL.subtrack.totalDist) / line.sp) % line.n;
  if (!(at >= 0)) continue;
  // the bend's turn a little ahead (the car is about to enter it)
  let turn = 0; for (let k = 0; k < 12; k++) turn += line.pts[(at + k) % line.n].turn;
  const side = last.road - last.lineOff;   // + = left of the line
  const inside = Math.sign(side) === Math.sign(turn) && turn !== 0;
  rows.push({ prog: one.prog, cause: one.cause, inside, off: Math.abs(side), over: one.tooFast, v: last.v, plan: last.vPlan, line: last.line });
}
const c1c2 = rows.filter((r) => r.prog >= 336 && r.prog <= 642);
const part = (list, name) => { if (!list.length) return; const m = (k) => (list.reduce((a, r) => a + (Number.isFinite(r[k]) ? r[k] : 0), 0) / list.length).toFixed(1);
  console.log(name.padEnd(28), 'n', String(list.length).padStart(3), '| mean m off the line', m('off'), '| mean v-plan m/s', m('over'), '| over plan by 2+ m/s:', list.filter((r) => r.over > 2).length); };
console.log('leavers in', files.length, 'races: all', rows.length, ', 336-642 m', c1c2.length);
part(c1c2.filter((r) => r.inside), 'INSIDE the line'); part(c1c2.filter((r) => !r.inside), 'OUTSIDE the line');
part(c1c2.filter((r) => r.off >= 3 && r.inside), 'inside, 3 m+ off'); part(c1c2.filter((r) => r.off >= 3 && !r.inside), 'outside, 3 m+ off');
part(c1c2.filter((r) => r.off < 3), 'under 3 m off the line');
