// _n37shift.mjs <off json> <on json> <level substring> <from m> <to m> - the most the EXPERT line (first driver's median lap) moved sideways between two runs, per metre
import fs from 'node:fs';
const [a, b, filter, from, to] = process.argv.slice(2);
const A = JSON.parse(fs.readFileSync(a, 'utf8')), B = JSON.parse(fs.readFileSync(b, 'utf8'));
for (const ctx of A) {
  if (!ctx.key.includes(filter)) continue;
  const other = B.find((c) => c.key === ctx.key);
  for (const rank of ['SEMI-PRO', 'PRO', 'EXPERT']) {
    const x = ctx.ranks.find((r) => r.rank === rank).prof, y = other.ranks.find((r) => r.rank === rank).prof;
    let best = 0, at = 0, mean = 0, n = 0;
    for (let s = +from; s <= +to; s++) { const d = y.lat[s] - x.lat[s]; mean += Math.abs(d); n++; if (Math.abs(d) > Math.abs(best)) { best = d; at = s; } }
    console.log(`${ctx.level} ${rank}: line moved at most ${best.toFixed(2)} m (at ${at} m), mean ${(mean / n).toFixed(2)} m over ${from}-${to}; lat there off ${x.lat[at].toFixed(1)} on ${y.lat[at].toFixed(1)} (left +)`);
  }
}
