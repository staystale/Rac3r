// cw_tab.mjs (worker CW): the gap table of a cw_gap run.  node cw_tab.mjs <dir> [<dir2> to compare]
// per level: mean time (finishers) solo | field per difficulty; off-road s per run; reference = fastest solo finish with off-road <= 2 s
// in the dir (else the fastest finish); gap % of the d-mean to the reference. Also the wide-excursion list summary.
import { readdirSync, readFileSync } from 'node:fs';
const dirs = process.argv.slice(2);
const mean = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN;
const f = (x, n = 1) => Number.isNaN(x) ? '  -- ' : x.toFixed(n);
for (const dir of dirs) {
  console.log('==', dir);
  let tot = { off: 0, hits: 0, bill: 0, rolls: 0, dnf: 0, puts: 0, n: 0 };
  for (const file of readdirSync(dir).filter((n) => n.endsWith('.json') && !n.includes('dumps')).sort()) {
    const rows = JSON.parse(readFileSync(dir + '/' + file, 'utf8'));
    const solo = rows.filter((r) => r.mode === 'solo'), fld = rows.filter((r) => r.mode === 'field');
    const clean = solo.filter((r) => r.fin && r.time != null && r.offS <= 2).map((r) => r.time);
    const ref = clean.length ? Math.min(...clean) : Math.min(...solo.filter((r) => r.fin && r.time != null).map((r) => r.time));
    const row = (set, key) => [0, 1, 2, 3, 4].map((d) => { const v = set.filter((r) => r.d === d && r.fin && r.time != null); return key(v); });
    const t = row(solo, (v) => mean(v.map((r) => r.time))), tf = row(fld, (v) => mean(v.map((r) => r.time)));
    const o = row(solo, (v) => mean(v.map((r) => r.offS))), of = row(fld, (v) => mean(v.map((r) => r.offS)));
    const dnf = rows.filter((r) => !r.fin).length;
    console.log(file.replace('.json', '').padEnd(16), 'ref', f(ref), '| solo s', t.map((x) => f(x)).join(' '), '| gap%', t.map((x) => f((x / ref - 1) * 100, 0)).join(' '),
      '| field s', tf.map((x) => f(x)).join(' '), '| gap%', tf.map((x) => f((x / ref - 1) * 100, 0)).join(' '), '| off s solo', o.map((x) => f(x)).join(' '), 'field', of.map((x) => f(x)).join(' '), '| DNF', dnf,
      '| hits', rows.reduce((s, r) => s + r.hits, 0), 'rolls', rows.reduce((s, r) => s + r.rolls, 0));
    for (const r of rows) { tot.off += r.offS; tot.hits += r.hits; tot.bill += r.bill; tot.rolls += r.rolls; tot.dnf += r.fin ? 0 : 1; tot.puts += r.puts; tot.n++; }
  }
  console.log('TOTAL offS', tot.off.toFixed(0), 'hits', tot.hits, 'bill k', (tot.bill / 1000).toFixed(0), 'rolls', tot.rolls, 'puts', tot.puts, 'DNF', tot.dnf, 'runs', tot.n);
}
