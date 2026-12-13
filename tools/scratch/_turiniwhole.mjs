// _turiniwhole.mjs - the whole Turini stage from the start line, standing start, full throttle (a lift for bends): how far each car gets
import * as K from './turini/climblib.mjs'; import { readFileSync, writeFileSync } from 'node:fs';
K.loadTurini();
const gr = JSON.parse(readFileSync('tools/scratch/turini/grade.json', 'utf8')).game;
const gAt = (d) => gr[Math.min(gr.length - 1, Math.max(0, Math.round((d - 5) / 5)))].g;
const CARS = [['wrz-awd', null, '4WD WRZ'], ['wrz-awd', 'studded', '4WD WRZ studded'], ['delta-integrale', null, '4WD Delta'], ['rally-4x4', null, '4WD Quattro S1'], ['escourt-rs2000', null, 'RWD Escourt'], ['kit-2l', null, 'FWD Maxxi']];
const out = [];
for (const [surf, aLat] of [['dry', 6], ['winter', 2.5]]) for (const [carId, tyre, label] of CARS) {
  K.setWeather(surf); const r = K.climb({ carId, tyre, from: 0.5, to: 5960, v0: 0, aLat, maxS: 900, windowed: true });
  const at = r.from + r.atM; const row = { surf, label, result: r.result, reachedM: Math.round(at), time: r.time, gradeThere: +(gAt(at) * (+process.env.TURINIGRADE || 1)).toFixed(0), prof: r.prof.length };
  console.log(JSON.stringify(row)); out.push(row);
}
writeFileSync('tools/scratch/turini/whole' + (process.env.TURINIGRADE ? '-g' + process.env.TURINIGRADE : '') + '.json', JSON.stringify(out, null, 1));
