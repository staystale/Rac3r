// _turinirework_buildclimb.mjs - the built stages' ramps (grade 0.35 baked): STAGE=turini-1|turini-2 TURINIREWORK=1
// STRETCH=a-b,c-d (stage metres) CARS=all|wrz   node tools/scratch/_turinirework_buildclimb.mjs
import * as K from './turini/build/climblib.mjs';
K.loadTurini();
const STRETCHES = (process.env.STRETCH || '710-880').split(',').map((s) => s.split('-').map(Number));
const ALL = [['wrz-awd', null, '4WD Subaroo WRZ'], ['wrz-awd', 'studded', '4WD WRZ studded'], ['delta-integrale', null, '4WD Delta Integrale'], ['rally-4x4', null, '4WD Quattro S1'], ['escourt-rs2000', null, 'RWD Escourt RS2000'], ['kit-2l', null, 'FWD 306 Maxxi']];
const CARS = process.env.CARS === 'wrz' ? ALL.slice(0, 1) : ALL;
const SURFS = (process.env.SURFS || 'winter').split(',').map((s) => [s, s === 'dry' ? 6 : s === 'ice' ? 1 : 2.5]);
const grade = (a, b) => ((K.rise(b) - K.rise(a)) / (b - a) * 100);
const short = (r) => r.result === 'made it' ? `OK ${r.time}s/${r.vEndKmh}kmh` : `${r.result === 'stopped' ? 'STOP' : r.result === 'slid back' ? 'SLID' : r.result === 'left road' ? 'OFF' : 'T/O'}@${r.atM}m`;
for (const [surf, aLat] of SURFS) for (const [a, b] of STRETCHES) {
  console.log(`${process.env.STAGE} ${surf} ${a}-${b} mean grade ${grade(a, b).toFixed(1)}%`);
  for (const [carId, tyre, label] of CARS) {
    K.setWeather(surf);
    const row = [0, 40 / 3.6].map((v0) => short(K.climb({ carId, tyre, from: a, to: b, v0, aLat, maxS: 45, tag: label })));
    console.log('  ' + label.padEnd(22) + 'standing ' + row[0].padEnd(20) + 'rolling40 ' + row[1]);
  }
}
