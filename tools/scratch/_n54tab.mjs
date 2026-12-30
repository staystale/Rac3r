// _n54tab.mjs <folder> <tagA> <tagB> - the cases' ranks side by side: mean lap, off-road s, spins
import fs from 'node:fs';
const [dir, a, b] = process.argv.slice(2);
for (const f of fs.readdirSync(dir).filter((n) => n.startsWith(a + '-') && n.endsWith('.json'))) {
  const A = JSON.parse(fs.readFileSync(`${dir}/${f}`)), B = JSON.parse(fs.readFileSync(`${dir}/${f.replace(a + '-', b + '-')}`));
  console.log(A.case);
  for (const r of Object.keys(A.ranks)) { const x = A.ranks[r], y = B.ranks[r];
    console.log('  ', r.padEnd(9), x.mean.toFixed(2), '->', y.mean.toFixed(2), (y.mean - x.mean).toFixed(2), '| off', x.off, '->', y.off, '| spins', x.spins, '->', y.spins); }
}
