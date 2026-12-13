// _turinirework_climb.mjs (from _turiniclimb.mjs): new-road stretches, output to rework/out/climb-TAG.json
// _turiniclimb.mjs - can a car climb Col de Turini's steepest stretches (lab, real physics): car x surface x stretch x start.
// Full throttle (a lift only for the bend ahead), the road followed by a pursuit steer. node tools/scratch/_turiniclimb.mjs
import * as K from './turini/climblib.mjs';
import { writeFileSync } from 'node:fs';
K.loadTurini();
const STRETCHES = process.env.OLDSTRETCHES ? [[710, 880], [4120, 4190], [430, 585], [5505, 5600], [3565, 3715], [5740, 5900], [1800, 1935]] : [[710, 880], [4150, 4220], [430, 585], [5555, 5650], [3290, 3400], [3605, 3735], [3485, 3570]];
const CARS = [['wrz-awd', null, '4WD Subaroo WRZ (rally)'], ['wrz-awd', 'studded', '4WD WRZ studded'], ['delta-integrale', null, '4WD Delta Integrale'], ['rally-4x4', null, '4WD Quattro S1 (Group B)'], ['escourt-rs2000', null, 'RWD Escourt RS2000'], ['kit-2l', null, 'FWD 306 Maxxi (rally kit)']];
const SURFS = [['dry', 6], ['winter', 2.5], ['packed', 2.5], ['ice', 1]];
const grade = (a, b) => ((K.rise(b) - K.rise(a)) / (b - a) * 100);
const rows = [];
for (const [surf, aLat] of SURFS) for (const [carId, tyre, label] of CARS) for (const [a, b] of STRETCHES) for (const v0 of [0, 40 / 3.6]) {
  K.setWeather(surf);
  const r = K.climb({ carId, tyre, from: a, to: b, v0, aLat, maxS: 45, tag: label });
  r.surfaceSet = surf; r.stretch = `${a}-${b}`; r.meanGrade = +grade(a, b).toFixed(1); r.label = label; rows.push(r);
}
writeFileSync('tools/scratch/turini/rework/out/climb-' + (process.env.TAG || 'x') + '.json', JSON.stringify(rows));
const short = (r) => r.result === 'made it' ? `OK${r.time}s/${r.vEndKmh}` : `${r.result === 'stopped' ? 'STOP' : r.result === 'slid back' ? 'SLID' : r.result === 'left road' ? 'OFF' : 'T/O'}@${r.atM}`;
for (const [surf] of SURFS) { console.log('=== ' + surf + ' (cols: stretch mean grade; standing | rolling 40)'); console.log('car'.padEnd(28) + STRETCHES.map(([a, b]) => `${a}-${b}(${grade(a, b).toFixed(0)}%)`.padEnd(24)).join(''));
  for (const [, , label] of CARS) console.log(label.padEnd(28) + STRETCHES.map(([a, b]) => { const s = rows.filter((r) => r.surfaceSet === surf && r.label === label && r.stretch === `${a}-${b}`); return `${short(s[0])} | ${short(s[1])}`.padEnd(24); }).join('')); }
