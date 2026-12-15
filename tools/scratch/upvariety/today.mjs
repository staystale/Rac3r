// upvariety/today.mjs: how SIMILAR the cars are today (stock vs all-10 pace), from the measure.mjs jsonl files
import fs from 'node:fs';
const SP = process.argv[2];
const rows = fs.readdirSync(SP).filter((f) => /^up\d\.jsonl$/.test(f)).flatMap((f) => fs.readFileSync(SP + '/' + f, 'utf8').trim().split('\n').map((l) => JSON.parse(l)));
console.log('cars', rows.length, 'laps not done', rows.filter((r) => !r.stock.done || !r.max.done).map((r) => r.id).join(','));
const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * (s.length - 1) + 0.5))]; };
const st = (a) => { const m = a.reduce((x, y) => x + y, 0) / a.length; const sd = Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / a.length);
  return `min ${q(a, 0).toFixed(1)} p10 ${q(a, .1).toFixed(1)} med ${q(a, .5).toFixed(1)} p90 ${q(a, .9).toFixed(1)} max ${q(a, 1).toFixed(1)} sd ${sd.toFixed(1)}`; };
const lapGain = rows.map((r) => (r.stock.lap / r.max.lap - 1) * 100);
const topGain = rows.map((r) => (r.max.top / r.stock.top - 1) * 100);
const zGain = rows.filter((r) => r.stock.z100 && r.max.z100).map((r) => (r.stock.z100 / r.max.z100 - 1) * 100);
const powGain = rows.map((r) => (r.max.power - 1) * 100);
console.log('LAP speed-up % (stock lap / max lap -1):', st(lapGain));
console.log('TOP km/h gain %:', st(topGain));
console.log('0-100 speed-up %:', st(zGain));
console.log('POWER gain % at all-10:', st(powGain));
console.log('power x: turbo/NA values', [...new Set(rows.map((r) => r.max.power))].length, 'distinct');
// by class (>=4 cars) lap gain range
const by = {}; for (const r of rows) (by[r.cls] ||= []).push(r);
const out = Object.entries(by).filter(([, a]) => a.length >= 4).map(([k, a]) => { const g = a.map((r) => (r.stock.lap / r.max.lap - 1) * 100); return [k, a.length, Math.min(...g), Math.max(...g), g.reduce((x, y) => x + y, 0) / g.length]; }).sort((a, b) => b[1] - a[1]);
for (const [k, n, lo, hi, mean] of out) console.log(k.padEnd(28), String(n).padStart(3), 'lap gain % min', lo.toFixed(1), 'max', hi.toFixed(1), 'mean', mean.toFixed(1), 'range', (hi - lo).toFixed(1));
// stock-level spread of max pace per class
const out2 = Object.entries(by).filter(([, a]) => a.length >= 4).map(([k, a]) => { const l = a.map((r) => r.max.lap); const s = a.map((r) => r.stock.lap); return [k, Math.max(...l) / Math.min(...l), Math.max(...s) / Math.min(...s)]; });
for (const [k, mx, sk] of out2) console.log(k.padEnd(28), 'slowest/fastest lap  stock', sk.toFixed(3), ' max', mx.toFixed(3));
