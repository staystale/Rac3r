// _turinisum2.mjs - made-it counts (of 14: 7 stretches x standing/rolling) per car x surface from climb-g*.json / climb.json
import { readFileSync } from 'node:fs';
const files = { '1.0 (today)': 'climb.json', '0.5': 'climb-g0.5.json', '0.4': 'climb-g0.4.json' };
const cars = ['4WD Subaroo WRZ (rally)', '4WD WRZ studded', '4WD Delta Integrale', '4WD Quattro S1 (Group B)', 'RWD Escourt RS2000', 'FWD 306 Maxxi (rally kit)'];
const data = Object.fromEntries(Object.entries(files).map(([k, f]) => [k, JSON.parse(readFileSync('tools/scratch/turini/' + f))]));
for (const s of ['dry', 'winter', 'packed', 'ice']) { console.log('== ' + s); console.log('car'.padEnd(28) + Object.keys(files).map((k) => k.padEnd(13)).join(''));
  for (const c of cars) console.log(c.padEnd(28) + Object.keys(files).map((k) => { const rs = data[k].filter((r) => r.surfaceSet === s && r.label === c); return `${rs.filter((r) => r.result === 'made it').length}/${rs.length}`.padEnd(13); }).join('')); }
console.log('-- stretch mean grades'); for (const k of Object.keys(files)) console.log(k, [...new Map(data[k].map((r) => [r.stretch, r.meanGrade]))].map(([a, b]) => `${a}:${b}`).join(' '));
// winter detail for the stock and studded WRZ
for (const k of ['0.5', '0.4']) for (const c of [cars[0], cars[1]]) { console.log(k, c, 'winter:'); for (const r of data[k].filter((x) => x.surfaceSet === 'winter' && x.label === c)) console.log('  ', r.stretch, r.meanGrade + '%', r.v0 ? 'roll' : 'stand', r.result, r.result === 'made it' ? r.time + 's/' + r.vEndKmh + 'kmh' : '@' + r.atM + 'm'); }
