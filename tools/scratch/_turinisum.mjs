// _turinisum.mjs - summary of prof-*.json: made-it count out of 14 (7 stretches x standing/rolling) per car x surface x profile
import { readFileSync, existsSync } from 'node:fs';
const P = ['game', 'even70', 'even45', 'even45x75'];
const data = Object.fromEntries(P.filter((p) => existsSync(`tools/scratch/turini/prof-${p}.json`)).map((p) => [p, JSON.parse(readFileSync(`tools/scratch/turini/prof-${p}.json`))]));
const surfs = ['winter', 'lvl:0.5', 'lvl:0.25', 'packed', 'dry'], cars = ['4WD WRZ', '4WD WRZ studded', '4WD Delta', '4WD Quattro S1', 'RWD Escourt', 'FWD Maxxi'];
for (const s of surfs) { console.log('== ' + s); console.log('car'.padEnd(18) + Object.keys(data).map((p) => p.padEnd(11)).join(''));
  for (const c of cars) console.log(c.padEnd(18) + Object.keys(data).map((p) => { const rs = data[p].filter((r) => r.surfaceSet === s && r.label === c); return `${rs.filter((r) => r.result === 'made it').length}/${rs.length}`.padEnd(11); }).join('')); }
