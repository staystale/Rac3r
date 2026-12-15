// upvariety/analyze.mjs <dir with the data files: tools/scratch/upvariety/data> : joins the measurements, writes tools/scratch/upvariety/upgrade-variety.csv and prints the tables
import fs from 'node:fs';
import { ROSTER } from '../../../src/cars.ts';
import { stockLevels, rallyLevels, levelsOf, peakPowerKw } from '../../../src/carlevels.ts';
import { carClassOf, classLabel } from '../../../src/carclass.ts';
import { modsAt, fit, profFor } from './model.mjs';
const SP = process.argv[2];
const read = (re) => fs.readdirSync(SP).filter((f) => re.test(f)).flatMap((f) => fs.readFileSync(SP + '/' + f, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)));
const base = Object.fromEntries(read(/^(up\d|measure-today)\.jsonl$/).map((r) => [r.id, r]));
const nw = Object.fromEntries(read(/^(pn\d|measure-proposed)\.jsonl$/).map((r) => [r.id, r]));
const tiers = {};
const ref = JSON.parse(fs.readFileSync(SP + (fs.existsSync(SP + '/ref.json') ? '/ref.json' : '/series-natives-laps.json'), 'utf8'));
const TIERS = { T1: [4, 5], T2: [5, 5], T3: [6, 6], T4: [7, 7], T5: [7, 8], T6: [8, 8] };
const TNAME = { T1: 'Folkrace (E4 B5)', T2: 'R1 club (E5 B5)', T3: 'Rally4/R2 (E6 B6)', T4: 'Kit/S1600/R5 (E7 B7)', T5: 'BTCC/Group B (E7 B8)', T6: 'GT3/RX Supercar (E8 B8)' };
const kwt = (id, p, e, b) => { const row = ROSTER.find((r) => r.id === id); const lvl = fit(id, { engine: e, body: b, suspension: 10, drivetrain: 10 }, p); const m = modsAt(id, lvl, p); return 1000 * peakPowerKw(row.curve) * m.power / (row.mass * m.mass); };
// field reference per tier: min/max of the series' members' laps and kW/t
const field = {};
for (const [label, s] of Object.entries(ref)) { const f = field[s.tier] ||= { laps: [], kwt: [], names: [] }; for (const [id, lap] of Object.entries(s.members)) { f.laps.push(lap); f.names.push(label + ':' + id); const bid = id.replace(' (build)', ''); const row = ROSTER.find((r) => r.id === bid);
  // power of the build at its race level: use lap only for builds; kW/t from the roster row of a plain member
  const lv = id.includes('(build)') ? rallyLevels(bid) : stockLevels(bid); const m = modsAt(bid, levelsOf(bid, lv), null); f.names.push(bid); f.kwt.push(1000 * peakPowerKw(row.curve) * m.power / (row.mass * m.mass)); } }
const csv = [['id', 'name', 'class', 'archetype', 'build_car', 'stock_E', 'stock_B', 'stock_S', 'stock_D', 'stock_Q', 'maxE_today', 'maxB_today', 'maxS_today', 'maxD_today',
  'maxE_new', 'maxB_new', 'maxS_new', 'maxD_new', 'power_x_today', 'power_x_new', 'engine_step_pct_today', 'engine_step_pct_new', 'mass_x_today', 'mass_x_new', 'grip_x_today', 'grip_x_new',
  'top_stock', 'top_today', 'top_new', 'z100_stock', 'z100_today', 'z100_new', 'lap_stock', 'lap_today', 'lap_new', 'lapgain_pct_today', 'lapgain_pct_new', 'topgain_pct_today', 'topgain_pct_new',
  ...Object.keys(TIERS).flatMap((t) => [t + '_kwt_today', t + '_kwt_new'])]];
