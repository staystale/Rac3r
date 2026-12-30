// _n54alone-read.mjs <files...> - the cars that crash on their own (spin, off the road well past the edge, put-back; nobody within 10 m) after the opening:
// by rank, on the quick line or not, entry speed over plan, tyre temperature, damage; against the ones that crash with a car near
import fs from 'node:fs';
const rankOf = (skill) => (skill >= 0.9 ? 'EXPERT' : skill >= 0.8 ? 'VETERAN' : skill >= 0.65 ? 'PRO' : 'LOWER');
const ev = []; let races = 0;
for (const file of process.argv.slice(2)) for (const row of fs.readFileSync(file, 'utf8').split('\n')) {
  if (!row.startsWith('{')) continue;
  let r; try { r = JSON.parse(row); } catch { continue; }
  races++;
  const c3 = (r.corners && (r.corners[2] || r.corners[r.corners.length - 1]).end) || 0;
  for (const e of r.evt) if (e.kind !== 'hit' && (e.lap >= 1 || (e.lap === 0 && e.dist > c3 + 50))) ev.push({ ...e, rank: rankOf(e.skill) });
}
const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN), f = (x, d = 1) => (Number.isFinite(x) ? x.toFixed(d) : '-');
const alone = ev.filter((e) => e.near > 10), withCar = ev.filter((e) => e.near <= 10);
console.log(`${races} races: after the opening ${f(ev.length / races)} incidents a race (spins, off the road well, put-backs); ${f(alone.length / races)} with nobody within 10 m (${f(100 * alone.length / ev.length, 0)} %)`);
const part = (name, list) => console.log(`  ${name.padEnd(22)} n ${String(list.length).padStart(4)} | over plan ${f(mean(list.map((e) => e.over)))} m/s (${f(100 * list.filter((e) => e.over > 2).length / Math.max(1, list.length), 0)} % over 2) | tyre ${f(mean(list.map((e) => e.tyre)), 0)} C (${f(100 * list.filter((e) => e.tyre < 60).length / Math.max(1, list.length), 0)} % under 60) | damage ${f(mean(list.map((e) => e.dmg)), 0)} | on the quick line ${f(100 * list.filter((e) => e.qw > 0.5).length / Math.max(1, list.length), 0)} %`);
part('alone, all', alone); part('with a car near', withCar);
for (const rank of ['EXPERT', 'VETERAN', 'PRO', 'LOWER']) part('alone, ' + rank, alone.filter((e) => e.rank === rank));
part('alone, quick line', alone.filter((e) => e.qw > 0.5)); part('alone, pack line', alone.filter((e) => e.qw <= 0.5));
const byKind = {}; for (const e of alone) byKind[e.kind] = (byKind[e.kind] || 0) + 1;
console.log('  alone by kind a race:', Object.entries(byKind).map(([k, v]) => `${k} ${f(v / races)}`).join(' | '));
