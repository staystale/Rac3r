// ck_order.mjs (worker CK) - per level+weather, solo: mean time per difficulty (both seeds), the
// time against the fastest AI, off-road s, incidents; and how skill orders the field.
import { readdirSync, readFileSync } from 'node:fs';
const DIR = new URL('./results/', import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
console.log('level_wx            | mean time s d0 d1 d2 d3 d4 (DNF=-) | d4 vs best % | offS d0 d1 d2 d3 d4 | incid(hits+spins+rolls+puts) d0..d4 | bill k$ d0..d4 | order');
for (const file of readdirSync(DIR).filter((n) => n.endsWith('.json') && !n.includes('dumps')).sort()) {
  const rows = JSON.parse(readFileSync(DIR + file, 'utf8'));
  const fmt = (mode) => {
    const R = rows.filter((r) => r.mode === mode); if (!R.length) return null;
    const by = (d) => R.filter((r) => r.d === d);
    const t = [0, 1, 2, 3, 4].map((d) => { const v = by(d).filter((r) => r.time != null && r.fin).map((r) => r.time); return v.length === by(d).length ? mean(v) : NaN; });
    const best = Math.min(...t.filter((x) => !isNaN(x)));
    const off = [0, 1, 2, 3, 4].map((d) => mean(by(d).map((r) => r.offS)));
    const inc = [0, 1, 2, 3, 4].map((d) => mean(by(d).map((r) => r.hits + r.spins + r.rolls + r.puts)));
    const bill = [0, 1, 2, 3, 4].map((d) => mean(by(d).map((r) => r.bill)) / 1000);
    // order: pairs (d<e) where the higher difficulty is not faster
    let inv = 0, pairs = 0; for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) if (!isNaN(t[a]) && !isNaN(t[b])) { pairs++; if (t[b] >= t[a]) inv++; }
    return `${file.replace('.json', '').padEnd(19)} ${mode.padEnd(5)}| ${t.map((x) => isNaN(x) ? '-' : x.toFixed(1)).join(' ')} | ${isNaN(t[4]) ? '-' : (100 * (t[4] / best - 1)).toFixed(1)} | ${off.map((x) => x.toFixed(0)).join(' ')} | ${inc.map((x) => x.toFixed(1)).join(' ')} | ${bill.map((x) => x.toFixed(1)).join(' ')} | inverted ${inv}/${pairs}`;
  };
  for (const m of ['solo', 'field']) { const l = fmt(m); if (l) console.log(l); }
}
