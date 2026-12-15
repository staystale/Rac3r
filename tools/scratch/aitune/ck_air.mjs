// ck_air.mjs (worker CK) - air and landings per case, two dirs: node ck_air.mjs <dirA> <dirB>
// per run set: flights (>0.2 s), mean air s, mean takeoff km/h, mean landing heading error deg,
// mean slide at landing deg, mean worst off-road m in the 3 s after landing, landing bill k, hits.
import { readdirSync, readFileSync } from 'node:fs';
const [a, b] = process.argv.slice(2);
const mean = (x) => x.length ? x.reduce((s, y) => s + y, 0) / x.length : NaN;
const f1 = (x) => isNaN(x) ? '--' : x.toFixed(1);
const row = (dir, file) => {
  let rows; try { rows = JSON.parse(readFileSync(dir + '/' + file, 'utf8')); } catch { return null; }
  const air = rows.flatMap((r) => r.air.map((x) => ({ ...x, d: r.d })));
  return `${air.length} fl, air ${f1(mean(air.map((x) => x.s)))} s @ ${f1(mean(air.map((x) => x.kmh)))} km/h, err ${f1(mean(air.map((x) => x.err ?? NaN)))} slip ${f1(mean(air.map((x) => x.slip ?? NaN)))} deg, post-off ${f1(mean(air.map((x) => x.post ?? NaN)))} m, bill ${(air.reduce((s, x) => s + (x.bill || 0), 0) / 1000).toFixed(1)} k | time ${f1(mean(rows.filter((r) => r.mode === 'solo' && r.fin).map((r) => r.time)))} off ${f1(mean(rows.map((r) => r.offS)))} hits ${rows.reduce((s, r) => s + r.hits, 0)} bill ${(rows.reduce((s, r) => s + r.bill, 0) / 1000).toFixed(0)}k`;
};
for (const f of readdirSync(b).filter((n) => n.endsWith('.json') && !n.includes('dumps')).sort()) {
  console.log(f.replace('.json', ''));
  console.log('  ' + a + ': ' + row(a, f));
  console.log('  ' + b + ': ' + row(b, f));
}
