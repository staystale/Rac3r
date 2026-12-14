// _cb_table.mjs (scratch, worker CB): the gap table from the _cb_series.mjs outputs.
//   node tools/scratch/_cb_table.mjs <before files comma> <after files comma>
import { readFileSync } from 'node:fs';
const load = (files) => { const out = {}; let series = '';
  for (const f of files.split(',')) for (const l of readFileSync(f, 'utf8').split('\n')) {
    if (l.startsWith('## ')) series = l.slice(3).split(' ')[0];
    else if (l[0] === '{') { const o = JSON.parse(l); const [, kind, ...id] = o.label.split(' '); (out[series] ||= {})[kind + ' ' + id.join(' ')] = o; } }
  return out; };
const [b, a] = process.argv.slice(2).map(load);
const pct = (x, ref) => ref ? ((x / ref - 1) * 100).toFixed(1).padStart(5) + '%' : '    -';
for (const s of Object.keys(a)) {
  const A = a[s], B = b[s] || {};
  const ps = Object.entries(A).filter(([k]) => k[0] === 'P').map(([, v]) => v);
  const rs = Object.entries(A).filter(([k]) => k[0] === 'R').map(([, v]) => v);
  const mean = (arr, f) => arr.length ? arr.reduce((t, x) => t + x[f], 0) / arr.length : null;
  const ref = ps.length ? ps : rs, refName = ps.length ? 'purpose-built' : 'own race rows';
  const refLap = mean(ref, 'lap');
  console.log(`== ${s}: reference ${refName} lap ${refLap.toFixed(1)} s, top ${mean(ref, 'top').toFixed(0)}, 0-100 ${mean(ref, 'z100').toFixed(1)}, g60 ${mean(ref, 'g60').toFixed(2)}, g150 ${mean(ref, 'g150').toFixed(2)}`);
  for (const [k, v] of Object.entries(A)) {
    if (k[0] !== 'B') continue; const bv = B[k];
    const own = A['R ' + k.slice(2)];
    console.log(`  ${k.slice(2).padEnd(18)} before lap ${String(bv?.lap).padStart(6)} (${pct(bv?.lap, refLap)})  after ${String(v.lap).padStart(6)} (${pct(v.lap, refLap)}; vs own row ${pct(v.lap, own?.lap)})  top ${bv?.top}->${v.top} 0-100 ${bv?.z100}->${v.z100} g60 ${bv?.g60}->${v.g60} g150 ${bv?.g150}->${v.g150}`);
  }
}
