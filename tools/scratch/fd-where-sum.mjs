// fd-where-sum.mjs - summary of WHERE logs (fd-fieldcheck.mjs): node fd-where-sum.mjs file...
import { readFileSync, existsSync } from 'node:fs';
const median = (list) => { const a = list.filter((x) => Number.isFinite(x)).sort((p, q) => p - q); return a.length ? a[a.length >> 1] : NaN; };
for (const file of process.argv.slice(2)) {
  if (!existsSync(file)) { console.log(file, 'no incidents logged'); continue; }
  const rows = readFileSync(file, 'utf8').split('\n').filter(Boolean).map(JSON.parse);
  const by = (key) => { const m = new Map(); for (const r of rows) { const k = key(r); (m.get(k) ?? m.set(k, []).get(k)).push(r); } return m; };
  console.log(`== ${file}: ${rows.length} (${rows.filter((r) => r.kind === 'spin').length} spins, ${rows.filter((r) => r.kind === 'off').length} well-off)`);
  const early = rows.filter((r) => r.t < 30).length;
  const perLevel = {}; for (const r of rows) perLevel[r.lv] = (perLevel[r.lv] || 0) + 1;
  console.log(`  first 30 s: ${early}; by level ${JSON.stringify(perLevel)}; corner-phase (entry/apex/exit): ${rows.filter((r) => /entry|apex|exit/.test(r.before ? r.before.where : '')).length}`);
  const phase = (r) => r.before ? r.before.where.replace(/->.*/, '') : '?';
  for (const [kind, list] of by((r) => r.kind + ' ' + phase(r))) {
    const b = list.map((r) => r.before).filter(Boolean);
    console.log(`  ${kind.padEnd(14)} n ${String(list.length).padStart(3)} | 1 s before: v/vPlan ${median(b.map((x) => x.v / Math.max(1, x.vPlan))).toFixed(2)}, |lat err| ${median(b.map((x) => Math.abs(x.lat))).toFixed(2)} m, edge margin ${median(b.map((x) => x.edge)).toFixed(2)} m, |slipF| ${median(b.map((x) => Math.abs(x.slipF))).toFixed(2)}, |slipR| ${median(b.map((x) => Math.abs(x.slipR))).toFixed(2)}, line R ${median(b.map((x) => x.R))}`);
  }
  const corners = [...by((r) => `${r.lv} c${r.before ? r.before.cornerId : '?'}`)].sort((x, y) => y[1].length - x[1].length).slice(0, 8);
  console.log('  worst places: ' + corners.map(([k, l]) => `${k} x${l.length}`).join(', '));
}
