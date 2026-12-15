// ck_table.mjs (worker CK) - compact baseline table from results/*.json
//   node tools/scratch/aitune/ck_table.mjs [solo|field]
import { readdirSync, readFileSync } from 'node:fs';
const DIR = new URL('./results/', import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
const mode = process.argv[2] || 'solo';
const mean = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN;
const f = (x, n = 1) => (x == null || isNaN(x) ? '--' : x.toFixed(n));
for (const file of readdirSync(DIR).filter((n) => n.endsWith('.json') && !n.includes('dumps')).sort()) {
  const rows = JSON.parse(readFileSync(DIR + file, 'utf8')).filter((r) => r.mode === mode);
  if (!rows.length) continue;
  console.log(`${file.replace('.json', '')} (${rows[0].car})`);
  for (let d = 0; d < 5; d++) {
    const r = rows.filter((x) => x.d === d); if (!r.length) continue;
    const times = r.map((x) => x.time).filter((x) => x != null);
    const dnf = r.filter((x) => !x.fin).length;
    const air = r.flatMap((x) => x.air), landBill = air.reduce((s, a) => s + (a.bill || 0), 0);
    console.log(`  d${d} t ${times.map((x) => f(x)).join('/') || 'DNF'}${dnf ? ' DNF' + dnf : ''} | exc ${r.map((x) => x.exc + '(' + x.bigExc + ')').join('/')} off ${r.map((x) => f(x.offS)).join('/')}s ${r.map((x) => x.offM).join('/')}m worst ${r.map((x) => f(x.worst)).join('/')}m | spin ${r.map((x) => x.spins).join('/')} hit ${r.map((x) => x.hits).join('/')} bill ${r.map((x) => x.bill).join('/')} put ${r.map((x) => x.puts + '(' + x.stuckPuts + 's)').join('/')} roll ${r.map((x) => x.rolls).join('/')}${air.length ? ' | air ' + air.length + ' ' + f(mean(air.map((a) => a.s))) + 's landBill ' + landBill : ''}${mode === 'field' ? ' | contacts ' + r.map((x) => x.contacts).join('/') : ''}`);
  }
}
