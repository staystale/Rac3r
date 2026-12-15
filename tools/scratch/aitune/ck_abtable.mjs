// ck_abtable.mjs (worker CK) - compare two ab/ folders: node ck_abtable.mjs k0.88 k0.72
import { readdirSync, readFileSync } from 'node:fs';
const DIR = new URL('./ab/', import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
const [a, b] = process.argv.slice(2);
const sum = (rows, key) => rows.reduce((s, r) => s + (r[key] || 0), 0);
for (const f of readdirSync(DIR + a).filter((n) => n.endsWith('.json') && !n.includes('dumps')).sort()) {
  let rb; try { rb = JSON.parse(readFileSync(DIR + b + '/' + f, 'utf8')); } catch { continue; }
  const ra = JSON.parse(readFileSync(DIR + a + '/' + f, 'utf8'));
  for (const d of [3, 4]) {
    const A = ra.filter((r) => r.d === d), B = rb.filter((r) => r.d === d);
    const t = (rows) => rows.map((r) => r.time ?? 'DNF').join('/');
    console.log(`${f.replace('.json', '').padEnd(14)} d${d} | ${a}: t ${t(A)} off ${sum(A, 'offS').toFixed(0)}s ${sum(A, 'offM')}m worst ${Math.max(...A.map((r) => r.worst))} hit ${sum(A, 'hits')} bill ${sum(A, 'bill')} put ${sum(A, 'puts')} | ${b}: t ${t(B)} off ${sum(B, 'offS').toFixed(0)}s ${sum(B, 'offM')}m worst ${Math.max(...B.map((r) => r.worst))} hit ${sum(B, 'hits')} bill ${sum(B, 'bill')} put ${sum(B, 'puts')}`);
  }
}
