// n39-rollcmp.mjs off.txt on.txt - the field's finishing times, laps, rolls (by cause), spins, seconds
// off the road and damage, the two runs side by side, and by thirds of the field's skill.
import fs from 'node:fs';
const load = (file) => JSON.parse(fs.readFileSync(file, 'utf8').split('\n').find((line) => line.startsWith('RESULT ')).slice(7));
const mean = (list) => list.reduce((a, b) => a + b, 0) / (list.length || 1);
const causeOf = (e) => (e.origin === 'pull' ? (e.touch ? 'pull+touch' : 'cornering')
  : e.origin === 'trip' ? 'trip' : e.air ? 'landing' : 'touch/wall');
function summary(run) {
  const ai = run.cars.slice(1), done = ai.filter((car) => car.finish != null);
  const times = done.map((car) => car.finish).sort((a, b) => a - b);
  const causes = {};
  for (const e of run.events) if (e.outcome === 'rolled') causes[causeOf(e)] = (causes[causeOf(e)] || 0) + 1;
  const lifts = run.events.filter((e) => e.origin !== 'direct').length;
  const laps = ai.flatMap((car) => car.laps);
  return { n: ai.length, finished: done.length, best: times[0], mid: times[times.length >> 1], last: times[times.length - 1],
    meanFinish: mean(times), lapBest: Math.min(...laps), lapMean: mean(laps), rolls: Object.values(causes).reduce((a, b) => a + b, 0), causes, lifts,
    spins: ai.reduce((a, c) => a + c.spins, 0), off: ai.reduce((a, c) => a + (c.secOff || 0), 0), hits: ai.reduce((a, c) => a + c.contacts, 0),
    start: ai.reduce((a, c) => a + (c.startHits || 0), 0), roll: ai.reduce((a, c) => a + (c.secRoll || 0), 0), bill: ai.reduce((a, c) => a + (c.bill || 0), 0) };
}
const [offFile, onFile] = process.argv.slice(2), off = load(offFile), on = load(onFile);
console.log(off.params.level, off.params.playerCar, 'diff', off.params.diff, 'seed', off.params.seed);
const a = summary(off), b = summary(on);
for (const key of Object.keys(a)) console.log(key.padEnd(11), typeof a[key] === 'object' ? JSON.stringify(a[key]).padEnd(40) : String(+a[key].toFixed?.(2) ?? a[key]).padEnd(10), '->', typeof b[key] === 'object' ? JSON.stringify(b[key]) : String(+b[key].toFixed?.(2) ?? b[key]));
// by thirds of skill: the same drivers (same index) in both runs
const order = off.cars.slice(1).sort((x, y) => y.traits.skill - x.traits.skill).map((car) => car.index);
const thirds = [order.slice(0, 7), order.slice(7, 14), order.slice(14)];
['top skill', 'middle', 'low skill'].forEach((name, at) => {
  const pick = (run) => thirds[at].map((index) => run.cars.find((car) => car.index === index));
  const fin = (run) => mean(pick(run).filter((car) => car.finish != null).map((car) => car.finish));
  const rolls = (run) => run.events.filter((e) => e.outcome === 'rolled' && thirds[at].includes(e.index)).length;
  console.log(name.padEnd(10), 'mean finish', fin(off).toFixed(1), '->', fin(on).toFixed(1), '| rolls', rolls(off), '->', rolls(on));
});
