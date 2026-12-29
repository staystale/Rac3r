// n39-spins.mjs name=file ... - every RESULT line of each file (a pair job holds off then on):
// a row per run (rolls, spins, seconds off, finish mean/last, damage), then, with SPINS=1, who spins:
// per car model the spins, race seconds, spins per car-minute, the share touched in the 2 s before,
// the mean speed over plan and the seconds more than 5 % over it; and the spin places by lap share.
import fs from 'node:fs';
const mean = (list) => list.reduce((a, b) => a + b, 0) / (list.length || 1);
const rows = [];
for (const arg of process.argv.slice(2)) {
  const [label, file] = arg.split('=');
  const runs = fs.readFileSync(file, 'utf8').split('\n').filter((l) => l.startsWith('RESULT ')).map((l) => JSON.parse(l.slice(7)));
  runs.forEach((run, at) => {
    const q = run.params.query, on = q.includes('rollsense=1');
    const ai = run.cars.slice(1), fin = ai.filter((c) => c.finish != null).map((c) => c.finish);
    rows.push({ label, on, run, ai, fin });
    console.log(label.padEnd(8), on ? 'ON ' : 'OFF', 'seed', run.params.seed, run.weather ? `${run.weather.tempC.toFixed(0)}C` : '',
      'rolls', run.events.filter((e) => e.outcome === 'rolled').length, 'spins', ai.reduce((a, c) => a + c.spins, 0),
      'off s', ai.reduce((a, c) => a + (c.secOff || 0), 0).toFixed(0), 'finish mean', mean(fin).toFixed(1),
      'last', Math.max(...fin).toFixed(1), 'n', fin.length, 'damage', Math.round(ai.reduce((a, c) => a + (c.bill || 0), 0)));
  });
}
if (process.env.SPINS) for (const row of rows) {
  console.log('\n--', row.label, row.on ? 'ON' : 'OFF', 'seed', row.run.params.seed);
  const models = {};
  for (const car of row.ai) {
    const id = car.id.split('#')[0], m = models[id] || (models[id] = { cars: 0, spins: 0, sec: 0, touched: 0, ratio: [], over: 0 });
    m.cars++; m.spins += car.spins; m.sec += car.secRace || 0; m.ratio.push(car.ratio || 0); m.over += car.overT || 0;
  }
  for (const e of row.run.spinEvents || []) if (e.touch) models[e.car.split('#')[0]].touched++;
  for (const [id, m] of Object.entries(models)) {
    console.log(id.padEnd(16), 'cars', m.cars, 'spins', m.spins, 'race s', m.sec.toFixed(0), 'spins/car-min', (m.spins / (m.sec / 60 || 1)).toFixed(2),
      'touched<2s', m.touched, 'speed/plan', mean(m.ratio).toFixed(3), 'over5% s/car', (m.over / m.cars).toFixed(1));
  }
  const places = {};
  for (const e of row.run.spinEvents || []) places[(Math.floor(e.corner * 20) / 20).toFixed(2)] = (places[(Math.floor(e.corner * 20) / 20).toFixed(2)] || 0) + 1;
  console.log('spin places (lap share): ' + Object.entries(places).sort().map(([k, v]) => `${k}:${v}`).join(' '));
}
