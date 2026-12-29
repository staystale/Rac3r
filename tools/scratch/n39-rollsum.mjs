// n39-rollsum.mjs <txt with RESULT lines>... : rolls by cause, by car and rank; time per cause.
import fs from 'node:fs';
for (const file of process.argv.slice(2)) {
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    if (!line.startsWith('RESULT ')) continue;
    const r = JSON.parse(line.slice(7));
    console.log('==', file, JSON.stringify(r.params), 'done', r.done, 't', r.t.toFixed(0));
    const causeOf = (e) => (e.origin === 'pull' ? (e.touch ? 'pull+touch' : 'cornering')
      : e.origin === 'trip' ? (e.touch ? 'trip+touch' : 'trip(ground)')
      : e.air ? 'landing' : e.touch ? 'touch/wall' : 'direct-other');
    const tally = {};
    for (const e of r.events) {
      const key = causeOf(e) + (e.outcome === 'rolled' ? ' ROLLED' : ' saved');
      tally[key] = (tally[key] || 0) + 1;
    }
    console.log(tally);
    const byCar = {};
    for (const e of r.events) if (e.outcome === 'rolled') {
      const id = e.car.split('#')[0]; (byCar[id] = byCar[id] || {})[causeOf(e)] = ((byCar[id] || {})[causeOf(e)] || 0) + 1;
    }
    console.log('rolled by car', JSON.stringify(byCar));
    const surf = {};
    for (const e of r.events) if (e.outcome === 'rolled') surf[e.surface] = (surf[e.surface] || 0) + 1;
    console.log('rolled by surface', JSON.stringify(surf));
    const cars = r.cars.filter((c) => c.traits).sort((a, b) => b.traits.pace - a.traits.pace);
    console.log('car skill pace gain id finish laps(best/mean) rolls spins contacts startHits secRoll secSpin secOff secHit bill');
    for (const c of cars) {
      const best = c.laps.length ? Math.min(...c.laps) : NaN, mean = c.laps.length ? c.laps.reduce((a, b) => a + b, 0) / c.laps.length : NaN;
      console.log(c.index, c.traits.skill.toFixed(2), c.traits.pace.toFixed(3), c.traits.gain, c.id.split('#')[0], c.finish, best.toFixed(1), mean.toFixed(1), c.rolls, c.spins, c.contacts, c.startHits, (c.secRoll || 0).toFixed(1), (c.secSpin || 0).toFixed(1), (c.secOff || 0).toFixed(1), (c.secHit || 0).toFixed(1), Math.round(c.bill || 0));
    }
    const p = r.cars[0]; console.log('player', p.id, p.finish, p.rolls);
  }
}
