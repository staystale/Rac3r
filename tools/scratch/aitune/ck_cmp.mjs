// ck_cmp.mjs (worker CK) - before / after over the whole suite: node ck_cmp.mjs <dirA> <dirB>
// per level+weather: off-road s (mean per run, solo), inversions of 10 (solo), mean time of the finishers,
// DNF count, rolls, put-backs (stuck), field contacts; then totals.
import { readdirSync, readFileSync } from 'node:fs';
const [a, b] = process.argv.slice(2);
const mean = (x) => x.length ? x.reduce((s, y) => s + y, 0) / x.length : NaN;
const load = (dir, f) => { try { return JSON.parse(readFileSync(dir + '/' + f, 'utf8')); } catch { return null; } };
const stats = (rows) => {
  const solo = rows.filter((r) => r.mode === 'solo'), field = rows.filter((r) => r.mode === 'field');
  const t = [0, 1, 2, 3, 4].map((d) => { const v = solo.filter((r) => r.d === d && r.fin && r.time != null).map((r) => r.time); return v.length === solo.filter((r) => r.d === d).length ? mean(v) : NaN; });
  let inv = 0; for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) if (isNaN(t[i]) || isNaN(t[j]) || t[j] >= t[i]) inv++;
  const all = rows;
  return { off: mean(solo.map((r) => r.offS)), offField: mean(field.map((r) => r.offS)), inv, time: mean(solo.filter((r) => r.fin && r.time != null).map((r) => r.time)),
    dnf: all.filter((r) => !r.fin).length, rolls: all.reduce((s, r) => s + r.rolls, 0), puts: all.reduce((s, r) => s + r.puts, 0), stuck: all.reduce((s, r) => s + r.stuckPuts, 0),
    hits: all.reduce((s, r) => s + r.hits, 0), bill: all.reduce((s, r) => s + r.bill, 0) / 1000, contacts: mean(field.map((r) => r.contacts)), t };
};
const f1 = (x) => isNaN(x) ? '--' : x.toFixed(1);
const tot = { A: { off: 0, inv: 0, dnf: 0, rolls: 0, puts: 0, stuck: 0, hits: 0, bill: 0, n: 0 }, B: { off: 0, inv: 0, dnf: 0, rolls: 0, puts: 0, stuck: 0, hits: 0, bill: 0, n: 0 } };
console.log('case                 offS/run  inv/10  time s(solo,fin)   DNF   rolls  put(stuck)  hits  bill k  fieldContacts  fieldOff');
for (const f of readdirSync(a).filter((n) => n.endsWith('.json') && !n.includes('dumps')).sort()) {
  const ra = load(a, f), rb = load(b, f); if (!ra || !rb) continue;
  const A = stats(ra), B = stats(rb);
  const flag = (B.off > A.off * 1.1 + 1 || B.time > A.time * 1.02 || B.inv > A.inv + 1 || B.dnf > A.dnf) ? ' <-- CHECK' : '';
  console.log(`${f.replace('.json', '').padEnd(20)} ${f1(A.off)}>${f1(B.off)}  ${A.inv}>${B.inv}  ${f1(A.time)}>${f1(B.time)}  ${A.dnf}>${B.dnf}  ${A.rolls}>${B.rolls}  ${A.puts}(${A.stuck})>${B.puts}(${B.stuck})  ${A.hits}>${B.hits}  ${f1(A.bill)}>${f1(B.bill)}  ${f1(A.contacts)}>${f1(B.contacts)}  ${f1(A.offField)}>${f1(B.offField)}${flag}`);
  for (const [k, S] of [['A', A], ['B', B]]) { const T = tot[k]; T.n++; for (const key of ['off', 'inv', 'dnf', 'rolls', 'puts', 'stuck', 'hits', 'bill']) T[key] += S[key]; }
}
console.log('TOTAL (sum over cases; off = sum of per-run means)');
for (const k of ['A', 'B']) { const T = tot[k]; console.log(`  ${k === 'A' ? a : b}: off ${T.off.toFixed(0)} s | inversions ${T.inv} | DNF ${T.dnf} | rolls ${T.rolls} | puts ${T.puts} (stuck ${T.stuck}) | hits ${T.hits} | bill ${T.bill.toFixed(0)} k`); }