const rows = [];
for (const r of ROSTER) {
  const id = r.id, b = base[id], n = nw[id], p = profFor(id), s = stockLevels(id);
  const stepToday = (b.max.power ** (1 / Math.max(1, 10 - s.engine)) - 1) * 100;
  const hiE = Math.max(p.eng, s.engine), stepNew = (n.newMax.power ** (1 / Math.max(1, hiE - s.engine)) - 1) * 100;
  const rec = { id, name: r.name, cls: classLabel(carClassOf(id)), arch: p.code, build: p.build, s, p, b, n, stepToday, stepNew };
  rows.push(rec);
  csv.push([id, r.name, rec.cls, p.code, p.build ? 'Y' : '', s.engine, s.body, s.suspension, s.drivetrain, s.quality, 10, 10, 10, 10, hiE, Math.max(p.body, s.body), Math.max(p.susp, s.suspension), Math.max(p.dt, s.drivetrain),
    b.max.power, n.newMax.power, stepToday.toFixed(1), stepNew.toFixed(1), b.max.mass, n.newMax.mass, b.max.grip, n.newMax.grip, b.stock.top, b.max.top, n.newMax.top, b.stock.z100, b.max.z100, n.newMax.z100,
    b.stock.lap, b.max.lap, n.newMax.lap, ((b.stock.lap / b.max.lap - 1) * 100).toFixed(1), ((b.stock.lap / n.newMax.lap - 1) * 100).toFixed(1), ((b.max.top / b.stock.top - 1) * 100).toFixed(1), ((n.newMax.top / b.stock.top - 1) * 100).toFixed(1),
    ...Object.entries(TIERS).flatMap(([t, [e, bb]]) => [kwt(id, null, e, bb).toFixed(0), p.eng >= e && p.body >= bb ? kwt(id, p, e, bb).toFixed(0) : ''])]);
}
fs.writeFileSync(new URL('./upgrade-variety.csv', import.meta.url), csv.map((c) => c.map((x) => /[,"]/.test(String(x)) ? '"' + x + '"' : x).join(',')).join('\n') + '\n');
const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * (s.length - 1) + 0.5))]; };
const sd = (a) => { const m = a.reduce((x, y) => x + y, 0) / a.length; return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / a.length); };
const st = (a0) => { const a = a0.filter(Number.isFinite); return `min ${q(a, 0).toFixed(1)} p10 ${q(a, .1).toFixed(1)} med ${q(a, .5).toFixed(1)} p90 ${q(a, .9).toFixed(1)} max ${q(a, 1).toFixed(1)} sd ${sd(a).toFixed(1)} n ${a.length}`; };
const road = rows.filter((x) => !/^R\d/.test(x.arch));
const metrics = { 'power gain %': (x, w) => ((w === 'n' ? x.n.newMax.power : x.b.max.power) - 1) * 100,
  'lap gain %': (x, w) => (x.b.stock.lap / (w === 'n' ? x.n.newMax.lap : x.b.max.lap) - 1) * 100,
  'top gain %': (x, w) => ((w === 'n' ? x.n.newMax.top : x.b.max.top) / x.b.stock.top - 1) * 100,
  '0-100 gain %': (x, w) => { const a = x.b.stock.z100, c = w === 'n' ? x.n.newMax.z100 : x.b.max.z100; return a && c ? (a / c - 1) * 100 : NaN; } };
console.log('== SPREAD, all 198 (today | proposed)');
for (const [k, f] of Object.entries(metrics)) { console.log(k.padEnd(14), 'TODAY', st(rows.map((x) => f(x, 't')))); console.log(''.padEnd(14), 'NEW  ', st(rows.map((x) => f(x, 'n')))); }
console.log('== by archetype: n, power x new, mean lap gain today/new, top gain today/new, 0-100 gain new');
const arch = {}; for (const x of rows) (arch[x.arch] ||= []).push(x);
const mean = (a) => a.length ? q(a, .5) : NaN; // (the MEDIAN: the Fiester swap would skew a mean)
for (const [k, a] of Object.entries(arch)) console.log(k.padEnd(7), String(a.length).padStart(3), 'ceil E', a[0].p.eng, 'pwr', a[0].p.pwr, '| power% today', mean(a.map((x) => metrics['power gain %'](x, 't'))).toFixed(0), 'new', mean(a.map((x) => metrics['power gain %'](x, 'n'))).toFixed(0),
  '| lap% t', mean(a.map((x) => metrics['lap gain %'](x, 't'))).toFixed(1), 'n', mean(a.map((x) => metrics['lap gain %'](x, 'n'))).toFixed(1), '| top% t', mean(a.map((x) => metrics['top gain %'](x, 't'))).toFixed(0), 'n', mean(a.map((x) => metrics['top gain %'](x, 'n'))).toFixed(0), '| 0-100% n', mean(a.map((x) => metrics['0-100 gain %'](x, 'n')).filter(Number.isFinite)).toFixed(0));
