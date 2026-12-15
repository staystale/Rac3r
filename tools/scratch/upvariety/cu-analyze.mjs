// cu-analyze.mjs - tables from cu-spread.json: the all-10 spread per class, today vs profiles.
//   node tools/scratch/upvariety/cu-analyze.mjs <cu-spread.json>
import fs from 'node:fs';
const rec = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * (s.length - 1) + 0.5))]; };
const pct = (v, b) => (b ? (v / b - 1) * 100 : 0);
const gain = (r, k) => ({ pw: pct(r[k].power, 1), top: pct(r[k].top, r.s.top), z: r.s.z100 && r[k].z100 ? (1 - r[k].z100 / r.s.z100) * 100 : 0, mass: pct(r[k].mass, 1), grip: pct(r[k].grip, 1) });
const isRacer = (r) => /^R\d$/.test(r.arch);
const show = (name, rows) => {
  const g = (k, f) => rows.map((r) => gain(r, k)[f]);
  const f = (a) => `${q(a, 0.1).toFixed(0)}/${q(a, 0.5).toFixed(0)}/${q(a, 0.9).toFixed(0)}`;
  console.log(name.padEnd(30), String(rows.length).padStart(3), 'power% p10/med/p90 today', f(g('today', 'pw')).padEnd(11), 'new', f(g('nu', 'pw')).padEnd(11), '| top% today', f(g('today', 'top')).padEnd(10), 'new', f(g('nu', 'top')).padEnd(10), '| 0-100 quicker% today', f(g('today', 'z')).padEnd(10), 'new', f(g('nu', 'z')));
};
const road = rec.filter((r) => !isRacer(r));
show('ALL non-racers', road); show('racers (R6-R9)', rec.filter(isRacer));
const sp = (k, f) => { const a = road.map((r) => r[k][f]).filter(Boolean); return (q(a, 0.9) / q(a, 0.1)).toFixed(2); };
console.log('p90/p10 ratio at all-10, non-racers: 0-100 stock', sp('s', 'z100'), 'today', sp('today', 'z100'), 'new', sp('nu', 'z100'), ' top stock', sp('s', 'top'), 'today', sp('today', 'top'), 'new', sp('nu', 'top'));
const distinct = (k) => new Set(road.map((r) => r[k].power.toFixed(3) + '/' + r.stock.engine)).size;
console.log('distinct power x at all-10 (non-racers): today', new Set(road.map((r) => r.today.power.toFixed(3))).size, 'new', new Set(road.map((r) => r.nu.power.toFixed(3))).size);
console.log('\nBY CLASS');
for (const c of [...new Set(rec.map((r) => r.cls))]) show(c, rec.filter((r) => r.cls === c));
console.log('\nBY ARCHETYPE');
for (const a of [...new Set(rec.map((r) => r.arch))]) show(a, rec.filter((r) => r.arch === a));
const ids = (process.argv[3] || '').split(',').filter(Boolean);
console.log('\nEXAMPLES  top km/h | 0-100 s | power x | mass x | grip x   (stock / today all-10 / new all-10)');
for (const id of ids) {
  const r = rec.find((x) => x.id === id); if (!r) continue;
  const f = (k, d = 1) => (r[k].top ? r[k].top.toFixed(0) : '-') + ' ' + (r[k].z100 ? r[k].z100.toFixed(1) : '-');
  console.log(r.name.padEnd(24), r.arch.padEnd(6), 'EBSD', [r.stock.engine, r.stock.body, r.stock.suspension, r.stock.drivetrain].join(''), '|', f('s'), '->', f('today'), '->', f('nu'), '| pwr', r.today.power.toFixed(2), '->', r.nu.power.toFixed(2), '| mass', r.today.mass.toFixed(2), '->', r.nu.mass.toFixed(2), '| grip', r.today.grip.toFixed(2), '->', r.nu.grip.toFixed(2));
}