console.log('== per class (>=4 cars): lap-gain range today | new; top-gain range today | new');
const by = {}; for (const x of rows) (by[x.cls] ||= []).push(x);
for (const [k, a] of Object.entries(by).filter(([, a]) => a.length >= 4).sort((x, y) => y[1].length - x[1].length)) {
  const rg = (f, w) => { const v = a.map((x) => f(x, w)).filter(Number.isFinite); if (!v.length) return NaN; return (Math.max(...v) - Math.min(...v)); };
  console.log(k.padEnd(26), String(a.length).padStart(2), 'lap range t', rg(metrics['lap gain %'], 't').toFixed(1), 'n', rg(metrics['lap gain %'], 'n').toFixed(1), '| top range t', rg(metrics['top gain %'], 't').toFixed(0), 'n', rg(metrics['top gain %'], 'n').toFixed(0), '| 0-100 range t', rg(metrics['0-100 gain %'], 't').toFixed(0), 'n', rg(metrics['0-100 gain %'], 'n').toFixed(0));
}
console.log('== SERIES REACH (non-racer cars, n=' + road.length + ')');
console.log('gate-reach = ceiling >= the series ENGINE and BODY gate (today every ceiling is 10); up = reached by upgrading (stock at or under the gate), down = stock is over the gate');
console.log('at the gate spec (SUSPENSION/DRIVETRAIN at ceiling): kW/t vs the series natives [min-max]: above = over the fastest native, in = inside, below = under the slowest');
const archT = {};
for (const [t, [e, b]] of Object.entries(TIERS)) {
  const f = field[t]; const klo = Math.min(...f.kwt), khi = Math.max(...f.kwt);
  const c = { today: 0, up: 0, down: 0, above: [], inn: [], below: 0, belowL: [] };
  for (const x of road) { c.today++; if (!(x.p.eng >= e && x.p.body >= b)) continue; const upPath = x.s.engine <= e && x.s.body <= b; if (upPath) c.up++; else c.down++;
    if (!upPath) continue; const k = kwt(x.id, x.p, e, b); const kt = kwt(x.id, null, e, b); const cls = k > khi ? 'above' : k >= klo ? 'in' : 'below';
    (archT[x.arch] ||= {})[t] ||= { up: 0, above: 0, in: 0, below: 0 }; archT[x.arch][t].up++; archT[x.arch][t][cls]++;
    if (cls === 'above') c.above.push(x.id); else if (cls === 'in') c.inn.push(x.id); else c.below++; }
  console.log(TNAME[t].padEnd(26), 'natives kW/t [' + klo.toFixed(0) + '-' + khi.toFixed(0) + '] (' + f.names.length + ')', '| today reach', c.today, '| proposed reach up', c.up, 'down', c.down, '| of up: above', c.above.length, 'in', c.inn.length, 'below', c.below);
  console.log('   above:', c.above.join(' ')); console.log('   in   :', c.inn.join(' '));
}
console.log('== by archetype x tier: up-reach (above/in/below natives)');
for (const [a, o] of Object.entries(archT)) console.log(a.padEnd(7), Object.keys(TIERS).map((t) => o[t] ? t + ' ' + o[t].up + ' (' + o[t].above + '/' + o[t].in + '/' + o[t].below + ')' : t + ' -').join('  '));

